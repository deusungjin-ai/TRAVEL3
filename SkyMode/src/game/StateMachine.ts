import { GamePhase } from './types';

type TransitionCallback = () => void;

interface TransitionOptions {
  onEnter?: TransitionCallback;
  onExit?: TransitionCallback;
}

/**
 * 게임 페이즈 상태를 관리하는 유한 상태 머신 (FSM)
 */
export class StateMachine {
  private currentPhase: GamePhase;
  private callbacks: Map<GamePhase, TransitionOptions>;

  constructor(initialPhase: GamePhase = GamePhase.LOBBY) {
    this.currentPhase = initialPhase;
    this.callbacks = new Map();
  }

  /**
   * 특정 페이즈의 진입/이탈 콜백을 등록합니다.
   */
  public setCallbacks(phase: GamePhase, options: TransitionOptions): void {
    this.callbacks.set(phase, options);
  }

  /**
   * 다음 페이즈로 전환 가능한지 확인합니다.
   */
  public canTransition(nextPhase: GamePhase): boolean {
    switch (this.currentPhase) {
      case GamePhase.LOBBY:
        return nextPhase === GamePhase.ROLE_ASSIGN;
      case GamePhase.ROLE_ASSIGN:
        return nextPhase === GamePhase.NIGHT;
      case GamePhase.NIGHT:
        return nextPhase === GamePhase.DAY_DISCUSSION || nextPhase === GamePhase.END;
      case GamePhase.DAY_DISCUSSION:
        return nextPhase === GamePhase.VOTE || nextPhase === GamePhase.END;
      case GamePhase.VOTE:
        return nextPhase === GamePhase.RESULT || nextPhase === GamePhase.REVOTE || nextPhase === GamePhase.END;
      case GamePhase.REVOTE:
        return nextPhase === GamePhase.RESULT || nextPhase === GamePhase.END;
      case GamePhase.RESULT:
        return nextPhase === GamePhase.NIGHT || nextPhase === GamePhase.END;
      case GamePhase.END:
        return nextPhase === GamePhase.LOBBY;
      default:
        return false;
    }
  }

  /**
   * 페이즈 전환을 시도합니다.
   * 전환 성공 시 true를, 실패 시 false를 반환합니다.
   */
  public transition(nextPhase: GamePhase): boolean {
    if (!this.canTransition(nextPhase)) {
      return false;
    }

    const exitCallback = this.callbacks.get(this.currentPhase)?.onExit;
    if (exitCallback) {
      exitCallback();
    }

    this.currentPhase = nextPhase;

    const enterCallback = this.callbacks.get(this.currentPhase)?.onEnter;
    if (enterCallback) {
      enterCallback();
    }

    return true;
  }

  /**
   * 현재 페이즈를 반환합니다.
   */
  public getCurrentPhase(): GamePhase {
    return this.currentPhase;
  }

  /**
   * 상태 머신을 초기화(LOBBY)합니다.
   */
  public reset(): void {
    this.currentPhase = GamePhase.LOBBY;
  }
}
