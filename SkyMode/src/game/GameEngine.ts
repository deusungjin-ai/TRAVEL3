import { EventEmitter } from 'events';
import { 
  GameConfig, GamePhase, GameState, NightAction, NightActionType, 
  NightResult, Player, PlayerStatus, Role, Vote, VoteResult, WinCondition, GameEvent 
} from './types';
import { DEFAULT_GAME_CONFIG } from './constants';
import { StateMachine } from './StateMachine';
import { RoleAssigner } from './RoleAssigner';
import { VoteCounter } from './VoteCounter';

/**
 * SkyMode 마피아 게임 호스트용 코어 엔진
 */
export class GameEngine extends EventEmitter {
  private state: GameState;
  private config: GameConfig;
  private fsm: StateMachine;
  private timerId: NodeJS.Timeout | null = null;

  constructor(config: Partial<GameConfig> = {}) {
    super();
    this.config = { ...DEFAULT_GAME_CONFIG, ...config };
    this.fsm = new StateMachine(GamePhase.LOBBY);
    this.state = this.getInitialState();
    this.setupFsmCallbacks();
  }

  private getInitialState(): GameState {
    return {
      phase: GamePhase.LOBBY,
      round: 0,
      players: [],
      nightActions: [],
      votes: [],
      nightResult: null,
      voteResult: null,
      timer: 0,
      winCondition: WinCondition.NONE,
      revoteRemaining: this.config.maxRevotes,
    };
  }

  private setupFsmCallbacks() {
    this.fsm.setCallbacks(GamePhase.NIGHT, {
      onEnter: () => {
        this.state.round += 1;
        this.state.nightActions = [];
        this.startTimer(this.config.nightTimeSec, () => this.resolveNight());
      },
    });

    this.fsm.setCallbacks(GamePhase.DAY_DISCUSSION, {
      onEnter: () => this.startTimer(this.config.dayDiscussionTimeSec, () => this.fsm.transition(GamePhase.VOTE)),
    });

    this.fsm.setCallbacks(GamePhase.VOTE, {
      onEnter: () => {
        this.state.votes = [];
        this.startTimer(this.config.voteTimeSec, () => this.resolveVote());
      },
    });

    this.fsm.setCallbacks(GamePhase.REVOTE, {
      onEnter: () => {
        this.state.votes = [];
        this.startTimer(this.config.voteTimeSec, () => this.resolveVote(true));
      },
    });
  }

  /** 외부로 이벤트 발행 (타입 안전성 확보) */
  public emitEvent(event: GameEvent): void {
    this.emit(event.type, event);
  }

  public getState(): GameState {
    return { ...this.state };
  }

  // --- 플레이어 관리 ---

  public addPlayer(player: Player): boolean {
    if (this.state.phase !== GamePhase.LOBBY) return false;
    if (this.state.players.length >= this.config.maxPlayers) return false;
    if (this.state.players.some(p => p.id === player.id)) return false;

    this.state.players.push(player);
    this.emitEvent({ type: 'PLAYER_JOINED', player });
    this.syncState();
    return true;
  }

  public removePlayer(playerId: string): void {
    if (this.state.phase === GamePhase.LOBBY) {
      this.state.players = this.state.players.filter(p => p.id !== playerId);
    } else {
      const player = this.state.players.find(p => p.id === playerId);
      if (player) {
        player.status = PlayerStatus.DISCONNECTED;
      }
    }
    this.emitEvent({ type: 'PLAYER_LEFT', playerId });
    this.syncState();
    this.checkWinCondition();
  }

  // --- 게임 진행 흐름 ---

  public startGame(): boolean {
    if (this.state.players.length < this.config.minPlayers) return false;
    if (!this.fsm.transition(GamePhase.ROLE_ASSIGN)) return false;
    
    this.state.phase = GamePhase.ROLE_ASSIGN;
    this.state.players = RoleAssigner.assignRoles(this.state.players, this.config.roleDistribution);
    this.state.players.forEach(p => {
      if (p.role) this.emitEvent({ type: 'ROLE_ASSIGNED', playerId: p.id, role: p.role });
    });
    
    this.syncState();
    this.fsm.transition(GamePhase.NIGHT);
    this.state.phase = GamePhase.NIGHT;
    this.emitPhaseChanged();
    return true;
  }

  public submitNightAction(action: NightAction): boolean {
    if (this.state.phase !== GamePhase.NIGHT) return false;
    
    // 유효성 검사
    const actor = this.state.players.find(p => p.id === action.actorId && p.status === PlayerStatus.ALIVE);
    if (!actor) return false;
    
    // 덮어쓰기 로직
    this.state.nightActions = this.state.nightActions.filter(a => a.actorId !== action.actorId);
    this.state.nightActions.push(action);
    return true;
  }

  public submitVote(vote: Vote): boolean {
    if (this.state.phase !== GamePhase.VOTE && this.state.phase !== GamePhase.REVOTE) return false;
    
    const voter = this.state.players.find(p => p.id === vote.voterId && p.status === PlayerStatus.ALIVE);
    const target = this.state.players.find(p => p.id === vote.targetId && p.status === PlayerStatus.ALIVE);
    if (!voter || !target || voter.id === target.id) return false;

    this.state.votes = this.state.votes.filter(v => v.voterId !== vote.voterId);
    this.state.votes.push(vote);
    return true;
  }

  // --- 밤/투표 결과 처리 ---

  private resolveNight(): void {
    const result: NightResult = {
      mafiaTarget: null,
      doctorTarget: null,
      eliminatedPlayerId: null,
    };

    const actions = this.state.nightActions;
    const mafiaKills = actions.filter(a => a.type === NightActionType.MAFIA_KILL);
    const doctorSaves = actions.filter(a => a.type === NightActionType.DOCTOR_SAVE);
    const policeChecks = actions.filter(a => a.type === NightActionType.POLICE_CHECK);

    // 마피아 타겟 설정 (마지막으로 제출된 것 기준 혹은 다수결, 여기선 1명 가정하여 첫번째 사용)
    if (mafiaKills.length > 0) result.mafiaTarget = mafiaKills[mafiaKills.length - 1].targetId;
    if (doctorSaves.length > 0) result.doctorTarget = doctorSaves[doctorSaves.length - 1].targetId;

    if (result.mafiaTarget && result.mafiaTarget !== result.doctorTarget) {
      result.eliminatedPlayerId = result.mafiaTarget;
      this.killPlayer(result.eliminatedPlayerId);
    }

    policeChecks.forEach(check => {
      const target = this.state.players.find(p => p.id === check.targetId);
      if (target) {
        this.emitEvent({
          type: 'POLICE_RESULT',
          targetId: target.id,
          isMafia: target.role === Role.MAFIA,
        });
      }
    });

    this.state.nightResult = result;
    this.emitEvent({ type: 'NIGHT_RESULT', result });
    
    if (this.checkWinCondition()) return;

    this.fsm.transition(GamePhase.DAY_DISCUSSION);
    this.state.phase = GamePhase.DAY_DISCUSSION;
    this.emitPhaseChanged();
  }

  private resolveVote(isRevote: boolean = false): void {
    const result = VoteCounter.countVotes(this.state.votes, this.state.players, isRevote);
    this.state.voteResult = result;
    this.emitEvent({ type: 'VOTE_RESULT', result });

    if (!result.isTie && result.eliminatedPlayerId) {
      this.killPlayer(result.eliminatedPlayerId);
      this.state.revoteRemaining = this.config.maxRevotes; // 재투표 횟수 초기화
    }

    if (this.checkWinCondition()) return;

    if (result.isTie && this.state.revoteRemaining > 0) {
      this.state.revoteRemaining -= 1;
      this.fsm.transition(GamePhase.REVOTE);
      this.state.phase = GamePhase.REVOTE;
    } else {
      this.state.revoteRemaining = this.config.maxRevotes;
      this.fsm.transition(GamePhase.RESULT);
      this.state.phase = GamePhase.RESULT;
      
      // 결과 확인 후 밤으로 넘어감
      setTimeout(() => {
        if (this.fsm.getCurrentPhase() === GamePhase.RESULT) {
          this.fsm.transition(GamePhase.NIGHT);
          this.state.phase = GamePhase.NIGHT;
          this.emitPhaseChanged();
        }
      }, 5000); // 결과 표시 시간 5초
    }
    
    this.emitPhaseChanged();
  }

  // --- 유틸 및 타이머 ---

  private killPlayer(playerId: string) {
    const p = this.state.players.find(p => p.id === playerId);
    if (p) p.status = PlayerStatus.DEAD;
  }

  private checkWinCondition(): boolean {
    const alive = this.state.players.filter(p => p.status === PlayerStatus.ALIVE);
    const mafiaCount = alive.filter(p => p.role === Role.MAFIA).length;
    const citizenCount = alive.length - mafiaCount;

    let win = WinCondition.NONE;
    if (mafiaCount >= citizenCount) win = WinCondition.MAFIA_WIN;
    else if (mafiaCount === 0) win = WinCondition.CITIZEN_WIN;

    if (win !== WinCondition.NONE) {
      this.state.winCondition = win;
      this.fsm.transition(GamePhase.END);
      this.state.phase = GamePhase.END;
      this.emitEvent({ type: 'GAME_ENDED', winCondition: win, players: this.state.players });
      this.syncState();
      this.stopTimer();
      return true;
    }
    return false;
  }

  private startTimer(duration: number, onComplete: () => void) {
    this.stopTimer();
    this.state.timer = duration;
    this.syncState();

    this.timerId = setInterval(() => {
      this.state.timer -= 1;
      this.emitEvent({ type: 'TIMER_TICK', remaining: this.state.timer });
      
      if (this.state.timer <= 0) {
        this.stopTimer();
        onComplete();
      }
    }, 1000);
  }

  private stopTimer() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private emitPhaseChanged() {
    this.emitEvent({ type: 'PHASE_CHANGED', phase: this.state.phase, round: this.state.round });
    this.syncState();
  }

  private syncState() {
    this.emitEvent({ type: 'SYNC_STATE', state: this.getState() });
  }
}
