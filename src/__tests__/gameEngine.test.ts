import { describe, it, expect } from 'vitest';
import { RoleAssigner } from '../game/RoleAssigner';
import { VoteCounter } from '../game/VoteCounter';
import { Role, Player, PlayerStatus, Vote } from '../game/types';

describe('SkyMode Game Engine Unit Tests', () => {
  it('should correctly assign roles based on 7 players count', () => {
    const players: Player[] = [
      { id: 'p1', name: 'Player 1', status: PlayerStatus.ALIVE },
      { id: 'p2', name: 'Player 2', status: PlayerStatus.ALIVE },
      { id: 'p3', name: 'Player 3', status: PlayerStatus.ALIVE },
      { id: 'p4', name: 'Player 4', status: PlayerStatus.ALIVE },
      { id: 'p5', name: 'Player 5', status: PlayerStatus.ALIVE },
      { id: 'p6', name: 'Player 6', status: PlayerStatus.ALIVE },
      { id: 'p7', name: 'Player 7', status: PlayerStatus.ALIVE },
    ];

    const assigned = RoleAssigner.assignRoles(players);
    expect(assigned.length).toBe(7);

    const hijackers = assigned.filter((p) => p.role === Role.MAFIA);
    const medics = assigned.filter((p) => p.role === Role.DOCTOR);
    const airMarshals = assigned.filter((p) => p.role === Role.POLICE);

    expect(hijackers.length).toBe(2);
    expect(medics.length).toBe(1);
    expect(airMarshals.length).toBe(1);
  });

  it('should accurately count votes and identify voted out target', () => {
    const players: Player[] = [
      { id: 'p1', name: 'P1', status: PlayerStatus.ALIVE },
      { id: 'p2', name: 'P2', status: PlayerStatus.ALIVE },
      { id: 'p3', name: 'P3', status: PlayerStatus.ALIVE },
      { id: 'p4', name: 'P4', status: PlayerStatus.ALIVE },
    ];

    const votes: Vote[] = [
      { voterId: 'p1', targetId: 'p3' },
      { voterId: 'p2', targetId: 'p3' },
      { voterId: 'p4', targetId: 'p3' },
    ];

    const result = VoteCounter.countVotes(votes, players);
    expect(result.eliminatedPlayerId).toBe('p3');
    expect(result.isTie).toBe(false);
  });

  it('should detect tie in voting correctly', () => {
    const players: Player[] = [
      { id: 'p1', name: 'P1', status: PlayerStatus.ALIVE },
      { id: 'p2', name: 'P2', status: PlayerStatus.ALIVE },
      { id: 'p3', name: 'P3', status: PlayerStatus.ALIVE },
      { id: 'p4', name: 'P4', status: PlayerStatus.ALIVE },
    ];

    const votes: Vote[] = [
      { voterId: 'p1', targetId: 'p2' },
      { voterId: 'p3', targetId: 'p4' },
    ];

    const result = VoteCounter.countVotes(votes, players);
    expect(result.isTie).toBe(true);
    expect(result.eliminatedPlayerId).toBeNull();
  });
});
