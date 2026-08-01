import React, { useState } from 'react';
import { Airport, FlightSchedule } from '../types';
import { RoutePresetList } from '../components/RoutePresetList';
import { AirportPicker } from '../components/AirportPicker';
import { estimateFlightDurationMs } from '../flight/durationEstimate';
import { calculateHaversineDistance } from '../navigation/haversine';
import { createDepartNowUtcMs } from '../flight/progressEstimator';
import { Plane, RotateCcw, ArrowRight, Settings, Clock, Navigation, MapPin, Calendar } from 'lucide-react';
import { AdMobBridge } from '../services/admobBridge';

interface FlightRouteSetupScreenProps {
  currentSchedule: FlightSchedule;
  onUpdateSchedule: (newSchedule: FlightSchedule) => void;
  onStartTracking: () => void;
}

export const FlightRouteSetupScreen: React.FC<FlightRouteSetupScreenProps> = ({
  currentSchedule,
  onUpdateSchedule,
  onStartTracking,
}) => {
  const [isAirportPickerOpen, setIsAirportPickerOpen] = useState(false);
  const [flightNumber, setFlightNumber] = useState(currentSchedule.flightNumber);

  // Time picker input state (HH:MM) - start empty per user request
  const [departureTimeInput, setDepartureTimeInput] = useState('');

  const handleSelectPresetRoute = (origin: Airport, destination: Airport, fNum: string) => {
    const estimatedDurationMs = estimateFlightDurationMs(
      origin.lat,
      origin.lng,
      destination.lat,
      destination.lng
    );

    setFlightNumber(fNum);
    onUpdateSchedule({
      ...currentSchedule,
      flightNumber: fNum,
      origin,
      destination,
      totalDurationMs: estimatedDurationMs,
      departureUtcMs: undefined,
      manualDeparture: false,
    });
  };

  const handleSelectRouteFromPicker = (origin: Airport, destination: Airport) => {
    const estimatedDurationMs = estimateFlightDurationMs(
      origin.lat,
      origin.lng,
      destination.lat,
      destination.lng
    );

    onUpdateSchedule({
      ...currentSchedule,
      origin,
      destination,
      totalDurationMs: estimatedDurationMs,
      departureUtcMs: undefined,
      manualDeparture: false,
    });
  };

  const handleDepartNow = () => {
    const nowUtc = createDepartNowUtcMs();
    const now = new Date(nowUtc);
    setDepartureTimeInput(`${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`);

    onUpdateSchedule({
      ...currentSchedule,
      departureUtcMs: nowUtc,
      manualDeparture: true,
    });
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = e.target.value;
    setDepartureTimeInput(newTime);

    if (newTime) {
      const [hours, minutes] = newTime.split(':').map(Number);
      const updatedDate = new Date();
      updatedDate.setHours(hours, minutes, 0, 0);

      onUpdateSchedule({
        ...currentSchedule,
        departureUtcMs: updatedDate.getTime(),
        manualDeparture: true,
      });
    } else {
      onUpdateSchedule({
        ...currentSchedule,
        departureUtcMs: undefined,
        manualDeparture: false,
      });
    }
  };

  // Calculate Great Circle Distance in km
  const totalDistanceKm = Math.round(
    calculateHaversineDistance(
      currentSchedule.origin.lat,
      currentSchedule.origin.lng,
      currentSchedule.destination.lat,
      currentSchedule.destination.lng
    )
  );

  const totalMinutes = Math.round(currentSchedule.totalDurationMs / (1000 * 60));
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;

  return (
    <div className="bg-white border-2 border-slate-300 rounded-3xl shadow-xl font-sans text-slate-900 select-none overflow-hidden animate-fadeIn space-y-0">
      <div className="p-4 sm:p-5 space-y-4">
        {/* Header Title with Step 1 Banner */}
        <div className="border-b-2 border-slate-200 pb-3 space-y-2">
          <div className="bg-amber-100 border border-amber-300 p-2.5 rounded-xl flex items-center gap-2 text-amber-900 text-xs font-black">
            <span className="bg-amber-500 text-white text-[10px] px-2 py-0.5 rounded font-mono shrink-0">1단계 필수</span>
            <span className="break-keep">데이터 지도앱 이용 전, 비행 노선과 이륙시간을 먼저 설정해 주세요!</span>
          </div>

          <div className="flex items-center justify-between pt-1 gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <Plane className="w-5 h-5 text-blue-600 stroke-[2.5] shrink-0" />
              <div className="min-w-0">
                <h2 className="text-base font-black tracking-tight text-blue-950 truncate">비행 노선 및 이륙시간 설정</h2>
                <p className="text-[11px] text-slate-600 font-bold break-keep">노선(출발지/도착지) 및 이륙시간을 지정한 후 레이더 지도로 이동합니다.</p>
              </div>
            </div>

            <button
              onClick={() => setIsAirportPickerOpen(true)}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white border border-blue-800 text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 shrink-0 shadow-sm"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>공항 변경/검색</span>
            </button>
          </div>
        </div>

        {/* Boarding Pass Ticket Card Design */}
        <div className="relative bg-gradient-to-br from-blue-900 via-blue-950 to-slate-900 text-white border-2 border-blue-900 rounded-2xl shadow-2xl overflow-hidden p-4 sm:p-5 space-y-4">
          {/* Ticket Header Bar */}
          <div className="flex items-center justify-between border-b border-blue-800/80 pb-3">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-blue-500 text-slate-950 font-black text-[10px] uppercase tracking-wider rounded-sm">
                BOARDING PASS / 탑승권
              </span>
              <span className="font-mono text-xs font-bold text-blue-300">SKYMODE AIRWAYS</span>
            </div>
            <div className="flex items-center gap-3 font-mono text-xs">
              <span className="text-blue-300">FLIGHT: <strong className="text-amber-400 font-black">{currentSchedule.flightNumber}</strong></span>
              <span className="text-blue-300 hidden sm:inline">CLASS: <strong className="text-white font-black">FIRST</strong></span>
            </div>
          </div>

          {/* Clickable Origin / Flight Arrow / Clickable Destination Grid */}
          <div className="grid grid-cols-1 md:grid-cols-7 gap-3 items-center">
            {/* Origin Airport Interactive Card (Col 3) */}
            <div
              onClick={() => setIsAirportPickerOpen(true)}
              className="md:col-span-3 bg-blue-900/60 hover:bg-blue-800/80 border-2 border-blue-400/50 hover:border-amber-400 p-3.5 rounded-xl cursor-pointer transition-all group relative overflow-hidden active:scale-[0.98]"
            >
              <div className="flex justify-between items-start mb-1">
                <span className="text-[10px] text-blue-300 font-extrabold uppercase tracking-wider flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-amber-400" />
                  출발 공항 (ORIGIN)
                </span>
                <span className="text-[10px] bg-amber-400 text-slate-950 font-black px-1.5 py-0.5 rounded group-hover:scale-105 transition-transform">
                  공항 변경 ✈️
                </span>
              </div>
              <span className="font-mono text-3xl font-black text-amber-400 block tracking-tight group-hover:text-amber-300">
                {currentSchedule.origin.iata}
              </span>
              <span className="text-xs font-black text-white block truncate mt-0.5">
                {currentSchedule.origin.name}
              </span>
              <span className="text-[11px] text-blue-200 block font-medium">
                {currentSchedule.origin.city}, {currentSchedule.origin.country}
              </span>
            </div>

            {/* Flight Direction & Duration (Col 1) */}
            <div className="md:col-span-1 flex flex-col items-center justify-center space-y-1 py-1">
              <span className="font-mono text-[11px] text-blue-200 font-bold whitespace-nowrap">
                {hours > 0 ? `${hours}h ` : ''}{mins}m
              </span>
              <div className="w-full flex items-center justify-center gap-1 text-amber-400">
                <div className="h-[2px] bg-blue-400/50 flex-1"></div>
                <Plane className="w-4 h-4 transform rotate-90 shrink-0 text-amber-400" />
                <div className="h-[2px] bg-blue-400/50 flex-1"></div>
              </div>
              <span className="font-mono text-[10px] text-blue-300 font-semibold">
                {totalDistanceKm.toLocaleString()} km
              </span>
            </div>

            {/* Destination Airport Interactive Card (Col 3) */}
            <div
              onClick={() => setIsAirportPickerOpen(true)}
              className="md:col-span-3 bg-blue-900/60 hover:bg-blue-800/80 border-2 border-blue-400/50 hover:border-amber-400 p-3.5 rounded-xl cursor-pointer transition-all group relative overflow-hidden active:scale-[0.98]"
            >
              <div className="flex justify-between items-start mb-1">
                <span className="text-[10px] text-blue-300 font-extrabold uppercase tracking-wider flex items-center gap-1">
                  <Navigation className="w-3 h-3 text-sky-400" />
                  도착 공항 (DESTINATION)
                </span>
                <span className="text-[10px] bg-sky-400 text-slate-950 font-black px-1.5 py-0.5 rounded group-hover:scale-105 transition-transform">
                  공항 변경 ✈️
                </span>
              </div>
              <span className="font-mono text-3xl font-black text-sky-300 block tracking-tight group-hover:text-white">
                {currentSchedule.destination.iata}
              </span>
              <span className="text-xs font-black text-white block truncate mt-0.5">
                {currentSchedule.destination.name}
              </span>
              <span className="text-[11px] text-blue-200 block font-medium">
                {currentSchedule.destination.city}, {currentSchedule.destination.country}
              </span>
            </div>
          </div>

          {/* Ticket Perforation Dashed Line & Side Notches */}
          <div className="relative flex items-center my-2">
            <div className="absolute -left-7 w-5 h-5 bg-white border-r-2 border-slate-300 rounded-full"></div>
            <div className="w-full border-b-2 border-dashed border-blue-700/70"></div>
            <div className="absolute -right-7 w-5 h-5 bg-white border-l-2 border-slate-300 rounded-full"></div>
          </div>

          {/* Ticket Bottom Stub & Barcode */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
            <div className="flex items-center gap-4 font-mono">
              <div>
                <span className="text-[9px] text-blue-300 block">PASSENGER</span>
                <span className="font-black text-white text-xs">VIP PASSENGER</span>
              </div>
              <div>
                <span className="text-[9px] text-blue-300 block">GATE / SEAT</span>
                <span className="font-black text-amber-400 text-xs">A12 / 14F</span>
              </div>
              <div>
                <span className="text-[9px] text-blue-300 block">DEPARTURE STATUS</span>
                <span className="font-black text-emerald-400 text-xs">
                  {departureTimeInput ? `${departureTimeInput} 이륙 확정` : '이륙시간 대기중'}
                </span>
              </div>
            </div>

            {/* Flight Barcode Visual */}
            <div className="bg-white p-2 rounded flex flex-col items-center justify-center shrink-0">
              <div className="flex gap-[2px] h-6 items-center">
                {[2,1,3,1,2,4,1,2,3,1,2,1,3,2,1,4,1,2].map((w, idx) => (
                  <div key={idx} className="bg-slate-900 h-full" style={{ width: `${w * 1.5}px` }}></div>
                ))}
              </div>
              <span className="font-mono text-[8px] text-slate-800 font-bold tracking-widest mt-0.5">
                *{currentSchedule.origin.iata}-{currentSchedule.destination.iata}*
              </span>
            </div>
          </div>
        </div>

        {/* Quick Preset Routes */}
        <div className="space-y-1.5">
          <span className="text-xs font-black text-blue-900 block tracking-wide">인기 추천 노선 빠른 선택</span>
          <RoutePresetList
            onSelectPresetRoute={handleSelectPresetRoute}
            activeOriginIata={currentSchedule.origin.iata}
            activeDestIata={currentSchedule.destination.iata}
          />
        </div>

        {/* Departure Time Setup Controls */}
        <div className="bg-blue-50 border-2 border-blue-300 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between border-b border-blue-200 pb-2">
            <span className="text-xs font-black text-blue-950 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>실제 이륙시간 설정 (필수)</span>
            </span>
            <button
              onClick={handleDepartNow}
              className="px-2.5 py-1 bg-white hover:bg-blue-100 text-blue-900 border border-blue-300 text-xs font-mono font-black flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow-sm"
            >
              <RotateCcw className="w-3 h-3 text-blue-600" />
              <span>지금 이륙 (현재 시각 적용)</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex-1 space-y-1">
              <label className="text-[11px] font-bold text-slate-700 block">
                이륙시각 (HH:MM): {departureTimeInput ? <span className="text-blue-700 font-black">({departureTimeInput})</span> : <span className="text-amber-600 font-bold">(미설정시 현재 시각으로 자동 적용)</span>}
              </label>
              <input
                type="time"
                value={departureTimeInput}
                onChange={handleTimeChange}
                placeholder="HH:MM"
                className="w-full bg-white border-2 border-slate-300 px-3 py-1.5 font-mono text-sm font-black text-blue-950 outline-none focus:border-blue-600"
              />
            </div>

            <div className="flex-1 space-y-1">
              <label className="text-[11px] font-bold text-slate-700 block">예상 비행 소요시간:</label>
              <div className="bg-white border-2 border-slate-300 px-3 py-1.5 font-mono text-sm font-black text-blue-700">
                {hours > 0 ? `${hours}시간 ` : ''}{mins}분 ({totalDistanceKm.toLocaleString()} km)
              </div>
            </div>
          </div>
        </div>

        {/* Action CTA Button */}
        <button
          onClick={async () => {
            if (!departureTimeInput) {
              handleDepartNow();
            }
            await AdMobBridge.showInterstitial('route_save');
            onStartTracking();
          }}
          className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-black text-sm border-2 border-blue-900 flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-[0.98] transition-all"
        >
          <Navigation className="w-4 h-4 fill-current shrink-0" />
          <span className="break-keep">노선 및 시간 설정 완료 ➔ 레이더 지도 탐지 시작</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>

        {/* Airport Picker Modal */}
        <AirportPicker
          isOpen={isAirportPickerOpen}
          onClose={() => setIsAirportPickerOpen(false)}
          onSelectRoute={handleSelectRouteFromPicker}
          currentOrigin={currentSchedule.origin}
          currentDestination={currentSchedule.destination}
        />
      </div>
    </div>
  );
};
