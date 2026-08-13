import React, { useState } from 'react';
import { ShieldCheck, RotateCw, AlertTriangle } from 'lucide-react';

interface ReassuranceItem {
  id: string;
  frontTitle: string;
  category: string;
  backFact: string;
}

const REASSURANCE_CARDS: ReassuranceItem[] = [
  {
    id: 'redundancy',
    frontTitle: '비행기 엔진이나 주요 시스템이 고장나면 어떻게 되나요?',
    category: '기체 안전 이중화 검증',
    backFact: '모든 상용 민항기는 2개 이상의 핵심 이중화(Redundancy) 제어 시스템과 독립된 엔진을 탑재합니다. 한쪽 엔진에 문제가 생기더라도 남은 엔진 단 하나만으로 안전하게 회항하여 무사 착륙할 수 있도록 엄격히 설계 및 승인됩니다.',
  },
  {
    id: 'turbulence-physics',
    frontTitle: '터뷸런스(난기류)로 비행기가 부러지거나 떨어질 수 있나요?',
    category: '기류 & 탄성 공학 검증',
    backFact: '민항기 날개는 최대 90도까지 유연하게 휘어지도록 설계되어 강한 난기류에서도 충격을 신축성 있게 분산시킵니다. 터뷸런스는 물 위에서 배가 파도를 넘는 것과 같으며, 기체 구조에 손상을 주지 않는 자연스러운 바람의 흐름입니다.',
  },
  {
    id: 'pilot-training',
    frontTitle: '기장과 승무원들은 비상 상황을 얼마나 대비하나요?',
    category: '베테랑 조종진 역량',
    backFact: '기장과 부조종사는 매년 수백 시간의 최첨단 풀-시뮬레이터 모의 훈련을 통해 악천후, 엔진 정지, 시스템 이상 등 모든 극한의 비상 상황 대처 능력을 100% 검증받은 최고 레벨의 베테랑 전문가들입니다.',
  },
  {
    id: 'oxygen-system',
    frontTitle: '기내 산소 공급 및 압력 시스템은 신뢰할 수 있나요?',
    category: '기내 공기 정화 순환',
    backFact: '기내 공기는 고성능 비행기 에어컨 팩(PACK)을 통해 2~3분마다 고온 고압 정화되어 99.97% 미세입자가 필터링된 깨끗한 지상 수준 산소로 공급됩니다.',
  },
];

export const ReassuranceFlipCard: React.FC = () => {
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});

  const toggleFlip = (id: string) => {
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="relative overflow-hidden bg-black/90 backdrop-blur-2xl border border-zinc-800/80 rounded-2xl p-5 space-y-4 text-zinc-100 shadow-xl">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3 relative z-10">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-sky-400" />
          <h3 className="text-base font-bold text-white tracking-tight">
            비행 안전 상식
          </h3>
        </div>
        <span className="text-[11px] font-mono text-zinc-500">
          카드를 클릭하여 확인
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 relative z-10">
        {REASSURANCE_CARDS.map((card) => {
          const isFlipped = !!flippedIds[card.id];

          return (
            <div
              key={card.id}
              onClick={() => toggleFlip(card.id)}
              className={`p-4 rounded-xl border transition-all cursor-pointer relative min-h-[90px] flex flex-col justify-between ${
                isFlipped
                  ? 'bg-zinc-900 border-zinc-700 text-white'
                  : 'bg-zinc-950/80 border-zinc-800/80 hover:border-zinc-700 text-zinc-300'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-medium text-sky-400 mb-1">
                <span>{card.category}</span>
                <span className="flex items-center gap-1 text-zinc-500 font-mono">
                  <RotateCw className="w-3 h-3 text-sky-400" />
                  <span>{isFlipped ? '질문' : '답변'}</span>
                </span>
              </div>

              {isFlipped ? (
                <p className="text-xs text-zinc-300 leading-relaxed font-normal pt-1">
                  {card.backFact}
                </p>
              ) : (
                <p className="text-xs font-semibold text-white leading-snug pt-1">
                  Q. {card.frontTitle}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
