import React, { useState } from 'react';
import { Eye, EyeOff, ShieldCheck, User, Zap, HeartPulse, Search, Fingerprint, KeyRound, Ticket, Lock, Sparkles } from 'lucide-react';
import { Role } from '../game/types';
import { ROLE_DISPLAY } from '../game/constants';

interface RoleCardProps {
  role: Role;
  playerName: string;
}

export const RoleCard: React.FC<RoleCardProps> = ({ role, playerName }) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const info = ROLE_DISPLAY[role] || ROLE_DISPLAY[Role.CITIZEN];

  const getRoleIcon = (iconName?: string) => {
    switch (iconName) {
      case 'Zap': return <Zap className="w-8 h-8 text-rose-400" />;
      case 'HeartPulse': return <HeartPulse className="w-8 h-8 text-emerald-400" />;
      case 'Search': return <Search className="w-8 h-8 text-amber-400" />;
      default: return <User className="w-8 h-8 text-sky-400" />;
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div 
        onClick={() => setIsRevealed(!isRevealed)}
        className={`cursor-pointer group relative rounded-3xl p-5 sm:p-6 transition-all duration-300 border-2 shadow-2xl overflow-hidden bg-[#060D1E] select-none ${
          isRevealed 
            ? 'border-amber-400 shadow-amber-500/20 ring-4 ring-amber-500/10' 
            : 'border-slate-800 hover:border-amber-500/50'
        }`}
      >
        {/* Background Aviation Holographic Watermark */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-amber-500/5 via-slate-800/0 to-transparent rounded-bl-full pointer-events-none" />

        {/* Top Boarding Pass Header */}
        <div className="flex items-center justify-between pb-3.5 mb-4 border-b-2 border-dashed border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-400 shadow-sm">
              <Ticket className="w-4 h-4" />
            </div>
            <div className="text-left">
              <span className="text-[9px] font-mono font-black text-amber-400 tracking-widest uppercase block">
                BOARDING PASS • CONFIDENTIAL DOSSIER
              </span>
              <span className="text-xs font-black text-white">비밀 탑승권 및 보안 임무</span>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsRevealed(!isRevealed);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs text-amber-300 border border-amber-500/30 transition-colors font-bold cursor-pointer active:scale-95 shadow-sm"
          >
            {isRevealed ? <EyeOff className="w-3.5 h-3.5 text-amber-400" /> : <Eye className="w-3.5 h-3.5 text-amber-400" />}
            <span className="tracking-tight font-mono text-[11px]">{isRevealed ? 'HIDE DOSSIER' : 'REVEAL ROLE'}</span>
          </button>
        </div>

        {/* Card Content Body */}
        {isRevealed ? (
          <div className="space-y-4 animate-fadeIn text-left">
            {/* Role Title Banner */}
            <div className="flex items-center gap-4 bg-slate-900/90 p-4 rounded-2xl border-2 border-slate-800 shadow-inner relative overflow-hidden">
              <div 
                className="w-16 h-16 rounded-2xl flex items-center justify-center border-2 shadow-lg shrink-0 bg-slate-950 border-amber-400/50"
              >
                {getRoleIcon(info.iconName)}
              </div>

              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-mono text-amber-400 uppercase tracking-widest font-black truncate">
                    PASSENGER: {playerName}
                  </span>
                  <span className="text-[9px] font-mono font-black px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                    VERIFIED
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black tracking-tight" style={{ color: info.color }}>
                  {info.label}
                </h3>
                <span className="text-xs text-slate-300 font-bold block">
                  부여받은 기내 특수 임무
                </span>
              </div>
            </div>

            {/* Role Description */}
            <div className="bg-[#040813] p-4 rounded-2xl border border-slate-800 space-y-2 text-xs leading-relaxed text-slate-200">
              <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>MISSION SUMMARY</span>
              </div>
              <p className="font-medium text-slate-200">
                {info.description}
              </p>
            </div>

            {/* Special Ability Badge */}
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-amber-950/40 border-2 border-amber-500/40 text-xs text-amber-300 font-extrabold shadow-md">
              <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0" />
              <span>특수 능력: {info.ability}</span>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center space-y-4">
            <div className="relative inline-block">
              <div className="w-16 h-16 mx-auto rounded-3xl bg-amber-500/10 border-2 border-amber-400/50 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform shadow-xl">
                <Fingerprint className="w-8 h-8 text-amber-400 animate-pulse" />
              </div>
              <div className="absolute -bottom-1 -right-1 p-1 bg-amber-500 rounded-full text-slate-950 shadow-md">
                <Lock className="w-3 h-3" />
              </div>
            </div>

            <div className="space-y-1">
              <h4 className="text-xs sm:text-sm font-black text-white tracking-tight">
                보안 탑승권을 터치하여 기내 신분을 스캔하세요
              </h4>
              <p className="text-[11px] text-slate-400 font-medium max-w-xs mx-auto">
                타 승객에게 노출되지 않도록 기기 화면 각도를 조절하십시오.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};



