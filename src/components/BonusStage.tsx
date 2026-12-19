import { useEffect, useRef, useState } from 'react';
import { createRunner, type Runner, type RunnerState } from '../game/runner';
import { useGame } from '../game/useGame';
import PixelArt from './PixelArt';
import { HEART } from '../art/sprites';

const pad = (n: number, len = 6) => String(Math.max(0, Math.floor(n))).padStart(len, '0');
const isJumpKey = (code: string) => code === 'Space' || code === 'ArrowUp' || code === 'KeyW';

export default function BonusStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const scoreRef = useRef<HTMLSpanElement>(null);
  const runnerRef = useRef<Runner | null>(null);
  const visibleRef = useRef(false);

  const [state, setState] = useState<RunnerState>('ready');
  const [result, setResult] = useState({ score: 0, best: 0, isBest: false });
  const [lives, setLives] = useState(3);
  const [coins, setCoins] = useState(0);

  const { addCoin, addScore, play } = useGame();
  const gameRef = useRef({ addCoin, addScore, play });
  useEffect(() => {
    gameRef.current = { addCoin, addScore, play };
  }, [addCoin, addScore, play]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const screen = screenRef.current;
    if (!canvas || !screen) return;

    let runner: Runner;
    try {
      runner = createRunner(canvas, {
        onState: (s, info) => {
          setState(s);
          setResult(info);
        },
        onHud: (score, l, c) => {
          if (scoreRef.current) scoreRef.current.textContent = pad(score);
          setLives(l);
          setCoins(c);
        },
        onCoin: (x, y) => gameRef.current.addCoin(25, x, y),
        onSfx: (name) => gameRef.current.play(name),
        onScoreDelta: (d) => gameRef.current.addScore(d),
      });
    } catch {
      return; // no canvas support: the overlay still explains the game
    }
    runnerRef.current = runner;

    const io = new IntersectionObserver(
      ([entry]) => {
        const v = entry.isIntersecting && entry.intersectionRatio >= 0.35;
        visibleRef.current = v;
        runner.setVisible(v);
      },
      { threshold: [0, 0.35, 0.6, 1] },
    );
    io.observe(screen);

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      const st = runner.getState();
      if (!visibleRef.current) return;
      if (st === 'running') {
        if (isJumpKey(e.code)) {
          e.preventDefault();
          if (!e.repeat) runner.press();
        } else if (e.code === 'KeyP' || e.code === 'Escape') {
          e.preventDefault();
          runner.pause();
        }
      } else if (st === 'paused' && (e.code === 'KeyP' || e.code === 'Escape')) {
        e.preventDefault();
        runner.resume();
        screen.focus({ preventScroll: true });
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (isJumpKey(e.code)) runner.release();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      io.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      runner.destroy();
      runnerRef.current = null;
    };
  }, []);

  const start = () => {
    runnerRef.current?.start();
    screenRef.current?.focus({ preventScroll: true });
  };
  const resume = () => {
    runnerRef.current?.resume();
    screenRef.current?.focus({ preventScroll: true });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (state !== 'running') return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    runnerRef.current?.press();
  };
  const onPointerUp = () => runnerRef.current?.release();

  return (
    <div className="cabinet">
      <div className="cab-marquee">
        <span className="cab-title">BUG RUN</span>
        <span className="cab-sub">1 PLAYER · INSERT COFFEE</span>
      </div>

      <div className="cab-hud" aria-hidden="true">
        <span>
          SCORE <b ref={scoreRef}>000000</b>
        </span>
        <span className="hide-xs">
          HI <b>{pad(result.best)}</b>
        </span>
        <span>
          <i className="coin-ico" /> <b>×{String(coins).padStart(2, '0')}</b>
        </span>
        <span className="cab-lives">
          {[0, 1, 2].map((i) => (
            <PixelArt key={i} rows={HEART} size={16} className={i < lives ? '' : 'lost'} />
          ))}
        </span>
      </div>

      <div
        ref={screenRef}
        className={`cab-screen ${state === 'running' ? 'is-running' : ''}`}
        tabIndex={0}
        role="application"
        aria-roledescription="game"
        aria-label="Bug Run mini game. Press Space or Up arrow to jump, P to pause."
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onContextMenu={(e) => e.preventDefault()}
      >
        <canvas ref={canvasRef} />
        <div className="scanlines" aria-hidden="true" />

        {state === 'ready' && (
          <div className="cab-overlay">
            <p className="ov-kicker">BONUS STAGE</p>
            <p className="ov-title">BUG RUN</p>
            <p className="ov-text">Dodge the bugs, firewalls and servers. Grab coins. Coffee = +1 life.</p>
            <button type="button" className="btn btn-yellow" onClick={start}>
              Press start
            </button>
            <p className="ov-hint">
              <span className="only-fine">SPACE / UP = JUMP · HOLD = HIGHER · P = PAUSE</span>
              <span className="only-coarse">TAP = JUMP · HOLD = HIGHER</span>
            </p>
          </div>
        )}

        {state === 'paused' && (
          <div className="cab-overlay">
            <p className="ov-title">PAUSED</p>
            <button type="button" className="btn btn-yellow" onClick={resume}>
              Resume
            </button>
          </div>
        )}

        {state === 'over' && (
          <div className="cab-overlay">
            <p className="ov-title red">GAME OVER</p>
            <p className="ov-score">
              SCORE {pad(result.score)} · BEST {pad(result.best)}
            </p>
            {result.isBest && <p className="ov-best">NEW HIGH SCORE!</p>}
            <button type="button" className="btn btn-yellow" onClick={start}>
              Play again
            </button>
          </div>
        )}
      </div>

      <div className="cab-panel" aria-hidden="true">
        <span className="only-fine">
          <kbd>SPACE</kbd>
          <kbd>↑</kbd> jump
        </span>
        <span className="only-fine">
          <kbd>P</kbd> pause
        </span>
        <span className="only-coarse">Tap the screen to jump · hold for a higher jump</span>
        <span className="cab-note">Coins add to the site score</span>
      </div>
    </div>
  );
}
