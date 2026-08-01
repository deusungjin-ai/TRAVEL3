/**
 * SkyMode BLE 통신 — GATT 프로필 및 메시지 타입 상수
 *
 * 커스텀 GATT 서비스/특성 UUID와 바이너리 프로토콜 메시지 타입을 정의합니다.
 */

// ─── 커스텀 GATT UUID ─────────────────────────────────────

/** SkyMode 전용 GATT 서비스 UUID */
export const SKYMODE_SERVICE_UUID = '6E400001-B5A3-F393-E0A9-E50E24DCCA9E';

/** Host → Client 알림 (Notify) — 게임 이벤트 브로드캐스트 */
export const CMD_CHAR_UUID = '6E400002-B5A3-F393-E0A9-E50E24DCCA9E';

/** Client → Host 쓰기 (Write) — 투표/지목 액션 */
export const ACT_CHAR_UUID = '6E400003-B5A3-F393-E0A9-E50E24DCCA9E';

/** Host → Client 읽기 (Read) — 재연결 시 현재 상태 동기화 */
export const STATE_CHAR_UUID = '6E400004-B5A3-F393-E0A9-E50E24DCCA9E';

// ─── 메시지 타입 (바이너리 프로토콜) ──────────────────────

/**
 * 패킷 포맷: [1B: msgType][1B: phase][1B: playerId][NB: payload]
 */
export enum MsgType {
  /** Host → Client: 역할 배정 (유니캐스트 전용) */
  ROLE_ASSIGN   = 0x01,
  /** Host → Client: 페이즈 전환 */
  PHASE_CHANGE  = 0x02,
  /** Client → Host: 투표 제출 */
  VOTE          = 0x03,
  /** Client → Host: 밤 대상 지목 */
  TARGET        = 0x04,
  /** Host → Client: 밤/투표 결과 */
  RESULT        = 0x05,
  /** Client → Host: 상태 동기화 요청 */
  SYNC_REQ      = 0x06,
  /** Host → Client: 플레이어 참가 */
  PLAYER_JOIN   = 0x07,
  /** Host → Client: 플레이어 이탈 */
  PLAYER_LEAVE  = 0x08,
  /** Host → Client: 타이머 동기화 */
  TIMER_SYNC    = 0x09,
  /** Host → Client: 경찰 조사 결과 (유니캐스트 전용) */
  POLICE_RESULT = 0x0A,
  /** Host → Client: 전체 상태 동기화 응답 */
  SYNC_RESP     = 0x0B,
  /** Host → Client: 게임 종료 */
  GAME_END      = 0x0C,
  /** Client → Host: 참가 요청 */
  JOIN_REQ      = 0x0D,
  /** Host → Client: 참가 수락/거절 */
  JOIN_RESP     = 0x0E,
}

// ─── 패킷 헤더 크기 ───────────────────────────────────────

/** 고정 헤더: msgType(1) + phase(1) + playerId(1) = 3 bytes */
export const PACKET_HEADER_SIZE = 3;

/** BLE GATT 최소 MTU에서의 최대 페이로드 크기 (20 - 3 = 17 bytes) */
export const MIN_PAYLOAD_SIZE = 17;

/** 협상된 MTU에서의 최대 페이로드 (기본 512B 요청) */
export const PREFERRED_MTU = 512;

// ─── Advertising 관련 ─────────────────────────────────────

/** BLE Advertising 디바이스 이름 접두사 */
export const DEVICE_NAME_PREFIX = 'SkyMode-';

/** Scan 필터용 서비스 UUID 배열 */
export const SCAN_SERVICE_UUIDS = [SKYMODE_SERVICE_UUID];

// ─── BLE 연결 상태 ────────────────────────────────────────

export enum BleConnectionState {
  DISCONNECTED = 'DISCONNECTED',
  SCANNING     = 'SCANNING',
  CONNECTING   = 'CONNECTING',
  CONNECTED    = 'CONNECTED',
  RECONNECTING = 'RECONNECTING',
}

// ─── 유니캐스트 대상 식별 ─────────────────────────────────

/**
 * 역할 배정(ROLE_ASSIGN)과 경찰 결과(POLICE_RESULT)는
 * 반드시 유니캐스트로 전송해야 합니다.
 *
 * 브로드캐스트 패킷에 포함된 playerId 필드를 통해
 * 수신측 Client가 자신의 ID와 대조하여 해당 패킷만 처리합니다.
 */
export const UNICAST_MSG_TYPES: Set<MsgType> = new Set([
  MsgType.ROLE_ASSIGN,
  MsgType.POLICE_RESULT,
  MsgType.JOIN_RESP,
  MsgType.SYNC_RESP,
]);
