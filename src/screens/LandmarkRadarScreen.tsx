import React, { useState, useEffect, useMemo } from 'react';
import { FlightSchedule, Landmark, LandmarkWithDistance } from '../types';
import { OfflineMapView } from '../components/OfflineMapView';
import { NearbyLandmarksPanel } from '../components/NearbyLandmarksPanel';
import { interpolateGreatCircle } from '../navigation/greatCircle';
import { calculateVisibleHorizonRadiusKm, isLandmarkVisibleFromAircraft } from '../radar/visibleRadius';
import { calculateBearing, get16CardinalKorean } from '../navigation/compass';
import { calculateHaversineDistance } from '../navigation/haversine';
import { calculateFlightSpeedProfile, getDistanceBasedFlightStatus } from '../flight/speedProfile';
import landmarksData from '../data/landmarks.json';
import { Info, ArrowLeft, RotateCcw, Plane, Radio, Clock, Settings } from 'lucide-react';

interface LandmarkRadarScreenProps {
  schedule: FlightSchedule;
  onBackToSetup: () => void;
}

export const LandmarkRadarScreen: React.FC<LandmarkRadarScreenProps> = ({
  schedule,
  onBackToSetup,
}) => {
  const [isSimulating, setIsSimulating] = useState(true);
  const [simSpeedMultiplier, setSimSpeedMultiplier] = useState(1); // Default to 1x (real speed)

  // Total Great Circle distance in km
  const totalDistanceKm = useMemo(() => {
    return Math.round(
      calculateHaversineDistance(
        schedule.origin.lat,
        schedule.origin.lng,
        schedule.destination.lat,
        schedule.destination.lng
      )
    );
  }, [schedule]);

  // Speed profile calculation
  const speedProfile = useMemo(() => {
    return calculateFlightSpeedProfile(totalDistanceKm);
  }, [totalDistanceKm]);

  // Initialize progress ratio based on schedule departure time if set
  const initialProgress = useMemo(() => {
    if (schedule.departureUtcMs && speedProfile.totalDurationMs > 0) {
      const elapsedMs = Math.max(0, Date.now() - schedule.departureUtcMs);
      const ratio = elapsedMs / speedProfile.totalDurationMs;
      return Math.min(0.99, ratio);
    }
    return 0.35; // Default 35% if no departure time
  }, [schedule.departureUtcMs, speedProfile.totalDurationMs]);

  const [simProgressRatio, setSimProgressRatio] = useState(initialProgress);
  const [selectedLandmark, setSelectedLandmark] = useState<LandmarkWithDistance | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('all');

  const totalFlightMinutes = Math.round(speedProfile.totalDurationMs / (1000 * 60));
  const elapsedMinutes = Math.round(simProgressRatio * totalFlightMinutes);

  // Simulation timer tick - Real speed step calculation based on phase speed profile
  useEffect(() => {
    if (!isSimulating) return;

    const intervalMs = 100;
    const interval = setInterval(() => {
      setSimProgressRatio((prev) => {
        const currentCoveredKm = prev * totalDistanceKm;
        const status = getDistanceBasedFlightStatus(speedProfile, currentCoveredKm);
        const currentSpeedKmh = Math.max(150, status.speedKmh); // km/h

        // Instant speed (km/h) converted to distance traveled in 100ms * multiplier
        const dtHours = (intervalMs / (1000 * 3600)) * simSpeedMultiplier;
        const deltaKm = currentSpeedKmh * dtHours;
        const deltaRatio = totalDistanceKm > 0 ? deltaKm / totalDistanceKm : 0;

        let next = prev + deltaRatio;
        if (next >= 1) {
          return 0; // Loop back
        }
        return next;
      });
    }, intervalMs);

    return () => clearInterval(interval);
  }, [isSimulating, simSpeedMultiplier, speedProfile, totalDistanceKm]);

  // Current aircraft coordinates calculated along Great Circle route
  const currentPosition = useMemo(() => {
    return interpolateGreatCircle(
      schedule.origin.lat,
      schedule.origin.lng,
      schedule.destination.lat,
      schedule.destination.lng,
      simProgressRatio
    );
  }, [schedule, simProgressRatio]);

  const horizonRadiusKm = useMemo(() => {
    return calculateVisibleHorizonRadiusKm(10668); // 35,000 ft
  }, []);

  // Calculate nearby landmarks sorted by distance from current aircraft position
  const nearbyLandmarks = useMemo(() => {
    const allLandmarks = landmarksData as Landmark[];
    const result: LandmarkWithDistance[] = [];

    for (const lm of allLandmarks) {
      if (categoryFilter !== 'all') {
        if (categoryFilter === 'nature' && lm.category !== 'nature' && lm.category !== 'natural') continue;
        if (categoryFilter === 'heritage' && lm.category !== 'heritage') continue;
        if (categoryFilter === 'landmark' && lm.category !== 'landmark') continue;
        if (categoryFilter === 'city_coast' && lm.category !== 'city_coast' && lm.category !== 'city') continue;
      }

      const vis = isLandmarkVisibleFromAircraft(currentPosition.lat, currentPosition.lng, lm.lat, lm.lng);
      if (vis.isVisible) {
        const bearing = calculateBearing(currentPosition.lat, currentPosition.lng, lm.lat, lm.lng);
        const cardinalDirection = get16CardinalKorean(bearing);

        result.push({
          ...lm,
          distanceKm: Math.round(vis.distanceKm),
          bearing: Math.round(bearing),
          cardinalDirection,
        });
      }
    }

    return result.sort((a, b) => a.distanceKm - b.distanceKm);
  }, [currentPosition, categoryFilter]);

  const currentCoveredKm = simProgressRatio * totalDistanceKm;
  const currentStatus = getDistanceBasedFlightStatus(speedProfile, currentCoveredKm);

  const flightHours = Math.floor(totalFlightMinutes / 60);
  const flightMins = totalFlightMinutes % 60;

  return (
    <div className="space-y-3.5 font-sans text-slate-900 select-none animate-fadeIn">
      {/* Top Windows Bar with Route Telemetry & Flight Duration */}
      <div className="bg-white border-2 border-slate-300 rounded-none p-2.5 sm:p-3 shadow-lg flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
          <button
            onClick={onBackToSetup}
            className="px-2.5 py-1.5 sm:px-3 sm:py-2 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs border-2 border-blue-900 flex items-center gap-1 sm:gap-1.5 cursor-pointer shadow-md transition-all active:scale-95 shrink-0"
            title="노선 및 출발 시간 변경하기"
          >
            <Settings className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>노선/시간 수정</span>
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 sm:gap-2 font-black text-xs sm:text-sm min-w-0">
              <span className="px-1.5 py-0.5 bg-blue-600 text-white font-mono font-black text-[10px] sm:text-xs shrink-0">{schedule.flightNumber}</span>
              <span className="text-slate-900 truncate">{schedule.origin.name} → {schedule.destination.name}</span>
            </div>
            <span className="text-[10px] sm:text-[11px] text-slate-600 font-mono block mt-0.5 font-bold truncate">
              총 비행: <span className="text-blue-800 font-black">{flightHours > 0 ? `${flightHours}시간 ` : ''}{flightMins}분</span> ({totalDistanceKm.toLocaleString()} km) | 진행률: <span className="text-blue-700 font-black">{Math.round(simProgressRatio * 100)}%</span>
            </span>
          </div>
        </div>

        <button
          onClick={() => setSimProgressRatio(0)}
          className="px-2.5 py-1.5 sm:px-3 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-xs font-black text-slate-800 flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 shrink-0 ml-auto"
        >
          <RotateCcw className="w-3.5 h-3.5 text-blue-600" />
          <span className="hidden sm:inline">재시작</span>
        </button>
      </div>

      {/* Main Map Component with Bright Standard Map & Windows Browser Window Frame */}
      <OfflineMapView
        userLat={currentPosition.lat}
        userLng={currentPosition.lng}
        originAirport={schedule.origin}
        destAirport={schedule.destination}
        flightNumber={schedule.flightNumber}
        isSimulating={isSimulating}
        simSpeedMultiplier={simSpeedMultiplier}
        simProgressRatio={simProgressRatio}
        onToggleSimulation={() => setIsSimulating((prev) => !prev)}
        onSetSimSpeed={(spd) => setSimSpeedMultiplier(spd)}
        onSelectLandmark={(lm) => setSelectedLandmark(lm)}
        selectedLandmark={selectedLandmark}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={(cat) => setCategoryFilter(cat)}
        onOpenSetup={onBackToSetup}
      />

      {/* Nearby Landmarks Info Panel with Realtime & Timeline Elapsed View */}
      <NearbyLandmarksPanel
        landmarks={nearbyLandmarks}
        selectedLandmark={selectedLandmark}
        onSelectLandmark={(lm) => setSelectedLandmark(lm)}
        elapsedMinutes={elapsedMinutes}
        totalFlightMinutes={totalFlightMinutes}
      />

      {/* Visible Horizon Disclaimer Box */}
      <div className="bg-blue-50 border-2 border-blue-200 rounded-none p-3 text-xs text-slate-800 flex items-start gap-2.5 shadow-sm">
        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <div className="text-[11px] leading-relaxed space-y-0.5">
          <span className="font-extrabold text-blue-900 block">시간별 비행 이동 및 육안 가시반경 안내</span>
          대권항로 수리 알고리즘을 바탕으로 시간 경과에 따라 비행기 위치가 실시간 이동하며, 해당 좌표 상공에서 관측 가능한 근접 명소를 탐지하여 안내합니다.
        </div>
      </div>
    </div>
  );
};

export default LandmarkRadarScreen;
