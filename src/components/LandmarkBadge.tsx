import React from 'react';
import { LandmarkWithDistance } from '../types';
import { MapPin } from 'lucide-react';

interface LandmarkBadgeProps {
  landmark: LandmarkWithDistance;
  isSelected?: boolean;
  onClick?: () => void;
}

export const LandmarkBadge: React.FC<LandmarkBadgeProps> = ({
  landmark,
  isSelected,
  onClick,
}) => {
  return (
    <button
      onClick={onClick}
      className={`px-2 py-1 text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 shadow-sm whitespace-nowrap select-none ${
        isSelected
          ? 'bg-amber-400 text-slate-950 border-amber-600 shadow-md font-extrabold'
          : 'bg-white text-slate-900 border-slate-300 hover:bg-slate-50'
      }`}
    >
      <MapPin className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-slate-950' : 'text-amber-600'}`} />
      <span className="truncate max-w-[110px]">{landmark.name}</span>
      <span className="font-mono text-[10px] opacity-90">
        {landmark.cardinalDirection} {Math.round(landmark.distanceKm)}km
      </span>
    </button>
  );
};
