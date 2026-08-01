/**
 * SkyMode 마피아 게임 — 핵심 타입 정의
 */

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

export enum Role {
  CITIZEN = 'CITIZEN',
  MAFIA   = 'MAFIA',
  DOCTOR  = 'DOCTOR',
  POLICE  = 'POLICE',
}

export enum PlayerStatus {
  ALIVE        = 'ALIVE',
  DEAD         = 'DEAD',
  DISCONNECTED = 'DISCONNECTED',
}

export enum WinCondition {
  NONE          = 'NONE',          // 게임 진행 중
  MAFIA_WIN     = 'MAFIA_WIN',    // 마피아 수 ≥ 시민 수
  CITIZEN_WIN   = 'CITIZEN_WIN',  // 마피아 전멸
}

export enum NightActionType {
  MAFIA_KILL    = 'MAFIA_KILL',
  DOCTOR_SAVE   = 'DOCTOR_SAVE',
  POLICE_CHECK  = 'POLICE_CHECK',
}

export interface Player {
  id: string;
  name: string;
  role?: Role;
  status: PlayerStatus;
  isBot?: boolean;
  avatarSeed?: string;
  sessionToken?: string;
}

export interface NightAction {
  actorId: string;
  targetId: string;
  type: NightActionType;
}

export interface Vote {
  voterId: string;
  targetId: string;
}

export interface NightResult {
  mafiaTarget: string | null;
  doctorTarget: string | null;
  eliminatedPlayerId: string | null;
  policeResult?: {
    targetId: string;
    isMafia: boolean;
  };
}

export interface VoteResult {
  tally: Record<string, number>;
  eliminatedPlayerId: string | null;
  isTie: boolean;
  isRevote: boolean;
}

export interface GameState {
  phase: GamePhase;
  round: number;
  players: Player[];
  nightActions: NightAction[];
  votes: Vote[];
  nightResult: NightResult | null;
  voteResult: VoteResult | null;
  timer: number;
  winCondition: WinCondition;
  revoteRemaining: number;
}

export interface GameConfig {
  minPlayers: number;
  maxPlayers: number;
  dayDiscussionTimeSec: number;
  voteTimeSec: number;
  nightTimeSec: number;
  maxRevotes: number;
  roleDistribution: RoleDistribution | null;
}

export interface RoleDistribution {
  [Role.MAFIA]: number;
  [Role.DOCTOR]: number;
  [Role.POLICE]: number;
}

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

export type ClientAction =
  | { type: 'JOIN';            playerId: string; name: string }
  | { type: 'NIGHT_ACTION';    action: NightAction }
  | { type: 'VOTE';            vote: Vote }
  | { type: 'SYNC_REQUEST';    playerId: string };

export interface SessionInfo {
  sessionId: string;
  hostName: string;
  playerCount: number;
  maxPlayers: number;
  isGameStarted: boolean;
  rssi?: number;
}
