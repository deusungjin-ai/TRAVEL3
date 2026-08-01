import React, { useState } from 'react';
import { StretchGuideScreen } from './StretchGuideScreen';
import { SleepSoundScreen } from './SleepSoundScreen';
import { CalmCabinScreen } from './CalmCabinScreen';
import { Activity, Moon, HeartPulse } from 'lucide-react';

interface WellnessHubScreenProps {
  initialModule?: 'stretch' | 'sleep' | 'calm';
}

export const WellnessHubScreen: React.FC<WellnessHubScreenProps> = ({ initialModule = 'stretch' }) => {
  const [activeModule, setActiveModule] = useState<'stretch' | 'sleep' | 'calm'>(initialModule);

  return (
    <div className="space-y-4">
      {/* Clean Wellness Navigation Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono font-semibold text-sky-400 uppercase tracking-wider bg-sky-950/60 border border-sky-800/60 px-2.5 py-0.5 rounded-full">
              SkyMode Wellness
            </span>
            <h1 className="text-lg font-bold text-slate-100 tracking-tight mt-1">
              기내 웰니스 & 케어
            </h1>
          </div>
        </div>

        {/* Medical Department Selector Tabs */}
        <div className="grid grid-cols-3 gap-2 pt-1 text-xs font-medium">
          <button
            onClick={() => setActiveModule('stretch')}
            className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer border ${
              activeModule === 'stretch'
                ? 'bg-sky-600 text-white font-semibold border-sky-500 shadow-md'
                : 'bg-slate-800/80 text-slate-300 hover:text-white border-slate-700/80 hover:bg-slate-800'
            }`}
          >
            <Activity className="w-4 h-4 shrink-0" />
            <span className="text-xs">1. 스트레칭 가이드</span>
          </button>

          <button
            onClick={() => setActiveModule('sleep')}
            className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer border ${
              activeModule === 'sleep'
                ? 'bg-sky-600 text-white font-semibold border-sky-500 shadow-md'
                : 'bg-slate-800/80 text-slate-300 hover:text-white border-slate-700/80 hover:bg-slate-800'
            }`}
          >
            <Moon className="w-4 h-4 shrink-0" />
            <span className="text-xs">2. 수면 백색소음</span>
          </button>

          <button
            onClick={() => setActiveModule('calm')}
            className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer border ${
              activeModule === 'calm'
                ? 'bg-sky-600 text-white font-semibold border-sky-500 shadow-md'
                : 'bg-slate-800/80 text-slate-300 hover:text-white border-slate-700/80 hover:bg-slate-800'
            }`}
          >
            <HeartPulse className="w-4 h-4 shrink-0" />
            <span className="text-xs">3. 비행 안심 케어</span>
          </button>
        </div>
      </div>

      {/* Render Selected Module Screen */}
      {activeModule === 'stretch' && <StretchGuideScreen />}
      {activeModule === 'sleep' && <SleepSoundScreen />}
      {activeModule === 'calm' && <CalmCabinScreen />}
    </div>
  );
};

