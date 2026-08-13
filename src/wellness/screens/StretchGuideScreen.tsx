import React, { useState, useEffect } from 'react';
import { StretchCard, StretchExercise } from '../components/StretchCard';
import stretchesData from '../data/stretches.json';
import { Bell, ShieldCheck, RefreshCw, AlertTriangle, Activity, Stethoscope } from 'lucide-react';
import { startStretchReminder, stopStretchReminder, getSavedReminderConfig } from '../notifications/stretchReminder';

const RECENTLY_USED_STORAGE_KEY = 'skymode_recently_used_stretches';

export const StretchGuideScreen: React.FC = () => {
  const allStretches: StretchExercise[] = Array.isArray(stretchesData)
    ? (stretchesData as StretchExercise[])
    : ((stretchesData as any)?.default || []);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isDiscreteMode, setIsDiscreteMode] = useState(false);

  const [recentlyUsedIds, setRecentlyUsedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(RECENTLY_USED_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [reminderInterval, setReminderInterval] = useState<number>(() => {
    return getSavedReminderConfig().intervalMinutes;
  });

  const [reminderMsg, setReminderMsg] = useState<string | null>(null);

  // Filter & sort exercises based on category and rotation priority
  const getFilteredExercises = (): StretchExercise[] => {
    let filtered = selectedCategory === 'all'
      ? [...allStretches]
      : allStretches.filter((s) => s.category === selectedCategory);

    if (isDiscreteMode) {
      filtered = filtered.filter((s) => s.discreteLevel === 'low');
    }

    filtered.sort((a, b) => {
      const aRecentIdx = recentlyUsedIds.indexOf(a.id);
      const bRecentIdx = recentlyUsedIds.indexOf(b.id);

      if (aRecentIdx !== -1 && bRecentIdx === -1) return 1;
      if (aRecentIdx === -1 && bRecentIdx !== -1) return -1;
      return 0;
    });

    return filtered;
  };

  const currentList = getFilteredExercises();
  const currentExercise = currentList[currentIdx] || allStretches[0];

  const handleNext = () => {
    if (currentList.length > 0) {
      setCurrentIdx((prev) => (prev + 1) % currentList.length);
    }
  };

  const handlePrev = () => {
    if (currentList.length > 0) {
      setCurrentIdx((prev) => (prev - 1 + currentList.length) % currentList.length);
    }
  };

  const handleCompleteExercise = (id: string) => {
    setRecentlyUsedIds((prev) => {
      const next = [id, ...prev.filter((i) => i !== id)].slice(0, 3);
      try {
        localStorage.setItem(RECENTLY_USED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setCurrentIdx(0);
  };

  const handleReminderChange = (min: number) => {
    setReminderInterval(min);
    if (min > 0) {
      startStretchReminder({ intervalMinutes: min, liveOnly: false }, (msg) => {
        setReminderMsg(msg);
      });
    } else {
      stopStretchReminder();
      setReminderMsg(null);
    }
  };

  return (
    <div className="space-y-4 text-zinc-100">
      {/* Pure Black Editorial Banner */}
      <div className="relative overflow-hidden bg-black/90 backdrop-blur-2xl border border-zinc-800/80 rounded-2xl p-4.5 flex items-center justify-between gap-4 shadow-xl">
        <div className="relative z-10">
          <h2 className="text-base font-bold text-white tracking-tight">
            기내 좌석 스트레칭
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            좁은 좌석에서 혈액순환을 높이고 피로를 줄이는 가이드입니다.
          </p>
        </div>
      </div>

      {/* Reminder Alert Banner if triggered */}
      {reminderMsg && (
        <div className="bg-zinc-900 border border-sky-500/30 text-sky-300 p-3.5 rounded-xl flex items-center justify-between gap-3 text-xs shadow-md">
          <span>{reminderMsg}</span>
          <button
            onClick={() => setReminderMsg(null)}
            className="text-zinc-400 hover:text-white shrink-0 font-medium cursor-pointer"
          >
            닫기
          </button>
        </div>
      )}

      {/* Pure Black Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs font-medium">
        {[
          { id: 'all', label: '전체' },
          { id: 'neck', label: '목·어깨' },
          { id: 'wrist', label: '손목·팔' },
          { id: 'ankle', label: '발목·부종' },
          { id: 'torso', label: '허리·골반' },
          { id: 'eye', label: '눈 피로' },
        ].map((cat) => (
          <button
            key={cat.id}
            onClick={() => handleCategoryChange(cat.id)}
            className={`px-3.5 py-2 rounded-xl whitespace-nowrap transition-all cursor-pointer border ${
              selectedCategory === cat.id
                ? 'bg-zinc-800 text-white font-semibold border-zinc-700 shadow-sm'
                : 'bg-zinc-950/80 text-zinc-400 hover:text-zinc-200 border-zinc-800/60 hover:border-zinc-700'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Active Stretch Card */}
      {currentExercise && (
        <StretchCard
          exercise={currentExercise}
          onNext={handleNext}
          onPrev={handlePrev}
          onComplete={handleCompleteExercise}
          isDiscreteMode={isDiscreteMode}
          onToggleDiscreteMode={() => setIsDiscreteMode(!isDiscreteMode)}
        />
      )}

      {/* Pure Black Reminder Schedule Bar */}
      <div className="relative overflow-hidden bg-black/90 backdrop-blur-2xl border border-zinc-800/80 rounded-2xl p-4.5 space-y-3 shadow-xl">
        <div className="flex items-center justify-between text-xs font-medium relative z-10">
          <span className="flex items-center gap-2 text-zinc-200">
            <Bell className="w-4 h-4 text-sky-400" />
            <span>스트레칭 주기 알림</span>
          </span>
          <span className="text-xs font-mono text-zinc-400">
            {reminderInterval > 0 ? `${reminderInterval / 60}시간 간격` : '알림 꺼짐'}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2 text-xs relative z-10">
          {[0, 60, 120, 180].map((min) => (
            <button
              key={min}
              onClick={() => handleReminderChange(min)}
              className={`py-2 rounded-xl border transition-all cursor-pointer ${
                reminderInterval === min
                  ? 'bg-zinc-800 text-white border-zinc-700 font-semibold shadow-sm'
                  : 'bg-zinc-950/80 text-zinc-400 border-zinc-800/60 hover:border-zinc-700 hover:text-white'
              }`}
            >
              {min === 0 ? 'OFF' : `${min / 60}시간 마다`}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

