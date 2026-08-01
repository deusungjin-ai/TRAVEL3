import React from 'react';
import { SoundMixerPanel } from '../components/SoundMixerPanel';
import { Moon, AlertTriangle, Stethoscope } from 'lucide-react';

export const SleepSoundScreen: React.FC = () => {
  return (
    <div className="space-y-4 text-slate-100">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-100">
            기내 수면 소음 믹서
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            기내 소음을 상쇄하는 백색소음 믹서와 수면 보조 사운드입니다.
          </p>
        </div>
      </div>

      {/* Main Sound Mixer Panel */}
      <SoundMixerPanel />
    </div>
  );
};

