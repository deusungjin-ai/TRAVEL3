import React from 'react';
import { Vote as VoteIcon, FastForward, CheckCircle2, ShieldAlert } from 'lucide-react';
import { Player, Vote } from '../game/types';
import { PlayerList } from '../components/PlayerList';
import { SeatMap } from '../components/SeatMap';

interface VoteScreenProps {
  players: Player[];
  myPlayerId: string;
  selectedVoteTarget: string | null;
  votesSubmitted: Vote[];
  onSubmitVote: (targetId: string) => void;
  onSkipPhase: () => void;
  isHost: boolean;
  isRevote?: boolean;
}

export const VoteScreen: React.FC<VoteScreenProps> = ({
  players,
  myPlayerId,
  selectedVoteTarget,
  votesSubmitted,
  onSubmitVote,
  onSkipPhase,
  isHost,
  isRevote = false,
}) => {
  const myPlayer = players.find(p => p.id === myPlayerId);
  const isAlive = myPlayer?.status === 'ALIVE';

  const votedIds = new Set(votesSubmitted.map(v => v.voterId));
  const alivePlayers = players.filter(p => p.status === 'ALIVE');

  return (
    <div className="max-w-lg mx-auto space-y-4 font-sans text-white">
      {/* Header Banner */}
      <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl flex items-center justify-between gap-3 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white text-black flex items-center justify-center shrink-0 font-bold">
            <VoteIcon className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase">
              {isRevote ? 'RE-VOTE PHASE' : 'VOTE PHASE'}
            </span>
            <h2 className="text-base font-extrabold text-white tracking-tight">
              {isRevote ? '동률 재투표 진행' : '승객 긴급 투표'}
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

      {/* Instruction Banner */}
      <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-between text-xs font-bold text-white shadow-xl">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-zinc-300 shrink-0" />
          <span>
            {isAlive
              ? '의심스러운 승객의 좌석을 클릭하여 투표하세요.'
              : '현재 탈락자 상태입니다. 투표를 관전하세요.'}
          </span>
        </div>

        {selectedVoteTarget && (
          <div className="flex items-center gap-1 text-black bg-white px-2.5 py-1 rounded-lg font-extrabold shrink-0 text-xs shadow">
            <CheckCircle2 className="w-3.5 h-3.5 text-black" />
            <span>투표 완료</span>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="bg-zinc-900 p-3 rounded-xl border border-zinc-800 flex items-center justify-between text-xs font-mono shadow-md">
        <span className="text-zinc-400 font-medium">
          투표 진행률: <strong className="text-white font-bold">{votedIds.size} / {alivePlayers.length}</strong>
        </span>
        <div className="flex items-center gap-1.5">
          {alivePlayers.map(p => (
            <div
              key={p.id}
              className={`w-3 h-3 rounded-full transition-colors ${votedIds.has(p.id) ? 'bg-white' : 'bg-black border border-zinc-800'}`}
              title={p.name}
            />
          ))}
        </div>
      </div>

      {/* Interactive Seat Map Selection */}
      <SeatMap
        players={players}
        myPlayerId={myPlayerId}
        selectedPlayerId={selectedVoteTarget}
        onSelectPlayer={isAlive ? onSubmitVote : undefined}
        title="기내 투표 지목 좌석표"
        subtitle="투표할 승객의 좌석을 터치하세요"
      />

      {/* Player Selection Grid */}
      <div className="space-y-3">
        <PlayerList
          players={players}
          myPlayerId={myPlayerId}
          selectedTargetId={selectedVoteTarget}
          onSelectTarget={isAlive ? onSubmitVote : undefined}
          actionType="VOTE"
        />
      </div>
    </div>
  );
};
