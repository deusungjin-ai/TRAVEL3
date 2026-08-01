import { useState, useEffect, useCallback, useRef } from 'react';
import { GameEngine } from '../game/GameEngine';
import { GameState, GamePhase, Player, PlayerStatus, Role, NightAction, Vote, WinCondition } from '../game/types';
import { DEFAULT_BOT_NAMES } from '../game/constants';
import { cockpitAudio } from '../audio/CockpitAudio';

export interface GameStoreState {
  engine: GameEngine;
  gameState: GameState;
  myPlayerId: string;
  myPlayerName: string;
  sessionCode: string;
  isHost: boolean;
  selectedNightTarget: string | null;
  selectedVoteTarget: string | null;
  policeScanResult: { targetId: string; isMafia: boolean } | null;
  logs: string[];
}

let globalEngineInstance: GameEngine | null = null;

export function getGlobalEngine(): GameEngine {
  if (!globalEngineInstance) {
    globalEngineInstance = new GameEngine();
  }
  return globalEngineInstance;
}

export function useGameStore() {
  const engineRef = useRef<GameEngine>(getGlobalEngine());
  const engine = engineRef.current;

  const [gameState, setGameState] = useState<GameState>(() => engine.getState());
  const [myPlayerId, setMyPlayerId] = useState<string>(() => {
    return localStorage.getItem('skymode_player_id') || `p_${Math.random().toString(36).substring(2, 9)}`;
  });
  const [myPlayerName, setMyPlayerName] = useState<string>(() => {
    return localStorage.getItem('skymode_player_name') || '기장 파이럿';
  });
  const [sessionCode, setSessionCode] = useState<string>('SKY-707');
  const [isHost, setIsHost] = useState<boolean>(true);
  const [selectedNightTarget, setSelectedNightTarget] = useState<string | null>(null);
  const [selectedVoteTarget, setSelectedVoteTarget] = useState<string | null>(null);
  const [policeScanResult, setPoliceScanResult] = useState<{ targetId: string; isMafia: boolean } | null>(null);
  const [logs, setLogs] = useState<string[]>(['[안내] SkyMode 항공 관제 시스템이 활성화되었습니다.']);

  // Local Storage Save
  useEffect(() => {
    localStorage.setItem('skymode_player_id', myPlayerId);
    localStorage.setItem('skymode_player_name', myPlayerName);
  }, [myPlayerId, myPlayerName]);

  // Subscribe to Engine Events
  useEffect(() => {
    const handleSync = (e: any) => {
      if (e.type === 'SYNC_STATE') {
        setGameState(e.state);
      } else if (e.type === 'PHASE_CHANGED') {
        cockpitAudio.playSeatbeltChime();
        setSelectedNightTarget(null);
        setSelectedVoteTarget(null);
        if (e.phase === GamePhase.NIGHT) {
          setPoliceScanResult(null);
          addLog(`[야간 비행] 제 ${e.round} 라운드 야간 무전 침묵 상태가 되었습니다.`);
        } else if (e.phase === GamePhase.DAY_DISCUSSION) {
          addLog(`[낮 토론] 제 ${e.round} 라운드 기장 브리핑이 시작되었습니다.`);
        } else if (e.phase === GamePhase.VOTE) {
          cockpitAudio.playEmergencyAlarm();
          addLog(`[긴급 투표] 비상 좌석벨트 착용 신호가 켜졌습니다. 투표를 시작하세요.`);
        }
      } else if (e.type === 'POLICE_RESULT') {
        if (myPlayerId) {
          cockpitAudio.playRadarPing();
          setPoliceScanResult({ targetId: e.targetId, isMafia: e.isMafia });
        }
      } else if (e.type === 'GAME_ENDED') {
        cockpitAudio.playEmergencyAlarm();
        if (e.winCondition === WinCondition.CITIZEN_WIN) {
          addLog('🏆 [비행 완료] 하이재커가 제압되었습니다! 승객 측의 승리입니다.');
        } else {
          addLog('⚠️ [비행 경보] 하이재커가 조종석을 점령했습니다! 마피아 측의 승리입니다.');
        }
      }
    };

    engine.on('all', handleSync);
    return () => {
      engine.removeListener('all', handleSync);
    };
  }, [engine, myPlayerId]);

  const addLog = useCallback((msg: string) => {
    setLogs(prev => [msg, ...prev.slice(0, 49)]);
  }, []);

  // Actions
  const createSession = useCallback((hostName: string) => {
    engine.resetGame();
    setMyPlayerName(hostName);
    setIsHost(true);
    const code = `SKY-${Math.floor(100 + Math.random() * 900)}`;
    setSessionCode(code);

    const hostPlayer: Player = {
      id: myPlayerId,
      name: hostName,
      status: PlayerStatus.ALIVE,
    };
    engine.addPlayer(hostPlayer);
    addLog(`[세션 생성] 비행 세션 (${code})이 개설되었습니다. 호스트: ${hostName}`);
  }, [engine, myPlayerId, addLog]);

  const addBotPlayers = useCallback((count: number = 4) => {
    const currentCount = engine.getState().players.length;
    let added = 0;
    for (let i = 0; i < count; i++) {
      if (currentCount + added >= 10) break;
      const botName = DEFAULT_BOT_NAMES[(currentCount + added) % DEFAULT_BOT_NAMES.length];
      const botPlayer: Player = {
        id: `bot_${Math.random().toString(36).substring(2, 8)}`,
        name: botName,
        status: PlayerStatus.ALIVE,
        isBot: true,
      };
      engine.addPlayer(botPlayer);
      added++;
    }
    if (added > 0) {
      addLog(`[인원 추가] AI 승객 ${added}명이 추가되었습니다.`);
    }
  }, [engine, addLog]);

  const removePlayer = useCallback((playerId: string) => {
    engine.removePlayer(playerId);
  }, [engine]);

  const startGame = useCallback(() => {
    const success = engine.startGame();
    if (success) {
      cockpitAudio.playSeatbeltChime();
      addLog('🛫 [이륙] 비행이 시작되었습니다! 역할 지침을 확인하세요.');
    }
    return success;
  }, [engine, addLog]);

  const submitNightAction = useCallback((action: NightAction) => {
    setSelectedNightTarget(action.targetId);
    engine.submitNightAction(action);
    cockpitAudio.playTick();
  }, [engine]);

  const submitVote = useCallback((vote: Vote) => {
    setSelectedVoteTarget(vote.targetId);
    engine.submitVote(vote);
    cockpitAudio.playTick();
  }, [engine]);

  const skipPhase = useCallback(() => {
    engine.skipToNextPhase();
  }, [engine]);

  const resetGame = useCallback(() => {
    engine.resetGame();
    addLog('[초기화] 게임이 대기실로 리셋되었습니다.');
  }, [engine, addLog]);

  const myPlayer = gameState.players.find(p => p.id === myPlayerId);

  return {
    engine,
    gameState,
    myPlayerId,
    myPlayerName,
    myPlayer,
    sessionCode,
    isHost,
    selectedNightTarget,
    selectedVoteTarget,
    policeScanResult,
    logs,
    setMyPlayerName,
    createSession,
    addBotPlayers,
    removePlayer,
    startGame,
    submitNightAction,
    submitVote,
    skipPhase,
    resetGame,
  };
}
