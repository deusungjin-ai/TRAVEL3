/**
 * SkyMode Flight Lobby Screen
 * Clean Modern Startup Design - Pure Black & White Minimalist Theme
 */

import React from 'react';
import { Plane, Users, Bot, Play, ShieldCheck, Search, LogOut, Radio, Armchair } from 'lucide-react';
import { Player } from '../game/types';
import { ROLE_TABLE, getRoleDistribution } from '../game/constants';
import { ParticipantRow } from '../components/ParticipantRow';
import { RoomCodeDisplay } from '../components/RoomCodeDisplay';
import { ChatPanel } from '../components/ChatPanel';
import { useChatStore } from '../state/useChatStore';
import { BleRoomSession } from '../ble/BleTypes';

interface LobbyScreenProps {
  sessionCode: string;
  players: Player[];
  myPlayerId: string;
  isHost: boolean;
  roomSession?: BleRoomSession | null;
  onRemovePlayer: (playerId: string) => void;
  onStartGame: () => void;
  onCloseRoom?: () => void;
  onLeaveRoom?: () => void;
  onSendChatMessage?: (text: string) => void;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  sessionCode,
  players,
  myPlayerId,
  isHost,
  roomSession,
  onRemovePlayer,
  onStartGame,
  onCloseRoom,
  onLeaveRoom,
  onSendChatMessage,
}) => {
  const { messages, inputDraft, setInputDraft, activeChannel } = useChatStore();
  const playerCount = players.length;
  const maxPlayers = roomSession?.maxPlayers || 8;
  const canStart = playerCount >= 4 && playerCount <= maxPlayers;

  const roleConfig = getRoleDistribution(playerCount);
  const mafiaCount = roleConfig.MAFIA || 0;
  const doctorCount = roleConfig.DOCTOR || 0;
  const policeCount = roleConfig.POLICE || 0;
  const citizenCount = Math.max(0, playerCount - (mafiaCount + doctorCount + policeCount));

  const handleSend = () => {
    if (!inputDraft.trim()) return;
    if (onSendChatMessage) {
      onSendChatMessage(inputDraft.trim());
      setInputDraft('');
    }
  };

  return (
    <div className="w-full max-w-xl md:max-w-2xl lg:max-w-4xl mx-auto space-y-4 font-sans text-white min-w-0">
      {/* 1. ROOM STATUS & HOST CONTROLS */}
      <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl space-y-4 shadow-2xl">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white text-black flex items-center justify-center shrink-0 font-bold">
              <Plane className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-zinc-400 uppercase font-bold">
                  방 코드 #{sessionCode}
                </span>
                <span className="w-2 h-2 rounded-full bg-white animate-ping inline-block" />
              </div>
              <h2 className="text-base font-extrabold text-white tracking-tight">
                {roomSession?.roomName || '마피아 게임 대기실'}
              </h2>
            </div>
          </div>

          <span className="text-xs font-bold text-white bg-black px-2.5 py-1 rounded-lg border border-zinc-800 font-mono">
            {playerCount} / {maxPlayers} 명
          </span>
        </div>

        {/* Start Game Action */}
        {isHost ? (
          <div className="space-y-2 pt-2 border-t border-zinc-800">
            <div className="flex gap-2">
              <button
                onClick={onStartGame}
                disabled={!canStart}
                className={`flex-1 py-3.5 rounded-xl font-extrabold text-sm tracking-wide flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg ${
                  canStart
                    ? 'bg-white hover:bg-zinc-200 text-black active:scale-98'
                    : 'bg-zinc-800 text-zinc-500 border border-zinc-800 cursor-not-allowed'
                }`}
              >
                <Play className="w-4 h-4 fill-current stroke-none" />
                <span>{canStart ? '게임 시작' : `최소 4명 필요 (${playerCount}/${maxPlayers})`}</span>
              </button>

              {onCloseRoom && (
                <button
                  onClick={onCloseRoom}
                  className="px-3.5 py-3.5 rounded-xl bg-black hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white font-bold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer shrink-0"
                  title="방 종료"
                >
                  <LogOut className="w-4 h-4 text-zinc-400" />
                  <span className="hidden sm:inline">방 종료</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="pt-2 border-t border-zinc-800 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-zinc-400 flex items-center gap-2">
              <Radio className="w-4 h-4 text-white animate-pulse" />
              <span>방장이 마피아 게임을 시작하기를 기다리는 중입니다...</span>
            </span>
            {onLeaveRoom && (
              <button
                onClick={onLeaveRoom}
                className="px-3 py-1.5 rounded-lg bg-black hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>나가기</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* 2. PRIVATE ACCESS PIN CODE */}
      {roomSession?.isPrivate && roomSession?.code && (
        <RoomCodeDisplay code={roomSession.code} />
      )}

      {/* 3. PASSENGER LIST */}
      <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl space-y-3 shadow-2xl">
        <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
          {/* Passenger List Header */}
          <div className="flex items-center gap-2">
            <Armchair className="w-4 h-4 text-white" />
            <h3 className="text-xs font-bold text-white">
              참여 플레이어 목록 ({playerCount}/{maxPlayers})
            </h3>
          </div>
        </div>

        <div className="space-y-2">
          {players.map((player) => (
            <ParticipantRow
              key={player.id}
              player={player}
              isHostPlayer={roomSession ? player.id === roomSession.hostId : false}
              isMe={player.id === myPlayerId}
              canManage={isHost}
              onKickPlayer={onRemovePlayer}
            />
          ))}
        </div>
      </div>

      {/* 4. ROLE SUMMARY CARD */}
      <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 text-xs space-y-2.5 shadow-xl">
        <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
          <div className="flex items-center gap-2 text-white font-bold">
            <ShieldCheck className="w-4 h-4 text-white" />
            <span>기내 직업 구성</span>
          </div>
          <span className="text-[10px] text-zinc-500 font-mono">자동 매칭</span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          <div className="p-2 rounded-xl bg-black border border-zinc-800 text-zinc-300 font-medium space-y-0.5 text-center">
            <span className="text-[10px] text-zinc-400 block font-semibold">하이재커</span>
            <span className="font-mono text-xs text-white font-bold">{mafiaCount}명</span>
          </div>

          <div className="p-2 rounded-xl bg-black border border-zinc-800 text-zinc-300 font-medium space-y-0.5 text-center">
            <span className="text-[10px] text-zinc-400 block font-semibold">의무관</span>
            <span className="font-mono text-xs text-white font-bold">{doctorCount}명</span>
          </div>

          <div className="p-2 rounded-xl bg-black border border-zinc-800 text-zinc-300 font-medium space-y-0.5 text-center">
            <span className="text-[10px] text-zinc-400 block font-semibold">에어마샬</span>
            <span className="font-mono text-xs text-white font-bold">{policeCount}명</span>
          </div>

          <div className="p-2 rounded-xl bg-black border border-zinc-800 text-zinc-300 font-medium space-y-0.5 text-center">
            <span className="text-[10px] text-zinc-400 block font-semibold">일반 승객</span>
            <span className="font-mono text-xs text-white font-bold">{citizenCount}명</span>
          </div>
        </div>
      </div>

      {/* 5. LIVE RADIO CHAT PANEL */}
      <div>
        <ChatPanel
          messages={messages}
          myPlayerId={myPlayerId}
          inputDraft={inputDraft}
          onInputChange={setInputDraft}
          onSendMessage={handleSend}
          activeChannel={activeChannel}
        />
      </div>
    </div>
  );
};
