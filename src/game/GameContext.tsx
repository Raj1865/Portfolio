import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { sfx, type SfxName } from './audio';
import { GameCtx, TOTAL_CRATES, type GameState } from './useGame';

type Popup = { id: number; x: number; y: number; text: string };
type Toast = { id: number; msg: string };

const SOUND_KEY = 'rajexe.sound';

function readSound(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [crates, setCrates] = useState<string[]>([]);
  // start "on" so server and client HTML match, then read the saved choice
  const [soundOn, setSoundOn] = useState(true);
  const soundLoaded = useRef(false);
  const [popups, setPopups] = useState<Popup[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);
  const soundRef = useRef(soundOn);

  useEffect(() => {
    const id = requestAnimationFrame(() => setSoundOn(readSound()));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    soundRef.current = soundOn;
    if (!soundLoaded.current) {
      soundLoaded.current = true;
      return;
    }
    try {
      localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off');
    } catch {
      /* storage blocked: ignore */
    }
  }, [soundOn]);

  const play = useCallback((name: SfxName) => {
    if (soundRef.current) sfx[name]();
  }, []);

  const addScore = useCallback((n: number) => setScore((s) => s + n), []);

  const popup = useCallback((x: number, y: number, text: string) => {
    const id = ++idRef.current;
    setPopups((p) => [...p.slice(-12), { id, x, y, text }]);
    window.setTimeout(() => setPopups((p) => p.filter((q) => q.id !== id)), 950);
  }, []);

  const addCoin = useCallback(
    (value = 100, x?: number, y?: number) => {
      setCoins((c) => c + 1);
      setScore((s) => s + value);
      if (soundRef.current) sfx.coin();
      if (x !== undefined && y !== undefined) popup(x, y, `+${value}`);
    },
    [popup],
  );

  const toast = useCallback((msg: string) => {
    const id = ++idRef.current;
    setToasts((t) => [...t.slice(-2), { id, msg }]);
    window.setTimeout(() => setToasts((t) => t.filter((q) => q.id !== id)), 3000);
  }, []);

  const openCrate = useCallback(
    (crateId: string) => {
      setCrates((list) => {
        if (list.includes(crateId)) return list;
        const next = [...list, crateId];
        if (next.length === TOTAL_CRATES) {
          window.setTimeout(() => {
            if (soundRef.current) sfx.oneUp();
            setScore((s) => s + 1000);
            toast('ALL 6 LOOT CRATES FOUND · +1000 · NICE EYE, QA WOULD BE PROUD');
          }, 450);
        }
        return next;
      });
    },
    [toast],
  );

  const toggleSound = useCallback(() => {
    setSoundOn((on) => {
      if (!on) sfx.click();
      return !on;
    });
  }, []);

  const value = useMemo<GameState>(
    () => ({ score, coins, crates, soundOn, addScore, addCoin, popup, toast, toggleSound, play, openCrate }),
    [score, coins, crates, soundOn, addScore, addCoin, popup, toast, toggleSound, play, openCrate],
  );

  return (
    <GameCtx.Provider value={value}>
      {children}
      <div className="fx-layer" aria-hidden="true">
        {popups.map((p) => (
          <span key={p.id} className="popup" style={{ left: p.x, top: p.y }}>
            {p.text}
          </span>
        ))}
      </div>
      <div className="toast-stack" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            {t.msg}
          </div>
        ))}
      </div>
    </GameCtx.Provider>
  );
}
