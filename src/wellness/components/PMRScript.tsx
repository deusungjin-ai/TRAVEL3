import React, { useState, useEffect } from 'react';
import { Activity, Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from 'lucide-react';
import { useOfflineTTS } from '../tts/useOfflineTTS';

interface PMRStep {
  part: string;
  actionText: string;
  tensionSec: number;
  releaseSec: number;
}

const PMR_STEPS: PMRStep[] = [
  {
    part: '양손과 주먹',
    actionText: '양손 주먹을 꽉 쥐고 5초간 전 가득 힘을 가합니다. 그리고 한번에 툭 풀며 손가락이 가벼워지는 온기에 집중하세요.',
    tensionSec: 5,
    releaseSec: 10,
  },
  {
    part: '팔과 이두근',
    actionText: '양팔을 굽혀 팔근육에 5초간 단단히 힘을 줍니다. 숨을 크게 내쉬며 팔을 아래로 내려 힘을 완전히 뺍니다.',
    tensionSec: 5,
    releaseSec: 10,
  },
  {
    part: '어깨와 목',
    actionText: '어깨를 귀 끝까지 높이 끌어올려 5초간 긴장시킵니다. 그리고 어깨를 툭 떨어뜨리며 목 주변 피로를 날려버립니다.',
    tensionSec: 5,
    releaseSec: 10,
  },
  {
    part: '얼굴과 안면 근육',
    actionText: '눈과 입을 꼭 감고 얼굴 전체 근육을 5초간 찌푸립니다. 숨을 뱉으며 얼굴 전체 근육을 지그시 풀어줍니다.',
    tensionSec: 5,
    releaseSec: 10,
  },
  {
    part: '허벅지와 발가락',
    actionText: '양 발가락을 꽉 구부려 발바닥과 허벅지에 5초간 힘을 줍니다. 그리고 힘을 풀어 하체 혈류 이완을 느낍니다.',
    tensionSec: 5,
    releaseSec: 10,
  },
];

export const PMRScript: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [phase, setPhase] = useState<'tension' | 'release'>('tension');
  const [timeLeft, setTimeLeft] = useState(PMR_STEPS[0].tensionSec);
  const [isActive, setIsActive] = useState(false);
  const { speak, stop, isMuted, toggleMute } = useOfflineTTS();

  const step = PMR_STEPS[currentIdx];

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;

    if (isActive) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev > 1) return prev - 1;

          if (phase === 'tension') {
            setPhase('release');
            speak('이제 힘을 풀고 10초간 완벽한 이완감을 느껴보세요.');
            return step.releaseSec;
          } else {
            // Step finished
            if (currentIdx < PMR_STEPS.length - 1) {
              setCurrentIdx((idx) => idx + 1);
              setPhase('tension');
              const nextStep = PMR_STEPS[currentIdx + 1];
              speak(`${nextStep.part} 단계입니다. ${nextStep.actionText}`);
              return nextStep.tensionSec;
            } else {
              setIsActive(false);
              speak('모든 점진적 근육 이완 과정이 완료되었습니다. 온몸이 대단히 편안해졌습니다.');
              return 0;
            }
          }
        });
      }, 1000);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isActive, phase, currentIdx, step, speak]);

  const handleTogglePlay = () => {
    if (!isActive) {
      setIsActive(true);
      speak(`${step.part} 이완 단계입니다. ${step.actionText}`);
    } else {
      setIsActive(false);
      stop();
    }
  };

  const handleStepChange = (newIdx: number) => {
    setCurrentIdx(newIdx);
    setPhase('tension');
    setTimeLeft(PMR_STEPS[newIdx].tensionSec);
    setIsActive(false);
    stop();
  };

  return (
    <div className="relative overflow-hidden bg-black/90 backdrop-blur-2xl border border-zinc-800/80 rounded-2xl p-5 space-y-4 text-zinc-100 shadow-xl">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3 relative z-10">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-sky-400" />
          <h3 className="text-base font-bold text-white tracking-tight">
            점진적 근육 이완 (PMR)
          </h3>
        </div>

        <button
          onClick={toggleMute}
          className={`p-2 rounded-lg border text-xs transition-all cursor-pointer ${
            isMuted
              ? 'bg-zinc-900 text-zinc-600 border-zinc-800'
              : 'bg-zinc-800 text-sky-400 border-zinc-700'
          }`}
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      <p className="text-xs text-zinc-400 text-center leading-relaxed max-w-md mx-auto relative z-10">
        근육에 5초간 힘을 주고 10초간 풀어주며 긴장을 완화합니다.
      </p>

      {/* Progress Dots */}
      <div className="flex items-center justify-center gap-1.5 relative z-10">
        {PMR_STEPS.map((s, idx) => (
          <button
            key={idx}
            onClick={() => handleStepChange(idx)}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              idx === currentIdx
                ? 'w-6 bg-sky-400'
                : idx < currentIdx
                ? 'w-2 bg-sky-700'
                : 'w-2 bg-zinc-800'
            }`}
          />
        ))}
      </div>

      {/* Step Card Display */}
      <div className="bg-zinc-950 rounded-xl p-4 text-center space-y-3 border border-zinc-800/80 relative z-10">
        <span className="text-[11px] font-mono text-zinc-300 bg-zinc-900 px-2.5 py-0.5 rounded border border-zinc-800 inline-block">
          {currentIdx + 1} / {PMR_STEPS.length}: {step.part}
        </span>

        <p className="text-xs font-medium text-zinc-200 leading-relaxed max-w-md mx-auto">
          {step.actionText}
        </p>

        <div className="pt-1">
          <span
            className={`inline-block px-3.5 py-1 rounded-lg font-mono text-sm font-semibold transition-all ${
              phase === 'tension'
                ? 'bg-rose-950/80 text-rose-300 border border-rose-800'
                : 'bg-zinc-900 text-sky-400 border border-zinc-700'
            }`}
          >
            {phase === 'tension' ? `[수축] ${timeLeft}초` : `[이완] ${timeLeft}초`}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between gap-2 relative z-10">
        <button
          onClick={() => handleStepChange(Math.max(0, currentIdx - 1))}
          disabled={currentIdx === 0}
          className="p-2.5 bg-zinc-900 text-zinc-300 hover:text-white disabled:opacity-40 rounded-xl cursor-pointer border border-zinc-800"
        >
          <SkipBack className="w-4 h-4" />
        </button>

        <button
          onClick={handleTogglePlay}
          className={`flex-1 py-2.5 rounded-xl font-medium text-xs flex items-center justify-center gap-2 transition-all cursor-pointer border ${
            isActive ? 'bg-amber-950/80 text-amber-200 border-amber-700' : 'bg-zinc-800 text-white hover:bg-zinc-700 border-zinc-700'
          }`}
        >
          {isActive ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
          <span>{isActive ? '일시정지' : '이완 시작'}</span>
        </button>

        <button
          onClick={() => handleStepChange(Math.min(PMR_STEPS.length - 1, currentIdx + 1))}
          disabled={currentIdx === PMR_STEPS.length - 1}
          className="p-2.5 bg-zinc-900 text-zinc-300 hover:text-white disabled:opacity-40 rounded-xl cursor-pointer border border-zinc-800"
        >
          <SkipForward className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
