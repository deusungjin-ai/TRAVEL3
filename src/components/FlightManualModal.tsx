import React, { useState } from 'react';
import {
  X,
  Target,
  Users,
  ListOrdered,
  FileCheck2,
  User,
  Zap,
  HeartPulse,
  Search,
  CheckCircle2,
  ShieldAlert,
  Compass,
  AlertTriangle,
  Plane,
  Stamp,
  Lock,
} from 'lucide-react';
import { ROLE_DISPLAY } from '../game/constants';
import { Role } from '../game/types';

interface FlightManualModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FlightManualModal: React.FC<FlightManualModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'rules' | 'roles' | 'phases'>('rules');

  if (!isOpen) return null;

  const getRoleIcon = (iconName?: string) => {
    switch (iconName) {
      case 'Zap':
        return <Zap className="w-3.5 h-3.5 text-[#8B263E]" />;
      case 'HeartPulse':
        return <HeartPulse className="w-3.5 h-3.5 text-[#8B263E]" />;
      case 'Search':
        return <Search className="w-3.5 h-3.5 text-[#8B263E]" />;
      default:
        return <User className="w-3.5 h-3.5 text-[#8B263E]" />;
    }
  };

  const tabs = [
    { id: 'rules' as const, label: '승리 조건', icon: Target },
    { id: 'roles' as const, label: '기내 역할', icon: Users },
    { id: 'phases' as const, label: '진행 단계', icon: ListOrdered },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn overflow-hidden">
      {/* 항공 기밀 브리핑 서류 스타일 컨테이너 */}
      <div className="relative w-full max-w-md max-h-[85vh] my-auto flex flex-col bg-[#FDFCF7] rounded-xl border-2 border-[#DCD5C5] text-zinc-800 shadow-2xl overflow-hidden font-sans">
        
        {/* 상단 비행 기밀 헤더 */}
        <div className="px-4 py-3 bg-[#EFECE3] border-b-2 border-[#DCD5C5] flex items-center justify-between shrink-0 relative overflow-hidden">
          {/* CONFIDENTIAL 워터마크 배경 */}
          <div className="absolute right-12 top-1 opacity-10 pointer-events-none select-none text-red-900 font-mono text-3xl font-black rotate-[-12deg]">
            RESTRICTED
          </div>

          <div className="flex items-center gap-2.5 z-10">
            <div className="p-1.5 bg-[#8B263E] text-white rounded shadow-sm">
              <Lock className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.2 bg-[#8B263E] text-white rounded">
                   기밀 브리핑
                </span>
                <span className="text-[10px] text-zinc-500 font-mono">FL-8820 / EYES ONLY</span>
              </div>
              <h2 className="text-sm sm:text-base font-extrabold text-zinc-900 tracking-tight mt-0.5 leading-tight">
                SkyMode 기내 보안 매뉴얼
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white hover:bg-zinc-100 text-zinc-700 flex items-center justify-center transition-colors cursor-pointer border border-[#DCD5C5] shrink-0 z-10"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 항공 서류 서식 탭 바 */}
        <div className="px-3 bg-[#E5E0D2] flex items-center shrink-0 gap-1 pt-1.5 border-b border-[#DCD5C5]">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-2 px-1.5 rounded-t text-[11px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer border-t border-x ${
                  isActive
                    ? 'bg-[#FDFCF7] text-[#8B263E] border-[#DCD5C5] border-b-[#FDFCF7] shadow-sm -mb-[1px] relative z-10'
                    : 'bg-[#DAD4C3]/60 text-zinc-600 border-transparent hover:text-zinc-900'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[#8B263E]' : 'text-zinc-500'}`} />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* 서류 본문 내용 */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs text-zinc-800 bg-[#FDFCF7] relative">
          
          {/* 탭 1: 승리 조건 */}
          {activeTab === 'rules' && (
            <div className="space-y-3">
              {/* 기밀 항공 지시문 박스 */}
              <div className="p-3.5 rounded-lg bg-[#F5F2E8] border border-[#E0D9C8] relative overflow-hidden">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#8B263E] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="font-bold text-xs text-zinc-900 block">
                      기장 비상 통제 지침
                    </span>
                    <p className="text-[11px] text-zinc-700 leading-relaxed">
                      순항 중인 기내에서 승객으로 위장한 <strong className="text-[#8B263E]">하이재커(마피아)</strong>가 침투하였습니다. 승객들은 낮 토론과 표결을 통해 하이재커를 찾아내어 하차시켜야 합니다.
                    </p>
                  </div>
                </div>
              </div>

              {/* 승리 조건 카드 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-3 rounded-lg bg-white border border-[#E0D9C8] shadow-sm space-y-1.5 relative">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-emerald-800 border-b border-zinc-100 pb-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>승객 팀 승리</span>
                  </div>
                  <p className="text-zinc-600 leading-relaxed text-[11px]">
                    비상 토론과 표결로 기내의 모든 하이재커를 지목해 즉시 하차시키면 안전하게 착륙합니다.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-white border border-[#E0D9C8] shadow-sm space-y-1.5 relative">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-[#8B263E] border-b border-zinc-100 pb-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-[#8B263E] shrink-0" />
                    <span>하이재커 승리</span>
                  </div>
                  <p className="text-zinc-600 leading-relaxed text-[11px]">
                    야간 은밀 지목으로 승객 수를 줄여, 승객 수가 하이재커 이하가 되면 조종석을 점령합니다.
                  </p>
                </div>
              </div>

              {/* 항공 기밀 스탬프 바코드 지침 */}
              <div className="p-3 rounded-lg bg-white border border-[#E0D9C8] flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block">
                    FLIGHT SECURITY NOTICE
                  </span>
                  <p className="text-[11px] text-zinc-700 font-bold">
                    야간에는 특수 능력을 발동하고 낮에는 언변으로 추리하세요.
                  </p>
                </div>
                <Stamp className="w-8 h-8 text-[#8B263E]/30 shrink-0 rotate-12" />
              </div>
            </div>
          )}

          {/* 탭 2: 기내 역할 */}
          {activeTab === 'roles' && (
            <div className="space-y-2.5">
              {Object.values(Role).map((roleKey) => {
                const info = ROLE_DISPLAY[roleKey as Role];
                const isHijacker = roleKey === Role.MAFIA;
                return (
                  <div
                    key={roleKey}
                    className="p-3 rounded-lg bg-white border border-[#E0D9C8] shadow-sm space-y-1.5 relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between border-b border-zinc-100 pb-1.5">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded bg-[#F5F2E8] border border-[#E0D9C8] flex items-center justify-center shrink-0">
                          {getRoleIcon(info.iconName)}
                        </div>
                        <div>
                          <h4 className="font-bold text-xs text-zinc-900 leading-tight">
                            {info.label}
                          </h4>
                          <span className="text-[10px] text-zinc-500 font-mono block">
                            {isHijacker ? '🔴 HIGHER DANGER / HIGHER THREAT' : '🟢 PASSENGER TEAM'}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#F5F2E8] text-[#8B263E] border border-[#E0D9C8]">
                        {info.ability}
                      </span>
                    </div>

                    <p className="text-zinc-600 leading-relaxed text-[11px]">
                      {info.description}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* 탭 3: 진행 단계 */}
          {activeTab === 'phases' && (
            <div className="space-y-2.5">
              {[
                {
                  step: 'PHASE 01',
                  title: '야간 암전 소등',
                  desc: '기내 조명이 어두워집니다. 하이재커, 의무관, 에어마샬 등 특수 요원들이 기밀 능력을 행사합니다.',
                },
                {
                  step: 'PHASE 02',
                  title: '기장 방송 & 대화',
                  desc: '아침 기상 방송과 함께 피해 여부가 공개되며, 승객들은 채팅과 발언으로 용의자를 추리합니다.',
                },
                {
                  step: 'PHASE 03',
                  title: '비상 표결 하차',
                  desc: '최다 표를 받은 용의자가 비행기에서 최종 하차 조치됩니다.',
                },
              ].map((phase) => (
                <div
                  key={phase.step}
                  className="p-3 rounded-lg bg-white border border-[#E0D9C8] shadow-sm space-y-1 relative"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-mono font-bold text-white bg-[#8B263E] px-1.5 py-0.5 rounded">
                      {phase.step}
                    </span>
                    <h4 className="font-bold text-xs text-zinc-900">{phase.title}</h4>
                  </div>
                  <p className="text-zinc-600 leading-relaxed text-[11px] pt-0.5">{phase.desc}</p>
                </div>
              ))}
            </div>
          )}

        </div>

        {/* 하단 확인 버튼 */}
        <div className="p-3 bg-[#EFECE3] border-t-2 border-[#DCD5C5] shrink-0">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-md active:scale-[0.99]"
          >
            <FileCheck2 className="w-4 h-4 text-amber-300" />
            <span>기밀 브리핑 수령 완료</span>
          </button>
        </div>

      </div>
    </div>
  );
};

