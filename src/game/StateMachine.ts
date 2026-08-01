import { GamePhase } from './types';

type TransitionCallback = () => void;

interface TransitionOptions {
  onEnter?: TransitionCallback;
  onExit?: TransitionCallback;
}

export class StateMachine {
  private currentPhase: GamePhase;
  private callbacks: Map<GamePhase, TransitionOptions>;

  constructor(initialPhase: GamePhase = GamePhase.LOBBY) {
    this.currentPhase = initialPhase;
    this.callbacks = new Map();
  }

  public setCallbacks(phase: GamePhase, options: TransitionOptions): void {
    this.callbacks.set(phase, options);
  }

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

  public getCurrentPhase(): GamePhase {
    return this.currentPhase;
  }

  public reset(): void {
    this.currentPhase = GamePhase.LOBBY;
  }
}
