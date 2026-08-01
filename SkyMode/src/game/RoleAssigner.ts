import { Player, Role, RoleDistribution } from './types';
import { ROLE_TABLE } from './constants';

/**
 * 플레이어 역할을 무작위로 배분하는 클래스
 */
export class RoleAssigner {
  /**
   * Fisher-Yates 셔플 알고리즘
   */
  private static shuffle<T>(array: T[]): T[] {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  /**
   * 플레이어들에게 역할을 무작위로 배정합니다.
   *
   * @param players 역할을 배정받을 플레이어 목록
   * @param config 커스텀 역할 비율 (지정되지 않으면 인원수에 맞게 자동 배정)
   * @returns 역할이 배정된 새로운 플레이어 목록
   */
  public static assignRoles(players: Player[], config?: RoleDistribution | null): Player[] {
    const playerCount = players.length;
    
    if (playerCount < 4) {
      throw new Error('최소 4명의 플레이어가 필요합니다.');
    }

    let distribution = config;
    if (!distribution) {
      const tableKey = Math.min(playerCount, 10);
      distribution = ROLE_TABLE[tableKey];
      
      if (!distribution) {
        throw new Error(`지원하지 않는 플레이어 수입니다: ${playerCount}`);
      }
    }

    const { MAFIA, DOCTOR, POLICE } = distribution;
    const CITIZEN = playerCount - (MAFIA + DOCTOR + POLICE);

    if (CITIZEN < 0) {
      throw new Error('특수 직업의 수가 전체 플레이어 수보다 많을 수 없습니다.');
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
