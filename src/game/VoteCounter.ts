import { Player, PlayerStatus, Vote, VoteResult } from './types';

export class VoteCounter {
  public static countVotes(votes: Vote[], alivePlayers: Player[], isRevote: boolean = false): VoteResult {
    const tally: Record<string, number> = {};
    const aliveIds = new Set(alivePlayers.filter(p => p.status === PlayerStatus.ALIVE).map(p => p.id));

    const validVotes = votes.filter(
      vote => aliveIds.has(vote.voterId) && aliveIds.has(vote.targetId) && vote.voterId !== vote.targetId
    );

    for (const vote of validVotes) {
      tally[vote.targetId] = (tally[vote.targetId] || 0) + 1;
    }

    let maxVotes = -1;
    let candidates: string[] = [];

    for (const [targetId, count] of Object.entries(tally)) {
      if (count > maxVotes) {
        maxVotes = count;
        candidates = [targetId];
      } else if (count === maxVotes) {
        candidates.push(targetId);
      }
    }

    const isTie = maxVotes <= 0 || candidates.length !== 1;
    const eliminatedPlayerId = isTie ? null : candidates[0];

    return {
      tally,
      eliminatedPlayerId,
      isTie,
      isRevote,
    };
  }
}
