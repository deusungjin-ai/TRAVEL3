import { Player, PlayerStatus, Vote } from '../types';
import { VoteCounter } from '../VoteCounter';

describe('VoteCounter', () => {
  const createPlayer = (id: string, isAlive = true): Player => ({
    id,
    name: `Name ${id}`,
    status: isAlive ? PlayerStatus.ALIVE : PlayerStatus.DEAD,
  });

  it('투표를 올바르게 집계해야 합니다', () => {
    const players = [createPlayer('1'), createPlayer('2'), createPlayer('3')];
    const votes: Vote[] = [
      { voterId: '1', targetId: '2' },
      { voterId: '3', targetId: '2' },
    ];

    const result = VoteCounter.countVotes(votes, players);

    expect(result.tally.get('2')).toBe(2);
    expect(result.eliminatedPlayerId).toBe('2');
    expect(result.isTie).toBe(false);
  });

  it('동률일 경우 eliminatedPlayerId가 null이고 isTie가 true여야 합니다', () => {
    const players = [createPlayer('1'), createPlayer('2'), createPlayer('3'), createPlayer('4')];
    const votes: Vote[] = [
      { voterId: '1', targetId: '2' },
      { voterId: '3', targetId: '4' },
    ];

    const result = VoteCounter.countVotes(votes, players);

    expect(result.eliminatedPlayerId).toBe(null);
    expect(result.isTie).toBe(true);
  });

  it('사망한 플레이어의 투표와 사망한 플레이어를 향한 투표는 무시되어야 합니다', () => {
    const players = [
      createPlayer('1'), 
      createPlayer('2'), 
      createPlayer('3', false) // 3번 죽음
    ];
    const votes: Vote[] = [
      { voterId: '1', targetId: '3' }, // 죽은 사람 투표 (무시)
      { voterId: '3', targetId: '2' }, // 죽은 사람이 투표 (무시)
    ];

    const result = VoteCounter.countVotes(votes, players);

    expect(result.tally.size).toBe(0);
    expect(result.eliminatedPlayerId).toBe(null);
    expect(result.isTie).toBe(true); // 최고 득표 0이므로 동률(아무도 처형안됨)로 처리됨
  });

  it('자기 자신을 향한 투표는 무시되어야 합니다', () => {
    const players = [createPlayer('1'), createPlayer('2')];
    const votes: Vote[] = [
      { voterId: '1', targetId: '1' }
    ];

    const result = VoteCounter.countVotes(votes, players);

    expect(result.tally.size).toBe(0);
  });
});
