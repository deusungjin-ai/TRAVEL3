import React, { createContext, useContext } from 'react';

// For now, these are placeholder types for BLE layers
export interface IBleHost {
  startAdvertising: (sessionId: string, hostName: string) => Promise<void>;
  stopAdvertising: () => Promise<void>;
  startGame: () => void;
  // ...other host methods
}

export interface IBleClient {
  startScanning: () => Promise<void>;
  stopScanning: () => Promise<void>;
  joinSession: (sessionId: string) => Promise<void>;
  // ...other client methods
}

interface GameContextType {
  bleHost: IBleHost | null;
  bleClient: IBleClient | null;
}

const GameContext = createContext<GameContextType>({ bleHost: null, bleClient: null });

export const GameProvider: React.FC<{ children: React.ReactNode; bleHost: IBleHost | null; bleClient: IBleClient | null }> = ({ children, bleHost, bleClient }) => {
  return (
    <GameContext.Provider value={{ bleHost, bleClient }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGameContext = () => useContext(GameContext);
