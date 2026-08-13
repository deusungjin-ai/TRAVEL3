import React, { useState } from 'react';
import { Eye, EyeOff, ShieldCheck, User, Zap, HeartPulse, Search, Ticket, Lock, Sparkles, ShieldAlert } from 'lucide-react';
import { Role } from '../game/types';
import { ROLE_DISPLAY } from '../game/constants';

interface RoleCardProps {
  role: Role;
  playerName: string;
}

export const RoleCard: React.FC<RoleCardProps> = ({ role, playerName }) => {
  const [isPressing, setIsPressing] = useState(false);
  const info = ROLE_DISPLAY[role] || ROLE_DISPLAY[Role.CITIZEN];

  const handlePressStart = () => setIsPressing(true);
  const handlePressEnd = () => setIsPressing(false);

  const getRoleIcon = (iconName?: string) => {
    switch (iconName) {
      case 'Zap': return <Zap className="w-8 h-8 text-white" />;
      case 'HeartPulse': return <HeartPulse className="w-8 h-8 text-white" />;
      case 'Search': return <Search className="w-8 h-8 text-white" />;
      default: return <User className="w-8 h-8 text-white" />;
    }
  };

  return (
    <div className="w-full max-w-md mx-auto select-none">
      <div 
        onMouseDown={handlePressStart}
        onMouseUp={handlePressEnd}
        onMouseLeave={handlePressEnd}
        onTouchStart={handlePressStart}
        onTouchEnd={handlePressEnd}
        onTouchCancel={handlePressEnd}
        className={`group relative rounded-3xl p-5 sm:p-6 transition-all duration-200 border-2 shadow-2xl overflow-hidden bg-black cursor-pointer ${
          isPressing 
            ? 'border-white shadow-white/10 scale-[1.01]' 
            : 'border-zinc-800 hover:border-zinc-700'
        }`}
      >
        {/* Top Boarding Pass Header */}
        <div className="flex items-center justify-between pb-3.5 mb-4 border-b-2 border-dashed border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white shadow-sm">
              <Ticket className="w-4 h-4 text-white" />
            </div>
            <div className="text-left">
              <span className="text-[9px] font-mono font-bold text-zinc-400 tracking-widest uppercase block">
                BOARDING PASS • CONFIDENTIAL
              </span>
              <span className="text-xs font-black text-white">비밀 기내 신분 카드</span>
            </div>
          </div>

          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs border font-bold transition-all ${
            isPressing ? 'bg-white text-black border-white' : 'bg-zinc-900 text-zinc-400 border-zinc-800'
          }`}>
            {isPressing ? <Eye className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            <span className="tracking-tight font-mono text-[11px]">
              {isPressing ? 'HOLDING TO VIEW' : 'PRESS & HOLD'}
            </span>
          </div>
        </div>

        {/* Card Content Body */}
        {isPressing ? (
          <div className="space-y-4 animate-fadeIn text-left">
            {/* Role Title Banner */}
            <div className="flex items-center gap-4 bg-zinc-900 p-4 rounded-2xl border border-zinc-800 shadow-inner relative overflow-hidden">
              <div 
                className="w-16 h-16 rounded-xl flex items-center justify-center border border-zinc-700 shadow-lg shrink-0 bg-black"
              >
                {getRoleIcon(info.iconName)}
              </div>

              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest font-bold truncate">
                    PASSENGER: {playerName}
                  </span>
                  <span className="text-[9px] font-mono font-extrabold px-2 py-0.5 rounded bg-white text-black">
                    VERIFIED
                  </span>
                </div>
                <h3 className="text-2xl font-black tracking-tight text-white">
                  {info.label}
                </h3>
                <span className="text-xs text-zinc-300 font-bold block">
                  비밀 지휘 임무
                </span>
              </div>
            </div>

            {/* Role Description */}
            <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 space-y-2 text-xs leading-relaxed text-zinc-300">
              <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-white uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-white" />
                <span>MISSION PROTOCOL</span>
              </div>
              <p className="font-medium text-zinc-200">
                {info.description}
              </p>
            </div>
          </div>
        ) : (
          <div className="py-10 flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white shadow-xl animate-pulse">
              <Lock className="w-8 h-8 text-zinc-400" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-extrabold text-white">
                화면을 누르고 있는 동안에만 신분이 보입니다
              </p>
              <p className="text-xs text-zinc-500 font-medium">
                타 승객의 훔쳐보기를 방지하기 위해 손을 떼면 즉시 숨겨집니다.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[10px] font-bold text-zinc-400">
              <ShieldAlert className="w-3.5 h-3.5 text-zinc-300" />
              <span>SECURITY MASK ACTIVE</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
