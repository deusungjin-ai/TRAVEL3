import React from 'react';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { Role } from '../game/types';
import { RoleCard } from '../components/RoleCard';

interface RoleRevealScreenProps {
  role?: Role;
  playerName: string;
}

export const RoleRevealScreen: React.FC<RoleRevealScreenProps> = ({ role, playerName }) => {
  return (
    <div className="max-w-md mx-auto space-y-4 px-3 sm:px-4 py-4 text-center font-sans animate-fadeIn">
      {/* Top Header */}
      <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 space-y-1.5 shadow-2xl">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black border border-zinc-800 text-white text-[10px] font-mono font-bold tracking-widest uppercase">
          <KeyRound className="w-3.5 h-3.5 text-white" />
          <span>FLIGHT SECURITY CLEARANCE</span>
        </div>
        <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
          기내 비밀 임무 발급
        </h2>
        <p className="text-xs text-zinc-400 max-w-xs mx-auto font-medium">
          부여받은 신분은 타 승객에게 절대로 노출되지 않도록 유지하십시오.
        </p>
      </div>

      {role ? (
        <RoleCard role={role} playerName={playerName} />
      ) : (
        <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 text-center shadow-xl">
          <p className="text-xs font-bold text-white animate-pulse">관제탑에서 신원 및 좌석을 배정하는 중입니다...</p>
        </div>
      )}

      <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 flex items-center justify-center gap-2 font-bold shadow-md">
        <ShieldCheck className="w-4 h-4 text-white shrink-0" />
        <span>확인 후 잠시 뒤 야간 작전 단계로 자동 이행됩니다.</span>
      </div>
    </div>
  );
};
