import React, { useState } from 'react';
import { Eye, Hand, Ear, Sparkles, Heart, CheckCircle2, RefreshCw } from 'lucide-react';

export const GroundingCard: React.FC = () => {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const toggleCheck = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetAll = () => {
    setChecked({});
  };

  const groundingItems = [
    {
      id: 'see-5',
      count: 5,
      label: '시각: 보이는 것 5가지 찾기',
      sub: '모니터, 안전벨트 버클, 창문 프레임, 안내등 등',
      icon: Eye,
      color: 'text-sky-400',
    },
    {
      id: 'touch-4',
      count: 4,
      label: '촉각: 만져지는 것 4가지 느끼기',
      sub: '시트 원단, 음료 캔, 트레이 테이블 표면 등',
      icon: Hand,
      color: 'text-sky-400',
    },
    {
      id: 'listen-3',
      count: 3,
      label: '청각: 들리는 소리 3가지 구분하기',
      sub: '엔진 소리, 환기 공기 소리, 발걸음 소리 등',
      icon: Ear,
      color: 'text-sky-400',
    },
    {
      id: 'smell-2',
      count: 2,
      label: '후각: 냄새 2가지 의식하기',
      sub: '기내 공기 향, 차나 커피 향 등',
      icon: Sparkles,
      color: 'text-sky-400',
    },
    {
      id: 'taste-1',
      count: 1,
      label: '미각: 입안 감각 1가지 집중하기',
      sub: '물 한 모금, 사탕이나 민트 향 등',
      icon: Heart,
      color: 'text-sky-400',
    },
  ];

  const totalCount = groundingItems.length;
  const completedCount = Object.values(checked).filter(Boolean).length;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 text-slate-100 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-sky-400" />
          <h3 className="text-base font-bold text-slate-100">
            5-4-3-2-1 오감 그라운딩
          </h3>
        </div>

        <button
          onClick={resetAll}
          className="text-xs font-medium text-slate-400 hover:text-slate-200 flex items-center gap-1 cursor-pointer transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>초기화</span>
        </button>
      </div>

      <p className="text-xs text-slate-400 text-center leading-relaxed max-w-md mx-auto">
        불안감이 올라올 때 주변 오감에 집중하여 신체 감각을 현실로 되돌립니다.
      </p>

      {/* Checklist */}
      <div className="space-y-2">
        {groundingItems.map((item) => {
          const isDone = !!checked[item.id];
          const Icon = item.icon;

          return (
            <div
              key={item.id}
              onClick={() => toggleCheck(item.id)}
              className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                isDone
                  ? 'bg-slate-800/90 border-sky-600/50 text-slate-100'
                  : 'bg-slate-800/40 border-slate-800 hover:border-slate-700 text-slate-300'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0"
                >
                  <Icon className={`w-3.5 h-3.5 ${item.color}`} />
                </div>
                <div className="space-y-0.5 min-w-0">
                  <h4 className="text-xs font-semibold text-slate-100">{item.label}</h4>
                  <p className="text-[11px] text-slate-400">{item.sub}</p>
                </div>
              </div>

              <div className="shrink-0">
                <CheckCircle2 className={`w-5 h-5 transition-colors ${isDone ? 'text-sky-400' : 'text-slate-700'}`} />
              </div>
            </div>
          );
        })}
      </div>

      {completedCount === totalCount && (
        <div className="bg-sky-950/80 border border-sky-800 text-sky-200 p-3 rounded-xl text-center text-xs font-medium">
          오감 그라운딩 완료. 현재 감각에 편안히 머무르세요.
        </div>
      )}
    </div>
  );
};
