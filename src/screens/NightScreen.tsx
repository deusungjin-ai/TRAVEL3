import React from 'react';
import { Moon, Search, FastForward, Zap, HeartPulse, User, Target } from 'lucide-react';
import { Player, Role, NightActionType } from '../game/types';
import { ROLE_DISPLAY } from '../game/constants';
import { PlayerList } from '../components/PlayerList';

interface NightScreenProps {
  myPlayer?: Player;
  players: Player[];
  myPlayerId: string;
  selectedNightTarget: string | null;
  policeScanResult: { targetId: string; isMafia: boolean } | null;
  onSubmitAction: (targetId: string, actionType: NightActionType) => void;
  onSkipPhase: () => void;
  isHost: boolean;
}

export const NightScreen: React.FC<NightScreenProps> = ({
  myPlayer,
  players,
  myPlayerId,
  selectedNightTarget,
  policeScanResult,
  onSubmitAction,
  onSkipPhase,
  isHost,
}) => {
  const isAlive = myPlayer?.status === 'ALIVE';
  const role = myPlayer?.role || Role.CITIZEN;
  const roleInfo = ROLE_DISPLAY[role];

  const getActionType = (): NightActionType | null => {
    if (role === Role.MAFIA) return NightActionType.MAFIA_KILL;
    if (role === Role.DOCTOR) return NightActionType.DOCTOR_SAVE;
    if (role === Role.POLICE) return NightActionType.POLICE_CHECK;
    return null;
  };

  const currentActionType = getActionType();

  const handleSelect = (targetId: string) => {
    if (!currentActionType) return;
    onSubmitAction(targetId, currentActionType);
  };

  const getRoleIcon = () => {
    switch (role) {
      case Role.MAFIA: return <Zap className="w-5 h-5 text-white" />;
      case Role.DOCTOR: return <HeartPulse className="w-5 h-5 text-zinc-300" />;
      case Role.POLICE: return <Search className="w-5 h-5 text-zinc-300" />;
      default: return <User className="w-5 h-5 text-zinc-400" />;
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-4 font-sans text-white">
      {/* Header Banner */}
      <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl flex items-center justify-between gap-3 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white text-black flex items-center justify-center shrink-0 font-bold">
            <Moon className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase">
              NIGHT PHASE
            </span>
            <h2 className="text-base font-extrabold text-white tracking-tight">
              야간 능력을 사용할 타겟을 선택하세요
            </h2>
          </div>
        </div>

        {isHost && (
          <button
            onClick={onSkipPhase}
            className="px-3 py-1.5 rounded-xl bg-black hover:bg-zinc-800 border border-zinc-800 text-white text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
            title="스킵"
          >
            <FastForward className="w-3.5 h-3.5" />
            <span>스킵</span>
          </button>
        )}
      </div>

      {/* Role Instruction Card */}
      <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-3 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-black border border-zinc-800 shrink-0">
            {getRoleIcon()}
          </div>
          <div className="space-y-0.5 flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white">
                {roleInfo.label} 가이드
              </h3>
              <span className="text-[10px] font-extrabold text-black bg-white px-2 py-0.5 rounded">
                {role}
              </span>
            </div>
            <p className="text-xs text-zinc-300 font-medium">
              {!isAlive
                ? '당신은 기내에서 탈락했습니다. 관전 중입니다.'
                : role === Role.MAFIA
                ? '제압할 승객을 지목하세요.'
                : role === Role.DOCTOR
                ? '보호할 승객을 지목하세요.'
                : role === Role.POLICE
                ? '신원을 정찰 조사할 승객을 지목하세요.'
                : '기내 밤이 시작되었습니다. 휴식을 취하세요.'}
            </p>
          </div>
        </div>

        {selectedNightTarget && (
          <div className="pt-2 border-t border-zinc-800 flex items-center justify-between text-xs text-white font-bold">
            <span className="flex items-center gap-1.5">
              <Target className="w-4 h-4 text-white" />
              <span>지목 타겟: <strong className="text-white underline">{players.find(p => p.id === selectedNightTarget)?.name}</strong></span>
            </span>
            <span className="text-zinc-400 text-[10px] font-normal">클릭 시 변경</span>
          </div>
        )}

        {role === Role.POLICE && policeScanResult && (
          <div className="p-3 rounded-xl bg-black border border-zinc-700 text-xs font-bold flex items-center gap-2 text-white">
            <Search className="w-4 h-4 shrink-0 text-zinc-300" />
            <span>
              [{players.find(p => p.id === policeScanResult.targetId)?.name}] 승객: {' '}
              <strong className="text-white underline">
                {policeScanResult.isMafia ? '하이재커' : '일반 승객'}
              </strong>
            </span>
          </div>
        )}
      </div>

      {/* Target Select Player Grid */}
      <div className="space-y-3">
        <PlayerList
          players={players}
          myPlayerId={myPlayerId}
          myRole={role}
          selectedTargetId={selectedNightTarget}
          onSelectTarget={isAlive && currentActionType ? handleSelect : undefined}
          actionType={
            role === Role.MAFIA ? 'NIGHT_KILL' :
            role === Role.DOCTOR ? 'NIGHT_SAVE' :
            role === Role.POLICE ? 'NIGHT_CHECK' : 'NONE'
          }
        />
      </div>
    </div>
  );
};
