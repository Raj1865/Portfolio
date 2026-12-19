import { createContext, useContext } from 'react';
import type { SfxName } from './audio';

export type GameState = {
  score: number;
  coins: number;
  crates: string[];
  soundOn: boolean;
  addScore: (n: number) => void;
  addCoin: (value?: number, x?: number, y?: number) => void;
  popup: (x: number, y: number, text: string) => void;
  toast: (msg: string) => void;
  toggleSound: () => void;
  play: (name: SfxName) => void;
  openCrate: (id: string) => void;
};

export const TOTAL_CRATES = 6;

export const GameCtx = createContext<GameState | null>(null);

export function useGame(): GameState {
  const v = useContext(GameCtx);
  if (!v) throw new Error('useGame must be used inside <GameProvider>');
  return v;
}
