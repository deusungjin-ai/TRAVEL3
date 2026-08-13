import React, { useState, useMemo, useEffect } from 'react';
import { Airport } from '../types';
import airportsData from '../data/airports.json';
import { Search, X, PlaneTakeoff, Globe, Check } from 'lucide-react';

interface AirportPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectRoute: (origin: Airport, destination: Airport) => void;
  currentOrigin?: Airport;
  currentDestination?: Airport;
}

const CONTINENTS = ['전체', '아시아', '유럽', '북미', '남미', '중동', '아프리카', '오세아니아'] as const;

// Static airports array cached once
const ALL_AIRPORTS: Airport[] = airportsData as Airport[];

// Pre-index lowercased search strings for sub-millisecond filtering
const INDEXED_AIRPORTS = ALL_AIRPORTS.map((a) => ({
  airport: a,
  searchText: `${a.iata} ${a.icao || ''} ${a.name} ${a.city} ${a.country} ${a.continent || ''}`.toLowerCase(),
}));

export const AirportPicker: React.FC<AirportPickerProps> = ({
  isOpen,
  onClose,
  onSelectRoute,
  currentOrigin,
  currentDestination,
}) => {
  const [selectedOrigin, setSelectedOrigin] = useState<Airport | undefined>(currentOrigin || ALL_AIRPORTS[0]);
  const [selectedDest, setSelectedDest] = useState<Airport | undefined>(currentDestination || ALL_AIRPORTS[2]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedContinent, setSelectedContinent] = useState<string>('전체');
  const [displayLimit, setDisplayLimit] = useState(40);

  // Sync selection when modal opens or props change
  useEffect(() => {
    if (isOpen) {
      if (currentOrigin) setSelectedOrigin(currentOrigin);
      if (currentDestination) setSelectedDest(currentDestination);
      setDisplayLimit(40);
    }
  }, [isOpen, currentOrigin, currentDestination]);

  // Ultra-fast memoized search filtering
  const filteredAirports = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return INDEXED_AIRPORTS.filter(({ airport, searchText }) => {
      const matchesContinent =
        selectedContinent === '전체' || airport.continent === selectedContinent;

      if (!matchesContinent) return false;
      if (!term) return true;

      return searchText.includes(term);
    }).map(({ airport }) => airport);
  }, [searchTerm, selectedContinent]);

  // Slice displayed airports to keep DOM lightweight and render at 60fps
  const displayedAirports = useMemo(() => {
    return filteredAirports.slice(0, displayLimit);
  }, [filteredAirports, displayLimit]);

  if (!isOpen) return null;

  const handleApply = () => {
    if (selectedOrigin && selectedDest && selectedOrigin.iata !== selectedDest.iata) {
      onSelectRoute(selectedOrigin, selectedDest);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-fadeIn">
      {/* White Window Container */}
      <div className="bg-white border border-slate-300 rounded-2xl shadow-2xl max-w-lg w-full font-sans text-slate-900 select-none overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-3.5 sm:p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <PlaneTakeoff className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-extrabold text-slate-900 truncate">전 세계 공항 검색 및 노선 선택</h3>
              <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium truncate">도시명, 공항명 또는 IATA 코드로 즉시 검색</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 hover:bg-slate-200/80 rounded-xl transition-colors cursor-pointer text-slate-400 hover:text-slate-800 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selected Route Ticket Bar */}
        <div className="px-3 sm:px-4 py-2.5 bg-blue-50 border-b border-blue-200 shrink-0">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="border-r border-blue-200 pr-2">
              <span className="text-[10px] text-blue-900 font-extrabold uppercase tracking-wider block">출발 (ORIGIN)</span>
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-lg font-black text-blue-700">
                  {selectedOrigin?.iata || '선택'}
                </span>
                <span className="text-xs text-slate-800 font-extrabold truncate">
                  {selectedOrigin?.name}
                </span>
              </div>
            </div>

            <div className="pl-2">
              <span className="text-[10px] text-blue-900 font-extrabold uppercase tracking-wider block">도착 (DESTINATION)</span>
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-lg font-black text-blue-900">
                  {selectedDest?.iata || '선택'}
                </span>
                <span className="text-xs text-slate-800 font-extrabold truncate">
                  {selectedDest?.name}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="p-3 sm:p-4 space-y-2.5 border-b border-slate-200 shrink-0">
          {/* Continent Filter Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5 text-[11px] font-bold no-scrollbar">
            <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-0.5" />
            {CONTINENTS.map((cont) => (
              <button
                key={cont}
                type="button"
                onClick={() => {
                  setSelectedContinent(cont);
                  setDisplayLimit(40);
                }}
                className={`px-2.5 py-1 rounded-full whitespace-nowrap transition-all cursor-pointer ${
                  selectedContinent === cont
                    ? 'bg-blue-600 text-white font-black shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cont}
              </button>
            ))}
          </div>

          {/* Search Input Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="공항명, 도시, IATA코드 검색 (예: ICN, NRT, 파리, 도쿄)"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setDisplayLimit(40);
              }}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-8 py-2 text-xs text-slate-900 placeholder-slate-400 font-bold focus:outline-none focus:border-blue-600 focus:bg-white transition-colors"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Result Count */}
          <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold px-1">
            <span>검색 결과: <strong className="text-blue-700">{filteredAirports.length}</strong>개 공항</span>
            <span>전체 {ALL_AIRPORTS.length}개 공항 보유</span>
          </div>
        </div>

        {/* Scrollable Airport List */}
        <div className="p-2 sm:p-3 space-y-1.5 overflow-y-auto flex-1 custom-scrollbar min-h-[220px]">
          {filteredAirports.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400 font-medium">
              일치하는 공항이 없습니다. 검색어를 다시 확인해 주세요.
            </div>
          ) : (
            <>
              {displayedAirports.map((airport) => {
                const isOrigin = selectedOrigin?.iata === airport.iata;
                const isDest = selectedDest?.iata === airport.iata;

                return (
                  <div
                    key={airport.iata}
                    className={`p-2.5 rounded-xl border transition-colors flex items-center justify-between gap-2 text-xs ${
                      isOrigin || isDest
                        ? 'bg-blue-50/90 border-blue-500 shadow-2xs'
                        : 'bg-slate-50/80 border-slate-200/80 hover:bg-slate-100/90'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono font-black text-sm text-blue-800 bg-blue-100 px-1.5 py-0.2 rounded">
                          {airport.iata}
                        </span>
                        <span className="font-bold text-slate-900 truncate">
                          {airport.name}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-medium mt-0.5 truncate">
                        {airport.city}, {airport.country} • {airport.continent || '전세계'}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedOrigin(airport)}
                        className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded-lg border transition-all cursor-pointer ${
                          isOrigin
                            ? 'bg-blue-600 text-white border-blue-700 shadow-2xs'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        출발
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedDest(airport)}
                        className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded-lg border transition-all cursor-pointer ${
                          isDest
                            ? 'bg-slate-900 text-white border-slate-950 shadow-2xs'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        도착
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Load More Button */}
              {filteredAirports.length > displayLimit && (
                <button
                  type="button"
                  onClick={() => setDisplayLimit((prev) => prev + 40)}
                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer transition-colors mt-2"
                >
                  공항 더보기 ({filteredAirports.length - displayLimit}개 남음)
                </button>
              )}
            </>
          )}
        </div>

        {/* Footer Apply Button */}
        <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="text-xs font-bold text-slate-600 truncate">
            {selectedOrigin && selectedDest ? (
              <span className="font-mono text-blue-700">
                {selectedOrigin.iata} ✈ {selectedDest.iata}
              </span>
            ) : (
              '공항을 선택하세요'
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl cursor-pointer transition-colors"
            >
              취소
            </button>
            <button
              type="button"
              onClick={handleApply}
              disabled={!selectedOrigin || !selectedDest || selectedOrigin.iata === selectedDest.iata}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-300 text-white text-xs font-extrabold rounded-xl cursor-pointer transition-colors shadow-md shadow-blue-600/20 disabled:shadow-none"
            >
              노선 적용하기
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
