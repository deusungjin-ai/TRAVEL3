import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Play, Pause, SkipForward, SkipBack, ShieldCheck, Clock, CheckCircle2, RefreshCw, FileText, Activity } from 'lucide-react';
import { useOfflineTTS } from '../tts/useOfflineTTS';
import { Strands } from '../../components/Strands';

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
    <div className="relative overflow-hidden bg-black/90 backdrop-blur-2xl border border-zinc-800/80 rounded-2xl p-5 space-y-4 text-zinc-100 shadow-xl">
      {/* Top Badge & Controls */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3 relative z-10">
        <div className="flex items-center gap-2">
          <span className="bg-zinc-900 text-zinc-200 font-semibold text-xs px-2.5 py-1 rounded-md flex items-center gap-1.5 border border-zinc-800">
            <FileText className="w-3.5 h-3.5 text-sky-400" />
            <span>{getCategoryLabel(exercise.category)}</span>
          </span>
          {isDiscreteMode && (
            <span className="bg-amber-950/60 text-amber-300 border border-amber-800/60 text-xs font-medium px-2 py-0.5 rounded-md flex items-center gap-1">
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
                ? 'bg-amber-950/60 text-amber-300 border-amber-700'
                : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
          </button>

          <button
            onClick={toggleMute}
            title={isMuted ? '음성 안내 켜기' : '음성 안내 끄기'}
            className={`p-2 rounded-lg border transition-all cursor-pointer ${
              isMuted
                ? 'bg-zinc-900 text-zinc-600 border-zinc-800'
                : 'bg-zinc-800 text-sky-400 border-zinc-700'
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className={`w-4 h-4 ${isSpeaking ? 'animate-pulse' : ''}`} />}
          </button>
        </div>
      </div>

      {/* Exercise Title & Instructions */}
      <div className="space-y-1.5 text-center relative z-10">
        <h2 className="text-lg font-bold text-white flex items-center justify-center gap-2">
          <Activity className="w-5 h-5 text-sky-400" />
          <span>{exercise.name}</span>
        </h2>
        <p className="text-xs text-zinc-300 leading-relaxed max-w-md mx-auto bg-zinc-950 p-3 rounded-xl border border-zinc-800/80">
          {exercise.instructionText}
        </p>
      </div>

      {/* Glass Display Box: Strands & Timer Display */}
      <div className="bg-black/80 border border-zinc-800/80 rounded-2xl p-3.5 space-y-3 relative overflow-hidden">
        {/* Top Header: Status & Timer Count */}
        <div className="flex items-center justify-between font-mono relative z-10 px-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-sky-400" />
              <span>타이머</span>
            </span>
            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
              isDone
                ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800'
                : isActive
                ? 'bg-zinc-800 text-sky-400 border-zinc-700'
                : 'bg-zinc-900 text-zinc-500 border-zinc-800'
            }`}>
              {isDone ? '완료' : isActive ? '진행 중' : '대기'}
            </span>
          </div>

          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black font-mono text-white tracking-tight">{timeLeft}</span>
            <span className="text-xs font-bold text-zinc-500">/ {exercise.durationSec}초</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden border border-zinc-800 relative z-10">
          <div
            className="bg-sky-400 h-full transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* WebGL Strands Center Display Box */}
        <div className="relative w-full h-44 sm:h-52 rounded-xl bg-black border border-zinc-800/80 overflow-hidden flex items-center justify-center shadow-inner">
          <Strands
            colors={['#38BDF8', '#818CF8', '#C084FC', '#06B6D4']}
            count={3}
            speed={isActive ? 0.5 : 0.15}
            amplitude={isActive ? 0.9 : 0.4}
            waviness={0.8}
            thickness={isActive ? 0.8 : 0.6}
            glow={isActive ? 2.8 : 1.8}
            opacity={isActive ? 0.95 : 0.6}
            scale={1.2}
            spread={1.2}
            className="w-full h-full"
          />
        </div>
      </div>

      {/* Step Checklist Card */}
      <div className="bg-zinc-950 rounded-xl p-3.5 border border-zinc-800/80 space-y-2 relative z-10">
        <p className="text-[11px] font-mono text-zinc-500 font-semibold tracking-wider uppercase">
          동작 순서
        </p>
        <ul className="space-y-1.5 text-xs text-zinc-300">
          {(exercise?.steps || []).map((step, idx) => (
            <li key={idx} className="flex items-start gap-2 leading-relaxed">
              <span className="w-4 h-4 rounded bg-zinc-900 text-sky-400 text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5 border border-zinc-800">
                {idx + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Action Buttons Bar */}
      <div className="grid grid-cols-4 gap-2 pt-1 relative z-10">
        <button
          onClick={onPrev}
          className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-xl py-2.5 flex items-center justify-center transition-all cursor-pointer border border-zinc-800"
          title="이전"
        >
          <SkipBack className="w-4 h-4" />
        </button>

        <button
          onClick={handleTogglePlay}
          className={`col-span-2 rounded-xl py-2.5 font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer border ${
            isActive
              ? 'bg-amber-950/80 text-amber-200 border-amber-700'
              : 'bg-zinc-800 text-white hover:bg-zinc-700 border-zinc-700'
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
          className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-xl py-2.5 flex items-center justify-center transition-all cursor-pointer border border-zinc-800"
          title="다음"
        >
          <SkipForward className="w-4 h-4" />
        </button>
      </div>

      {/* Reset Link */}
      <div className="text-center relative z-10">
        <button
          onClick={handleReset}
          className="text-[11px] text-zinc-500 hover:text-zinc-300 inline-flex items-center gap-1 transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3 h-3" />
          <span>타이머 리셋</span>
        </button>
      </div>
    </div>
  );
};

