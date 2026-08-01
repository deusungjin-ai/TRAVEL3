import React, { useState, useEffect, useRef, useCallback } from 'react';
import { FlightSchedule, Airport } from './types';
import airportsData from './data/airports.json';
import { HomeScreen } from './screens/HomeScreen';
import { FlightRouteSetupScreen } from './screens/FlightRouteSetupScreen';
import { LandmarkRadarScreen } from './screens/LandmarkRadarScreen';
import { LobbyScreen } from './screens/LobbyScreen';
import { BleRoomHubScreen } from './screens/BleRoomHubScreen';
import { RoleRevealScreen } from './screens/RoleRevealScreen';
import { NightScreen } from './screens/NightScreen';
import { DayScreen } from './screens/DayScreen';
import { VoteScreen } from './screens/VoteScreen';
import { ResultScreen } from './screens/ResultScreen';
import { CockpitHeader } from './components/CockpitHeader';
import { AviationBackground } from './components/AviationBackground';
import { estimateFlightDurationMs } from './flight/durationEstimate';
import { useGameStore } from './state/GameStore';
import { GamePhase, Player, PlayerStatus } from './game/types';
import { Home, Compass, Settings, ShieldCheck, HeartPulse } from 'lucide-react';
import { WellnessHubScreen } from './wellness/screens/WellnessHubScreen';
import { InstallAppBanner } from './components/InstallAppBanner';

import { BleHost } from './ble/BleHost';
import { BleClient } from './ble/BleClient';
import { RoomManager } from './room/RoomManager';
import { BleRoomSession, MsgType, JoinRejectReason, ChatMessage } from './ble/BleTypes';
import { useChatStore } from './state/useChatStore';

const airports: Airport[] = airportsData as Airport[];
const SCHEDULE_STORAGE_KEY = 'skymode_saved_flight_schedule';

export function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'radar' | 'wellness' | 'setup' | 'game'>('home');

  // BLE Services
  const bleHostRef = useRef<BleHost | null>(null);
  const bleClientRef = useRef<BleClient | null>(null);
  const roomManagerRef = useRef<RoomManager | null>(null);

  const [activeRoomSession, setActiveRoomSession] = useState<BleRoomSession | null>(null);
  const [joinErrorReason, setJoinErrorReason] = useState<JoinRejectReason | null>(null);

  const { addMessage, setChatHistory, clearMessages } = useChatStore();

  // Flight Route Schedule State with LocalStorage Persistence
  const [schedule, setScheduleState] = useState<FlightSchedule>(() => {
    try {
      const saved = localStorage.getItem(SCHEDULE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.origin && parsed.destination) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load saved flight schedule', e);
    }

    const origin = airports[0]; // ICN
    const destination = airports[2]; // NRT
    const totalDurationMs = estimateFlightDurationMs(
      origin.lat,
      origin.lng,
      destination.lat,
      destination.lng
    );

    return {
      id: 'default-flight',
      flightNumber: 'KE703',
      origin,
      destination,
      departureUtcMs: Date.now(),
      totalDurationMs,
      manualDeparture: true,
    };
  });

  const setSchedule = (newSchedule: FlightSchedule | ((prev: FlightSchedule) => FlightSchedule)) => {
    setScheduleState((prev) => {
      const next = typeof newSchedule === 'function' ? newSchedule(prev) : newSchedule;
      try {
        localStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(next));
      } catch (e) {
        console.error('Failed to persist flight schedule', e);
      }
      return next;
    });
  };

  // Route & Time Setup Completion State
  const [isRouteTimeSetupCompleted, setIsRouteTimeSetupCompleted] = useState<boolean>(() => {
    try {
      return localStorage.getItem('skymode_route_time_setup_done') === 'true';
    } catch {
      return false;
    }
  });

  const markSetupCompleted = () => {
    setIsRouteTimeSetupCompleted(true);
    try {
      localStorage.setItem('skymode_route_time_setup_done', 'true');
    } catch (e) {
      console.error('Failed to save setup state', e);
    }
  };

  const handleOpenRadarWithCheck = () => {
    if (!isRouteTimeSetupCompleted) {
      setActiveTab('setup');
    } else {
      setActiveTab('radar');
    }
  };

  // Game Engine Store
  const {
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
  } = useGameStore();

  // Initialize BLE Services
  useEffect(() => {
    if (!bleHostRef.current) {
      bleHostRef.current = new BleHost();
    }
    if (!bleClientRef.current) {
      bleClientRef.current = new BleClient(myPlayerId);
    }
    if (!roomManagerRef.current && bleHostRef.current) {
      roomManagerRef.current = new RoomManager(bleHostRef.current);
    }

    const roomManager = roomManagerRef.current;
    if (roomManager) {
      roomManager.setCallbacks({
        onPlayersUpdated: (updatedPlayers) => {
          engine.setPlayers(updatedPlayers);
        },
        onChatMessageReceived: (msg) => {
          addMessage(msg);
        },
      });
    }
  }, [myPlayerId, engine, addMessage]);

  // Client GATT Packet Event Handlers
  useEffect(() => {
    const bleClient = bleClientRef.current;
    if (!bleClient) return;

    // 1. JOIN_RESPONSE
    const handleJoinResponse = (payload: any) => {
      if (payload.success) {
        setJoinErrorReason(null);
        if (payload.assignedNickname) {
          setMyPlayerName(payload.assignedNickname);
        }
        setActiveTab('game');
      } else {
        setJoinErrorReason(payload.reason || JoinRejectReason.JOIN_REJECT_CODE);
      }
    };

    // 2. STATE_SYNC
    const handleStateSync = (payload: any) => {
      if (payload.players) {
        engine.setPlayers(payload.players);
      }
      if (payload.recentChatHistory) {
        setChatHistory(payload.recentChatHistory);
      }
    };

    // 3. CHAT_MESSAGE / DEAD_CHAT_MESSAGE
    const handleChatMessage = (msg: ChatMessage) => {
      addMessage(msg);
    };

    // 4. PLAYER_KICKED
    const handleKicked = (payload: any) => {
      alert('이 방에서 나가졌습니다 (강퇴됨).');
      resetGame();
      clearMessages();
      setActiveRoomSession(null);
      setActiveTab('home');
    };

    // 5. ROOM_CLOSED
    const handleRoomClosed = (payload: any) => {
      alert('방장이 방을 닫아 세션이 종료되었습니다.');
      resetGame();
      clearMessages();
      setActiveRoomSession(null);
      setActiveTab('home');
    };

    bleClient.on(MsgType.JOIN_RESPONSE, handleJoinResponse);
    bleClient.on(MsgType.STATE_SYNC, handleStateSync);
    bleClient.on(MsgType.CHAT_MESSAGE, handleChatMessage);
    bleClient.on(MsgType.DEAD_CHAT_MESSAGE, handleChatMessage);
    bleClient.on(MsgType.PLAYER_KICKED, handleKicked);
    bleClient.on(MsgType.ROOM_CLOSED, handleRoomClosed);

    return () => {
      bleClient.off(MsgType.JOIN_RESPONSE, handleJoinResponse);
      bleClient.off(MsgType.STATE_SYNC, handleStateSync);
      bleClient.off(MsgType.CHAT_MESSAGE, handleChatMessage);
      bleClient.off(MsgType.DEAD_CHAT_MESSAGE, handleChatMessage);
      bleClient.off(MsgType.PLAYER_KICKED, handleKicked);
      bleClient.off(MsgType.ROOM_CLOSED, handleRoomClosed);
    };
  }, [engine, setMyPlayerName, resetGame, clearMessages, addMessage, setChatHistory]);

  // Host: Create Room Action
  const handleHostCreateRoom = useCallback(
    (params: { roomName: string; maxPlayers: number; isPrivate: boolean; code?: string }) => {
      clearMessages();
      createSession(myPlayerName || '기장 파이럿');

      if (roomManagerRef.current) {
        const session = roomManagerRef.current.createRoom({
          hostId: myPlayerId,
          hostName: myPlayerName || '기장 파이럿',
          roomName: params.roomName,
          maxPlayers: params.maxPlayers,
          isPrivate: params.isPrivate,
          code: params.code,
        });

        setActiveRoomSession(session);
        setActiveTab('game');
      }
    },
    [createSession, myPlayerId, myPlayerName, clearMessages]
  );

  // Client: Join Room Action
  const handleClientJoinRoom = useCallback(
    (session: BleRoomSession, inputCode?: string) => {
      setJoinErrorReason(null);
      if (bleClientRef.current) {
        bleClientRef.current.connectToHost(session);
        setActiveRoomSession(session);

        // Send PLAYER_JOIN packet to host
        bleClientRef.current.sendToHost(MsgType.PLAYER_JOIN, {
          playerId: myPlayerId,
          nickname: myPlayerName || '승객',
          inputCode,
        });
      }
    },
    [myPlayerId, myPlayerName]
  );

  // Send Chat Message Action (Host vs Client)
  const handleSendChatMessage = useCallback(
    (text: string) => {
      if (!text.trim()) return;

      if (isHost && roomManagerRef.current) {
        // Host directly posts message
        const isDead = myPlayer?.status === PlayerStatus.DEAD;
        roomManagerRef.current.postChatMessage({
          senderId: myPlayerId,
          senderName: myPlayerName || '기장 파이럿',
          text: text.trim(),
          channel: isDead ? 'dead' : 'lobby',
        });
      } else if (bleClientRef.current) {
        // Client sends packet to Host
        const isDead = myPlayer?.status === PlayerStatus.DEAD;
        bleClientRef.current.sendToHost(
          isDead ? MsgType.DEAD_CHAT_MESSAGE : MsgType.CHAT_MESSAGE,
          {
            text: text.trim(),
          }
        );
      }
    },
    [isHost, myPlayerId, myPlayerName, myPlayer]
  );

  // Host: Start Game Action
  const handleStartGame = useCallback(() => {
    if (isHost && roomManagerRef.current) {
      roomManagerRef.current.lockRoomOnGameStart();
    }
    return startGame();
  }, [isHost, startGame]);

  // Host: Close Room Action
  const handleCloseRoom = useCallback(() => {
    if (isHost && roomManagerRef.current) {
      roomManagerRef.current.closeRoom();
    }
    resetGame();
    clearMessages();
    setActiveRoomSession(null);
    setActiveTab('home');
  }, [isHost, resetGame, clearMessages]);

  // Host: Kick Player Action
  const handleRemovePlayer = useCallback(
    (targetPlayerId: string) => {
      if (isHost && roomManagerRef.current) {
        roomManagerRef.current.kickPlayer(targetPlayerId);
      } else {
        removePlayer(targetPlayerId);
      }
    },
    [isHost, removePlayer]
  );

  // Client / Host Leave Room Action
  const handleLeaveRoom = useCallback(() => {
    resetGame();
    clearMessages();
    setActiveRoomSession(null);
  }, [resetGame, clearMessages]);

  const handleResetFlight = () => {
    setSchedule((prev) => ({
      ...prev,
      departureUtcMs: Date.now(),
    }));
  };

  const handleQuickStartBotGame = () => {
    clearMessages();
    createSession(myPlayerName || '기장 파이럿');
    addBotPlayers(5);
    startGame();
    setActiveTab('game');
  };

  const renderGameScreen = () => {
    switch (gameState.phase) {
      case GamePhase.LOBBY:
        if (!activeRoomSession) {
          return (
            <BleRoomHubScreen
              myPlayerId={myPlayerId}
              myPlayerName={myPlayerName}
              setMyPlayerName={setMyPlayerName}
              bleClient={bleClientRef.current}
              onCreateRoom={handleHostCreateRoom}
              onJoinRoom={handleClientJoinRoom}
              onQuickStartBotGame={handleQuickStartBotGame}
              joinErrorReason={joinErrorReason}
              clearJoinError={() => setJoinErrorReason(null)}
            />
          );
        }

        return (
          <LobbyScreen
            sessionCode={sessionCode}
            players={gameState.players}
            myPlayerId={myPlayerId}
            isHost={isHost}
            roomSession={activeRoomSession}
            onAddBots={addBotPlayers}
            onRemovePlayer={handleRemovePlayer}
            onStartGame={handleStartGame}
            onCloseRoom={handleCloseRoom}
            onLeaveRoom={handleLeaveRoom}
            onSendChatMessage={handleSendChatMessage}
          />
        );
      case GamePhase.ROLE_ASSIGN:
        return (
          <RoleRevealScreen
            role={myPlayer?.role}
            playerName={myPlayerName}
          />
        );
      case GamePhase.NIGHT:
        return (
          <NightScreen
            myPlayer={myPlayer}
            players={gameState.players}
            myPlayerId={myPlayerId}
            selectedNightTarget={selectedNightTarget}
            policeScanResult={policeScanResult}
            onSubmitAction={(targetId, actionType) =>
              submitNightAction({ actorId: myPlayerId, targetId, type: actionType })
            }
            onSkipPhase={skipPhase}
            isHost={isHost}
          />
        );
      case GamePhase.DAY_DISCUSSION:
        return (
          <DayScreen
            round={gameState.round}
            players={gameState.players}
            myPlayerId={myPlayerId}
            nightResult={gameState.nightResult}
            logs={logs}
            onSkipPhase={skipPhase}
            isHost={isHost}
          />
        );
      case GamePhase.VOTE:
      case GamePhase.REVOTE:
        return (
          <VoteScreen
            players={gameState.players}
            myPlayerId={myPlayerId}
            selectedVoteTarget={selectedVoteTarget}
            votesSubmitted={gameState.votes}
            onSubmitVote={(targetId) => submitVote({ voterId: myPlayerId, targetId })}
            onSkipPhase={skipPhase}
            isHost={isHost}
            isRevote={gameState.phase === GamePhase.REVOTE}
          />
        );
      case GamePhase.RESULT:
      case GamePhase.END:
        return (
          <ResultScreen
            phase={gameState.phase}
            players={gameState.players}
            myPlayerId={myPlayerId}
            voteResult={gameState.voteResult}
            winCondition={gameState.winCondition}
            onResetGame={() => {
              resetGame();
              clearMessages();
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#070D1B] text-slate-100 font-sans relative selection:bg-amber-400 selection:text-slate-950 overflow-x-hidden">
      {/* 1. Airplane Takeoff Background Wallpaper */}
      <AviationBackground isHomeView={activeTab === 'home'} />

      {/* 2. Top Cockpit Translucent Header */}
      <CockpitHeader
        sessionCode={schedule.flightNumber}
        phase={gameState.phase}
        round={gameState.round}
        timer={gameState.timer}
        onReset={() => {
          handleResetFlight();
          resetGame();
          clearMessages();
        }}
        onGoHome={() => setActiveTab('home')}
      />

      {/* PWA Mobile App Install Banner */}
      <InstallAppBanner />

      {/* 3. Main Container (Responsive Frame: Mobile, Tablet, Desktop) */}
      <main className="relative z-10 max-w-md md:max-w-3xl lg:max-w-5xl xl:max-w-6xl mx-auto px-3 sm:px-6 pt-3 pb-24 md:pb-28 space-y-4 md:min-h-[calc(100vh-110px)] flex flex-col justify-start">
        {/* View Switcher */}
        {activeTab === 'home' && (
          <HomeScreen
            schedule={schedule}
            myPlayerName={myPlayerName}
            setMyPlayerName={setMyPlayerName}
            onOpenRadar={handleOpenRadarWithCheck}
            onOpenWellness={() => setActiveTab('wellness')}
            onOpenSetup={() => setActiveTab('setup')}
            onOpenGame={() => setActiveTab('game')}
            onQuickStartBotGame={handleQuickStartBotGame}
            onOpenMultiplayerLobby={() => setActiveTab('game')}
            bleClient={bleClientRef.current}
            myPlayerId={myPlayerId}
            onCreateRoom={handleHostCreateRoom}
            onJoinRoom={handleClientJoinRoom}
            joinErrorReason={joinErrorReason}
            clearJoinError={() => setJoinErrorReason(null)}
          />
        )}

        {activeTab === 'radar' && (
          <LandmarkRadarScreen
            schedule={schedule}
            onBackToSetup={() => setActiveTab('setup')}
          />
        )}

        {activeTab === 'wellness' && (
          <WellnessHubScreen />
        )}

        {activeTab === 'setup' && (
          <FlightRouteSetupScreen
            currentSchedule={schedule}
            onUpdateSchedule={(newSched) => setSchedule(newSched)}
            onStartTracking={() => {
              markSetupCompleted();
              setActiveTab('radar');
            }}
          />
        )}

        {activeTab === 'game' && renderGameScreen()}
      </main>

      {/* 4. Fixed Mobile & Tablet Bottom Quick Control Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#070D1B]/95 backdrop-blur-xl border-t border-slate-800/80 px-3 py-2 shadow-2xl">
        <div className="max-w-md md:max-w-2xl lg:max-w-4xl xl:max-w-5xl mx-auto flex items-center justify-around gap-1 text-xs font-extrabold">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-0.5 transition-all cursor-pointer active:scale-95 whitespace-nowrap ${
              activeTab === 'home' ? 'text-amber-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Home className="w-4 h-4" />
            <span className="text-[10px]">홈</span>
          </button>

          <button
            onClick={handleOpenRadarWithCheck}
            className={`flex flex-col items-center gap-0.5 transition-all cursor-pointer active:scale-95 whitespace-nowrap ${
              activeTab === 'radar' ? 'text-amber-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span className="text-[10px]">레이더 지도</span>
          </button>

          <button
            onClick={() => setActiveTab('wellness')}
            className={`flex flex-col items-center gap-0.5 transition-all cursor-pointer active:scale-95 whitespace-nowrap ${
              activeTab === 'wellness' ? 'text-amber-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <HeartPulse className="w-4 h-4" />
            <span className="text-[10px]">기내 웰니스</span>
          </button>

          <button
            onClick={() => setActiveTab('setup')}
            className={`flex flex-col items-center gap-0.5 transition-all cursor-pointer active:scale-95 whitespace-nowrap ${
              activeTab === 'setup' ? 'text-amber-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span className="text-[10px]">노선 설정</span>
          </button>

          <button
            onClick={() => setActiveTab('game')}
            className={`flex flex-col items-center gap-0.5 transition-all cursor-pointer active:scale-95 whitespace-nowrap ${
              activeTab === 'game' ? 'text-amber-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span className="text-[10px]">기내 게임</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

export default App;
