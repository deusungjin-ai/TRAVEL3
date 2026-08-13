/**
 * SkyMode Participant Row Component
 * Clean Startup UI - Crisp Monochrome badges & clean indicators
 */

import React, { useState } from 'react';
import { Crown, Wifi, UserX, Bot, Armchair } from 'lucide-react';
import { Player } from '../game/types';

interface ParticipantRowProps {
  player: Player;
  isHostPlayer: boolean;
  isMe: boolean;
  canManage: boolean;
  onKickPlayer?: (playerId: string) => void;
  rssi?: number;
}

export const ParticipantRow: React.FC<ParticipantRowProps> = ({
  player,
  isHostPlayer,
  isMe,
  canManage,
  onKickPlayer,
  rssi = -55,
}) => {
  const [showKickConfirm, setShowKickConfirm] = useState(false);

  const getSignalMeta = (val: number) => {
    if (val >= -60) return { label: '우수', color: 'text-white' };
    if (val >= -75) return { label: '양호', color: 'text-zinc-300' };
    return { label: '약함', color: 'text-zinc-500' };
  };

  const signal = getSignalMeta(rssi);

  return (
    <div className="bg-black border border-zinc-800 hover:border-zinc-700 p-2.5 sm:p-3 rounded-xl flex items-center justify-between transition-colors">
      <div className="flex items-center gap-3">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 border ${
            isHostPlayer
              ? 'bg-white text-black border-white'
              : player.isBot
              ? 'bg-zinc-900 text-zinc-500 border-zinc-800'
              : 'bg-zinc-900 text-zinc-300 border-zinc-800'
          }`}
        >
          {player.isBot ? (
            <Armchair className="w-4 h-4 text-zinc-400" />
          ) : isHostPlayer ? (
            <Crown className="w-4 h-4 text-black" />
          ) : (
            <Armchair className="w-4 h-4 text-zinc-400" />
          )}
        </div>

        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-white">
              {player.name}
            </span>

            {isHostPlayer && (
              <span className="px-1.5 py-0.2 bg-white text-black border border-white text-[10px] font-extrabold rounded flex items-center gap-1">
                방장
              </span>
            )}

            {isMe && (
              <span className="px-1.5 py-0.2 bg-zinc-800 text-zinc-200 border border-zinc-700 text-[10px] font-bold rounded">
                나
              </span>
            )}

            {player.isBot && (
              <span className="px-1.5 py-0.2 bg-zinc-900 text-zinc-400 border border-zinc-800 text-[10px] font-bold rounded">
                가상 승객
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] font-mono text-zinc-400 flex items-center gap-1">
              <Wifi className={`w-3 h-3 ${signal.color}`} />
              <span>신호 {signal.label} ({rssi} dBm)</span>
            </span>
          </div>
        </div>
      </div>

      {canManage && !isHostPlayer && (
        <div className="relative">
          <button
            onClick={() => setShowKickConfirm(true)}
            className="px-2 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
            title="강제 퇴장"
          >
            <UserX className="w-3.5 h-3.5" />
            <span>강퇴</span>
          </button>

          {showKickConfirm && (
            <div className="absolute right-0 top-0 z-20 bg-zinc-900 border border-zinc-700 p-2 rounded-xl shadow-xl flex items-center gap-2 whitespace-nowrap">
              <span className="text-[11px] text-white font-medium">강퇴할까요?</span>
              <button
                onClick={() => {
                  if (onKickPlayer) onKickPlayer(player.id);
                  setShowKickConfirm(false);
                }}
                className="px-2 py-0.5 rounded bg-white text-black font-extrabold text-[10px] cursor-pointer"
              >
                확인
              </button>
              <button
                onClick={() => setShowKickConfirm(false)}
                className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 font-medium text-[10px] cursor-pointer"
              >
                취소
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
