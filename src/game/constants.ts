import { GameConfig, GamePhase, Role, RoleDistribution } from './types';

export const DEFAULT_GAME_CONFIG: GameConfig = {
  minPlayers: 4,
  maxPlayers: 10,
  dayDiscussionTimeSec: 60,   // 낮 토론 시간 (60초 - 웹 테스트 편의)
  voteTimeSec: 30,            // 투표 시간 (30초)
  nightTimeSec: 25,           // 밤 행동 시간 (25초)
  maxRevotes: 1,               // 재투표 1회
  roleDistribution: null,     // 인원수별 자동 결정
};

export const ROLE_TABLE: Record<number, RoleDistribution> = {
  1: { [Role.MAFIA]: 0, [Role.DOCTOR]: 0, [Role.POLICE]: 0 },
  2: { [Role.MAFIA]: 1, [Role.DOCTOR]: 0, [Role.POLICE]: 0 },
  3: { [Role.MAFIA]: 1, [Role.DOCTOR]: 0, [Role.POLICE]: 0 },
  4: { [Role.MAFIA]: 1, [Role.DOCTOR]: 0, [Role.POLICE]: 0 },
  5: { [Role.MAFIA]: 1, [Role.DOCTOR]: 1, [Role.POLICE]: 0 },
  6: { [Role.MAFIA]: 2, [Role.DOCTOR]: 1, [Role.POLICE]: 0 },
  7: { [Role.MAFIA]: 2, [Role.DOCTOR]: 1, [Role.POLICE]: 1 },
  8: { [Role.MAFIA]: 2, [Role.DOCTOR]: 1, [Role.POLICE]: 1 },
  9: { [Role.MAFIA]: 3, [Role.DOCTOR]: 1, [Role.POLICE]: 1 },
  10: { [Role.MAFIA]: 3, [Role.DOCTOR]: 1, [Role.POLICE]: 1 },
};

export const getRoleDistribution = (count: number): RoleDistribution => {
  const safeCount = Math.max(1, Math.min(count, 10));
  return ROLE_TABLE[safeCount] || { [Role.MAFIA]: 0, [Role.DOCTOR]: 0, [Role.POLICE]: 0 };
};

export const PHASE_CYCLE: GamePhase[] = [
  GamePhase.NIGHT,
  GamePhase.DAY_DISCUSSION,
  GamePhase.VOTE,
  GamePhase.RESULT,
];

export const PHASE_DISPLAY: Record<GamePhase, { label: string; iconName: string; title: string }> = {
  [GamePhase.LOBBY]:          { label: '대기실',       iconName: 'Plane', title: '탑승 준비 / 대기실' },
  [GamePhase.ROLE_ASSIGN]:    { label: '역할 배정',    iconName: 'Shield', title: '기밀 역할 부여' },
  [GamePhase.NIGHT]:          { label: '야간 비행',    iconName: 'Moon', title: '야간 무전 침묵' },
  [GamePhase.DAY_DISCUSSION]: { label: '낮 토론',      iconName: 'Sun', title: '기장 브리핑 & 토론' },
  [GamePhase.VOTE]:           { label: '긴급 투표',    iconName: 'Vote', title: '비상 좌석벨트 ON & 투표' },
  [GamePhase.REVOTE]:         { label: '재투표',       iconName: 'RotateCcw', title: '동률 재검토 투표' },
  [GamePhase.RESULT]:         { label: '결과 발표',    iconName: 'Megaphone', title: '투표 결과 및 비상 탈출' },
  [GamePhase.END]:            { label: '비행 종료',    iconName: 'Trophy', title: '최종 비행 브리핑' },
};

export const ROLE_DISPLAY: Record<Role, {
  label: string;
  codeName: string;
  iconName: string;
  color: string;
  bgColor: string;
  borderColor: string;
  description: string;
  ability: string;
}> = {
  [Role.CITIZEN]: {
    label: '승객',
    codeName: '승객 (Passenger)',
    iconName: 'User',
    color: '#0284c7',
    bgColor: 'rgba(2, 132, 199, 0.08)',
    borderColor: 'rgba(2, 132, 199, 0.25)',
    description: '안전한 비행을 위해 용의자를 추리하고 투표하세요.',
    ability: '낮 토론 및 긴급 투표권 보유',
  },
  [Role.MAFIA]: {
    label: '하이재커 (마피아)',
    codeName: '하이재커 (Hijacker)',
    iconName: 'Zap',
    color: '#e11d48',
    bgColor: 'rgba(225, 29, 72, 0.08)',
    borderColor: 'rgba(225, 29, 72, 0.25)',
    description: '조종석 점령을 노리는 침입자입니다. 정체를 숨기고 밤마다 대상을 지목하세요.',
    ability: '밤 행동: 승객 제거 지목',
  },
  [Role.DOCTOR]: {
    label: '항공 의무관 (의사)',
    codeName: '항공 의무관 (Flight Medic)',
    iconName: 'HeartPulse',
    color: '#059669',
    bgColor: 'rgba(5, 150, 105, 0.08)',
    borderColor: 'rgba(5, 150, 105, 0.25)',
    description: '응급 처치 키트를 사용하여 밤마다 한 명을 하이재커의 공격으로부터 보호합니다.',
    ability: '밤 행동: 응급 보호 대상 선택',
  },
  [Role.POLICE]: {
    label: '에어 마샬 (경찰)',
    codeName: '에어 마샬 (Air Marshal)',
    iconName: 'Search',
    color: '#d97706',
    bgColor: 'rgba(217, 119, 6, 0.08)',
    borderColor: 'rgba(217, 119, 6, 0.25)',
    description: '기내 보안관입니다. 밤마다 레이더 스캔으로 한 명의 하이재커 여부를 확인하세요.',
    ability: '밤 행동: 하이재커 여부 신원 스캔',
  },
};

export const DEFAULT_BOT_NAMES = [
  '캡틴 찰스 (가상승객)',
  '부기장 이단 (가상승객)',
  '관제사 소피아 (가상승객)',
  '정비사 루카스 (가상승객)',
  '승무원 클로이 (가상승객)',
  '승객 노아 (가상승객)',
  '승객 엠마 (가상승객)',
  '승객 올리버 (가상승객)',
];
