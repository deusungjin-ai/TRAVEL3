import React, { useState, useEffect } from 'react';
import { Wind, Play, Pause, RefreshCw } from 'lucide-react';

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

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 text-slate-100 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Wind className="w-5 h-5 text-sky-400" />
          <h3 className="text-base font-bold text-slate-100">
            4-4-4-4 박스 호흡
          </h3>
        </div>
        <span className="text-xs font-mono bg-slate-800 text-slate-300 px-2.5 py-1 rounded-md border border-slate-700">
          {cycles}회 완료
        </span>
      </div>

      <p className="text-xs text-slate-400 text-center leading-relaxed max-w-sm mx-auto">
        자율신경계를 안정시켜 비행 긴장과 답답함을 완화합니다.
      </p>

      {/* Pulsing Visual Circle */}
      <div className="relative w-44 h-44 mx-auto flex items-center justify-center my-2">
        <div
          className={`w-32 h-32 rounded-full border-2 transition-all duration-1000 flex flex-col items-center justify-center text-center ${getScaleClass()}`}
        >
          <span className="text-2xl font-mono font-bold">{secondsLeft}</span>
          <span className="text-xs font-medium mt-0.5">{getPhaseText()}</span>
        </div>
      </div>

      {/* Control Action Buttons */}
      <div className="flex items-center justify-center gap-2 pt-1">
        <button
          onClick={() => setIsActive(!isActive)}
          className={`px-5 py-2.5 rounded-xl font-medium text-xs flex items-center gap-2 shadow-md transition-all cursor-pointer ${
            isActive ? 'bg-amber-600 text-white' : 'bg-sky-600 text-white hover:bg-sky-500'
          }`}
        >
          {isActive ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
          <span>{isActive ? '일시정지' : '호흡 시작'}</span>
        </button>

        <button
          onClick={handleReset}
          className="p-2.5 bg-slate-800 text-slate-400 hover:text-slate-200 rounded-xl transition-all cursor-pointer border border-slate-700"
          title="리셋"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
