import React, { useState } from 'react';
import { SoundGlossaryCard } from '../components/SoundGlossaryCard';
import { BreathingPacer } from '../components/BreathingPacer';
import { PMRScript } from '../components/PMRScript';
import { GroundingCard } from '../components/GroundingCard';
import { ReassuranceFlipCard } from '../components/ReassuranceFlipCard';
import { Wind, Activity, Sparkles, HelpCircle, ShieldCheck, HeartHandshake } from 'lucide-react';

export const CalmCabinScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'glossary' | 'breathing' | 'pmr' | 'grounding' | 'reassurance'>('glossary');

  return (
    <div className="space-y-4 text-zinc-100">
      {/* Pure Black Editorial Header Banner */}
      <div className="relative overflow-hidden bg-black/90 backdrop-blur-2xl border border-zinc-800/80 rounded-2xl p-4.5 flex items-center justify-between gap-4 shadow-xl">
        <div className="relative z-10 space-y-0.5">
          <div className="flex items-center gap-1.5">
            <HeartHandshake className="w-4 h-4 text-sky-400" />
            <h2 className="text-base font-bold text-white tracking-tight">
              비행 안심 & 심리 케어
            </h2>
          </div>
          <p className="text-xs text-zinc-400">
            기내 소음 원인 해설, 4-7-8 자율신경 조절 호흡, 근육 이완법으로 불안과 긴장을 해소합니다.
          </p>
        </div>
      </div>

      {/* Pure Black Sub-Tool Navigation Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-none text-xs font-medium relative z-10">
        {[
          { id: 'glossary', label: '소리 사전', icon: HelpCircle },
          { id: 'breathing', label: '4-7-8 호흡', icon: Wind },
          { id: 'pmr', label: '근육 이완', icon: Activity },
          { id: 'grounding', label: '5-4-3-2-1 감각', icon: Sparkles },
          { id: 'reassurance', label: '안전 상식 Q&A', icon: ShieldCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-3.5 py-2 rounded-xl whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 border ${
                isActive
                  ? 'bg-zinc-800 text-white font-semibold border-zinc-700 shadow-sm'
                  : 'bg-zinc-950/80 text-zinc-400 hover:text-white border-zinc-800/60 hover:border-zinc-700'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-sky-400' : 'text-zinc-500'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* View Switcher */}
      <div className="transition-all duration-300">
        {activeTab === 'glossary' && <SoundGlossaryCard />}
        {activeTab === 'breathing' && <BreathingPacer />}
        {activeTab === 'pmr' && <PMRScript />}
        {activeTab === 'grounding' && <GroundingCard />}
        {activeTab === 'reassurance' && <ReassuranceFlipCard />}
      </div>
    </div>
  );
};


