import React, { useState } from 'react';
import { LandmarkWithDistance } from '../types';
import { getLandmarkEmoji } from './OfflineMapView';
import { MapPin, Compass, Navigation, Info, Clock, Calendar, ChevronRight } from 'lucide-react';

interface NearbyLandmarksPanelProps {
  landmarks: LandmarkWithDistance[];
  selectedLandmark?: LandmarkWithDistance | null;
  onSelectLandmark?: (lm: LandmarkWithDistance) => void;
  elapsedMinutes?: number;
  totalFlightMinutes?: number;
}

export const NearbyLandmarksPanel: React.FC<NearbyLandmarksPanelProps> = ({
  landmarks,
  selectedLandmark,
  onSelectLandmark,
  elapsedMinutes = 45,
  totalFlightMinutes = 135,
}) => {
  const [viewMode, setViewMode] = useState<'realtime' | 'timeline'>('realtime');
  const closestLandmark = landmarks.length > 0 ? landmarks[0] : null;

  const elapsedHours = Math.floor(elapsedMinutes / 60);
  const elapsedMinsRem = Math.round(elapsedMinutes % 60);

  const remainingMinutes = Math.max(0, totalFlightMinutes - elapsedMinutes);
  const remHours = Math.floor(remainingMinutes / 60);
  const remMins = Math.round(remainingMinutes % 60);

  return (
    <div className="bg-white border-2 border-slate-300 rounded-none shadow-xl p-4 space-y-3 font-sans text-slate-900 select-none">
      {/* 1. Header Title & Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-200 pb-2.5">
        <div className="flex items-center gap-2 font-black text-sm text-blue-900">
          <Compass className="w-4.5 h-4.5 text-blue-600 stroke-[2.5]" />
          <span>현재 상공 위치 기준 주변 관광지</span>
        </div>

        {/* Realtime vs Timeline Toggle */}
        <div className="flex items-center border border-slate-300 bg-slate-100 p-0.5 rounded-none text-xs font-black">
          <button
            onClick={() => setViewMode('realtime')}
            className={`px-2.5 py-1 cursor-pointer transition-all ${
              viewMode === 'realtime'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            실시간 주변 명소
          </button>
          <button
            onClick={() => setViewMode('timeline')}
            className={`px-2.5 py-1 cursor-pointer transition-all ${
              viewMode === 'timeline'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            시간대별 관광지
          </button>
        </div>
      </div>

      {/* Flight Time Telemetry Status */}
      <div className="bg-blue-900 text-white p-3 border-2 border-blue-950 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex items-center gap-1.5 font-bold">
          <Clock className="w-4 h-4 text-amber-400" />
          <span>경과시간: <strong className="text-amber-300">{elapsedHours > 0 ? `${elapsedHours}시간 ` : ''}{elapsedMinsRem}분</strong></span>
        </div>
        <div className="flex items-center gap-1 text-slate-200 font-bold">
          <span>도착까지 남은시간: <strong className="text-sky-300">{remHours > 0 ? `${remHours}시간 ` : ''}{remMins}분</strong></span>
        </div>
      </div>

      {viewMode === 'realtime' ? (
        <>
          {/* 2. Closest Highlight Landmark Hero Banner */}
          {closestLandmark ? (
            <div className="bg-blue-50 border-2 border-blue-400 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black font-mono text-blue-800 uppercase tracking-wider bg-white px-2 py-0.5 border border-blue-300">
                  ⚡ 현재 위치 최단거리 관광지
                </span>
                <span className="text-xs font-mono font-black text-blue-900">
                  {closestLandmark.cardinalDirection} ({closestLandmark.bearing}°) 방향
                </span>
              </div>

              <div className="flex items-start gap-3">
                <span className="text-3xl shrink-0 bg-white p-2 border border-blue-200 shadow-sm">
                  {getLandmarkEmoji(closestLandmark)}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-black text-base text-blue-950 truncate min-w-0">
                      {closestLandmark.name}
                    </h4>
                    <span className="font-mono font-black text-sm text-blue-700 shrink-0">
                      약 {closestLandmark.distanceKm.toLocaleString()} km
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 font-medium mt-1 line-clamp-2 leading-snug break-keep">
                    {closestLandmark.description || '순항 고도 상공에서 육안으로 관측 가능한 주요 지형 및 국가 대표 명소입니다.'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-xs text-slate-500 font-bold bg-slate-50 border border-dashed border-slate-300">
              현재 위치 가시 반경 내 탐지된 관광지가 없습니다.
            </div>
          )}

          {/* 3. List of Nearby Top Landmarks */}
          <div>
            <h5 className="text-xs font-black text-slate-700 mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                <span>현재 실시간 주변 탐지 명소 ({landmarks.length}개)</span>
              </span>
              <span className="text-[10px] text-slate-500 font-mono">가까운 순 정렬</span>
            </h5>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {landmarks.slice(0, 8).map((lm) => {
                const isSelected = selectedLandmark?.id === lm.id;
                return (
                  <div
                    key={lm.id}
                    onClick={() => onSelectLandmark?.(lm)}
                    className={`p-2.5 border transition-all cursor-pointer flex items-center justify-between text-xs active:scale-[0.99] ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-800 shadow-md'
                        : 'bg-slate-50 hover:bg-blue-50 border-slate-200 text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xl shrink-0">{getLandmarkEmoji(lm)}</span>
                      <div className="truncate">
                        <span className="font-black block truncate text-xs">
                          {lm.name}
                        </span>
                        <span className={`text-[10px] font-mono block ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                          {lm.country} | {lm.category}
                        </span>
                      </div>
                    </div>

                    <div className="text-right font-mono text-xs shrink-0 ml-2">
                      <span className={`font-black block ${isSelected ? 'text-white' : 'text-blue-800'}`}>
                        {lm.distanceKm} km
                      </span>
                      <span className={`text-[10px] block ${isSelected ? 'text-blue-200' : 'text-slate-500'}`}>
                        {lm.cardinalDirection}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        /* TIMELINE VIEW: Flight Schedule Landmarks by Elapsed Time */
        <div className="space-y-2.5">
          <div className="p-2.5 bg-blue-50 border border-blue-300 text-xs text-blue-900 font-bold leading-snug">
            🕒 비행 진행 시간에 따른 상공 근접 예상 관광지 타임라인
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {landmarks.map((lm, idx) => {
              const estimatedPassMin = Math.round((idx + 1) * (totalFlightMinutes / Math.max(1, landmarks.length)));
              const isPast = elapsedMinutes >= estimatedPassMin;
              const isCurrent = Math.abs(elapsedMinutes - estimatedPassMin) <= 15;

              return (
                <div
                  key={lm.id}
                  onClick={() => onSelectLandmark?.(lm)}
                  className={`p-2.5 border transition-all cursor-pointer flex items-center justify-between text-xs ${
                    isCurrent
                      ? 'bg-amber-100 border-2 border-amber-500 text-slate-900 shadow-sm'
                      : isPast
                      ? 'bg-slate-100 border-slate-300 opacity-70 text-slate-700'
                      : 'bg-white border-slate-200 text-slate-900 hover:bg-blue-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xl shrink-0">{getLandmarkEmoji(lm)}</span>
                    <div className="truncate">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-black text-[11px] px-1.5 py-0.2 bg-slate-200 text-slate-800 border border-slate-300">
                          이륙 후 {estimatedPassMin}분
                        </span>
                        {isCurrent && (
                          <span className="font-mono text-[10px] font-black bg-amber-500 text-white px-1.5 py-0.2 animate-pulse">
                            현재 상공 근접!
                          </span>
                        )}
                      </div>
                      <span className="font-black block truncate text-xs mt-1">
                        {lm.name} ({lm.country})
                      </span>
                    </div>
                  </div>

                  <div className="text-right font-mono text-xs shrink-0 ml-2">
                    <span className="font-black text-blue-800 block">{lm.distanceKm} km</span>
                    <span className="text-[10px] text-slate-500 block">{lm.cardinalDirection}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default NearbyLandmarksPanel;
