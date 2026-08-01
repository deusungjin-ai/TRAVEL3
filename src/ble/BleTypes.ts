/**
 * SkyMode BLE & Room Protocol Definitions
 */

export enum MsgType {
  // Connection / Handshake
  PLAYER_JOIN       = 0x01,
  JOIN_RESPONSE     = 0x02,
  STATE_SYNC        = 0x03,
  PLAYER_KICKED     = 0x04,
  ROOM_CLOSED       = 0x05,
  HEARTBEAT         = 0x06,
  
  // Game Actions
  GAME_START        = 0x07,
  NIGHT_ACTION      = 0x08,
  VOTE_ACTION       = 0x09,

  // Chat Protocol
  CHAT_MESSAGE      = 0x0A,  // 로비 채팅 (브로드캐스트)
  DEAD_CHAT_MESSAGE = 0x0B,  // 관전 채팅 (사망자 대상 유니캐스트)
  CHAT_HISTORY_SYNC = 0x0C,  // 재연결/신규참가 시 최근 메시지 일괄 전송
  SYSTEM_MESSAGE    = 0x0D,  // "OOO님이 입장/퇴장했습니다" 등 시스템 메시지
}

export enum JoinRejectReason {
  JOIN_ACCEPT         = 'JOIN_ACCEPT',
  JOIN_REJECT_CODE    = 'JOIN_REJECT_CODE',    // 코드가 올바르지 않습니다
  JOIN_REJECT_FULL    = 'JOIN_REJECT_FULL',    // 방이 가득 찼습니다
  JOIN_REJECT_STARTED = 'JOIN_REJECT_STARTED', // 이미 게임이 시작된 방입니다
  JOIN_REJECT_KICKED  = 'JOIN_REJECT_KICKED',  // 이 방에서 나가졌습니다
  JOIN_REJECT_RATE_LIMIT = 'JOIN_REJECT_RATE_LIMIT', // 입력 시도 횟수가 초과되었습니다 (잠시 후 다시 시도)
  JOIN_REJECT_DISCONNECTED = 'JOIN_REJECT_DISCONNECTED', // 통신 연결이 해제되었습니다
}

export const JOIN_REJECT_MESSAGES: Record<JoinRejectReason, string> = {
  [JoinRejectReason.JOIN_ACCEPT]: '입장 허가됨',
  [JoinRejectReason.JOIN_REJECT_CODE]: '코드가 올바르지 않습니다',
  [JoinRejectReason.JOIN_REJECT_FULL]: '방이 가득 찼습니다',
  [JoinRejectReason.JOIN_REJECT_STARTED]: '이미 게임이 시작된 방입니다',
  [JoinRejectReason.JOIN_REJECT_KICKED]: '이 방에서 나가졌습니다',
  [JoinRejectReason.JOIN_REJECT_RATE_LIMIT]: '비밀번호 입력 오류 초과로 10초간 잠겼습니다',
  [JoinRejectReason.JOIN_REJECT_DISCONNECTED]: '기내 통신망 연결이 끊어졌습니다',
};

// Protocol Boundaries & Constants
export const PROTOCOL_LIMITS = {
  MAX_NICKNAME_LEN: 12,
  MAX_ROOM_NAME_LEN: 20,
  MAX_CHAT_LEN: 200,
  MAX_PIN_ATTEMPTS: 3,
  PIN_LOCKOUT_MS: 10000, // 10 seconds
  STALE_BEACON_TIMEOUT_MS: 4500, // 4.5 seconds for beacon expiration
  HEARTBEAT_INTERVAL_MS: 3000,   // 3 seconds host heartbeat
  HEARTBEAT_TIMEOUT_MS: 9500,    // 9.5 seconds missed heartbeat timeout
};

export interface BleRoomSession {
  sessionId: string;
  roomName: string;
  hostId: string;
  hostName: string;
  currentPlayers: number;
  maxPlayers: number;
  isPrivate: boolean;
  code?: string; // 4-digit code (0000-9999)
  isGameStarted: boolean;
  rssi: number;
  createdAt: number;
}

export interface ChatMessage {
  messageId: string;
  senderId: string;
  senderName: string;
  text: string;            // 최대 200자
  channel: 'lobby' | 'dead';
  timestamp: number;        // 로컬 기기 시각
  isSystem: boolean;
  seqNum?: number;          // Host 부여 수신 시퀀스 번호
  status?: 'sending' | 'sent' | 'failed';
}

export interface ChatChunkPacket {
  msgType: MsgType;
  senderId: string;
  messageId: string;
  chunkIndex: number;
  totalChunks: number;
  payload: string; // Base64 or string slice
}
