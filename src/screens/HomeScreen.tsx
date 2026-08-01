import React, { useState } from 'react';
import { FlightSchedule, LandmarkWithDistance } from '../types';
import { FlightManualModal } from '../components/FlightManualModal';
import { Compass, Settings, ShieldCheck, ArrowRight, Plane, User, Bot, Users, HelpCircle, Radio, Sparkles, PlusCircle, HeartPulse } from 'lucide-react';
import { BleRoomModal } from '../components/BleRoomModal';
import { BleClient } from '../ble/BleClient';
import { BleRoomSession, JoinRejectReason } from '../ble/BleTypes';
import { useLocation } from '../location/useLocation';

interface HomeScreenProps {
  schedule: FlightSchedule;
  myPlayerName: string;
  setMyPlayerName: (name: string) => void;
  landmarks?: LandmarkWithDistance[];
  onOpenRadar: () => void;
  onOpenWellness?: () => void;
  onOpenSetup: () => void;
  onOpenGame: () => void;
  onQuickStartBotGame: () => void;
  onOpenMultiplayerLobby: () => void;
  bleClient: BleClient | null;
  myPlayerId: string;
  onCreateRoom: (params: {
    roomName: string;
    maxPlayers: number;
    isPrivate: boolean;
    code?: string;
  }) => void;
  onJoinRoom: (session: BleRoomSession, inputCode?: string) => void;
  joinErrorReason?: JoinRejectReason | null;
  clearJoinError?: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  schedule,
  myPlayerName,
  setMyPlayerName,
  landmarks = [],
  onOpenRadar,
  onOpenWellness,
  onOpenSetup,
  onOpenGame,
  onQuickStartBotGame,
  onOpenMultiplayerLobby,
  bleClient,
  myPlayerId,
  onCreateRoom,
  onJoinRoom,
  joinErrorReason,
  clearJoinError,
}) => {
  const { gpsSpeedKmh, gpsSpeedKnots } = useLocation();
  const [isManualOpen, setIsManualOpen] = useState(false);
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);

  return (
    <div className="space-y-4 font-sans text-slate-100 select-none animate-fadeIn">
      {/* 1. Top Hero Section: 2 Cards Side-by-Side on Tablet/Desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* SkyMode Mafia Top Hero Card */}
        <div
          onClick={onOpenGame}
          className="relative rounded-[28px] overflow-hidden border border-slate-800/90 shadow-2xl group cursor-pointer transition-transform active:scale-[0.98] flex flex-col justify-between min-h-[160px]"
        >
          {/* Background Aviation Photo */}
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96?auto=format&fit=crop&w=1000&q=80')`,
            }}
          />
          {/* Dark Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#070D1B] via-[#070D1B]/60 to-[#070D1B]/40" />

          <div className="relative p-5 sm:p-6 space-y-3 flex-1 flex flex-col justify-between">
            {/* Top Badge Row */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-sky-300 font-bold text-xs shrink-0">
                <Plane className="w-4 h-4 text-sky-400 shrink-0" />
                <span>기내 심리전</span>
              </div>
              <span className="bg-slate-900/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-slate-200 border border-slate-700/80 shadow-sm shrink-0 whitespace-nowrap">
                기내 마피아
              </span>
            </div>

            {/* Title */}
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight drop-shadow-md">
                스카이모드
              </h1>
              <p className="text-xs text-slate-300 font-medium leading-relaxed drop-shadow break-keep">
                35,000ft 순항 중 기장, 의무관, 에어마샬의 긴급 비상 심리전
              </p>
            </div>
          </div>
        </div>

        {/* GPS Landmark Radar Hero Card */}
        <div
          onClick={onOpenRadar}
          className="relative rounded-[28px] overflow-hidden border border-slate-800/90 shadow-2xl group cursor-pointer transition-transform active:scale-[0.98] flex flex-col justify-between min-h-[160px]"
        >
          {/* Background Window View Photo */}
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1000&q=80')`,
            }}
          />
          {/* Dark Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#070D1B] via-[#070D1B]/70 to-[#070D1B]/40" />

          <div className="relative p-5 sm:p-6 flex items-center justify-between gap-3 h-full">
            <div className="space-y-2 flex-1 min-w-0 pr-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="bg-slate-900/90 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-extrabold text-slate-200 border border-slate-700/70 flex items-center gap-1.5 shadow-sm shrink-0 whitespace-nowrap">
                  <Radio className="w-3.5 h-3.5 text-sky-400 animate-pulse shrink-0" />
                  <span>오프라인 GPS 레이더</span>
                </span>
                <span className="bg-amber-500/90 text-slate-950 font-black px-2.5 py-0.5 rounded-full text-[10px] shrink-0 whitespace-nowrap">
                  노선·시간 설정
                </span>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-sky-300 font-bold text-xs">
                  <Compass className="w-3.5 h-3.5 shrink-0 text-sky-400" />
                  <span>상공 GPS 관측</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5 break-keep">
                  근처 명소 레이더
                </h2>
              </div>

              <p className="text-[11px] text-slate-300 font-medium leading-snug break-keep">
                노선: {schedule.origin.name} ({schedule.origin.iata}) → {schedule.destination.name} ({schedule.destination.iata})
              </p>
            </div>

            {/* Action Circle Arrow Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenRadar();
              }}
              className="w-11 h-11 rounded-full bg-[#00a0e9] hover:bg-[#008dd2] text-slate-950 font-black flex items-center justify-center shadow-lg shadow-sky-500/30 transition-transform active:scale-90 shrink-0 cursor-pointer"
              title="레이더 실행"
            >
              <ArrowRight className="w-5 h-5 stroke-[3]" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Passenger Nickname Setting Box */}
      <div className="bg-[#0C1322]/95 border border-slate-800/90 rounded-3xl p-4 shadow-xl backdrop-blur-xl space-y-2">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-bold text-slate-200">
            <User className="w-4 h-4 text-sky-400" />
            <span>탑승객 닉네임 설정</span>
          </div>
          <span className="text-slate-400 font-medium text-[11px]">최대 12자</span>
        </div>

        <input
          type="text"
          maxLength={12}
          value={myPlayerName}
          onChange={(e) => setMyPlayerName(e.target.value)}
          placeholder="닉네임을 입력하세요"
          className="w-full bg-[#070D1B] border border-slate-800 focus:border-sky-500/80 rounded-2xl p-3 text-white font-extrabold text-sm outline-none transition-all placeholder:text-slate-600"
        />
      </div>

      {/* 3. Feature Cards Grid: 1 col on mobile, 2 cols on tablet, 3 cols on desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* In-Flight Wellness Hub Card */}
        <div
          onClick={onOpenWellness}
          className="bg-gradient-to-r from-sky-950/80 via-slate-900 to-indigo-950/80 border border-sky-500/30 hover:border-sky-400/60 text-white rounded-3xl p-4 sm:p-5 shadow-xl cursor-pointer transition-all active:scale-[0.98] flex items-center justify-between gap-3 group backdrop-blur-xl"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-400 shrink-0">
              <HeartPulse className="w-6 h-6 animate-pulse" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-black text-white truncate">
                  기내 웰니스
                </h3>
                <span className="bg-sky-500/20 border border-sky-400/30 text-sky-300 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap">
                  휴식 모드
                </span>
              </div>
              <p className="text-xs text-sky-200/90 font-medium leading-snug break-keep">
                스트레칭 · 수면 소음 · 이완실
              </p>
            </div>
          </div>

          <ArrowRight className="w-5 h-5 text-sky-400 group-hover:translate-x-1 transition-transform shrink-0" />
        </div>

        {/* Game Rules & Manual Action Card */}
        <div
          onClick={() => setIsManualOpen(true)}
          className="bg-[#00a0e9] hover:bg-[#008dd2] text-slate-950 rounded-3xl p-4 sm:p-5 shadow-xl cursor-pointer transition-all active:scale-[0.98] flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-slate-950/20 border border-slate-950/20 flex items-center justify-center text-slate-950 shrink-0">
              <ShieldCheck className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-black text-slate-950 truncate">
                  룰 & 직업 지침서
                </h3>
                <span className="bg-slate-900 text-slate-100 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap">
                  매뉴얼
                </span>
              </div>
              <p className="text-xs text-slate-900 font-bold leading-snug break-keep">
                승무원 특수 능력 및 비상 룰
              </p>
            </div>
          </div>

          <ArrowRight className="w-6 h-6 text-slate-950 group-hover:translate-x-1 transition-transform shrink-0 stroke-[3]" />
        </div>

        {/* Multiplayer Room Opening Card */}
        <div
          onClick={onOpenMultiplayerLobby}
          className="bg-[#0C1322]/95 border border-slate-800/90 hover:border-amber-500/50 rounded-3xl p-4 sm:p-5 shadow-xl backdrop-blur-xl cursor-pointer transition-all active:scale-[0.98] flex items-center justify-between gap-3 group md:col-span-2 lg:col-span-1"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-400 shrink-0">
              <Radio className="w-6 h-6 animate-pulse" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <h3 className="text-base font-black text-white truncate break-keep">
                BLE 무전 방 개설 · 참가
              </h3>
              <p className="text-xs text-slate-400 font-medium leading-snug break-keep">
                오프라인 BLE 탐색 및 개설
              </p>
            </div>
          </div>

          <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-white group-hover:translate-x-1 transition-transform shrink-0" />
        </div>
      </div>

      {/* BLE Room Creation & Join Modal */}
      <BleRoomModal
        isOpen={isRoomModalOpen}
        onClose={() => setIsRoomModalOpen(false)}
        myPlayerId={myPlayerId}
        myPlayerName={myPlayerName}
        bleClient={bleClient}
        onCreateRoom={(params) => {
          onCreateRoom(params);
          setIsRoomModalOpen(false);
        }}
        onJoinRoom={(session, code) => {
          onJoinRoom(session, code);
        }}
        joinErrorReason={joinErrorReason}
        clearJoinError={clearJoinError}
      />

      {/* 4. Quick In-Flight Status & Offline Ready Dashboard (Fills tablet/large screen bottom space) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
        {/* Flight Information Card */}
        <div className="bg-[#0C1322]/95 border border-slate-800/90 rounded-3xl p-4 sm:p-5 backdrop-blur-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
              <Plane className="w-4 h-4 text-sky-400" />
              <span>현재 노선 상태</span>
            </div>
            <span className="text-[10px] font-bold bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded-full border border-slate-700">
              오프라인 지원
            </span>
          </div>
          <div className="flex items-center justify-between text-xs border-t border-slate-800/80 pt-3">
            <div>
              <p className="text-[10px] text-slate-500 font-semibold">출발지</p>
              <p className="font-extrabold text-slate-200 text-sm">{schedule.origin.name} ({schedule.origin.iata})</p>
            </div>
            <div className="text-center">
              <Plane className="w-4 h-4 text-sky-400 mx-auto transform rotate-90" />
              <p className="text-[10px] text-slate-400 font-bold">{(schedule.totalDurationMs / (1000 * 60 * 60)).toFixed(1)}시간 소요</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-slate-500 font-semibold">도착지</p>
              <p className="font-extrabold text-slate-200 text-sm">{schedule.destination.name} ({schedule.destination.iata})</p>
            </div>
          </div>
        </div>

        {/* In-Flight Offline Quick Guide Card */}
        <div className="bg-[#0C1322]/95 border border-slate-800/90 rounded-3xl p-4 sm:p-5 backdrop-blur-xl space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>비행기 모드 전용 가이드</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed break-keep">
            인터넷/데이터 연결 없이 GPS 신호와 BLE(블루투스)만으로 상공 35,000ft에서 마피아 게임과 명소 탐색을 완벽히 지원합니다.
          </p>
        </div>
      </div>

      {/* Route Setup & Flight Setting Shortcut Button */}
      <button
        onClick={onOpenSetup}
        className="w-full bg-[#0C1322]/90 border border-slate-800/90 hover:border-slate-700/90 rounded-2xl p-3.5 text-xs font-bold text-slate-300 hover:text-white flex items-center justify-center gap-2 backdrop-blur-xl transition-all active:scale-[0.98] cursor-pointer"
      >
        <Settings className="w-4 h-4 text-sky-400" />
        <span>비행 노선 및 이륙시간 변경 설정</span>
      </button>

      {/* Manual Modal */}
      <FlightManualModal
        isOpen={isManualOpen}
        onClose={() => setIsManualOpen(false)}
      />
    </div>
  );
};

export default HomeScreen;
