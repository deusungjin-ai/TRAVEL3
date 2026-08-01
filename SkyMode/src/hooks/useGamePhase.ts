import { useGameStore } from '../state/useGameStore';
import { GamePhase, Role } from '../game/types';

export const useGamePhase = () => {
  const { gameState, myRole, amIAlive } = useGameStore();

  const isMyTurn = () => {
    if (!amIAlive()) return false;
    
    if (gameState.phase === GamePhase.NIGHT) {
      return myRole === Role.MAFIA || myRole === Role.DOCTOR || myRole === Role.POLICE;
    }
    
    if (gameState.phase === GamePhase.VOTE || gameState.phase === GamePhase.REVOTE) {
      return true;
    }
    
    return false;
  };

  const getAvailableActions = () => {
    const actions: string[] = [];
    if (!amIAlive()) return actions;

    if (gameState.phase === GamePhase.NIGHT) {
      if (myRole === Role.MAFIA) actions.push('KILL');
      if (myRole === Role.DOCTOR) actions.push('SAVE');
      if (myRole === Role.POLICE) actions.push('INVESTIGATE');
    }
    
    if (gameState.phase === GamePhase.VOTE || gameState.phase === GamePhase.REVOTE) {
      actions.push('VOTE');
    }

    return actions;
  };

  return {
    phase: gameState.phase,
    round: gameState.round,
    isMyTurn: isMyTurn(),
    availableActions: getAvailableActions(),
  };
};
