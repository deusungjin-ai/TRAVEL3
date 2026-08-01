import React from 'react';
import { LandmarkWithDistance } from '../types';
import { Navigation } from 'lucide-react';

interface LandmarkRadarProps {
  landmarks: LandmarkWithDistance[];
  selectedLandmark?: LandmarkWithDistance | null;
  onSelectLandmark?: (landmark: LandmarkWithDistance) => void;
  userHeading?: number | null;
  userLat?: number;
  userLng?: number;
}

export const LandmarkRadar: React.FC<LandmarkRadarProps> = ({
  landmarks,
  selectedLandmark,
  onSelectLandmark,
}) => {
  const primaryTarget = selectedLandmark || landmarks[0];

  return (
    <div className="bg-white border border-slate-300 p-3 space-y-2 text-slate-900 font-sans">
      <div className="flex items-center justify-between border-b border-slate-200 pb-2 text-xs font-black">
        <span className="flex items-center gap-1">
          <Navigation className="w-3.5 h-3.5 text-amber-600" />
          <span>레이더 명소 리스트</span>
        </span>
        <span className="font-mono text-slate-500">{landmarks.length}개 탐지됨</span>
      </div>

      <div className="space-y-1 max-h-48 overflow-y-auto">
        {landmarks.map((lm) => (
          <div
            key={lm.id}
            onClick={() => onSelectLandmark?.(lm)}
            className={`p-2 border text-xs cursor-pointer flex items-center justify-between transition-colors ${
              primaryTarget?.id === lm.id
                ? 'bg-amber-100 border-amber-500 font-bold'
                : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <span>{lm.name}</span>
            <span className="font-mono text-[10px] text-amber-800 font-bold">
              {lm.cardinalDirection} {lm.distanceKm}km
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
