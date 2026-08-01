import { create } from 'zustand';
import { GameState, GamePhase, Player, Role, WinCondition, NightAction, Vote, SessionInfo, PlayerStatus } from '../game/types';
import { BleConnectionState } from '../ble/BleTypes';

interface GameStore {
  // State
  isHost: boolean;
  connectionStatus: BleConnectionState;
  connectedPlayers: Player[];
  gameState: GameState;
  myRole?: Role;
  myPlayerId: string;
  myName: string;
  sessionInfo: SessionInfo[];

  // Actions
  setIsHost: (isHost: boolean) => void;
  setConnectionStatus: (status: BleConnectionState) => void;
  setMyPlayerInfo: (id: string, name: string) => void;
  setPhase: (phase: GamePhase) => void;
  addPlayer: (player: Player) => void;
  removePlayer: (playerId: string) => void;
  submitVote: (vote: Vote) => void;
  submitNightAction: (action: NightAction) => void;
  setMyRole: (role: Role) => void;
  setTimer: (timer: number) => void;
  updateGameState: (state: Partial<GameState>) => void;
  addSessionInfo: (session: SessionInfo) => void;
  reset: () => void;

  // Derived getters
  getAlivePlayers: () => Player[];
  amIAlive: () => boolean;
}

const initialGameState: GameState = {
  phase: GamePhase.LOBBY,
  round: 1,
  players: [],
  nightActions: [],
  votes: [],
  nightResult: null,
  voteResult: null,
  timer: 0,
  winCondition: WinCondition.NONE,
  revoteRemaining: 1,
};

export const useGameStore = create<GameStore>((set, get) => ({
  isHost: false,
  connectionStatus: BleConnectionState.DISCONNECTED,
  connectedPlayers: [],
  gameState: { ...initialGameState },
  myPlayerId: '',
  myName: '',
  sessionInfo: [],

  setIsHost: (isHost) => set({ isHost }),
  setConnectionStatus: (connectionStatus) => set({ connectionStatus }),
  setMyPlayerInfo: (id, name) => set({ myPlayerId: id, myName: name }),
  setPhase: (phase) => set((state) => ({ gameState: { ...state.gameState, phase } })),
  addPlayer: (player) => set((state) => ({ connectedPlayers: [...state.connectedPlayers, player], gameState: { ...state.gameState, players: [...state.gameState.players, player] } })),
  removePlayer: (playerId) => set((state) => ({
    connectedPlayers: state.connectedPlayers.filter(p => p.id !== playerId),
    gameState: { ...state.gameState, players: state.gameState.players.map(p => p.id === playerId ? { ...p, status: PlayerStatus.DISCONNECTED } : p) }
  })),
  submitVote: (vote) => set((state) => ({ gameState: { ...state.gameState, votes: [...state.gameState.votes, vote] } })),
  submitNightAction: (action) => set((state) => ({ gameState: { ...state.gameState, nightActions: [...state.gameState.nightActions, action] } })),
  setMyRole: (myRole) => set({ myRole }),
  setTimer: (timer) => set((state) => ({ gameState: { ...state.gameState, timer } })),
  updateGameState: (newState) => set((state) => ({ gameState: { ...state.gameState, ...newState } })),
  addSessionInfo: (session) => set((state) => {
    const exists = state.sessionInfo.find(s => s.sessionId === session.sessionId);
    if (exists) return state;
    return { sessionInfo: [...state.sessionInfo, session] };
  }),
  reset: () => set({
    isHost: false,
    connectionStatus: BleConnectionState.DISCONNECTED,
    connectedPlayers: [],
    gameState: { ...initialGameState },
    myRole: undefined,
    myPlayerId: '',
    myName: '',
    sessionInfo: [],
  }),

  getAlivePlayers: () => get().gameState.players.filter(p => p.status === PlayerStatus.ALIVE),
  amIAlive: () => {
    const me = get().gameState.players.find(p => p.id === get().myPlayerId);
    return me?.status === PlayerStatus.ALIVE;
  }
}));
