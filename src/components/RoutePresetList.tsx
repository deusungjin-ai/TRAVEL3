import React from 'react';
import { Airport } from '../types';
import airportsData from '../data/airports.json';
import { Plane } from 'lucide-react';

interface RoutePresetListProps {
  onSelectPresetRoute: (origin: Airport, destination: Airport, flightNumber: string) => void;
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
    fromIata: 'ICN',
    toIata: 'NRT',
    label: '인천 → 도쿄(나리타)',
  },
  {
    id: 'icn-kix',
    flightNumber: 'OZ112',
    fromIata: 'ICN',
    toIata: 'KIX',
    label: '인천 → 오사카(간사이)',
  },
  {
    id: 'gmp-hnd',
    flightNumber: 'JL092',
    fromIata: 'GMP',
    toIata: 'HND',
    label: '김포 → 도쿄(하네다)',
  },
  {
    id: 'icn-cju',
    flightNumber: '7C115',
    fromIata: 'ICN',
    toIata: 'CJU',
    label: '인천 → 제주',
  },
  {
    id: 'icn-tpe',
    flightNumber: 'CI161',
    fromIata: 'ICN',
    toIata: 'TPE',
    label: '인천 → 타이베이',
  },
];

export const RoutePresetList: React.FC<RoutePresetListProps> = ({
  onSelectPresetRoute,
  activeOriginIata,
  activeDestIata,
}) => {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none whitespace-nowrap py-1 text-xs select-none">
      {PRESET_ROUTES.map((preset) => {
        const isActive =
          activeOriginIata === preset.fromIata && activeDestIata === preset.toIata;
        const origin = getAirport(preset.fromIata);
        const destination = getAirport(preset.toIata);

        return (
          <button
            key={preset.id}
            onClick={() => onSelectPresetRoute(origin, destination, preset.flightNumber)}
            className={`px-3 py-1.5 rounded-none font-black border-2 transition-all cursor-pointer shrink-0 flex items-center gap-1.5 active:scale-95 ${
              isActive
                ? 'bg-blue-600 text-white border-blue-800 shadow-md'
                : 'bg-white text-slate-900 border-slate-300 hover:bg-blue-50 hover:border-blue-300'
            }`}
          >
            <Plane className="w-3.5 h-3.5 transform -rotate-45 text-blue-500 shrink-0 stroke-[2.5]" />
            <span>{preset.label}</span>
          </button>
        );
      })}
    </div>
  );
};
