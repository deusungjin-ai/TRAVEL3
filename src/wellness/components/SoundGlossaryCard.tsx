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
  const items: GlossaryItem[] = Array.isArray(soundGlossaryData)
    ? (soundGlossaryData as GlossaryItem[])
    : ((soundGlossaryData as any)?.default || []);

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
    <div className="relative overflow-hidden bg-black/90 backdrop-blur-2xl border border-zinc-800/80 rounded-2xl p-5 space-y-4 text-zinc-100 shadow-xl">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3 relative z-10">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-sky-400" />
          <h3 className="text-base font-bold text-white tracking-tight">
            기내 소리 사전
          </h3>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs font-medium relative z-10">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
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

      {/* Glossary Cards */}
      <div className="space-y-2.5 relative z-10">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="bg-zinc-950 rounded-xl p-3.5 border border-zinc-800/80 space-y-1.5"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 bg-zinc-900 rounded-lg border border-zinc-800 shrink-0">
                {renderIcon(item.icon)}
              </div>

              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h4 className="text-xs font-semibold text-white">{item.title}</h4>
                  <span className="text-[10px] text-sky-400 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800 shrink-0 flex items-center gap-1 font-mono">
                    <CheckCircle2 className="w-3 h-3 text-sky-400" />
                    <span>정상 구동음</span>
                  </span>
                </div>

                <p className="text-xs text-zinc-300 font-medium">원인: {item.cause}</p>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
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
