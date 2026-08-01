/**
 * BleProtocol 단위 테스트
 */

import { BleProtocol, BleMessage } from '../BleProtocol';
import { MsgType } from '../BleTypes';
import { GamePhase, Role, NightActionType, WinCondition, GameState, PlayerStatus } from '../../game/types';

describe('BleProtocol', () => {
  
  it('should correctly encode and decode the packet header', () => {
    const msg: BleMessage = {
      msgType: MsgType.SYNC_REQ,
      phase: GamePhase.LOBBY,
      playerId: 5,
    };
    const encoded = BleProtocol.encode(msg);
    expect(encoded.length).toBe(3);
    expect(encoded[0]).toBe(MsgType.SYNC_REQ);
    expect(encoded[1]).toBe(0); // LOBBY index
    expect(encoded[2]).toBe(5);

    const decoded = BleProtocol.decode(encoded);
    expect(decoded.msgType).toBe(MsgType.SYNC_REQ);
    expect(decoded.phase).toBe(GamePhase.LOBBY);
    expect(decoded.playerId).toBe(5);
  });

  it('should encode and decode ROLE_ASSIGN', () => {
    const msg: BleMessage = {
      msgType: MsgType.ROLE_ASSIGN,
      phase: GamePhase.ROLE_ASSIGN,
      playerId: 1,
      role: Role.MAFIA,
    };
    const decoded = BleProtocol.decode(BleProtocol.encode(msg));
    expect(decoded).toEqual(msg);
  });

  it('should encode and decode PHASE_CHANGE', () => {
    const msg: BleMessage = {
      msgType: MsgType.PHASE_CHANGE,
      phase: GamePhase.NIGHT,
      playerId: 0,
      newPhase: GamePhase.DAY_DISCUSSION,
      timerSec: 180,
    };
    const decoded = BleProtocol.decode(BleProtocol.encode(msg));
    expect(decoded).toEqual(msg);
  });

  it('should encode and decode VOTE', () => {
    const msg: BleMessage = {
      msgType: MsgType.VOTE,
      phase: GamePhase.VOTE,
      playerId: 3,
      targetPlayerId: 4,
    };
    const decoded = BleProtocol.decode(BleProtocol.encode(msg));
    expect(decoded).toEqual(msg);
  });

  it('should encode and decode TARGET', () => {
    const msg: BleMessage = {
      msgType: MsgType.TARGET,
      phase: GamePhase.NIGHT,
      playerId: 2,
      actionType: NightActionType.DOCTOR_SAVE,
      targetPlayerId: 5,
    };
    const decoded = BleProtocol.decode(BleProtocol.encode(msg));
    expect(decoded).toEqual(msg);
  });

  it('should encode and decode RESULT (with target)', () => {
    const msg: BleMessage = {
      msgType: MsgType.RESULT,
      phase: GamePhase.RESULT,
      playerId: 0,
      resultType: 1,
      eliminatedPlayerId: 4,
    };
    const decoded = BleProtocol.decode(BleProtocol.encode(msg));
    expect(decoded).toEqual(msg);
  });

  it('should encode and decode RESULT (without target / null)', () => {
    const msg: BleMessage = {
      msgType: MsgType.RESULT,
      phase: GamePhase.RESULT,
      playerId: 0,
      resultType: 2,
      eliminatedPlayerId: null,
    };
    const decoded = BleProtocol.decode(BleProtocol.encode(msg));
    expect(decoded).toEqual(msg);
  });

  it('should encode and decode TIMER_SYNC', () => {
    const msg: BleMessage = {
      msgType: MsgType.TIMER_SYNC,
      phase: GamePhase.DAY_DISCUSSION,
      playerId: 0,
      remainingSec: 150,
    };
    const decoded = BleProtocol.decode(BleProtocol.encode(msg));
    expect(decoded).toEqual(msg);
  });

  it('should encode and decode PLAYER_JOIN with Korean characters', () => {
    const msg: BleMessage = {
      msgType: MsgType.PLAYER_JOIN,
      phase: GamePhase.LOBBY,
      playerId: 0,
      joinedPlayerId: 7,
      name: '홍길동 (Gildong)',
    };
    const decoded = BleProtocol.decode(BleProtocol.encode(msg));
    expect(decoded).toEqual(msg);
  });

  it('should encode and decode PLAYER_LEAVE', () => {
    const msg: BleMessage = {
      msgType: MsgType.PLAYER_LEAVE,
      phase: GamePhase.LOBBY,
      playerId: 0,
      leftPlayerId: 3,
    };
    const decoded = BleProtocol.decode(BleProtocol.encode(msg));
    expect(decoded).toEqual(msg);
  });

  it('should encode and decode POLICE_RESULT', () => {
    const msg: BleMessage = {
      msgType: MsgType.POLICE_RESULT,
      phase: GamePhase.NIGHT,
      playerId: 4,
      targetPlayerId: 2,
      isMafia: true,
    };
    const decoded = BleProtocol.decode(BleProtocol.encode(msg));
    expect(decoded).toEqual(msg);
  });

  it('should encode and decode SYNC_RESP with full JSON state', () => {
    const mockState: GameState = {
      phase: GamePhase.DAY_DISCUSSION,
      round: 1,
      players: [
        { id: '1', name: '플레이어1', status: PlayerStatus.ALIVE },
        { id: '2', name: '플레이어2', status: PlayerStatus.DEAD }
      ],
      nightActions: [],
      votes: [],
      nightResult: null,
      voteResult: null,
      timer: 120,
      winCondition: WinCondition.NONE,
      revoteRemaining: 1,
    };

    const msg: BleMessage = {
      msgType: MsgType.SYNC_RESP,
      phase: GamePhase.LOBBY,
      playerId: 1,
      state: mockState,
    };
    
    const decoded = BleProtocol.decode(BleProtocol.encode(msg));
    expect(decoded.msgType).toBe(MsgType.SYNC_RESP);
    if (decoded.msgType === MsgType.SYNC_RESP) {
      expect(decoded.state).toEqual(mockState);
    }
  });

  it('should encode and decode JOIN_REQ with Korean characters', () => {
    const msg: BleMessage = {
      msgType: MsgType.JOIN_REQ,
      phase: GamePhase.LOBBY,
      playerId: 0,
      reqPlayerId: 0,
      name: '테스터',
    };
    const decoded = BleProtocol.decode(BleProtocol.encode(msg));
    expect(decoded).toEqual(msg);
  });

  it('should encode and decode JOIN_RESP', () => {
    const msg: BleMessage = {
      msgType: MsgType.JOIN_RESP,
      phase: GamePhase.LOBBY,
      playerId: 0,
      accepted: true,
      assignedPlayerId: 2,
    };
    const decoded = BleProtocol.decode(BleProtocol.encode(msg));
    expect(decoded).toEqual(msg);
  });

  it('should encode and decode GAME_END', () => {
    const msg: BleMessage = {
      msgType: MsgType.GAME_END,
      phase: GamePhase.END,
      playerId: 0,
      winCondition: WinCondition.CITIZEN_WIN,
    };
    const decoded = BleProtocol.decode(BleProtocol.encode(msg));
    expect(decoded).toEqual(msg);
  });

  it('should throw error when decoding too small packet', () => {
    const tiny = new Uint8Array([1, 2]);
    expect(() => BleProtocol.decode(tiny)).toThrow('Packet too small');
  });

});
