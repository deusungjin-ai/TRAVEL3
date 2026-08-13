import React, { useState } from 'react';
import { Plane, HelpCircle, RotateCcw, Home, Clock, Shield, Moon, Sun, Vote, Megaphone, Trophy } from 'lucide-react';
import { GamePhase } from '../game/types';
import { PHASE_DISPLAY } from '../game/constants';
import { SoundToggle } from './SoundToggle';
import { FlightManualModal } from './FlightManualModal';

interface CockpitHeaderProps {
  sessionCode: string;
  phase: GamePhase;
  round: number;
  timer: number;
  onReset: () => void;
  onGoHome: () => void;
}

export const CockpitHeader: React.FC<CockpitHeaderProps> = ({
  sessionCode,
  phase,
  round,
  timer,
  onReset,
  onGoHome,
}) => {
  const [isManualOpen, setIsManualOpen] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const phaseInfo = PHASE_DISPLAY[phase] || { label: '대기중', iconName: 'Plane', title: '대기' };

  const getPhaseIcon = (iconName: string) => {
    switch (iconName) {
      case 'Moon': return <Moon className="w-3.5 h-3.5 text-zinc-300 shrink-0" />;
      case 'Sun': return <Sun className="w-3.5 h-3.5 text-zinc-200 shrink-0" />;
      case 'Vote': return <Vote className="w-3.5 h-3.5 text-white shrink-0" />;
      case 'Megaphone': return <Megaphone className="w-3.5 h-3.5 text-zinc-300 shrink-0" />;
      case 'Trophy': return <Trophy className="w-3.5 h-3.5 text-white shrink-0" />;
      case 'Shield': return <Shield className="w-3.5 h-3.5 text-zinc-300 shrink-0" />;
      default: return <Plane className="w-3.5 h-3.5 text-white shrink-0" />;
    }
  };

  const handleHomeClick = () => {
    if (phase !== GamePhase.LOBBY && phase !== GamePhase.END) {
      setShowExitConfirm(true);
    } else {
      onGoHome();
    }
  };

  const confirmExitHome = () => {
    setShowExitConfirm(false);
    onGoHome();
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-black/95 border-b border-zinc-800 px-2 sm:px-6 py-2.5 backdrop-blur-xl select-none">
        <div className="w-full max-w-xl md:max-w-3xl lg:max-w-5xl xl:max-w-6xl mx-auto flex items-center justify-between gap-1.5 min-w-0">
          {/* Brand & Flight Session Code */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handleHomeClick}
              className="px-2.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-white text-xs font-bold flex items-center gap-1 transition-all active:scale-95 cursor-pointer shadow-sm whitespace-nowrap shrink-0"
              title="홈으로 이동"
            >
              <Home className="w-3.5 h-3.5 text-white shrink-0" />
              <span className="font-extrabold">홈</span>
            </button>

            <div className="hidden xs:flex items-center gap-1 px-2 py-1 rounded-xl bg-zinc-900 border border-zinc-800 shadow-inner shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse shrink-0" />
              <span className="text-[10px] font-mono font-bold text-zinc-300 tracking-wider whitespace-nowrap">
                #{sessionCode}
              </span>
            </div>
          </div>

          {/* Center Phase Status & Flight Timer */}
          <div className="flex items-center gap-1.5 bg-zinc-900 px-2.5 py-1 rounded-xl border border-zinc-800 shadow-sm min-w-0 shrink">
            <div className="flex items-center gap-1 text-xs font-bold text-white whitespace-nowrap truncate">
              {getPhaseIcon(phaseInfo.iconName)}
              <span className="tracking-tight truncate">{phaseInfo.label}</span>
              {round > 0 && <span className="text-zinc-400 text-[10px] font-mono font-extrabold shrink-0">(R{round})</span>}
            </div>

            {phase !== GamePhase.LOBBY && phase !== GamePhase.END ? (
              <div className={`flex items-center gap-0.5 text-[10px] font-mono font-extrabold px-1.5 py-0.5 rounded-lg border transition-colors shrink-0 ${
                timer <= 10 
                  ? 'bg-zinc-800 text-white border-white animate-pulse' 
                  : 'bg-black text-zinc-200 border-zinc-700'
              }`}>
                <Clock className="w-3 h-3 text-white shrink-0" />
                <span>{timer}s</span>
              </div>
            ) : (
              <span className="hidden sm:inline-block text-[9px] font-mono font-bold text-zinc-500 border-l border-zinc-800 pl-1.5">
                38,000 FT
              </span>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 shrink-0">
            <SoundToggle />

            <button
              onClick={() => setIsManualOpen(true)}
              className="p-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-300 text-xs flex items-center justify-center transition-all cursor-pointer active:scale-95 shrink-0"
              title="게임 규칙 가이드"
            >
              <HelpCircle className="w-4 h-4 text-white shrink-0" />
            </button>

            {phase !== GamePhase.LOBBY && (
              <button
                onClick={onReset}
                className="p-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-300 hover:text-white text-xs flex items-center justify-center transition-all cursor-pointer active:scale-95 shrink-0"
                title="초기화"
              >
                <RotateCcw className="w-4 h-4 text-zinc-400 shrink-0" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Confirmation Modal when returning home during active game */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-sm bg-zinc-900 p-5 sm:p-6 rounded-3xl border border-zinc-800 text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-black border border-zinc-800 flex items-center justify-center text-white">
              <Home className="w-6 h-6 text-white" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white">
                메인 화면으로 이동하시겠습니까?
              </h3>
              <p className="text-xs text-zinc-400 font-medium">
                진행 중인 기내 마피아 게임 세션이 유지됩니다.
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowExitConfirm(false)}
                className="flex-1 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                계속 진행
              </button>
              <button
                onClick={confirmExitHome}
                className="flex-1 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-black text-xs font-extrabold transition-colors shadow-md cursor-pointer whitespace-nowrap"
              >
                메인 이동
              </button>
            </div>
          </div>
        </div>
      )}

      <FlightManualModal
        isOpen={isManualOpen}
        onClose={() => setIsManualOpen(false)}
      />
    </>
  );
};
