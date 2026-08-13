import React from 'react';
import { Airport } from '../types';
import airportsData from '../data/airports.json';
import { Plane } from 'lucide-react';

interface RoutePresetListProps {
  onSelectPresetRoute: (origin: Airport, destination: Airport, flightNumber: string, aircraftModel?: string) => void;
  activeOriginIata?: string;
  activeDestIata?: string;
}

const airports: Airport[] = airportsData as Airport[];

function getAirport(iata: string): Airport {
  return airports.find((a) => a.iata === iata) || airports[0];
}

export const PRESET_ROUTES = [
  {
    id: 'icn-nrt',
    flightNumber: 'KE703',
    aircraftModel: 'b787',
    fromIata: 'ICN',
    toIata: 'NRT',
    label: '인천 ✈ 도쿄(나리타)',
  },
  {
    id: 'icn-kix',
    flightNumber: 'OZ112',
    aircraftModel: 'a350',
    fromIata: 'ICN',
    toIata: 'KIX',
    label: '인천 ✈ 오사카(간사이)',
  },
  {
    id: 'gmp-hnd',
    flightNumber: 'JL092',
    aircraftModel: 'b777',
    fromIata: 'GMP',
    toIata: 'HND',
    label: '김포 ✈ 도쿄(하네다)',
  },
  {
    id: 'icn-cju',
    flightNumber: '7C115',
    aircraftModel: 'b737',
    fromIata: 'ICN',
    toIata: 'CJU',
    label: '인천 ✈ 제주',
  },
  {
    id: 'icn-tpe',
    flightNumber: 'CI161',
    aircraftModel: 'a321',
    fromIata: 'ICN',
    toIata: 'TPE',
    label: '인천 ✈ 타이베이',
  },
];

export const RoutePresetList: React.FC<RoutePresetListProps> = ({
  onSelectPresetRoute,
  activeOriginIata,
  activeDestIata,
}) => {
  return (
    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar whitespace-nowrap py-1 text-xs select-none">
      {PRESET_ROUTES.map((preset) => {
        const isActive =
          activeOriginIata === preset.fromIata && activeDestIata === preset.toIata;
        const origin = getAirport(preset.fromIata);
        const destination = getAirport(preset.toIata);

        return (
          <button
            key={preset.id}
            onClick={() => onSelectPresetRoute(origin, destination, preset.flightNumber, preset.aircraftModel)}
            className={`px-3.5 py-2 rounded-xl font-bold border transition-all cursor-pointer shrink-0 flex items-center gap-2 active:scale-95 ${
              isActive
                ? 'bg-white text-black border-white shadow-md ring-2 ring-zinc-400/40'
                : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:bg-zinc-800 hover:text-white hover:border-zinc-700'
            }`}
          >
            <Plane className={`w-3.5 h-3.5 transform -rotate-45 shrink-0 stroke-[2.2] ${isActive ? 'text-black' : 'text-zinc-400'}`} />
            <span>{preset.label}</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md font-bold ${isActive ? 'bg-zinc-200 text-black' : 'bg-black text-zinc-400 border border-zinc-800'}`}>
              {preset.flightNumber}
            </span>
          </button>
        );
      })}
    </div>
  );
};
