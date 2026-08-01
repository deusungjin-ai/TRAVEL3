/**
 * SkyMode BLE Protocol
 * 바이너리 패킷 인코딩/디코딩 처리
 */

import { MsgType } from './BleTypes';
import { GamePhase, Role, NightActionType, WinCondition, GameState } from '../game/types';

export interface BleMessageHeader {
  msgType: MsgType;
  phase: GamePhase;
  playerId: number;
}

export type BleMessage = BleMessageHeader & (
  | { msgType: MsgType.ROLE_ASSIGN; role: Role }
  | { msgType: MsgType.PHASE_CHANGE; newPhase: GamePhase; timerSec: number }
  | { msgType: MsgType.VOTE; targetPlayerId: number }
  | { msgType: MsgType.TARGET; actionType: NightActionType; targetPlayerId: number }
  | { msgType: MsgType.RESULT; resultType: number; eliminatedPlayerId: number | null }
  | { msgType: MsgType.TIMER_SYNC; remainingSec: number }
  | { msgType: MsgType.PLAYER_JOIN; joinedPlayerId: number; name: string }
  | { msgType: MsgType.PLAYER_LEAVE; leftPlayerId: number }
  | { msgType: MsgType.POLICE_RESULT; targetPlayerId: number; isMafia: boolean }
  | { msgType: MsgType.SYNC_REQ }
  | { msgType: MsgType.SYNC_RESP; state: GameState }
  | { msgType: MsgType.JOIN_REQ; reqPlayerId: number; name: string }
  | { msgType: MsgType.JOIN_RESP; accepted: boolean; assignedPlayerId: number }
  | { msgType: MsgType.GAME_END; winCondition: WinCondition }
);

const PHASE_MAP = [GamePhase.LOBBY, GamePhase.ROLE_ASSIGN, GamePhase.NIGHT, GamePhase.DAY_DISCUSSION, GamePhase.VOTE, GamePhase.REVOTE, GamePhase.RESULT, GamePhase.END];
const ROLE_MAP = [Role.CITIZEN, Role.MAFIA, Role.DOCTOR, Role.POLICE];
const ACTION_MAP = [NightActionType.MAFIA_KILL, NightActionType.DOCTOR_SAVE, NightActionType.POLICE_CHECK];
const WIN_COND_MAP = [WinCondition.NONE, WinCondition.MAFIA_WIN, WinCondition.CITIZEN_WIN];

const phaseToInt = (p: GamePhase) => Math.max(0, PHASE_MAP.indexOf(p));
const intToPhase = (i: number) => PHASE_MAP[i] ?? GamePhase.LOBBY;

const roleToInt = (r: Role) => Math.max(0, ROLE_MAP.indexOf(r));
const intToRole = (i: number) => ROLE_MAP[i] ?? Role.CITIZEN;

const actionToInt = (a: NightActionType) => Math.max(0, ACTION_MAP.indexOf(a));
const intToAction = (i: number) => ACTION_MAP[i] ?? NightActionType.MAFIA_KILL;

const winCondToInt = (w: WinCondition) => Math.max(0, WIN_COND_MAP.indexOf(w));
const intToWinCond = (i: number) => WIN_COND_MAP[i] ?? WinCondition.NONE;

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

export const BleProtocol = {
  /**
   * 메시지를 Uint8Array 바이트 배열로 인코딩합니다.
   * @param msg 인코딩할 메시지 객체
   * @returns 바이너리 데이터
   */
  encode(msg: BleMessage): Uint8Array {
    const msgType = msg.msgType;
    const phaseInt = phaseToInt(msg.phase);
    const playerId = msg.playerId;

    let payload: Uint8Array = new Uint8Array(0);

    switch (msg.msgType) {
      case MsgType.ROLE_ASSIGN:
        payload = new Uint8Array([roleToInt(msg.role)]);
        break;
      case MsgType.PHASE_CHANGE:
        payload = new Uint8Array(3);
        payload[0] = phaseToInt(msg.newPhase);
        const pcView = new DataView(payload.buffer);
        pcView.setUint16(1, msg.timerSec, true);
        break;
      case MsgType.VOTE:
        payload = new Uint8Array([msg.targetPlayerId]);
        break;
      case MsgType.TARGET:
        payload = new Uint8Array([actionToInt(msg.actionType), msg.targetPlayerId]);
        break;
      case MsgType.RESULT:
        payload = new Uint8Array([msg.resultType, msg.eliminatedPlayerId === null ? 0xFF : msg.eliminatedPlayerId]);
        break;
      case MsgType.TIMER_SYNC:
        payload = new Uint8Array(2);
        const tsView = new DataView(payload.buffer);
        tsView.setUint16(0, msg.remainingSec, true);
        break;
      case MsgType.PLAYER_JOIN: {
        const nameBytes = textEncoder.encode(msg.name);
        payload = new Uint8Array(1 + nameBytes.length);
        payload[0] = msg.joinedPlayerId;
        payload.set(nameBytes, 1);
        break;
      }
      case MsgType.PLAYER_LEAVE:
        payload = new Uint8Array([msg.leftPlayerId]);
        break;
      case MsgType.POLICE_RESULT:
        payload = new Uint8Array([msg.targetPlayerId, msg.isMafia ? 1 : 0]);
        break;
      case MsgType.SYNC_REQ:
        payload = new Uint8Array(0);
        break;
      case MsgType.SYNC_RESP: {
        const json = JSON.stringify(msg.state);
        payload = textEncoder.encode(json);
        break;
      }
      case MsgType.JOIN_REQ: {
        const nameBytes = textEncoder.encode(msg.name);
        payload = new Uint8Array(1 + nameBytes.length);
        payload[0] = msg.reqPlayerId;
        payload.set(nameBytes, 1);
        break;
      }
      case MsgType.JOIN_RESP:
        payload = new Uint8Array([msg.accepted ? 1 : 0, msg.assignedPlayerId]);
        break;
      case MsgType.GAME_END:
        payload = new Uint8Array([winCondToInt(msg.winCondition)]);
        break;
    }

    const packet = new Uint8Array(3 + payload.length);
    packet[0] = msgType;
    packet[1] = phaseInt;
    packet[2] = playerId;
    packet.set(payload, 3);
    return packet;
  },

  /**
   * Uint8Array 바이트 배열을 메시지 객체로 디코딩합니다.
   * @param data 바이너리 데이터
   * @returns 디코딩된 메시지 객체
   */
  decode(data: Uint8Array): BleMessage {
    if (data.length < 3) {
      throw new Error('Packet too small');
    }

    const msgType = data[0] as MsgType;
    const phase = intToPhase(data[1]);
    const playerId = data[2];

    const payload = data.subarray(3);
    const view = new DataView(data.buffer, data.byteOffset + 3, data.byteLength - 3);

    const header = { msgType, phase, playerId };

    switch (msgType) {
      case MsgType.ROLE_ASSIGN:
        return { ...header, msgType, role: intToRole(payload[0]) };
      case MsgType.PHASE_CHANGE:
        return {
          ...header,
          msgType,
          newPhase: intToPhase(payload[0]),
          timerSec: view.getUint16(1, true),
        };
      case MsgType.VOTE:
        return { ...header, msgType, targetPlayerId: payload[0] };
      case MsgType.TARGET:
        return {
          ...header,
          msgType,
          actionType: intToAction(payload[0]),
          targetPlayerId: payload[1],
        };
      case MsgType.RESULT:
        return {
          ...header,
          msgType,
          resultType: payload[0],
          eliminatedPlayerId: payload[1] === 0xFF ? null : payload[1],
        };
      case MsgType.TIMER_SYNC:
        return {
          ...header,
          msgType,
          remainingSec: view.getUint16(0, true),
        };
      case MsgType.PLAYER_JOIN:
        return {
          ...header,
          msgType,
          joinedPlayerId: payload[0],
          name: textDecoder.decode(payload.subarray(1)),
        };
      case MsgType.PLAYER_LEAVE:
        return { ...header, msgType, leftPlayerId: payload[0] };
      case MsgType.POLICE_RESULT:
        return {
          ...header,
          msgType,
          targetPlayerId: payload[0],
          isMafia: payload[1] === 1,
        };
      case MsgType.SYNC_REQ:
        return { ...header, msgType };
      case MsgType.SYNC_RESP:
        return {
          ...header,
          msgType,
          state: JSON.parse(textDecoder.decode(payload)) as GameState,
        };
      case MsgType.JOIN_REQ:
        return {
          ...header,
          msgType,
          reqPlayerId: payload[0],
          name: textDecoder.decode(payload.subarray(1)),
        };
      case MsgType.JOIN_RESP:
        return {
          ...header,
          msgType,
          accepted: payload[0] === 1,
          assignedPlayerId: payload[1],
        };
      case MsgType.GAME_END:
        return {
          ...header,
          msgType,
          winCondition: intToWinCond(payload[0]),
        };
      default:
        throw new Error(`Unknown msgType: ${msgType}`);
    }
  }
};
