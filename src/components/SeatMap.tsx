import React from 'react';
import { Plane, User, Skull, Crown, ShieldAlert } from 'lucide-react';
import { Player } from '../game/types';

interface SeatMapProps {
  players: Player[];
  myPlayerId: string;
  selectedPlayerId?: string | null;
  onSelectPlayer?: (playerId: string) => void;
  title?: string;
  subtitle?: string;
}

export const SeatMap: React.FC<SeatMapProps> = ({
  players,
  myPlayerId,
  selectedPlayerId,
  onSelectPlayer,
  title = "기내 실시간 좌석 배치도",
  subtitle = "기내 승객 좌석 위치 및 생존 현황",
}) => {
  // Generate row seat numbers: 01A, 01B, 01C, 01D, 02A, 02B...
  const seats = ['A', 'B', 'C', 'D'];
  
  const getSeatCode = (index: number) => {
    const rowIndex = Math.floor(index / 4) + 1;
    const colIndex = index % 4;
    const seatLetter = seats[colIndex];
    return `0${rowIndex}${seatLetter}`;
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl sm:rounded-3xl p-2.5 sm:p-4 space-y-3 shadow-2xl w-full max-w-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-zinc-800 gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <div className="p-1.5 rounded-lg bg-black border border-zinc-800 text-white shrink-0">
            <Plane className="w-4 h-4 text-white rotate-45" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-white tracking-tight truncate">{title}</h3>
            <p className="text-[10px] text-zinc-400 font-medium truncate">{subtitle}</p>
          </div>
        </div>
        <span className="text-[9px] sm:text-[10px] font-mono px-2 py-0.5 rounded bg-black text-zinc-300 border border-zinc-800 font-bold shrink-0 whitespace-nowrap">
          {players.filter(p => p.status === 'ALIVE').length} / {players.length} 탑승중
        </span>
      </div>

      {/* Airplane Cockpit / Nose Graphic */}
      <div className="w-full h-5 bg-gradient-to-b from-zinc-800 to-zinc-900 rounded-t-full flex items-center justify-center border-t border-x border-zinc-700/60">
        <span className="text-[9px] font-mono font-black text-zinc-400 tracking-widest uppercase">
          ▲ COCKPIT AREA
        </span>
      </div>

      {/* Seat Rows Grid */}
      <div className="bg-black/80 border border-zinc-800/80 rounded-xl sm:rounded-2xl p-1.5 sm:p-3 space-y-2">
        <div className="grid grid-cols-5 gap-1 sm:gap-2 text-center text-[8px] sm:text-[9px] font-mono font-bold text-zinc-500 pb-1 border-b border-zinc-800/60">
          <div>A석</div>
          <div>B석</div>
          <div className="text-zinc-600">통로</div>
          <div>C석</div>
          <div>D석</div>
        </div>

        {Array.from({ length: Math.ceil(Math.max(players.length, 4) / 4) }).map((_, rowIndex) => {
          return (
            <div key={rowIndex} className="grid grid-cols-5 gap-1 sm:gap-2 items-center">
              {[0, 1].map(colIndex => {
                const playerIndex = rowIndex * 4 + colIndex;
                const player = players[playerIndex];
                const seatCode = getSeatCode(playerIndex);

                if (!player) {
                  return (
                    <div key={colIndex} className="h-12 sm:h-14 rounded-lg sm:rounded-xl border border-dashed border-zinc-800/60 flex flex-col items-center justify-center p-0.5 opacity-40">
                      <span className="text-[8px] sm:text-[9px] font-mono text-zinc-600 font-bold">{seatCode}</span>
                      <span className="text-[8px] sm:text-[9px] text-zinc-600">공석</span>
                    </div>
                  );
                }

                const isMe = player.id === myPlayerId;
                const isAlive = player.status === 'ALIVE';
                const isSelected = selectedPlayerId === player.id;

                return (
                  <button
                    key={player.id}
                    type="button"
                    disabled={!onSelectPlayer || !isAlive}
                    onClick={() => onSelectPlayer && isAlive && onSelectPlayer(player.id)}
                    className={`h-12 sm:h-14 rounded-lg sm:rounded-xl p-1 sm:p-1.5 flex flex-col justify-between text-left transition-all relative border overflow-hidden cursor-pointer min-w-0 ${
                      isSelected
                        ? 'bg-white text-black border-white shadow-lg ring-2 ring-white scale-[1.02]'
                        : isMe
                        ? 'bg-zinc-800 text-white border-zinc-600 ring-1 ring-zinc-500'
                        : !isAlive
                        ? 'bg-zinc-950 text-zinc-600 border-zinc-900 opacity-60'
                        : 'bg-zinc-900 text-zinc-200 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[8px] sm:text-[9px] font-mono font-bold w-full min-w-0">
                      <span className={isSelected ? 'text-black' : isMe ? 'text-sky-300' : 'text-zinc-400'}>
                        {seatCode}
                      </span>
                      {isMe && (
                        <span className="text-[7px] sm:text-[8px] px-1 bg-white text-black font-extrabold rounded">
                          ME
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-0.5 sm:gap-1 min-w-0 w-full">
                      {!isAlive ? (
                        <Skull className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-zinc-600 shrink-0" />
                      ) : (
                        <User className={`w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 ${isSelected ? 'text-black' : 'text-zinc-300'}`} />
                      )}
                      <span className="text-[10px] sm:text-xs font-bold truncate tracking-tight min-w-0">
                        {player.name}
                      </span>
                    </div>
                  </button>
                );
              })}

              {/* Aisle Spacer */}
              <div className="h-full flex items-center justify-center text-[8px] sm:text-[9px] font-mono text-zinc-600 font-bold">
                {rowIndex + 1}열
              </div>

              {[2, 3].map(colIndex => {
                const playerIndex = rowIndex * 4 + colIndex;
                const player = players[playerIndex];
                const seatCode = getSeatCode(playerIndex);

                if (!player) {
                  return (
                    <div key={colIndex} className="h-12 sm:h-14 rounded-lg sm:rounded-xl border border-dashed border-zinc-800/60 flex flex-col items-center justify-center p-0.5 opacity-40">
                      <span className="text-[8px] sm:text-[9px] font-mono text-zinc-600 font-bold">{seatCode}</span>
                      <span className="text-[8px] sm:text-[9px] text-zinc-600">공석</span>
                    </div>
                  );
                }

                const isMe = player.id === myPlayerId;
                const isAlive = player.status === 'ALIVE';
                const isSelected = selectedPlayerId === player.id;

                return (
                  <button
                    key={player.id}
                    type="button"
                    disabled={!onSelectPlayer || !isAlive}
                    onClick={() => onSelectPlayer && isAlive && onSelectPlayer(player.id)}
                    className={`h-12 sm:h-14 rounded-lg sm:rounded-xl p-1 sm:p-1.5 flex flex-col justify-between text-left transition-all relative border overflow-hidden cursor-pointer min-w-0 ${
                      isSelected
                        ? 'bg-white text-black border-white shadow-lg ring-2 ring-white scale-[1.02]'
                        : isMe
                        ? 'bg-zinc-800 text-white border-zinc-600 ring-1 ring-zinc-500'
                        : !isAlive
                        ? 'bg-zinc-950 text-zinc-600 border-zinc-900 opacity-60'
                        : 'bg-zinc-900 text-zinc-200 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[8px] sm:text-[9px] font-mono font-bold w-full min-w-0">
                      <span className={isSelected ? 'text-black' : isMe ? 'text-sky-300' : 'text-zinc-400'}>
                        {seatCode}
                      </span>
                      {isMe && (
                        <span className="text-[7px] sm:text-[8px] px-1 bg-white text-black font-extrabold rounded">
                          ME
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-0.5 sm:gap-1 min-w-0 w-full">
                      {!isAlive ? (
                        <Skull className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-zinc-600 shrink-0" />
                      ) : (
                        <User className={`w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 ${isSelected ? 'text-black' : 'text-zinc-300'}`} />
                      )}
                      <span className="text-[10px] sm:text-xs font-bold truncate tracking-tight min-w-0">
                        {player.name}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};
