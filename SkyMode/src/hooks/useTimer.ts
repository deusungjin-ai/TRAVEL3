import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../state/useGameStore';

export const useTimer = (onTick?: (remaining: number) => void, onExpired?: () => void) => {
  const { gameState, setTimer } = useGameStore();
  const [localTime, setLocalTime] = useState(gameState.timer);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  useEffect(() => {
    setLocalTime(gameState.timer);
  }, [gameState.timer]);

  useEffect(() => {
    if (localTime > 0) {
      timerRef.current = setTimeout(() => {
        const newTime = localTime - 1;
        setLocalTime(newTime);
        if (onTick) onTick(newTime);
        if (newTime === 0 && onExpired) onExpired();
      }, 1000);
    }
    
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [localTime]);

  return { remaining: localTime };
};
