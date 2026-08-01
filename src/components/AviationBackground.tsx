import React from 'react';
import takeoffBg from '../assets/images/perfect_runway_takeoff_1785369070734.jpg';

interface AviationBackgroundProps {
  isHomeView?: boolean;
}

export const AviationBackground: React.FC<AviationBackgroundProps> = ({ isHomeView = false }) => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-slate-950">
      {/* Airplane Full-Screen Takeoff Wallpaper */}
      <div className="absolute inset-0 z-0">
        <img
          src={takeoffBg}
          alt="SkyMode Airplane Takeoff Background"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center filter brightness-[0.85] contrast-[1.05] transition-all duration-700"
        />

        {/* Dynamic Gradient Scrim overlay for crisp UI readability */}
        <div
          className={`absolute inset-0 transition-opacity duration-500 ${
            isHomeView
              ? 'bg-gradient-to-b from-slate-950/60 via-slate-950/40 to-slate-950/90'
              : 'bg-gradient-to-b from-slate-950/85 via-slate-950/75 to-slate-950/95'
          }`}
        />
        <div className="absolute inset-0 bg-sky-950/20 mix-blend-overlay" />

        {/* Subtle HUD Radar grid line overlay */}
        <div className="absolute inset-0 radar-grid opacity-15" />
      </div>
    </div>
  );
};

