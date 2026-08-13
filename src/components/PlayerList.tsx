import React, { useState } from 'react';
import { User, Skull, CheckCircle2, Bot, Zap, HeartPulse, Search, Vote, Crosshair, Armchair, LayoutGrid, Compass } from 'lucide-react';
import { Player, PlayerStatus, Role } from '../game/types';
import { ROLE_DISPLAY } from '../game/constants';

interface PlayerListProps {
  players: Player[];
  myPlayerId: string;
  myRole?: Role;
  selectedTargetId?: string | null;
  onSelectTarget?: (targetId: string) => void;
  actionType?: 'VOTE' | 'NIGHT_KILL' | 'NIGHT_SAVE' | 'NIGHT_CHECK' | 'NONE';
  votesTally?: Record<string, number>;
  showRoles?: boolean;
}

export const PlayerList: React.FC<PlayerListProps> = ({
  players,
  myPlayerId,
  myRole,
  selectedTargetId,
  onSelectTarget,
  actionType = 'NONE',
  votesTally,
  showRoles = false,
}) => {
  const [viewMode, setViewMode] = useState<'cabin' | 'grid'>('cabin');

  const getRoleIcon = (iconName?: string) => {
    switch (iconName) {
      case 'Zap': return <Zap className="w-4 h-4 text-white" />;
      case 'HeartPulse': return <HeartPulse className="w-4 h-4 text-zinc-300" />;
      case 'Search': return <Search className="w-4 h-4 text-zinc-300" />;
      default: return <User className="w-4 h-4 text-zinc-300" />;
    }
  };

  return (
    <div className="space-y-2.5 w-full">
      {/* View Switcher Header Bar */}
      <div className="flex items-center justify-between px-1 text-xs">
        <span className="text-[11px] font-mono font-bold text-zinc-400 flex items-center gap-1">
          <Armchair className="w-3.5 h-3.5 text-white" />
          <span>PASSENGER MANIFEST ({players.filter(p => p.status === PlayerStatus.ALIVE).length}/{players.length} SURVIVED)</span>
        </span>

        <div className="flex items-center gap-1 bg-black p-1 rounded-xl border border-zinc-800">
          <button
            type="button"
            onClick={() => setViewMode('cabin')}
            className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition-all cursor-pointer ${
              viewMode === 'cabin'
                ? 'bg-white text-black shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Compass className="w-3 h-3" />
            <span>기내 좌석 배치</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition-all cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-white text-black shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <LayoutGrid className="w-3 h-3" />
            <span>목록 카드</span>
          </button>
        </div>
      </div>

      {/* CABIN SEAT LAYOUT VIEW */}
      {viewMode === 'cabin' && (
        <div className="bg-black border-2 border-zinc-800 rounded-3xl p-3.5 sm:p-4 shadow-2xl relative overflow-hidden space-y-3">
          {/* Airplane Nose HUD */}
          <div className="text-center pb-2 border-b border-zinc-800 relative">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[10px] font-mono font-bold text-white">
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              <span>COCKPIT / FRONT NOSE</span>
            </div>
            <div className="text-[9px] text-zinc-500 font-mono mt-0.5 uppercase tracking-widest">
              AISLE CABIN SEATING RADAR
            </div>
          </div>

          {/* Seat Grid Layout (2-Column rows with center Aisle) */}
          <div className="space-y-2.5">
            {players.map((player, idx) => {
              const isMe = player.id === myPlayerId;
              const isAlive = player.status === PlayerStatus.ALIVE;
              const isSelected = selectedTargetId === player.id;
              const voteCount = votesTally ? votesTally[player.id] || 0 : 0;

              const canSelect = onSelectTarget && isAlive && (
                actionType === 'VOTE' ? !isMe : 
                actionType === 'NIGHT_KILL' ? (!isMe || myRole === Role.MAFIA) :
                actionType === 'NIGHT_SAVE' ? true :
                actionType === 'NIGHT_CHECK' ? !isMe : false
              );

              const playerRoleInfo = (showRoles || isMe) && player.role ? ROLE_DISPLAY[player.role] : null;
              const rowNum = Math.floor(idx / 2) + 1;
              const seatSide = idx % 2 === 0 ? 'A (창가)' : 'B (통로)';
              const seatLabel = `${rowNum}0${idx % 2 === 0 ? 'A' : 'B'}`;

              return (
                <div
                  key={player.id}
                  onClick={() => canSelect && onSelectTarget && onSelectTarget(player.id)}
                  className={`relative rounded-2xl p-3 border-2 transition-all duration-200 select-none flex items-center justify-between gap-3 ${
                    !isAlive
                      ? 'bg-zinc-950/60 border-zinc-800 opacity-50'
                      : isSelected
                      ? 'bg-zinc-800 border-white ring-2 ring-white/50 shadow-2xl scale-[1.01]'
                      : canSelect
                      ? 'bg-zinc-900 border-zinc-800 active:scale-[0.99] cursor-pointer hover:border-zinc-500 hover:bg-zinc-800'
                      : 'bg-zinc-900/60 border-zinc-800'
                  }`}
                >
                  {/* Left: Seat & Avatar */}
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Seat Icon Badge */}
                    <div
                      className={`w-11 h-11 rounded-2xl flex flex-col items-center justify-center border shrink-0 transition-colors ${
                        !isAlive
                          ? 'bg-black border-zinc-800 text-zinc-600'
                          : isSelected
                          ? 'bg-white border-white text-black font-extrabold shadow-inner'
                          : 'bg-black border-zinc-800 text-white'
                      }`}
                    >
                      {!isAlive ? (
                        <Skull className="w-5 h-5 text-zinc-600" />
                      ) : (
                        <Armchair className={`w-5 h-5 ${isSelected ? 'text-black animate-bounce' : 'text-zinc-300'}`} />
                      )}
                      <span className={`text-[8px] font-mono font-bold leading-tight ${isSelected ? 'text-black' : 'text-zinc-400'}`}>
                        {seatLabel}
                      </span>
                    </div>

                    {/* Name & Role info */}
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-xs text-white truncate tracking-tight">
                          {player.name}
                        </h4>
                        {isMe && (
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-white text-black shrink-0">
                            ME
                          </span>
                        )}
                        {player.isBot && (
                          <span className="p-0.5 rounded bg-black border border-zinc-800 text-zinc-400 shrink-0" title="가상 연습 승객">
                            <Armchair className="w-3 h-3 text-zinc-400" />
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-[10px] font-mono">
                        <span className="text-zinc-500 font-bold">{seatSide}</span>
                        {!isAlive ? (
                          <span className="text-zinc-500 font-bold uppercase">● EJECTED</span>
                        ) : playerRoleInfo ? (
                          <span className="font-bold text-white">
                            ● {playerRoleInfo.label}
                          </span>
                        ) : (
                          <span className="text-zinc-300 font-bold">● SURVIVED</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Target Selection Action / Vote Tally */}
                  <div className="flex items-center gap-2 shrink-0">
                    {votesTally && voteCount > 0 && (
                      <div className="bg-white text-black font-mono text-xs font-extrabold px-2.5 py-1 rounded-xl shadow-lg border border-white flex items-center gap-1 animate-pulse">
                        <Vote className="w-3.5 h-3.5" />
                        <span>{voteCount}표</span>
                      </div>
                    )}

                    {isSelected ? (
                      <div className="flex items-center gap-1 text-[11px] font-extrabold text-black bg-white px-3 py-1.5 rounded-xl shadow-md">
                        <Crosshair className="w-3.5 h-3.5 text-black animate-spin" />
                        <span>타겟 지목</span>
                      </div>
                    ) : canSelect ? (
                      <div className="text-[10px] font-mono font-bold text-zinc-400 bg-black hover:text-white px-2.5 py-1.5 rounded-xl border border-zinc-800">
                        지목하기
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* GRID CARD VIEW */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 w-full">
          {players.map((player, idx) => {
            const isMe = player.id === myPlayerId;
            const isAlive = player.status === PlayerStatus.ALIVE;
            const isSelected = selectedTargetId === player.id;
            const voteCount = votesTally ? votesTally[player.id] || 0 : 0;

            const canSelect = onSelectTarget && isAlive && (
              actionType === 'VOTE' ? !isMe : 
              actionType === 'NIGHT_KILL' ? (!isMe || myRole === Role.MAFIA) :
              actionType === 'NIGHT_SAVE' ? true :
              actionType === 'NIGHT_CHECK' ? !isMe : false
            );

            const playerRoleInfo = (showRoles || isMe) && player.role ? ROLE_DISPLAY[player.role] : null;
            const seatNumber = `0${idx + 1}${idx % 2 === 0 ? 'A' : 'B'}`;

            return (
              <div
                key={player.id}
                onClick={() => canSelect && onSelectTarget && onSelectTarget(player.id)}
                className={`relative rounded-2xl p-3 border-2 transition-all duration-200 select-none ${
                  !isAlive
                    ? 'bg-zinc-950/60 border-zinc-800 opacity-50'
                    : isSelected
                    ? 'bg-zinc-800 border-white ring-2 ring-white/50 shadow-xl scale-[1.01]'
                    : canSelect
                    ? 'bg-zinc-900 border-zinc-800 active:scale-[0.99] cursor-pointer hover:border-zinc-500 hover:bg-zinc-800'
                    : 'bg-zinc-900 border-zinc-800'
                }`}
              >
                {/* Seat Tag */}
                <div className="absolute top-2.5 left-2.5">
                  <span className="text-[9px] font-mono font-bold text-zinc-300 bg-black px-1.5 py-0.5 rounded border border-zinc-800">
                    SEAT {seatNumber}
                  </span>
                </div>

                {/* Top Right Badges */}
                <div className="absolute top-2.5 right-2.5 flex items-center gap-1">
                  {player.isBot && (
                    <span className="p-1 rounded-md bg-black border border-zinc-800 text-zinc-400" title="AI 승객">
                      <Bot className="w-3 h-3 text-zinc-400" />
                    </span>
                  )}
                  {isMe && (
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-white text-black">
                      ME
                    </span>
                  )}
                </div>

                {/* Avatar & Name */}
                <div className="flex flex-col items-center text-center space-y-1.5 pt-4 pb-1">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center border transition-colors ${
                      !isAlive
                        ? 'bg-black border-zinc-800 text-zinc-600'
                        : isSelected
                        ? 'bg-white border-white text-black font-extrabold shadow-inner'
                        : 'bg-black border-zinc-800 text-white'
                    }`}
                  >
                    {!isAlive ? (
                      <Skull className="w-5 h-5 text-zinc-600" />
                    ) : playerRoleInfo ? (
                      getRoleIcon(playerRoleInfo.iconName)
                    ) : (
                      <User className="w-5 h-5 text-zinc-300" />
                    )}
                  </div>

                  <div className="w-full px-0.5">
                    <h4 className="font-bold text-xs text-white truncate tracking-tight">
                      {player.name}
                    </h4>

                    {!isAlive ? (
                      <span className="text-[10px] font-mono text-zinc-500 font-bold block mt-0.5 uppercase tracking-wider">
                        EJECTED (방출)
                      </span>
                    ) : playerRoleInfo ? (
                      <span className="text-[10px] font-bold block mt-0.5 truncate text-white">
                        {playerRoleInfo.label}
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-zinc-400 font-medium block mt-0.5">
                        BOARDED
                      </span>
                    )}
                  </div>
                </div>

                {/* Selection Indicator */}
                {isSelected && (
                  <div className="mt-1 flex items-center justify-center gap-1 text-[10px] font-extrabold text-black bg-white py-1 px-2 rounded-xl shadow-sm">
                    <CheckCircle2 className="w-3.5 h-3.5 text-black" />
                    <span>지목 완료</span>
                  </div>
                )}

                {/* Vote Count Indicator */}
                {votesTally && voteCount > 0 && (
                  <div className="absolute -top-2 -left-2 bg-white text-black font-mono text-[11px] font-extrabold px-2 py-0.5 rounded-full shadow-lg border border-white flex items-center gap-1 animate-bounce">
                    <Vote className="w-3 h-3 text-black" />
                    <span>{voteCount}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
