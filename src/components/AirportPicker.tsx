import React, { useState } from 'react';
import { Airport } from '../types';
import airportsData from '../data/airports.json';
import { Search, X, PlaneTakeoff, Globe } from 'lucide-react';

interface AirportPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectRoute: (origin: Airport, destination: Airport) => void;
  currentOrigin?: Airport;
  currentDestination?: Airport;
}

const CONTINENTS = ['전체', '아시아', '유럽', '북미', '남미', '중동', '아프리카', '오세아니아'];

export const AirportPicker: React.FC<AirportPickerProps> = ({
  isOpen,
  onClose,
  onSelectRoute,
  currentOrigin,
  currentDestination,
}) => {
  const airports: Airport[] = airportsData as Airport[];
  const [selectedOrigin, setSelectedOrigin] = useState<Airport | undefined>(currentOrigin || airports[0]);
  const [selectedDest, setSelectedDest] = useState<Airport | undefined>(currentDestination || airports[2]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedContinent, setSelectedContinent] = useState('전체');

  if (!isOpen) return null;

  const term = searchTerm.trim().toLowerCase();
  const filteredAirports = airports.filter((a) => {
    const matchesContinent =
      selectedContinent === '전체' || a.continent === selectedContinent;
    
    if (!matchesContinent) return false;
    if (!term) return true;

    return (
      a.iata.toLowerCase().includes(term) ||
      (a.icao && a.icao.toLowerCase().includes(term)) ||
      a.name.toLowerCase().includes(term) ||
      a.city.toLowerCase().includes(term) ||
      a.country.toLowerCase().includes(term) ||
      (a.continent && a.continent.toLowerCase().includes(term))
    );
  });

  const handleApply = () => {
    if (selectedOrigin && selectedDest && selectedOrigin.iata !== selectedDest.iata) {
      onSelectRoute(selectedOrigin, selectedDest);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
      {/* White Window Container */}
      <div className="bg-white border-2 border-slate-300 rounded-2xl shadow-2xl max-w-lg w-full font-sans text-slate-900 select-none overflow-hidden space-y-0">
        <div className="p-4 sm:p-5 space-y-3">
          {/* Header */}
          <div className="flex items-center justify-between border-b-2 border-slate-200 pb-2.5">
            <div className="flex items-center gap-2">
              <PlaneTakeoff className="w-5 h-5 text-blue-600 stroke-[2.5]" />
              <div>
                <h3 className="text-sm font-black text-blue-950">전 세계 상업용 공항 검색 및 노선 지정</h3>
                <p className="text-[11px] text-slate-600 font-bold">아시아·유럽·북미·남미·중동·아프리카·오세아니아 공항 탐색</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer text-slate-500 hover:text-slate-900"
            >
              <X className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>

          {/* Selected Route Display */}
          <div className="grid grid-cols-2 gap-2 bg-blue-50/90 p-3 border-2 border-blue-200 text-xs">
            <div className="border-r-2 border-blue-200 pr-2">
              <span className="text-[10px] text-blue-900 font-extrabold block mb-0.5">출발 공항 (ORIGIN)</span>
              <span className="font-mono text-xl font-black text-blue-700 block">
                {selectedOrigin?.iata || '선택'}
              </span>
              <span className="text-[11px] text-slate-800 font-extrabold block truncate">
                {selectedOrigin?.name}
              </span>
            </div>

            <div className="pl-2">
              <span className="text-[10px] text-blue-900 font-extrabold block mb-0.5">도착 공항 (DESTINATION)</span>
              <span className="font-mono text-xl font-black text-blue-900 block">
                {selectedDest?.iata || '선택'}
              </span>
              <span className="text-[11px] text-slate-800 font-extrabold block truncate">
                {selectedDest?.name}
              </span>
            </div>
          </div>

          {/* Continent Filter Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[11px] font-bold no-scrollbar">
            <Globe className="w-3.5 h-3.5 text-slate-500 shrink-0 mr-0.5" />
            {CONTINENTS.map((cont) => (
              <button
                key={cont}
                onClick={() => setSelectedContinent(cont)}
                className={`px-2.5 py-1 rounded-full whitespace-nowrap transition-all cursor-pointer ${
                  selectedContinent === cont
                    ? 'bg-blue-600 text-white font-black shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cont}
              </button>
            ))}
          </div>

          {/* Search Field */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="공항명, 도시, 국가, IATA코드 검색 (예: ICN, JFK, 파리, 도쿄)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 border-2 border-slate-300 rounded-none pl-9 pr-8 py-2 text-xs text-slate-900 placeholder-slate-500 font-bold focus:outline-none focus:border-blue-600 transition-colors"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Airport List with Count Header */}
          <div className="flex items-center justify-between text-[11px] text-slate-500 font-bold px-1">
            <span>검색 결과: <strong className="text-blue-700">{filteredAirports.length}</strong>개 공항</span>
            <span>전체 {airports.length}개 공항 보유</span>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {filteredAirports.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 font-medium">
                일치하는 공항이 없습니다. 검색어를 확인해 보세요.
              </div>
            ) : (
              filteredAirports.map((airport) => {
                const isOrigin = selectedOrigin?.iata === airport.iata;
                const isDest = selectedDest?.iata === airport.iata;

                return (
                  <div
                    key={airport.iata}
                    className={`p-2.5 border transition-colors flex items-center justify-between text-xs ${
                      isOrigin || isDest
                        ? 'bg-blue-100/90 border-2 border-blue-600'
                        : 'bg-slate-50 border border-slate-200 hover:bg-blue-50'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-sm text-blue-800">{airport.iata}</span>
                        <span className="font-black text-slate-900 truncate">{airport.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-600 font-bold mt-0.5">
                        <span className="bg-slate-200 px-1.5 py-0.2 rounded text-[9px] font-mono text-slate-700">{airport.continent || '전세계'}</span>
                        <span>{airport.city}, {airport.country}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => setSelectedOrigin(airport)}
                        className={`px-2.5 py-1 text-[11px] font-mono font-black border cursor-pointer transition-all ${
                          isOrigin
                            ? 'bg-blue-600 text-white border-blue-800'
                            : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        출발
                      </button>
                      <button
                        onClick={() => setSelectedDest(airport)}
                        className={`px-2.5 py-1 text-[11px] font-mono font-black border cursor-pointer transition-all ${
                          isDest
                            ? 'bg-blue-900 text-white border-blue-950'
                            : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        도착
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2 pt-2 border-t-2 border-slate-200">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs font-black cursor-pointer transition-colors"
            >
              취소
            </button>
            <button
              onClick={handleApply}
              disabled={!selectedOrigin || !selectedDest || selectedOrigin.iata === selectedDest.iata}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs border border-blue-800 cursor-pointer shadow-md transition-all disabled:opacity-40"
            >
              노선 적용 완료
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
