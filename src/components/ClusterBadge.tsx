import React, { useState } from 'react';
import { ClusteredLandmarkGroup, LandmarkWithDistance } from '../types';
import { getLandmarkEmoji } from './OfflineMapView';
import { Layers, X, MapPin } from 'lucide-react';

interface ClusterBadgeProps {
  cluster: ClusteredLandmarkGroup;
  onSelectLandmark?: (landmark: LandmarkWithDistance) => void;
}

export const ClusterBadge: React.FC<ClusterBadgeProps> = ({
  cluster,
  onSelectLandmark,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="px-2.5 py-1 bg-white text-blue-800 border-2 border-blue-600 hover:bg-blue-50 text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-md font-mono select-none"
      >
        <Layers className="w-3.5 h-3.5 text-blue-600 shrink-0" />
        <span>+{cluster.count}개 밀집</span>
        <span className="text-[10px] text-slate-600 font-bold">
          ({cluster.cardinalDirection} {cluster.avgDistanceKm}km)
        </span>
      </button>

      {/* Expanded Cluster Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-2 border-slate-300 shadow-2xl max-w-sm w-full p-4 font-sans text-slate-900 rounded-none">
            <div className="flex items-center justify-between border-b-2 border-slate-200 pb-2 mb-3">
              <div className="flex items-center gap-1.5 font-black text-sm text-blue-900">
                <Layers className="w-4 h-4 text-blue-600" />
                <span>밀집 명소 목록 ({cluster.count}개)</span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-slate-100 border border-slate-300 text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {cluster.landmarks.map((lm) => (
                <div
                  key={lm.id}
                  onClick={() => {
                    onSelectLandmark?.(lm);
                    setIsOpen(false);
                  }}
                  className="p-2.5 bg-slate-50 border border-slate-200 hover:bg-blue-50 hover:border-blue-300 cursor-pointer flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg shrink-0">{getLandmarkEmoji(lm)}</span>
                    <div>
                      <span className="font-bold text-xs block text-slate-900">{lm.name}</span>
                      <span className="text-[10px] text-slate-500 block font-mono">{lm.country}</span>
                    </div>
                  </div>

                  <div className="text-right font-mono text-xs">
                    <span className="font-black text-blue-700 block">{Math.round(lm.distanceKm)} km</span>
                    <span className="text-[10px] text-slate-500 block">{lm.cardinalDirection} ({lm.bearing}°)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
