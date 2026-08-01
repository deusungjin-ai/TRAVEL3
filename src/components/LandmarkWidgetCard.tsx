import React from 'react';
import { LandmarkWithDistance } from '../types';
import { getLandmarkEmoji } from './OfflineMapView';
import { Compass, ArrowRight } from 'lucide-react';

interface LandmarkWidgetCardProps {
  landmarks: LandmarkWithDistance[];
  onOpenFullRadar: () => void;
  onSelectLandmark?: (lm: LandmarkWithDistance) => void;
}

export const LandmarkWidgetCard: React.FC<LandmarkWidgetCardProps> = ({
  landmarks,
  onOpenFullRadar,
  onSelectLandmark,
}) => {
  const topLandmarks = landmarks.slice(0, 3);

  return (
    <div className="bg-white border-2 border-slate-300 rounded-none shadow-xl p-4 space-y-3 font-sans text-slate-900 select-none">
      <div className="flex items-center justify-between border-b-2 border-slate-200 pb-2.5">
        <div className="flex items-center gap-2 font-black text-xs text-blue-800">
          <Compass className="w-4 h-4 text-blue-600" />
          <span>상공 근처 주요 명소 (Live Radar)</span>
        </div>
        <button
          onClick={onOpenFullRadar}
          className="text-[11px] font-black text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer transition-colors"
        >
          <span>레이더 지도 전체보기</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {topLandmarks.length > 0 ? (
        <div className="space-y-2">
          {topLandmarks.map((lm) => (
            <div
              key={lm.id}
              onClick={() => onSelectLandmark?.(lm)}
              className="p-2.5 bg-slate-50 border border-slate-200 hover:bg-blue-50 hover:border-blue-300 cursor-pointer flex items-center justify-between gap-2 transition-all text-xs active:scale-[0.98]"
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1 pr-1">
                <span className="text-lg shrink-0">{getLandmarkEmoji(lm)}</span>
                <span className="font-bold text-slate-900 truncate break-keep">{lm.name}</span>
              </div>
              <div className="font-mono text-[11px] font-black text-blue-800 bg-blue-100 px-2 py-0.5 border border-blue-200 shrink-0 whitespace-nowrap">
                {lm.cardinalDirection} {lm.distanceKm}km
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-4 text-xs text-slate-500 font-mono">
          상공 가시 반경 내 주요 명소를 탐지 중입니다...
        </div>
      )}
    </div>
  );
};
