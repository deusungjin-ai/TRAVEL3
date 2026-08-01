import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Play, Pause, SkipForward, SkipBack, ShieldCheck, Clock, CheckCircle2, RefreshCw, FileText, Activity } from 'lucide-react';
import { useOfflineTTS } from '../tts/useOfflineTTS';

export interface StretchExercise {
  id: string;
  name: string;
  category: 'neck' | 'wrist' | 'ankle' | 'torso' | 'eye';
  durationSec: number;
  discreteLevel: 'low' | 'medium';
  animationAsset: string;
  instructionText: string;
  steps: string[];
}

interface StretchCardProps {
  exercise: StretchExercise;
  onNext: () => void;
  onPrev: () => void;
  onComplete: (id: string) => void;
  isDiscreteMode: boolean;
  onToggleDiscreteMode: () => void;
}

export const StretchCard: React.FC<StretchCardProps> = ({
  exercise,
  onNext,
  onPrev,
  onComplete,
  isDiscreteMode,
  onToggleDiscreteMode,
}) => {
  const [timeLeft, setTimeLeft] = useState(exercise.durationSec);
  const [isActive, setIsActive] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const { speak, stop, isSpeaking, isMuted, toggleMute } = useOfflineTTS();

  useEffect(() => {
    setTimeLeft(exercise.durationSec);
    setIsActive(false);
    setIsDone(false);
    stop();
  }, [exercise, stop]);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    if (isActive && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      setIsDone(true);
      onComplete(exercise.id);
      speak('물리치료 운동이 완료되었습니다! 피로가 한결 풀렸습니다.');
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isActive, timeLeft, exercise.id, onComplete, speak]);

  const handleTogglePlay = () => {
    if (!isActive && !isDone) {
      setIsActive(true);
      speak(exercise.instructionText);
    } else if (isActive) {
      setIsActive(false);
      stop();
    }
  };

  const handleReset = () => {
    setTimeLeft(exercise.durationSec);
    setIsActive(false);
    setIsDone(false);
    stop();
  };

  const progressPercent = Math.round(((exercise.durationSec - timeLeft) / exercise.durationSec) * 100);

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'neck': return '목·어깨';
      case 'wrist': return '손목·팔';
      case 'ankle': return '발목·부종 예방';
      case 'torso': return '허리·골반';
      case 'eye': return '눈 피로';
      default: return '전신 스트레칭';
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 text-slate-100 relative overflow-hidden shadow-xl">
      {/* Top Badge & Controls */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <span className="bg-slate-800 text-slate-200 font-semibold text-xs px-2.5 py-1 rounded-md flex items-center gap-1.5 border border-slate-700">
            <FileText className="w-3.5 h-3.5 text-sky-400" />
            <span>{getCategoryLabel(exercise.category)}</span>
          </span>
          {isDiscreteMode && (
            <span className="bg-amber-950/60 text-amber-300 border border-amber-800/80 text-xs font-medium px-2 py-0.5 rounded-md flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>좁은 공간 모드</span>
            </span>
          )}
        </div>

        {/* TTS & Discrete Toggles */}
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleDiscreteMode}
            title="좁은 좌석 제한 모드"
            className={`p-2 rounded-lg border text-xs transition-all cursor-pointer ${
              isDiscreteMode
                ? 'bg-amber-900/40 text-amber-300 border-amber-700'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
          </button>

          <button
            onClick={toggleMute}
            title={isMuted ? '음성 안내 켜기' : '음성 안내 끄기'}
            className={`p-2 rounded-lg border transition-all cursor-pointer ${
              isMuted
                ? 'bg-slate-800 text-slate-500 border-slate-700'
                : 'bg-sky-950/60 text-sky-300 border-sky-800'
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className={`w-4 h-4 ${isSpeaking ? 'animate-pulse' : ''}`} />}
          </button>
        </div>
      </div>

      {/* Exercise Title & Instructions */}
      <div className="space-y-1.5 text-center">
        <h2 className="text-lg font-bold text-slate-100 flex items-center justify-center gap-2">
          <Activity className="w-5 h-5 text-sky-400" />
          <span>{exercise.name}</span>
        </h2>
        <p className="text-xs text-slate-300 leading-relaxed max-w-md mx-auto bg-slate-800/60 p-2.5 rounded-xl border border-slate-800">
          {exercise.instructionText}
        </p>
      </div>

      {/* Circular Timer Visual */}
      <div className="relative w-40 h-40 mx-auto flex items-center justify-center my-2">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="80"
            cy="80"
            r="68"
            className="stroke-slate-800"
            strokeWidth="8"
            fill="transparent"
          />
          <circle
            cx="80"
            cy="80"
            r="68"
            className="stroke-sky-500 transition-all duration-300"
            strokeWidth="8"
            strokeDasharray={2 * Math.PI * 68}
            strokeDashoffset={2 * Math.PI * 68 * (1 - progressPercent / 100)}
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center space-y-0.5">
          {isDone ? (
            <CheckCircle2 className="w-10 h-10 text-emerald-400" />
          ) : (
            <>
              <span className="text-2xl font-mono font-bold text-slate-100">{timeLeft}초</span>
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Clock className="w-3 h-3 text-sky-400" />
                <span>{isActive ? '진행 중' : '대기'}</span>
              </span>
            </>
          )}
        </div>
      </div>

      {/* Step Checklist */}
      <div className="bg-slate-800/50 rounded-xl p-3.5 border border-slate-800 space-y-2">
        <p className="text-[11px] font-mono text-slate-400 font-semibold tracking-wider uppercase">
          동작 순서
        </p>
        <ul className="space-y-1.5 text-xs text-slate-300">
          {exercise.steps.map((step, idx) => (
            <li key={idx} className="flex items-start gap-2 leading-relaxed">
              <span className="w-4 h-4 rounded bg-slate-700 text-slate-300 text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Action Buttons Bar */}
      <div className="grid grid-cols-4 gap-2 pt-1">
        <button
          onClick={onPrev}
          className="bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl py-2.5 flex items-center justify-center transition-all cursor-pointer border border-slate-700"
          title="이전"
        >
          <SkipBack className="w-4 h-4" />
        </button>

        <button
          onClick={handleTogglePlay}
          className={`col-span-2 rounded-xl py-2.5 font-semibold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer ${
            isActive ? 'bg-amber-600 text-white' : 'bg-sky-600 text-white hover:bg-sky-500'
          }`}
        >
          {isActive ? (
            <>
              <Pause className="w-4 h-4 fill-current" />
              <span>일시정지</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              <span>{timeLeft < exercise.durationSec ? '계속하기' : '스트레칭 시작'}</span>
            </>
          )}
        </button>

        <button
          onClick={onNext}
          className="bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl py-2.5 flex items-center justify-center transition-all cursor-pointer border border-slate-700"
          title="다음"
        >
          <SkipForward className="w-4 h-4" />
        </button>
      </div>

      {/* Reset Link */}
      <div className="text-center">
        <button
          onClick={handleReset}
          className="text-[11px] text-slate-400 hover:text-slate-200 inline-flex items-center gap-1 transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3 h-3" />
          <span>타이머 리셋</span>
        </button>
      </div>
    </div>
  );
};

