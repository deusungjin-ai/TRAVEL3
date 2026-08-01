import React, { useState } from 'react';
import { HelpCircle, CheckCircle2, Disc, Cog, Bell, Gauge, Wind, Zap, Fan } from 'lucide-react';
import soundGlossaryData from '../data/soundGlossary.json';

interface GlossaryItem {
  id: string;
  title: string;
  category: string;
  cause: string;
  explanation: string;
  isNormal: boolean;
  icon: string;
}

export const SoundGlossaryCard: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const items: GlossaryItem[] = soundGlossaryData as GlossaryItem[];

  const categories = [
    { id: 'all', label: '전체 소리' },
    { id: 'mechanical', label: '바퀴·날개 구동' },
    { id: 'engine', label: '엔진·감속' },
    { id: 'cabin', label: '기내·벨트' },
    { id: 'atmosphere', label: '기류·바람' },
  ];

  const filteredItems = selectedCategory === 'all' ? items : items.filter((i) => i.category === selectedCategory);

  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'Disc': return <Disc className="w-4 h-4 text-sky-400" />;
      case 'Cog': return <Cog className="w-4 h-4 text-sky-400" />;
      case 'Bell': return <Bell className="w-4 h-4 text-sky-400" />;
      case 'Gauge': return <Gauge className="w-4 h-4 text-sky-400" />;
      case 'Wind': return <Wind className="w-4 h-4 text-sky-400" />;
      case 'Zap': return <Zap className="w-4 h-4 text-sky-400" />;
      case 'Fan': return <Fan className="w-4 h-4 text-sky-400" />;
      default: return <HelpCircle className="w-4 h-4 text-sky-400" />;
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 text-slate-100 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-sky-400" />
          <h3 className="text-base font-bold text-slate-100">
            기내 소리 사전
          </h3>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs font-medium">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-1 rounded-lg whitespace-nowrap transition-all cursor-pointer border ${
              selectedCategory === cat.id
                ? 'bg-sky-600 text-white font-semibold border-sky-500'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Glossary Cards */}
      <div className="space-y-2.5">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="bg-slate-800/50 rounded-xl p-3.5 border border-slate-800 hover:border-slate-700 transition-all space-y-1.5"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 bg-slate-800 rounded-lg border border-slate-700 shrink-0">
                {renderIcon(item.icon)}
              </div>

              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h4 className="text-xs font-semibold text-slate-100">{item.title}</h4>
                  <span className="text-[10px] text-sky-400 bg-sky-950 px-2 py-0.5 rounded border border-sky-800 shrink-0 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>정상 구동음</span>
                  </span>
                </div>

                <p className="text-xs text-slate-300 font-medium">원인: {item.cause}</p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {item.explanation}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
