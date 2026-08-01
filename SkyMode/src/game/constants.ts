/**
 * SkyMode 마피아 게임 — 상수 및 기본 설정
 */

import { GameConfig, GamePhase, Role, RoleDistribution } from './types';

// ─── 기본 게임 설정 ────────────────────────────────────────

export const DEFAULT_GAME_CONFIG: GameConfig = {
  minPlayers: 4,
  maxPlayers: 10,
  dayDiscussionTimeSec: 180,   // 3분
  voteTimeSec: 60,             // 1분
  nightTimeSec: 30,            // 30초
  maxRevotes: 1,               // 재투표 1회
  roleDistribution: null,     // 인원수별 자동 결정
};

// ─── 인원수별 역할 비율 테이블 ─────────────────────────────

/**
 * 인원수 → 역할 배분
 * CITIZEN은 총 인원에서 나머지로 자동 계산
 */
export const ROLE_TABLE: Record<number, RoleDistribution> = {
  4: { [Role.MAFIA]: 1, [Role.DOCTOR]: 0, [Role.POLICE]: 0 },
  5: { [Role.MAFIA]: 1, [Role.DOCTOR]: 1, [Role.POLICE]: 0 },
  6: { [Role.MAFIA]: 2, [Role.DOCTOR]: 1, [Role.POLICE]: 0 },
  7: { [Role.MAFIA]: 2, [Role.DOCTOR]: 1, [Role.POLICE]: 1 },
  8: { [Role.MAFIA]: 2, [Role.DOCTOR]: 1, [Role.POLICE]: 1 },
  9: { [Role.MAFIA]: 3, [Role.DOCTOR]: 1, [Role.POLICE]: 1 },
  10: { [Role.MAFIA]: 3, [Role.DOCTOR]: 1, [Role.POLICE]: 1 },
};

// ─── 페이즈 전환 순서 ─────────────────────────────────────

/** 정상 라운드 사이클 */
export const PHASE_CYCLE: GamePhase[] = [
  GamePhase.NIGHT,
  GamePhase.DAY_DISCUSSION,
  GamePhase.VOTE,
  GamePhase.RESULT,
];

// ─── 페이즈별 표시 정보 ───────────────────────────────────

export const PHASE_DISPLAY: Record<GamePhase, { label: string; emoji: string }> = {
  [GamePhase.LOBBY]:          { label: '대기실',       emoji: '🛫' },
  [GamePhase.ROLE_ASSIGN]:    { label: '역할 배정',    emoji: '🃏' },
  [GamePhase.NIGHT]:          { label: '밤',           emoji: '🌙' },
  [GamePhase.DAY_DISCUSSION]: { label: '낮 토론',      emoji: '☀️' },
  [GamePhase.VOTE]:           { label: '투표',         emoji: '🗳️' },
  [GamePhase.REVOTE]:         { label: '재투표',       emoji: '🔄' },
  [GamePhase.RESULT]:         { label: '결과',         emoji: '📢' },
  [GamePhase.END]:            { label: '게임 종료',    emoji: '🏆' },
};

// ─── 역할별 표시 정보 ─────────────────────────────────────

export const ROLE_DISPLAY: Record<Role, {
  label: string;
  emoji: string;
  color: string;
  description: string;
}> = {
  [Role.CITIZEN]: {
    label: '시민',
    emoji: '👤',
    color: '#4A90D9',
    description: '토론과 투표로 마피아를 찾아내세요.',
  },
  [Role.MAFIA]: {
    label: '마피아',
    emoji: '🔪',
    color: '#E74C3C',
    description: '밤마다 한 명을 제거하세요. 들키지 마세요.',
  },
  [Role.DOCTOR]: {
    label: '의사',
    emoji: '💉',
    color: '#2ECC71',
    description: '밤마다 한 명을 보호할 수 있습니다.',
  },
  [Role.POLICE]: {
    label: '경찰',
    emoji: '🔍',
    color: '#F1C40F',
    description: '밤마다 한 명의 정체를 조사할 수 있습니다.',
  },
};

// ─── 연결 관련 상수 ───────────────────────────────────────

/** Client 연결 끊김 후 이탈 처리까지 유예 시간 (ms) */
export const DISCONNECT_GRACE_PERIOD_MS = 30_000;

/** 자동 재연결 시도 간격 (ms) */
export const RECONNECT_INTERVAL_MS = 3_000;

/** 최대 재연결 시도 횟수 */
export const MAX_RECONNECT_ATTEMPTS = 10;

// ─── 타이머 관련 상수 ─────────────────────────────────────

/** 타이머 갱신 주기 (ms) */
export const TIMER_TICK_INTERVAL_MS = 1_000;

/** 타이머 BLE 동기화 주기 (ms, 배터리 절약을 위해 5초 간격) */
export const TIMER_SYNC_INTERVAL_MS = 5_000;
