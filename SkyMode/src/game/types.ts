/**
 * SkyMode 마피아 게임 — 핵심 타입 정의
 *
 * 모든 게임 로직, BLE 통신, UI 컴포넌트가 참조하는 공통 타입입니다.
 */

// ─── 게임 페이즈 ───────────────────────────────────────────

export enum GamePhase {
  LOBBY          = 'LOBBY',
  ROLE_ASSIGN    = 'ROLE_ASSIGN',
  NIGHT          = 'NIGHT',
  DAY_DISCUSSION = 'DAY_DISCUSSION',
  VOTE           = 'VOTE',
  REVOTE         = 'REVOTE',       // 동률 재투표
  RESULT         = 'RESULT',
  END            = 'END',
}

// ─── 역할 ──────────────────────────────────────────────────

export enum Role {
  CITIZEN = 'CITIZEN',
  MAFIA   = 'MAFIA',
  DOCTOR  = 'DOCTOR',
  POLICE  = 'POLICE',
}

// ─── 플레이어 상태 ─────────────────────────────────────────

export enum PlayerStatus {
  ALIVE        = 'ALIVE',
  DEAD         = 'DEAD',
  DISCONNECTED = 'DISCONNECTED',
}

// ─── 승리 조건 ─────────────────────────────────────────────

export enum WinCondition {
  NONE          = 'NONE',          // 게임 진행 중
  MAFIA_WIN     = 'MAFIA_WIN',    // 마피아 수 ≥ 시민 수
  CITIZEN_WIN   = 'CITIZEN_WIN',  // 마피아 전멸
}

// ─── 밤 행동 타입 ──────────────────────────────────────────

export enum NightActionType {
  MAFIA_KILL    = 'MAFIA_KILL',
  DOCTOR_SAVE   = 'DOCTOR_SAVE',
  POLICE_CHECK  = 'POLICE_CHECK',
}

// ─── 플레이어 ──────────────────────────────────────────────

export interface Player {
  /** BLE 기기 ID 기반 고유 식별자 */
  id: string;
  /** 닉네임 */
  name: string;
  /** 배정된 역할 (본인에게만 공개) */
  role?: Role;
  /** 생존 상태 */
  status: PlayerStatus;
  /** 세션 참여 토큰 (중복 join 방지) */
  sessionToken?: string;
}

// ─── 밤 행동 ───────────────────────────────────────────────

export interface NightAction {
  /** 행동을 수행하는 플레이어 ID */
  actorId: string;
  /** 행동 대상 플레이어 ID */
  targetId: string;
  /** 행동 유형 */
  type: NightActionType;
}

// ─── 투표 ──────────────────────────────────────────────────

export interface Vote {
  /** 투표자 플레이어 ID */
  voterId: string;
  /** 투표 대상 플레이어 ID */
  targetId: string;
}

// ─── 밤 결과 ───────────────────────────────────────────────

export interface NightResult {
  /** 마피아에 의해 지목된 플레이어 ID */
  mafiaTarget: string | null;
  /** 의사가 보호한 플레이어 ID */
  doctorTarget: string | null;
  /** 실제 탈락한 플레이어 ID (의사 보호 시 null) */
  eliminatedPlayerId: string | null;
  /** 경찰 조사 결과 (해당 플레이어의 마피아 여부) */
  policeResult?: {
    targetId: string;
    isMafia: boolean;
  };
}

// ─── 투표 결과 ─────────────────────────────────────────────

export interface VoteResult {
  /** 투표 집계: playerId → 득표수 */
  tally: Map<string, number>;
  /** 최다 득표자 ID (동률 시 null) */
  eliminatedPlayerId: string | null;
  /** 동률 여부 */
  isTie: boolean;
  /** 재투표 여부 (동률 1회차 → true) */
  isRevote: boolean;
}

// ─── 게임 상태 ─────────────────────────────────────────────

export interface GameState {
  /** 현재 게임 페이즈 */
  phase: GamePhase;
  /** 현재 라운드 (NIGHT → DAY → VOTE → RESULT 1사이클) */
  round: number;
  /** 전체 플레이어 목록 */
  players: Player[];
  /** 밤 행동 목록 (현재 라운드) */
  nightActions: NightAction[];
  /** 투표 목록 (현재 라운드) */
  votes: Vote[];
  /** 밤 결과 (DAY_DISCUSSION 표시용) */
  nightResult: NightResult | null;
  /** 투표 결과 (RESULT 표시용) */
  voteResult: VoteResult | null;
  /** 남은 타이머 (초) */
  timer: number;
  /** 승리 조건 */
  winCondition: WinCondition;
  /** 재투표 잔여 횟수 (기본 1) */
  revoteRemaining: number;
}

// ─── 게임 설정 ─────────────────────────────────────────────

export interface GameConfig {
  /** 최소 시작 인원 */
  minPlayers: number;
  /** 최대 인원 */
  maxPlayers: number;
  /** 낮 토론 시간 (초) */
  dayDiscussionTimeSec: number;
  /** 투표 제한시간 (초) */
  voteTimeSec: number;
  /** 밤 행동 제한시간 (초) */
  nightTimeSec: number;
  /** 재투표 최대 횟수 */
  maxRevotes: number;
  /** 역할 비율 (인원수별 자동 결정 시 null) */
  roleDistribution: RoleDistribution | null;
}

// ─── 역할 배분 설정 ────────────────────────────────────────

export interface RoleDistribution {
  [Role.MAFIA]: number;
  [Role.DOCTOR]: number;
  [Role.POLICE]: number;
  // CITIZEN은 나머지 인원으로 자동 계산
}

// ─── 게임 이벤트 (Host → 외부 발행) ───────────────────────

export type GameEvent =
  | { type: 'PHASE_CHANGED';   phase: GamePhase; round: number }
  | { type: 'ROLE_ASSIGNED';   playerId: string; role: Role }
  | { type: 'PLAYER_JOINED';   player: Player }
  | { type: 'PLAYER_LEFT';     playerId: string }
  | { type: 'TIMER_TICK';      remaining: number }
  | { type: 'NIGHT_RESULT';    result: NightResult }
  | { type: 'VOTE_RESULT';     result: VoteResult }
  | { type: 'GAME_ENDED';      winCondition: WinCondition; players: Player[] }
  | { type: 'POLICE_RESULT';   targetId: string; isMafia: boolean }
  | { type: 'SYNC_STATE';      state: GameState };

// ─── 클라이언트 액션 (Client → Host) ──────────────────────

export type ClientAction =
  | { type: 'JOIN';            playerId: string; name: string }
  | { type: 'NIGHT_ACTION';    action: NightAction }
  | { type: 'VOTE';            vote: Vote }
  | { type: 'SYNC_REQUEST';    playerId: string };

// ─── 세션 정보 (Advertising 데이터) ────────────────────────

export interface SessionInfo {
  /** 세션 고유 ID */
  sessionId: string;
  /** 호스트 표시명 */
  hostName: string;
  /** 현재 접속 인원 */
  playerCount: number;
  /** 최대 인원 */
  maxPlayers: number;
  /** 게임 진행 중 여부 */
  isGameStarted: boolean;
  /** BLE 신호 강도 (RSSI) */
  rssi?: number;
}
