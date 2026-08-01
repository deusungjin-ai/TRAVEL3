import { GamePhase } from '../types';
import { StateMachine } from '../StateMachine';

describe('StateMachine', () => {
  let fsm: StateMachine;

  beforeEach(() => {
    fsm = new StateMachine();
  });

  it('초기 상태는 LOBBY여야 합니다', () => {
    expect(fsm.getCurrentPhase()).toBe(GamePhase.LOBBY);
  });

  it('LOBBY -> ROLE_ASSIGN 전환 성공', () => {
    expect(fsm.canTransition(GamePhase.ROLE_ASSIGN)).toBe(true);
    expect(fsm.transition(GamePhase.ROLE_ASSIGN)).toBe(true);
    expect(fsm.getCurrentPhase()).toBe(GamePhase.ROLE_ASSIGN);
  });

  it('LOBBY -> NIGHT 전환 실패 (유효하지 않은 전환)', () => {
    expect(fsm.canTransition(GamePhase.NIGHT)).toBe(false);
    expect(fsm.transition(GamePhase.NIGHT)).toBe(false);
    expect(fsm.getCurrentPhase()).toBe(GamePhase.LOBBY);
  });

  it('올바른 사이클 순서대로 전환되어야 합니다', () => {
    fsm.transition(GamePhase.ROLE_ASSIGN);
    fsm.transition(GamePhase.NIGHT);
    fsm.transition(GamePhase.DAY_DISCUSSION);
    fsm.transition(GamePhase.VOTE);
    fsm.transition(GamePhase.RESULT);
    fsm.transition(GamePhase.NIGHT);
    
    expect(fsm.getCurrentPhase()).toBe(GamePhase.NIGHT);
  });

  it('VOTE -> REVOTE -> RESULT 전환 성공', () => {
    fsm = new StateMachine(GamePhase.VOTE);
    expect(fsm.transition(GamePhase.REVOTE)).toBe(true);
    expect(fsm.transition(GamePhase.RESULT)).toBe(true);
    expect(fsm.getCurrentPhase()).toBe(GamePhase.RESULT);
  });

  it('콜백이 제대로 호출되어야 합니다', () => {
    const onEnterNight = jest.fn();
    const onExitLobby = jest.fn();

    fsm.setCallbacks(GamePhase.NIGHT, { onEnter: onEnterNight });
    fsm.setCallbacks(GamePhase.LOBBY, { onExit: onExitLobby });

    fsm.transition(GamePhase.ROLE_ASSIGN);
    expect(onExitLobby).toHaveBeenCalledTimes(1);
    expect(onEnterNight).toHaveBeenCalledTimes(0);

    fsm.transition(GamePhase.NIGHT);
    expect(onEnterNight).toHaveBeenCalledTimes(1);
  });
});
