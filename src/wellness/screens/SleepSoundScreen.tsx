import React from 'react';
import { SoundMixerPanel } from '../components/SoundMixerPanel';

export const SleepSoundScreen: React.FC = () => {
  return (
    <div className="space-y-4 text-zinc-100">
      {/* Pure Black Editorial Banner */}
      <div className="relative overflow-hidden bg-black/90 backdrop-blur-2xl border border-zinc-800/80 rounded-2xl p-4.5 flex items-center justify-between gap-4 shadow-xl">
        <div className="relative z-10">
          <h2 className="text-base font-bold text-white tracking-tight">
            기내 수면 소음 믹서
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            기내 소음을 상쇄하는 오프라인 백색소음 믹서와 수면 보조 오디오입니다.
          </p>
        </div>
      </div>

      {/* Main Sound Mixer Panel */}
      <SoundMixerPanel />
    </div>
  );
};


