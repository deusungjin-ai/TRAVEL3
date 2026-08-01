import { Player, Role, RoleDistribution } from './types';
import { ROLE_TABLE } from './constants';

export class RoleAssigner {
  private static shuffle<T>(array: T[]): T[] {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  public static assignRoles(players: Player[], config?: RoleDistribution | null): Player[] {
    const playerCount = players.length;
    
    if (playerCount < 4) {
      throw new Error('최소 4명의 탑승객이 필요합니다.');
    }

    let distribution = config;
    if (!distribution) {
      const tableKey = Math.min(playerCount, 10);
      distribution = ROLE_TABLE[tableKey];
      
      if (!distribution) {
        throw new Error(`지원하지 않는 인원수입니다: ${playerCount}`);
      }
    }

    const { MAFIA, DOCTOR, POLICE } = distribution;
    const CITIZEN = playerCount - (MAFIA + DOCTOR + POLICE);

    if (CITIZEN < 0) {
      throw new Error('특수 직업의 수가 전체 인원수보다 많을 수 없습니다.');
    }

    const rolePool: Role[] = [
      ...Array(MAFIA).fill(Role.MAFIA),
      ...Array(DOCTOR).fill(Role.DOCTOR),
      ...Array(POLICE).fill(Role.POLICE),
      ...Array(CITIZEN).fill(Role.CITIZEN),
    ];

    const shuffledRoles = this.shuffle(rolePool);

    return players.map((player, index) => ({
      ...player,
      role: shuffledRoles[index],
    }));
  }
}
