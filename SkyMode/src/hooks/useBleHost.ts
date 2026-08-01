import { useEffect } from 'react';
import { useGameContext } from '../state/GameContext';
import { useGameStore } from '../state/useGameStore';

export const useBleHost = () => {
  const { bleHost } = useGameContext();
  const { isHost } = useGameStore();

  useEffect(() => {
    if (isHost && bleHost) {
      // Initialize host listeners if any
    }
    return () => {
      // Cleanup
    };
  }, [isHost, bleHost]);

  return bleHost;
};
