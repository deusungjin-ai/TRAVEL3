import React, { useState } from 'react';
import { StretchGuideScreen } from './StretchGuideScreen';
import { SleepSoundScreen } from './SleepSoundScreen';
import { CalmCabinScreen } from './CalmCabinScreen';
import { Activity, Moon, HeartPulse, ShieldCheck, WifiOff, Sparkles } from 'lucide-react';

interface WellnessHubScreenProps {
  initialModule?: 'stretch' | 'sleep' | 'calm';
}

export const WellnessHubScreen: React.FC<WellnessHubScreenProps> = ({ initialModule = 'stretch' }) => {
  const [activeModule, setActiveModule] = useState<'stretch' | 'sleep' | 'calm'>(initialModule);

  return (
    <div className="space-y-5 text-zinc-100">
      {/* Pure Black Header Banner */}
      <div className="bg-black/90 border border-zinc-800/80 rounded-2xl p-5 shadow-xl space-y-3">
        {/* Main Title & Description */}
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            기내 웰니스
          </h1>
          <p className="text-xs text-zinc-400 leading-relaxed max-w-xl">
            좌석 스트레칭, 수면 백색소음 믹서, 4-7-8 자율신경 조절 호흡과 이완 가이드를 제공합니다.
          </p>
        </div>

        {/* Clean Segmented Navigation Bar */}
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-zinc-950 border border-zinc-800 rounded-xl">
          <button
            onClick={() => setActiveModule('stretch')}
            className={`py-2 px-2 sm:px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer font-medium text-xs whitespace-nowrap ${
              activeModule === 'stretch'
                ? 'bg-zinc-800 text-white font-semibold border border-zinc-700 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
            }`}
          >
            <Activity className={`w-3.5 h-3.5 shrink-0 ${activeModule === 'stretch' ? 'text-sky-400' : 'text-zinc-500'}`} />
            <span>스트레칭</span>
          </button>

          <button
            onClick={() => setActiveModule('sleep')}
            className={`py-2 px-2 sm:px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer font-medium text-xs whitespace-nowrap ${
              activeModule === 'sleep'
                ? 'bg-zinc-800 text-white font-semibold border border-zinc-700 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
            }`}
          >
            <Moon className={`w-3.5 h-3.5 shrink-0 ${activeModule === 'sleep' ? 'text-sky-400' : 'text-zinc-500'}`} />
            <span>수면 오디오</span>
          </button>

          <button
            onClick={() => setActiveModule('calm')}
            className={`py-2 px-2 sm:px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer font-medium text-xs whitespace-nowrap ${
              activeModule === 'calm'
                ? 'bg-zinc-800 text-white font-semibold border border-zinc-700 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
            }`}
          >
            <HeartPulse className={`w-3.5 h-3.5 shrink-0 ${activeModule === 'calm' ? 'text-sky-400' : 'text-zinc-500'}`} />
            <span>심리 케어</span>
          </button>
        </div>
      </div>

      {/* Render Selected Module Screen */}
      <div className="transition-all duration-300">
        {activeModule === 'stretch' && <StretchGuideScreen />}
        {activeModule === 'sleep' && <SleepSoundScreen />}
        {activeModule === 'calm' && <CalmCabinScreen />}
      </div>
    </div>
  );
};



