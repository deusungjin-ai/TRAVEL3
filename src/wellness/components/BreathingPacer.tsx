import React, { useState, useEffect } from 'react';
import { Wind, Play, Pause, RefreshCw } from 'lucide-react';
import { Strands } from '../../components/Strands';

export const BreathingPacer: React.FC = () => {
  const [phase, setPhase] = useState<'inhale' | 'hold1' | 'exhale' | 'hold2'>('inhale');
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [isActive, setIsActive] = useState(false);
  const [cycles, setCycles] = useState(0);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;

    if (isActive) {
      timer = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev > 1) {
            return prev - 1;
          }

          // Trigger haptic feedback if available
          if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
            try {
              navigator.vibrate(50);
            } catch {
              // ignore
            }
          }

          // Advance phase
          setPhase((currentPhase) => {
            switch (currentPhase) {
              case 'inhale':
                return 'hold1';
              case 'hold1':
                return 'exhale';
              case 'exhale':
                return 'hold2';
              case 'hold2':
                setCycles((c) => c + 1);
                return 'inhale';
            }
          });

          return 4; // Reset 4 sec
        });
      }, 1000);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isActive]);

  const handleReset = () => {
    setIsActive(false);
    setPhase('inhale');
    setSecondsLeft(4);
    setCycles(0);
  };

  const getPhaseText = () => {
    switch (phase) {
      case 'inhale':
        return '숨 마시기 (4초)';
      case 'hold1':
        return '숨 참기 (4초)';
      case 'exhale':
        return '숨 뱉기 (4초)';
      case 'hold2':
        return '숨 비우기 (4초)';
    }
  };

  const getScaleClass = () => {
    switch (phase) {
      case 'inhale':
        return 'scale-125 bg-sky-500/20 border-sky-400 text-sky-100 shadow-lg shadow-sky-500/10';
      case 'hold1':
        return 'scale-125 bg-indigo-500/20 border-indigo-400 text-indigo-100 shadow-lg shadow-indigo-500/10';
      case 'exhale':
        return 'scale-90 bg-slate-800 border-slate-700 text-slate-200';
      case 'hold2':
        return 'scale-90 bg-slate-800/80 border-slate-700 text-slate-300';
    }
  };

  const getPacerStrandsProps = () => {
    if (!isActive) {
      return { speed: 0.1, amplitude: 0.35, thickness: 0.6, glow: 1.8, scale: 1.0, opacity: 0.6 };
    }
    switch (phase) {
      case 'inhale':
        return { speed: 0.6, amplitude: 1.1, thickness: 0.9, glow: 3.0, scale: 1.3, opacity: 0.95 };
      case 'hold1':
      case 'hold2':
        return { speed: 0.25, amplitude: 0.8, thickness: 0.8, glow: 2.5, scale: 1.15, opacity: 0.9 };
      case 'exhale':
        return { speed: 0.4, amplitude: 0.5, thickness: 0.7, glow: 2.2, scale: 1.0, opacity: 0.8 };
      default:
        return { speed: 0.1, amplitude: 0.35, thickness: 0.6, glow: 1.8, scale: 1.0, opacity: 0.6 };
    }
  };

  const strandsConfig = getPacerStrandsProps();

  return (
    <div className="relative overflow-hidden bg-black/90 backdrop-blur-2xl border border-zinc-800/80 rounded-2xl p-5 space-y-4 text-zinc-100 shadow-xl">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3 relative z-10">
        <div className="flex items-center gap-2">
          <Wind className="w-5 h-5 text-sky-400" />
          <h3 className="text-base font-bold text-white tracking-tight">
            4-4-4-4 박스 호흡
          </h3>
        </div>
        <span className="text-xs font-mono bg-zinc-900 text-zinc-300 px-2.5 py-1 rounded-md border border-zinc-800">
          {cycles}회 완료
        </span>
      </div>

      <p className="text-xs text-zinc-400 text-center leading-relaxed max-w-sm mx-auto relative z-10">
        자율신경계를 안정시켜 비행 긴장과 답답함을 완화합니다.
      </p>

      {/* Rounded Rectangle Strands & Pacer Box */}
      <div className="bg-black border border-zinc-800/80 rounded-2xl p-3.5 space-y-3 relative overflow-hidden my-2 z-10">
        <div className="flex items-center justify-between font-mono text-xs px-1">
          <span className="text-zinc-400 font-medium flex items-center gap-1.5">
            <Wind className="w-3.5 h-3.5 text-sky-400" />
            <span>상태</span>
          </span>
          <span className="text-sky-400 font-bold bg-zinc-900 px-3 py-1 rounded-full border border-zinc-800">
            {getPhaseText()} ({secondsLeft}초)
          </span>
        </div>

        {/* Rounded Rectangle WebGL Strands Display */}
        <div className="relative w-full h-44 sm:h-52 rounded-xl bg-black border border-zinc-800/80 overflow-hidden flex items-center justify-center shadow-inner">
          <Strands
            colors={['#06B6D4', '#38BDF8', '#818CF8', '#C084FC']}
            count={3}
            speed={strandsConfig.speed}
            amplitude={strandsConfig.amplitude}
            thickness={strandsConfig.thickness}
            glow={strandsConfig.glow}
            opacity={strandsConfig.opacity}
            scale={strandsConfig.scale}
            waviness={0.8}
            spread={1.2}
            className="w-full h-full"
          />
        </div>
      </div>

      {/* Control Action Buttons */}
      <div className="flex items-center justify-center gap-2 pt-1 relative z-10">
        <button
          onClick={() => setIsActive(!isActive)}
          className={`px-5 py-2.5 rounded-xl font-medium text-xs flex items-center gap-2 transition-all cursor-pointer border ${
            isActive
              ? 'bg-amber-950/80 text-amber-200 border-amber-700'
              : 'bg-zinc-800 text-white hover:bg-zinc-700 border-zinc-700'
          }`}
        >
          {isActive ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
          <span>{isActive ? '일시정지' : '호흡 시작'}</span>
        </button>

        <button
          onClick={handleReset}
          className="p-2.5 bg-zinc-900 text-zinc-300 hover:text-white rounded-xl transition-all cursor-pointer border border-zinc-800"
          title="리셋"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
