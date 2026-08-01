import { useEffect } from 'react';
import { useGameContext } from '../state/GameContext';
import { useGameStore } from '../state/useGameStore';

export const useBleClient = () => {
  const { bleClient } = useGameContext();
  const { isHost } = useGameStore();

  useEffect(() => {
    if (!isHost && bleClient) {
      // Initialize client listeners if any
    }
    return () => {
      // Cleanup
    };
  }, [isHost, bleClient]);

  return bleClient;
};
