import React, { useState } from 'react';
import { Sun, AlertTriangle, ShieldCheck, FastForward, Terminal, Skull, Clock, PlusCircle } from 'lucide-react';
import { Player, NightResult } from '../game/types';
import { PlayerList } from '../components/PlayerList';
import { SeatMap } from '../components/SeatMap';

interface DayScreenProps {
  round: number;
  players: Player[];
  myPlayerId: string;
  nightResult: NightResult | null;
  logs: string[];
  onSkipPhase: () => void;
  isHost: boolean;
}

export const DayScreen: React.FC<DayScreenProps> = ({
  round,
  players,
  myPlayerId,
  nightResult,
  logs,
  onSkipPhase,
  isHost,
}) => {
  const [extendedTime, setExtendedTime] = useState(0);
  const eliminatedPlayer = nightResult?.eliminatedPlayerId
    ? players.find(p => p.id === nightResult.eliminatedPlayerId)
    : null;

  return (
    <div className="max-w-lg mx-auto space-y-4 font-sans text-white">
      {/* Header Banner */}
      <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl flex items-center justify-between gap-3 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white text-black flex items-center justify-center shrink-0 font-bold">
            <Sun className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase">
              DAY PHASE • ROUND {round}
            </span>
            <h2 className="text-base font-extrabold text-white tracking-tight">
              주간 승객 기내 토의
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setExtendedTime(prev => prev + 60)}
            className="px-2.5 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-extrabold text-xs flex items-center gap-1 shrink-0 cursor-pointer transition-all border border-zinc-700"
            title="토론 시간 60초 연장"
          >
            <Clock className="w-3.5 h-3.5 text-sky-400" />
            <span>+60초</span>
          </button>

          {isHost && (
            <button
              onClick={onSkipPhase}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-zinc-200 text-black font-extrabold text-xs flex items-center gap-1 shrink-0 cursor-pointer transition-all shadow-md"
              title="즉시 투표 개시"
            >
              <FastForward className="w-3.5 h-3.5 fill-current stroke-none" />
              <span>투표 개시</span>
            </button>
          )}
        </div>
      </div>

      {extendedTime > 0 && (
        <div className="p-2.5 rounded-xl bg-black border border-zinc-800 text-xs font-bold text-sky-300 flex items-center justify-between">
          <span>승객 요청으로 토론 시간이 연장되었습니다.</span>
          <span className="font-mono text-white">+{extendedTime}초 추가됨</span>
        </div>
      )}

      {/* Incident Result Card */}
      <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 space-y-3 shadow-xl">
        <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
          <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-zinc-300" />
            <span>지난밤 사건 결과</span>
          </h3>
          <span className="text-[10px] font-mono text-zinc-500">기록</span>
        </div>

        {eliminatedPlayer ? (
          <div className="p-3.5 rounded-xl bg-black border border-zinc-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white shrink-0">
              <Skull className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-zinc-400 block uppercase">탈락 발생</span>
              <p className="text-xs font-extrabold text-white">
                [{eliminatedPlayer.name}] 승객이 지난밤 탈락했습니다.
              </p>
            </div>
          </div>
        ) : (
          <div className="p-3.5 rounded-xl bg-black border border-zinc-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white shrink-0">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-zinc-400 block uppercase">안전</span>
              <p className="text-xs font-extrabold text-white">
                의무관의 보호로 탈락 승객이 발생하지 않았습니다.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Cabin Seat Map */}
      <SeatMap players={players} myPlayerId={myPlayerId} />

      {/* Alive Passenger Grid */}
      <div className="space-y-3">
        <PlayerList
          players={players}
          myPlayerId={myPlayerId}
        />
      </div>

      {/* System Logs */}
      {logs.length > 0 && (
        <div className="space-y-1.5 pt-1">
          <h3 className="text-xs font-bold text-zinc-400 flex items-center gap-1.5 font-mono px-1">
            <Terminal className="w-3.5 h-3.5 text-white" /> 로그 기록
          </h3>
          <div className="bg-black rounded-xl p-3 border border-zinc-800 text-xs text-zinc-300 max-h-36 overflow-y-auto space-y-1 font-mono">
            {logs.map((log, idx) => (
              <div key={idx} className="text-[11px] text-zinc-400 leading-tight">
                <span className="text-white font-bold mr-1">&gt;</span>
                {log}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
