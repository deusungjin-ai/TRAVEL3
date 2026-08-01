import React, { useState, useEffect } from 'react';
import { StretchCard, StretchExercise } from '../components/StretchCard';
import stretchesData from '../data/stretches.json';
import { Bell, ShieldCheck, RefreshCw, AlertTriangle, Activity, Stethoscope } from 'lucide-react';
import { startStretchReminder, stopStretchReminder, getSavedReminderConfig } from '../notifications/stretchReminder';

const RECENTLY_USED_STORAGE_KEY = 'skymode_recently_used_stretches';

export const StretchGuideScreen: React.FC = () => {
  const allStretches: StretchExercise[] = stretchesData as StretchExercise[];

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
    <div className="space-y-4 text-slate-100">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-100">
            기내 좌석 스트레칭
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            좁은 좌석에서 혈액순환을 높이고 피로를 줄이는 가이드입니다.
          </p>
        </div>
      </div>

      {/* Reminder Alert Banner if triggered */}
      {reminderMsg && (
        <div className="bg-sky-950/80 border border-sky-800 text-sky-200 p-3.5 rounded-xl flex items-center justify-between gap-3 text-xs">
          <span>{reminderMsg}</span>
          <button
            onClick={() => setReminderMsg(null)}
            className="text-sky-300 hover:text-white shrink-0 font-medium cursor-pointer"
          >
            닫기
          </button>
        </div>
      )}

      {/* Category Filter Pills */}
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
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === cat.id
                ? 'bg-sky-600 text-white font-semibold'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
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

      {/* Reminder Schedule Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs font-medium">
          <span className="flex items-center gap-2 text-slate-200">
            <Bell className="w-4 h-4 text-sky-400" />
            <span>스트레칭 주기 알림</span>
          </span>
          <span className="text-xs font-mono text-slate-400">
            {reminderInterval > 0 ? `${reminderInterval / 60}시간 간격` : '알림 꺼짐'}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2 text-xs">
          {[0, 60, 120, 180].map((min) => (
            <button
              key={min}
              onClick={() => handleReminderChange(min)}
              className={`py-2 rounded-lg border transition-all cursor-pointer ${
                reminderInterval === min
                  ? 'bg-sky-600 text-white border-sky-500 font-semibold'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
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

