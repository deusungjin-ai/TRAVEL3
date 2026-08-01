import { Player, PlayerStatus, Role } from '../types';
import { RoleAssigner } from '../RoleAssigner';

describe('RoleAssigner', () => {
  const createPlayers = (count: number): Player[] => {
    return Array.from({ length: count }, (_, i) => ({
      id: `p${i + 1}`,
      name: `Player ${i + 1}`,
      status: PlayerStatus.ALIVE,
    }));
  };

  it('최소 4명 미만이면 에러를 던져야 합니다', () => {
    const players = createPlayers(3);
    expect(() => RoleAssigner.assignRoles(players)).toThrow();
  });

  it('4인 게임의 역할을 올바르게 배분해야 합니다 (마피아1, 시민3)', () => {
    const players = createPlayers(4);
    const assigned = RoleAssigner.assignRoles(players);

    const mafiaCount = assigned.filter(p => p.role === Role.MAFIA).length;
    const citizenCount = assigned.filter(p => p.role === Role.CITIZEN).length;
    const doctorCount = assigned.filter(p => p.role === Role.DOCTOR).length;
    
    expect(assigned.length).toBe(4);
    expect(mafiaCount).toBe(1);
    expect(citizenCount).toBe(3);
    expect(doctorCount).toBe(0);
  });

  it('6인 게임의 역할을 올바르게 배분해야 합니다 (마피아2, 의사1, 시민3)', () => {
    const players = createPlayers(6);
    const assigned = RoleAssigner.assignRoles(players);

    const mafiaCount = assigned.filter(p => p.role === Role.MAFIA).length;
    const doctorCount = assigned.filter(p => p.role === Role.DOCTOR).length;
    const policeCount = assigned.filter(p => p.role === Role.POLICE).length;
    const citizenCount = assigned.filter(p => p.role === Role.CITIZEN).length;
    
    expect(mafiaCount).toBe(2);
    expect(doctorCount).toBe(1);
    expect(policeCount).toBe(0);
    expect(citizenCount).toBe(3);
  });

  it('커스텀 역할 분배를 지원해야 합니다', () => {
    const players = createPlayers(5);
    const config = { [Role.MAFIA]: 2, [Role.DOCTOR]: 1, [Role.POLICE]: 1 };
    
    const assigned = RoleAssigner.assignRoles(players, config);
    
    const mafiaCount = assigned.filter(p => p.role === Role.MAFIA).length;
    const doctorCount = assigned.filter(p => p.role === Role.DOCTOR).length;
    const policeCount = assigned.filter(p => p.role === Role.POLICE).length;
    const citizenCount = assigned.filter(p => p.role === Role.CITIZEN).length;

    expect(mafiaCount).toBe(2);
    expect(doctorCount).toBe(1);
    expect(policeCount).toBe(1);
    expect(citizenCount).toBe(1);
  });
});
