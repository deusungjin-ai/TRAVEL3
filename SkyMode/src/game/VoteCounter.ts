import { Player, PlayerStatus, Vote, VoteResult } from './types';

/**
 * 투표 집계를 담당하는 클래스
 */
export class VoteCounter {
  /**
   * 투표 결과를 집계합니다.
   *
   * @param votes 제출된 투표 목록
   * @param alivePlayers 현재 생존한 플레이어 목록
   * @param isRevote 현재 투표가 재투표인지 여부
   * @returns 투표 집계 결과
   */
  public static countVotes(votes: Vote[], alivePlayers: Player[], isRevote: boolean = false): VoteResult {
    const tally = new Map<string, number>();
    const aliveIds = new Set(alivePlayers.filter(p => p.status === PlayerStatus.ALIVE).map(p => p.id));

    // 생존자들의 유효한 투표만 집계 (본인 투표 불가)
    const validVotes = votes.filter(
      vote => aliveIds.has(vote.voterId) && aliveIds.has(vote.targetId) && vote.voterId !== vote.targetId
    );

    for (const vote of validVotes) {
      const currentCount = tally.get(vote.targetId) || 0;
      tally.set(vote.targetId, currentCount + 1);
    }

    let maxVotes = -1;
    let candidates: string[] = [];

    for (const [targetId, count] of tally.entries()) {
      if (count > maxVotes) {
        maxVotes = count;
        candidates = [targetId];
      } else if (count === maxVotes) {
        candidates.push(targetId);
      }
    }

    // 득표수가 없거나 동점인 경우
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
