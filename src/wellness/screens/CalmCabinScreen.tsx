import React, { useState } from 'react';
import { SoundGlossaryCard } from '../components/SoundGlossaryCard';
import { BreathingPacer } from '../components/BreathingPacer';
import { PMRScript } from '../components/PMRScript';
import { GroundingCard } from '../components/GroundingCard';
import { ReassuranceFlipCard } from '../components/ReassuranceFlipCard';
import { Wind, Activity, Sparkles, HelpCircle, ShieldCheck, AlertTriangle, Stethoscope } from 'lucide-react';

export const CalmCabinScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'glossary' | 'breathing' | 'pmr' | 'grounding' | 'reassurance'>('glossary');

  return (
    <div className="space-y-4 text-slate-100">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-100">
            비행 안심 케어
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            기내 소음 원인 해설 및 호흡·근육 이완법으로 비행 긴장을 완화합니다.
          </p>
        </div>
      </div>

      {/* Sub-Tool Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs font-medium">
        {[
          { id: 'glossary', label: '소리 사전', icon: HelpCircle },
          { id: 'breathing', label: '호흡 조절', icon: Wind },
          { id: 'pmr', label: '근육 이완', icon: Activity },
          { id: 'grounding', label: '그라운딩', icon: Sparkles },
          { id: 'reassurance', label: '안전 상식', icon: ShieldCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 border ${
                isActive
                  ? 'bg-sky-600 text-white font-semibold border-sky-500'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* View Switcher */}
      {activeTab === 'glossary' && <SoundGlossaryCard />}
      {activeTab === 'breathing' && <BreathingPacer />}
      {activeTab === 'pmr' && <PMRScript />}
      {activeTab === 'grounding' && <GroundingCard />}
      {activeTab === 'reassurance' && <ReassuranceFlipCard />}
    </div>
  );
};

