import { GameEngine } from '../GameEngine';
import { GamePhase, NightActionType, Player, PlayerStatus, Role, WinCondition } from '../types';

jest.useFakeTimers();

describe('GameEngine', () => {
  let engine: GameEngine;

  const createPlayer = (id: string): Player => ({
    id, name: `Player ${id}`, status: PlayerStatus.ALIVE
  });

  beforeEach(() => {
    engine = new GameEngine({ nightTimeSec: 10, dayDiscussionTimeSec: 10, voteTimeSec: 10 });
  });

  it('기본 게임 흐름 및 승리 조건 확인 (시민 승리)', () => {
    // 1. 4명 참여
    ['1', '2', '3', '4'].forEach(id => engine.addPlayer(createPlayer(id)));
    
    // 강제 역할 할당을 위해 startGame 후 상태를 조작하거나, 
    // 이벤트 리스너를 통해 마피아를 찾음
    expect(engine.startGame()).toBe(true);
    let state = engine.getState();
    expect(state.phase).toBe(GamePhase.NIGHT);

    const mafia = state.players.find(p => p.role === Role.MAFIA)!;
    const citizens = state.players.filter(p => p.role !== Role.MAFIA);
    
    // 밤: 아무 행동도 안함 (타이머 패스)
    jest.advanceTimersByTime(10000);
    state = engine.getState();
    expect(state.phase).toBe(GamePhase.DAY_DISCUSSION);

    // 낮 토론 -> 투표
    jest.advanceTimersByTime(10000);
    state = engine.getState();
    expect(state.phase).toBe(GamePhase.VOTE);

    // 투표: 시민들이 마피아를 투표
    citizens.forEach(c => engine.submitVote({ voterId: c.id, targetId: mafia.id }));
    
    // 투표 종료
    jest.advanceTimersByTime(10000);
    state = engine.getState();
    
    // 마피아 사망 -> 시민 승리로 게임 끝
    expect(state.phase).toBe(GamePhase.END);
    expect(state.winCondition).toBe(WinCondition.CITIZEN_WIN);
  });

  it('마피아가 죽이고 마피아 승리 조건 도달 및 재투표 로직', () => {
    ['1', '2', '3', '4'].forEach(id => engine.addPlayer(createPlayer(id)));
    engine.startGame();
    let state = engine.getState();
    
    const mafia = state.players.find(p => p.role === Role.MAFIA)!;
    const citizens = state.players.filter(p => p.role !== Role.MAFIA);

    // 밤: 마피아가 시민 1명을 죽임
    engine.submitNightAction({
      actorId: mafia.id,
      targetId: citizens[0].id,
      type: NightActionType.MAFIA_KILL
    });

    jest.advanceTimersByTime(10000); // 밤 끝
    state = engine.getState();
    
    // 시민 1명 죽음
    expect(state.players.find(p => p.id === citizens[0].id)?.status).toBe(PlayerStatus.DEAD);
    
    // 현재 생존: 마피아1, 시민2 (총 3명) -> 아직 게임 안끝남
    expect(state.phase).toBe(GamePhase.DAY_DISCUSSION);
    jest.advanceTimersByTime(10000); // 토론 끝 -> 투표
    
    // 투표: 동률로 아무도 안죽음
    engine.submitVote({ voterId: mafia.id, targetId: citizens[1].id });
    engine.submitVote({ voterId: citizens[1].id, targetId: mafia.id });
    jest.advanceTimersByTime(10000); // 투표 끝 -> 재투표
    
    expect(engine.getState().phase).toBe(GamePhase.REVOTE);
    jest.advanceTimersByTime(10000); // 재투표 끝 -> 아무도 안죽음
    
    expect(engine.getState().phase).toBe(GamePhase.RESULT);
    jest.advanceTimersByTime(5000); // 결과 표시 후 밤으로
    
    expect(engine.getState().phase).toBe(GamePhase.NIGHT);
    
    // 두번째 밤: 마피아가 또 시민 죽임
    engine.submitNightAction({
      actorId: mafia.id,
      targetId: citizens[1].id,
      type: NightActionType.MAFIA_KILL
    });
    
    jest.advanceTimersByTime(10000); // 밤 끝
    
    // 시민 1명 또 죽음 -> 생존: 마피아1, 시민1 -> 마피아수 >= 시민수 -> 마피아 승리
    state = engine.getState();
    expect(state.phase).toBe(GamePhase.END);
    expect(state.winCondition).toBe(WinCondition.MAFIA_WIN);
  });
});
