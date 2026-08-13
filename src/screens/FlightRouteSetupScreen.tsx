import React, { useState, useMemo } from 'react';
import { Airport, FlightSchedule } from '../types';
import { RoutePresetList } from '../components/RoutePresetList';
import { AirportPicker } from '../components/AirportPicker';
import { FlightRouteMap } from '../components/FlightRouteMap';
import { estimateFlightDurationMs } from '../flight/durationEstimate';
import { calculateHaversineDistance } from '../navigation/haversine';
import { createDepartNowUtcMs } from '../flight/progressEstimator';
import { AIRCRAFT_MODELS, getAircraftModel } from '../data/aircraftModels';
import {
  Plane,
  RotateCcw,
  ArrowRight,
  Search,
  Clock,
  MapPin,
  Check,
  ChevronDown,
  ChevronUp,
  Filter,
  SlidersHorizontal,
  Ticket,
  Compass,
  ArrowLeftRight,
  Sparkles,
} from 'lucide-react';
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
  const [isAirportPickerOpen, setIsAirportPickerOpen] = useState(true);
  const [flightNumberInput, setFlightNumberInput] = useState(currentSchedule.flightNumber || 'KE703');
  const [selectedAircraftId, setSelectedAircraftId] = useState<string>(
    currentSchedule.aircraftModel || 'b787'
  );
  const [manufacturerFilter, setManufacturerFilter] = useState<'ALL' | 'Boeing' | 'Airbus'>('ALL');
  const [isAircraftListExpanded, setIsAircraftListExpanded] = useState(false);

  // Departure Time picker input state (HH:MM)
  const [departureTimeInput, setDepartureTimeInput] = useState(() => {
    if (currentSchedule.departureUtcMs) {
      const d = new Date(currentSchedule.departureUtcMs);
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  });

  const activeAircraft = getAircraftModel(selectedAircraftId);

  const handleSelectPresetRoute = (
    origin: Airport,
    destination: Airport,
    fNum: string,
    aircraftModel?: string
  ) => {
    const targetAircraft = aircraftModel || selectedAircraftId;
    const estimatedDurationMs = estimateFlightDurationMs(
      origin.lat,
      origin.lng,
      destination.lat,
      destination.lng,
      targetAircraft
    );

    setFlightNumberInput(fNum);
    setSelectedAircraftId(targetAircraft);

    onUpdateSchedule({
      ...currentSchedule,
      flightNumber: fNum,
      aircraftModel: targetAircraft,
      origin,
      destination,
      totalDurationMs: estimatedDurationMs,
      departureUtcMs: undefined,
      manualDeparture: false,
    });
  };

  const handleSelectRouteFromPicker = (origin: Airport, destination: Airport) => {
    const targetAircraft = currentSchedule.aircraftModel || selectedAircraftId;
    const estimatedDurationMs = estimateFlightDurationMs(
      origin.lat,
      origin.lng,
      destination.lat,
      destination.lng,
      targetAircraft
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

  const handleSwapAirports = () => {
    const origin = currentSchedule.destination;
    const destination = currentSchedule.origin;
    const targetAircraft = currentSchedule.aircraftModel || selectedAircraftId;
    const estimatedDurationMs = estimateFlightDurationMs(
      origin.lat,
      origin.lng,
      destination.lat,
      destination.lng,
      targetAircraft
    );

    onUpdateSchedule({
      ...currentSchedule,
      origin,
      destination,
      totalDurationMs: estimatedDurationMs,
    });
  };

  const handleFlightNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.toUpperCase();
    setFlightNumberInput(val);
    onUpdateSchedule({
      ...currentSchedule,
      flightNumber: val || 'KE703',
    });
  };

  const handleAircraftChange = (modelId: string) => {
    setSelectedAircraftId(modelId);
    const newDurationMs = estimateFlightDurationMs(
      currentSchedule.origin.lat,
      currentSchedule.origin.lng,
      currentSchedule.destination.lat,
      currentSchedule.destination.lng,
      modelId
    );
    onUpdateSchedule({
      ...currentSchedule,
      aircraftModel: modelId,
      totalDurationMs: newDurationMs,
    });
  };

  const handleDepartNow = () => {
    const nowUtc = createDepartNowUtcMs();
    const now = new Date(nowUtc);
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setDepartureTimeInput(timeStr);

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

  // Distance calculation
  const totalDistanceKm = Math.round(
    calculateHaversineDistance(
      currentSchedule.origin.lat,
      currentSchedule.origin.lng,
      currentSchedule.destination.lat,
      currentSchedule.destination.lng
    )
  );
  const totalDistanceNm = Math.round(totalDistanceKm * 0.539957);

  const totalMinutes = Math.round(currentSchedule.totalDurationMs / (1000 * 60));
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;

  // Arrival ETA calculation
  let etaString = '--:--';
  if (departureTimeInput) {
    const [h, m] = departureTimeInput.split(':').map(Number);
    const depMin = (isNaN(h) ? 0 : h) * 60 + (isNaN(m) ? 0 : m);
    const arrMin = (depMin + totalMinutes) % (24 * 60);
    const arrH = Math.floor(arrMin / 60);
    const arrM = arrMin % 60;
    const dayOffset = Math.floor((depMin + totalMinutes) / (24 * 60));
    etaString = `${String(arrH).padStart(2, '0')}:${String(arrM).padStart(2, '0')}${
      dayOffset > 0 ? ` (+${dayOffset})` : ''
    }`;
  }

  // Filter aircraft models by manufacturer tab
  const filteredAircraftModels = useMemo(() => {
    return AIRCRAFT_MODELS.filter((m) => {
      if (manufacturerFilter === 'ALL') return true;
      return m.manufacturer === manufacturerFilter;
    });
  }, [manufacturerFilter]);

  return (
    <div className="w-full max-w-xl md:max-w-2xl lg:max-w-3xl mx-auto space-y-4 font-sans select-none animate-fadeIn pb-12 px-2 sm:px-4">
      {/* 0. INTERACTIVE FLIGHT ROUTE MAP (시각적 노선 지도) */}
      <FlightRouteMap
        origin={currentSchedule.origin}
        destination={currentSchedule.destination}
        flightNumber={flightNumberInput}
        aircraftName={activeAircraft.name}
      />

      {/* 1. AUTHENTIC SLEEK AIRLINE BOARDING PASS TICKET */}
      <div className="bg-white text-zinc-900 rounded-2xl sm:rounded-3xl shadow-2xl border border-zinc-300 relative overflow-hidden font-mono select-none">
        {/* Top Header Strip: Airline Branding & Search Button */}
        <div className="bg-slate-950 text-white px-3.5 sm:px-5 py-2.5 flex items-center justify-between gap-2 border-b-2 border-amber-400">
          <div className="flex items-center gap-2 min-w-0">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs sm:text-sm font-black tracking-wider text-white uppercase font-mono whitespace-nowrap">
                  SKYMODE AIR
                </span>
                <span className="text-[9px] bg-amber-400 text-black font-black px-1.5 py-0.5 rounded uppercase tracking-wider font-sans shrink-0">
                  FIRST CLASS
                </span>
              </div>
              <span className="text-[9px] text-zinc-400 tracking-wider font-sans uppercase block truncate">
                BOARDING PASS • 탑승권
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsAirportPickerOpen(true)}
            className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white active:scale-95 rounded-lg text-xs font-sans font-extrabold flex items-center gap-1 transition-all cursor-pointer shadow-xs border border-blue-400 shrink-0 whitespace-nowrap"
          >
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span>공항/노선 검색</span>
          </button>
        </div>

        {/* Main Ticket Surface (Single Clean Surface) */}
        <div className="p-4 sm:p-5 space-y-4 bg-gradient-to-b from-slate-50/80 to-white">
          {/* Main Flight Route Section */}
          <div className="flex items-center justify-between gap-2">
            {/* Origin */}
            <button
              type="button"
              onClick={() => setIsAirportPickerOpen(true)}
              className="flex-1 text-left group cursor-pointer min-w-0"
            >
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest font-sans block">FROM / 출발지</span>
              <div className="text-3xl sm:text-4xl font-black text-zinc-900 group-hover:text-blue-600 transition-colors tracking-tight font-mono my-0.5">
                {currentSchedule.origin.iata}
              </div>
              <div className="text-xs font-black text-zinc-800 truncate font-sans">
                {currentSchedule.origin.name}
              </div>
              <div className="text-[10px] text-zinc-500 font-sans truncate">
                {currentSchedule.origin.city}
              </div>
            </button>

            {/* Flight Graphic Divider */}
            <div className="flex flex-col items-center justify-center shrink-0 px-2 text-center">
              <span className="text-[10px] font-black text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200 font-sans whitespace-nowrap">
                {hours > 0 ? `${hours}시간 ` : ''}{mins}분
              </span>

              <div className="flex items-center gap-1 my-1">
                <div className="w-4 sm:w-8 border-t-2 border-dashed border-zinc-300" />
                <button
                  type="button"
                  onClick={handleSwapAirports}
                  title="출발지/도착지 바꿈"
                  className="w-6 h-6 bg-zinc-900 hover:bg-blue-600 text-white rounded-full flex items-center justify-center active:scale-90 transition-all cursor-pointer shadow-xs"
                >
                  <ArrowLeftRight className="w-3 h-3" />
                </button>
                <div className="w-4 sm:w-8 border-t-2 border-dashed border-zinc-300" />
              </div>

              <span className="text-[10px] font-bold text-zinc-400 font-mono">
                {totalDistanceKm.toLocaleString()} KM
              </span>
            </div>

            {/* Destination */}
            <button
              type="button"
              onClick={() => setIsAirportPickerOpen(true)}
              className="flex-1 text-right group cursor-pointer min-w-0"
            >
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest font-sans block">TO / 도착지</span>
              <div className="text-3xl sm:text-4xl font-black text-zinc-900 group-hover:text-blue-600 transition-colors tracking-tight font-mono my-0.5">
                {currentSchedule.destination.iata}
              </div>
              <div className="text-xs font-black text-zinc-800 truncate font-sans">
                {currentSchedule.destination.name}
              </div>
              <div className="text-[10px] text-zinc-500 font-sans truncate">
                {currentSchedule.destination.city}
              </div>
            </button>
          </div>

          {/* Ticket Information Bar (Horizontal Integrated Columns) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-zinc-200 text-xs">
            {/* Passenger */}
            <div>
              <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block font-sans">PASSENGER</span>
              <span className="font-extrabold text-zinc-900 font-mono truncate block">CAPTAIN</span>
            </div>

            {/* Aircraft */}
            <div>
              <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block font-sans">AIRCRAFT</span>
              <span className="font-extrabold text-zinc-900 font-mono truncate block">{activeAircraft.name}</span>
            </div>

            {/* Gate / Seat */}
            <div>
              <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block font-sans">GATE / SEAT</span>
              <span className="font-extrabold text-zinc-900 font-mono truncate block">GATE A3 • 01A</span>
            </div>

            {/* Flight No (Editable) */}
            <div>
              <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block font-sans">FLIGHT NO</span>
              <input
                type="text"
                value={flightNumberInput}
                onChange={handleFlightNumberChange}
                maxLength={8}
                className="w-full bg-zinc-100 border border-zinc-300 focus:border-zinc-900 font-mono font-black text-xs px-1.5 py-0.5 rounded outline-none uppercase tracking-wider text-left"
              />
            </div>
          </div>

          {/* Time Controls Bar */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-200">
            {/* Departure Time Field */}
            <div className="bg-zinc-50 p-2 rounded-lg border border-zinc-200 flex flex-col gap-1">
              <div className="flex items-center justify-between font-sans">
                <span className="text-[10px] font-black text-zinc-600 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-zinc-800" />
                  이륙 시각 (DEPARTURE)
                </span>
                <button
                  type="button"
                  onClick={handleDepartNow}
                  className="px-1.5 py-0.5 bg-black hover:bg-zinc-800 text-white rounded text-[9px] font-bold transition-all cursor-pointer"
                >
                  지금
                </button>
              </div>
              <input
                type="time"
                value={departureTimeInput}
                onChange={handleTimeChange}
                className="w-full font-mono text-sm font-black text-zinc-900 bg-white border border-zinc-300 rounded px-2 py-0.5 text-center outline-none"
              />
            </div>

            {/* Arrival ETA Field */}
            <div className="bg-zinc-50 p-2 rounded-lg border border-zinc-200 flex flex-col gap-1">
              <div className="flex items-center justify-between font-sans">
                <span className="text-[10px] font-black text-zinc-600 flex items-center gap-1">
                  <Compass className="w-3 h-3 text-zinc-800" />
                  도착 예정 (EST. ARRIVAL)
                </span>
                <span className="text-[9px] font-mono text-blue-700 bg-blue-100 px-1 rounded font-bold">ETA</span>
              </div>
              <div className="w-full font-mono text-sm font-black text-blue-700 bg-blue-50 border border-blue-200 rounded px-2 py-0.5 text-center">
                {etaString}
              </div>
            </div>
          </div>
        </div>

        {/* Perforated Tear Line with Notches */}
        <div className="relative bg-zinc-100 py-0.5">
          <div className="border-t border-dashed border-zinc-300 mx-3" />
          <div className="absolute -left-3 -top-3 w-6 h-6 rounded-full bg-[#070D1B] border border-zinc-300 z-10" />
          <div className="absolute -right-3 -top-3 w-6 h-6 rounded-full bg-[#070D1B] border border-zinc-300 z-10" />
        </div>

        {/* Bottom Barcode & ETKT Line */}
        <div className="bg-white px-4 py-2.5 flex flex-col items-center justify-center gap-1">
          <div className="flex items-end gap-[2px] h-6 opacity-80">
            <div className="w-[2px] h-full bg-black" />
            <div className="w-[1px] h-full bg-black" />
            <div className="w-[3px] h-full bg-black" />
            <div className="w-[2px] h-full bg-black" />
            <div className="w-[1px] h-full bg-black" />
            <div className="w-[4px] h-full bg-black" />
            <div className="w-[1px] h-full bg-black" />
            <div className="w-[2px] h-full bg-black" />
            <div className="w-[3px] h-full bg-black" />
            <div className="w-[1px] h-full bg-black" />
            <div className="w-[4px] h-full bg-black" />
            <div className="w-[2px] h-full bg-black" />
            <div className="w-[1px] h-full bg-black" />
            <div className="w-[3px] h-full bg-black" />
            <div className="w-[2px] h-full bg-black" />
            <div className="w-[4px] h-full bg-black" />
            <div className="w-[1px] h-full bg-black" />
            <div className="w-[2px] h-full bg-black" />
          </div>
          <span className="text-[9px] font-mono font-bold text-zinc-500 tracking-widest uppercase">
            ETKT 180-829104829 • {flightNumberInput} • {currentSchedule.origin.iata} ➔ {currentSchedule.destination.iata}
          </span>
        </div>
      </div>

      {/* 2. AIRCRAFT MODEL SHOWCASE (검은색 / 흰색 모노크롬) */}
      <div className="bg-black border-2 border-zinc-800 rounded-3xl p-4 sm:p-6 text-white shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
              SELECTED AIRCRAFT
            </span>
            <h2 className="text-base sm:text-xl font-extrabold text-white">
              {activeAircraft.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setIsAircraftListExpanded(!isAircraftListExpanded)}
            className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 active:scale-95 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border border-zinc-700 shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-300" />
            <span>{isAircraftListExpanded ? '목록 접기 ▲' : '기종 변경 ▼'}</span>
            {isAircraftListExpanded ? (
              <ChevronUp className="w-3.5 h-3.5 text-zinc-400" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
            )}
          </button>
        </div>

        {/* Big Aircraft Image */}
        <div className="bg-zinc-950 border border-zinc-800/90 rounded-2xl p-4 sm:p-6 flex flex-col items-center justify-center relative overflow-hidden">
          <img
            src={activeAircraft.image}
            alt={activeAircraft.name}
            className="h-32 sm:h-52 md:h-60 object-contain filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.9)] my-1 transition-transform duration-300 hover:scale-105"
          />

          <div className="w-full flex items-center justify-between text-xs font-mono text-zinc-400 pt-2.5 border-t border-zinc-800">
            <span>{activeAircraft.manufacturer}</span>
            <span className="px-2.5 py-0.5 rounded-full bg-white text-black font-extrabold text-[11px]">
              {activeAircraft.code}
            </span>
            <span>{activeAircraft.type}</span>
          </div>
        </div>

        {/* Collapsible Aircraft Selection List */}
        {isAircraftListExpanded && (
          <div className="space-y-3 pt-3 border-t border-zinc-800 animate-fadeIn">
            <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar pb-1">
              <span className="text-xs font-semibold text-zinc-400 shrink-0 flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-zinc-300" />
                기종 목록 필터:
              </span>

              <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-800 shrink-0">
                {(['ALL', 'Boeing', 'Airbus'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setManufacturerFilter(tab)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      manufacturerFilter === tab
                        ? 'bg-white text-black font-bold'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {tab === 'ALL' ? '전체' : tab}
                  </button>
                ))}
              </div>
            </div>

            {/* List Rows */}
            <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1 custom-scrollbar">
              {filteredAircraftModels.map((model) => {
                const isSelected = selectedAircraftId === model.id;
                return (
                  <div
                    key={model.id}
                    onClick={() => handleAircraftChange(model.id)}
                    className={`p-2.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-2.5 group active:scale-[0.99] ${
                      isSelected
                        ? 'bg-zinc-900 border-white ring-1 ring-white/40'
                        : 'bg-zinc-950 border-zinc-800/90 hover:border-zinc-700'
                    }`}
                  >
                    {/* Thumbnail */}
                    <div className="w-16 h-11 sm:w-20 sm:h-13 bg-zinc-900 border border-zinc-800 rounded-xl p-1 shrink-0 flex items-center justify-center">
                      <img
                        src={model.image}
                        alt={model.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>

                    {/* Model Info */}
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="text-xs sm:text-sm font-bold text-white truncate">
                        {model.name}
                      </div>

                      <div className="flex items-center gap-1 flex-wrap">
                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-200 border border-zinc-700 font-semibold">
                          {model.code}
                        </span>
                        <span className="text-[9px] text-zinc-400 bg-zinc-900 px-1.5 py-0.2 rounded font-medium border border-zinc-800">
                          {model.manufacturer}
                        </span>
                      </div>
                    </div>

                    {/* Check Button */}
                    <div className="shrink-0">
                      {isSelected ? (
                        <div className="px-2.5 py-1 bg-white text-black font-bold rounded-xl text-[11px] flex items-center gap-1 shadow-md">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                          <span>선택됨</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-xl text-[11px] font-semibold transition-all"
                        >
                          선택
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 3. POPULAR PRESET ROUTES (검은색 / 흰색 모노크롬) */}
      <div className="bg-black border-2 border-zinc-800 rounded-3xl p-4 sm:p-5 text-white space-y-3 shadow-xl">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-400">
            인기 추천 노선
          </span>
          <span className="text-[10px] font-mono text-zinc-500">
            {currentSchedule.origin.iata} → {currentSchedule.destination.iata}
          </span>
        </div>

        <RoutePresetList
          onSelectPresetRoute={handleSelectPresetRoute}
          activeOriginIata={currentSchedule.origin.iata}
          activeDestIata={currentSchedule.destination.iata}
        />
      </div>

      {/* 4. LAUNCH TRACKING BUTTON (관제 시작 버튼) */}
      <button
        type="button"
        onClick={async () => {
          if (!departureTimeInput) {
            handleDepartNow();
          }
          await AdMobBridge.showInterstitial('route_save');
          onStartTracking();
        }}
        className="w-full py-4 bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white font-extrabold text-base sm:text-lg rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-xl shadow-blue-600/30 transition-all border border-blue-500"
      >
        <span>실시간 비행 관제 시작</span>
        <ArrowRight className="w-5 h-5 shrink-0" />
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
  );
};
