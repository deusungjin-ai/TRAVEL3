import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, Zap, Scale, RotateCcw, FileText, BarChart3, Skull } from 'lucide-react';
import { Player, VoteResult, WinCondition, GamePhase } from '../game/types';
import { ROLE_DISPLAY } from '../game/constants';
import { PlayerList } from '../components/PlayerList';
import { AdMobBridge } from '../services/admobBridge';

interface ResultScreenProps {
  phase: GamePhase;
  players: Player[];
  myPlayerId: string;
  voteResult: VoteResult | null;
  winCondition: WinCondition;
  onResetGame: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  phase,
  players,
  myPlayerId,
  voteResult,
  winCondition,
  onResetGame,
}) => {
  const isEndGame = phase === GamePhase.END;

  useEffect(() => {
    if (isEndGame) {
      if (winCondition === WinCondition.CITIZEN_WIN) {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.6 },
        });
      }
      // Trigger Real Production AdMob Interstitial Ad when game finishes
      AdMobBridge.showInterstitial('game_finish');
    }
  }, [isEndGame, winCondition]);

  const eliminatedPlayer = voteResult?.eliminatedPlayerId
    ? players.find(p => p.id === voteResult.eliminatedPlayerId)
    : null;

  const eliminatedRoleInfo = eliminatedPlayer?.role ? ROLE_DISPLAY[eliminatedPlayer.role] : null;

  return (
    <div className="max-w-lg mx-auto space-y-4 font-sans text-white text-center">
      {isEndGame ? (
        /* GAME END SCREEN */
        <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 space-y-5 shadow-2xl">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-white text-black flex items-center justify-center font-bold shadow-lg">
            {winCondition === WinCondition.CITIZEN_WIN ? (
              <Trophy className="w-6 h-6 text-black" />
            ) : (
              <Zap className="w-6 h-6 text-black" />
            )}
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase">
              GAME OVER
            </span>
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              {winCondition === WinCondition.CITIZEN_WIN
                ? '시민 승객 팀 승리!'
                : '하이재커 팀 승리!'}
            </h2>
            <p className="text-xs text-zinc-300 font-medium max-w-xs mx-auto">
              {winCondition === WinCondition.CITIZEN_WIN
                ? '기내 모든 하이재커 세력이 소탕되어 무사히 목적지에 도착하였습니다.'
                : '하이재커 세력이 기내 통제권을 장악하였습니다.'}
            </p>
          </div>

          {/* Full Player Role Reveal List */}
          <div className="space-y-2 pt-3 border-t border-zinc-800 text-left">
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5 font-mono">
              <FileText className="w-4 h-4 text-white" /> 승객 최종 직업 공개
            </h3>

            <PlayerList
              players={players}
              myPlayerId={myPlayerId}
              showRoles={true}
            />
          </div>

          <div className="pt-2">
            <button
              onClick={onResetGame}
              className="w-full py-3.5 rounded-xl bg-white hover:bg-zinc-200 text-black font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg"
            >
              <RotateCcw className="w-4 h-4" />
              <span>대기실로 복귀</span>
            </button>
          </div>
        </div>
      ) : (
        /* VOTE RESULT SCREEN (Mid-game phase) */
        <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 space-y-4 shadow-2xl">
          <div className="space-y-0.5">
            <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase">
              VOTE RESULT
            </span>
            <h2 className="text-base font-extrabold text-white tracking-tight">
              긴급 투표 집계 결과
            </h2>
          </div>

          {voteResult?.isTie ? (
            <div className="p-4 rounded-xl bg-black border border-zinc-800 space-y-1.5">
              <Scale className="w-6 h-6 text-white mx-auto" />
              <h3 className="text-xs font-bold text-white">
                동률 발생! 탈락 승객 없음
              </h3>
              <p className="text-xs text-zinc-400 font-medium">
                동표로 인해 방출 없이 다음 야간 단계로 자동 진행됩니다.
              </p>
            </div>
          ) : eliminatedPlayer ? (
            <div className="p-4 rounded-xl bg-black border border-zinc-800 space-y-2">
              <div className="w-10 h-10 mx-auto rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white">
                <Skull className="w-5 h-5 text-white" />
              </div>

              <div>
                <span className="text-[10px] font-bold text-zinc-400 uppercase block">탈락 승객</span>
                <h3 className="text-sm font-extrabold text-white mt-0.5">
                  [{eliminatedPlayer.name}] 승객 기내 방출!
                </h3>
              </div>

              {eliminatedRoleInfo && (
                <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-bold inline-block px-3 text-white">
                  <span className="text-zinc-400">직업: </span>
                  <span>{eliminatedRoleInfo.label}</span>
                </div>
              )}
            </div>
          ) : null}

          {/* Vote Tally Breakdown */}
          {voteResult?.tally && Object.keys(voteResult.tally).length > 0 && (
            <div className="bg-black p-3.5 rounded-xl border border-zinc-800 text-left space-y-2">
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5 font-mono">
                <BarChart3 className="w-3.5 h-3.5 text-white" /> 득표 결과 Detail
              </h4>
              <div className="space-y-1 text-xs font-mono">
                {Object.entries(voteResult.tally).map(([targetId, count]) => {
                  const targetPlayer = players.find(p => p.id === targetId);
                  return (
                    <div key={targetId} className="flex items-center justify-between p-2 rounded-lg bg-zinc-900 border border-zinc-800 font-bold">
                      <span className="text-zinc-200">{targetPlayer?.name || targetId}</span>
                      <span className="text-black bg-white px-2 py-0.5 rounded text-[11px] font-extrabold">{count} 표</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <p className="text-xs text-white font-mono font-bold animate-pulse pt-1">
            다음 야간 단계로 이동 중...
          </p>
        </div>
      )}
    </div>
  );
};
