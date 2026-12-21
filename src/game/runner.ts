/* ==================================================================
   BUG RUN: a tiny endless-runner engine for the portfolio.

   Built for consistency across devices:
   - Fixed-timestep physics (120 Hz) with velocities in px/second, so
     60 Hz, 90 Hz, 120 Hz and 144 Hz screens all play identically.
   - A fixed logical world height (270 units). The canvas is scaled to
     fit, and the logical width is clamped (520–1000) so phones still
     get enough look-ahead. Obstacles always spawn beyond the widest
     view, so their timing is identical on every screen size.
   - Device-pixel-ratio aware backing store for crisp pixels everywhere.
   - Loop only runs while the stage is on screen; auto-pauses when the
     tab is hidden or the stage scrolls away.
=================================================================== */

export type RunnerState = 'ready' | 'running' | 'paused' | 'over';
export type RunnerSfx = 'jump' | 'coin' | 'hit' | 'gameover' | 'power' | 'oneUp';

export interface RunnerHooks {
  onState: (s: RunnerState, info: { score: number; best: number; isBest: boolean }) => void;
  onHud: (score: number, lives: number, coins: number) => void;
  onCoin: (screenX: number, screenY: number) => void;
  onSfx: (name: RunnerSfx) => void;
  onScoreDelta: (delta: number) => void;
}

export interface Runner {
  start: () => void;
  pause: () => void;
  resume: () => void;
  press: () => void;
  release: () => void;
  setVisible: (v: boolean) => void;
  getState: () => RunnerState;
  destroy: () => void;
}

/* ---------------- world constants ---------------- */
const H = 270;
const GROUND_Y = H - 46; // top surface of the keyboard ground
const MIN_W = 520;
const MAX_W = 1000;
const STEP = 1 / 120;

const PX = 4; // sprite pixel size in world units
const PLAYER_X = 64;
const PLAYER_W = 12 * PX;
const PLAYER_H = 14 * PX;

const GRAVITY = 2600;
const JUMP_V = 880; // full jump apex ≈ 149 units
const JUMP_CUT = 520; // releasing early caps upward speed (min hop ≈ 52 units)
const COYOTE = 0.08;
const BUFFER = 0.13;

/* Every run starts at BASE_SPEED and speeds up steadily, topping out after about a minute. */
const BASE_SPEED = 330;
const SPEED_UP = 6; // world units/s gained each second
const MAX_SPEED = 700; // still leaves time to react on the narrowest screen
const INVULN = 1.4;
const BEST_KEY = 'rajexe.best';

/* ---------------- sprites ---------------- */
const SPRITE_PAL: Record<string, string> = {
  h: '#2b1a10', s: '#b97a50', k: '#15120f', w: '#dff3ff', m: '#3a2416',
  p: '#7c3aed', y: '#ffd23f', Y: '#e0a90a', j: '#2f4b8a', c: '#fff8ec',
  r: '#ef3b4b', R: '#a8202e', g: '#9a8f80',
};

const HEAD = [
  '....hhhhh...',
  '...hhhhhhhh.',
  '...hhsssss..',
  '...hskwkwwk.',
  '...hsssssss.',
  '....smmmss..',
  '....pmmmp...',
  '...yyyyyy...',
  '..yyyyyyyy..',
  '..yYyyyyys..',
  '..yYyyyyy...',
];
const RUN_A = [...HEAD, '...jjjjjj...', '...jj..jj...', '..cck..cck..'];
const RUN_B = [...HEAD, '...jjjjjj...', '..jj....jj..', '.cck....cck.'];
const JUMP = [...HEAD, '...jjjjjj...', '....jjjj....', '...cckcck...'];

const BUG_A = ['k.k.......', '.kkkkkkkk.', 'kcckrrrrrk', 'kkckrRrRrk', 'kkkkrrrrrk', '.kkkkkkkk.', '.k.k..k.k.'];
const BUG_B = ['k.k.......', '.kkkkkkkk.', 'kcckrrrrrk', 'kkckrRrRrk', 'kkkkrrrrrk', '.kkkkkkkk.', 'k.k..k.k..'];
const COFFEE_A = ['..g.g...', '.g.g....', 'kkkkkk..', 'kcccckkk', 'krrrrk.k', 'kcccckkk', 'kcccck..', '.kkkk...'];
const COFFEE_B = ['.g.g....', '..g.g...', 'kkkkkk..', 'kcccckkk', 'krrrrk.k', 'kcccckkk', 'kcccck..', '.kkkk...'];

function bake(rows: string[]): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = rows[0].length;
  c.height = rows.length;
  const x = c.getContext('2d');
  if (x) {
    rows.forEach((row, y) => {
      for (let i = 0; i < row.length; i++) {
        const col = SPRITE_PAL[row[i]];
        if (!col) continue;
        x.fillStyle = col;
        x.fillRect(i, y, 1, 1);
      }
    });
  }
  return c;
}

/* ---------------- helpers ---------------- */
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function hexToRgb(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a: string, b: string, t: number): string {
  const A = hexToRgb(a), B = hexToRgb(b);
  return `rgb(${Math.round(lerp(A[0], B[0], t))},${Math.round(lerp(A[1], B[1], t))},${Math.round(lerp(A[2], B[2], t))})`;
}
/** Deterministic PRNG so the skyline looks the same on every device. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type ObstacleKind = 'bug' | 'wall' | 'tower';
type Obstacle = { kind: ObstacleKind; x: number; w: number; h: number; seed: number };
type Coin = { x: number; y: number; taken: boolean };
type Coffee = { x: number; y: number; taken: boolean };
type Particle = { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number };

/* Sky palettes: day → dusk → night as the run goes on */
const SKY = [
  { top: '#9fd8ef', bot: '#fdf1dc', city: '#bcdcea', hill: '#8fcaa0', sun: '#ffd23f' },
  { top: '#f59e7a', bot: '#fcd9a0', city: '#e7a98f', hill: '#c58f6a', sun: '#ffb347' },
  { top: '#1f1b4d', bot: '#4c2a85', city: '#352f7a', hill: '#2a5a54', sun: '#fff1c9' },
];

export function createRunner(canvas: HTMLCanvasElement, hooks: RunnerHooks): Runner {
  const ctxOrNull = canvas.getContext('2d', { alpha: false });
  if (!ctxOrNull) throw new Error('Canvas 2D not supported');
  const ctx: CanvasRenderingContext2D = ctxOrNull;
  const host = canvas.parentElement ?? canvas;

  const sprites = {
    runA: bake(RUN_A), runB: bake(RUN_B), jump: bake(JUMP),
    bugA: bake(BUG_A), bugB: bake(BUG_B),
    coffeeA: bake(COFFEE_A), coffeeB: bake(COFFEE_B),
  };

  /* deterministic background content */
  const rng = mulberry32(1865);
  const CITY_SPAN = 720;
  const city: { x: number; w: number; h: number; win: number[] }[] = [];
  for (let x = 0; x < CITY_SPAN;) {
    const w = 34 + Math.floor(rng() * 46);
    const h = 40 + Math.floor(rng() * 80);
    const win: number[] = [];
    for (let i = 0; i < 12; i++) win.push(rng());
    city.push({ x, w, h, win });
    x += w + 6 + Math.floor(rng() * 18);
  }
  const stars = Array.from({ length: 40 }, () => ({ x: rng(), y: rng() * 0.55, s: rng() > 0.8 ? 3 : 2 }));
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  /* view */
  let W = 800;
  let scale = 1;
  let dpr = 1;

  /* game state */
  let state: RunnerState = 'ready';
  let visible = false;
  let t = 0; // running time (s)
  let anim = 0; // wall-clock animation time (s)
  let dist = 0;
  let py = GROUND_Y - PLAYER_H;
  let vy = 0;
  let onGround = true;
  let held = false;
  let coyote = 0;
  let buffer = 0;
  let lives = 3;
  let inv = 0;
  let shake = 0;
  let flash = 0;
  let coinsTaken = 0;
  let coinScore = 0;
  let spawnIn = 420;
  let coffeeIn = 18;
  let obstacles: Obstacle[] = [];
  let coins: Coin[] = [];
  let coffees: Coffee[] = [];
  let particles: Particle[] = [];
  let lastReported = 0;
  let reportTimer = 0;
  let hudTimer = 0;
  let best = 0;
  try {
    best = Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    best = 0;
  }

  const score = () => Math.floor(dist / 8) + coinScore;
  const speed = () => Math.min(MAX_SPEED, BASE_SPEED + SPEED_UP * t);

  /* ---------------- sizing ---------------- */
  function resize() {
    const cw = Math.max(1, host.clientWidth);
    let cssH = clamp(cw * 0.36, 200, 330);
    scale = cssH / H;
    W = cw / scale;
    if (W < MIN_W) { W = MIN_W; scale = cw / MIN_W; cssH = H * scale; }
    if (W > MAX_W) { W = MAX_W; scale = cw / MAX_W; cssH = H * scale; }
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.style.width = `${cw}px`;
    canvas.style.height = `${Math.round(cssH)}px`;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(cssH * dpr);
    render();
  }

  /* ---------------- game flow ---------------- */
  function reset() {
    t = 0; dist = 0; py = GROUND_Y - PLAYER_H; vy = 0; onGround = true; held = false;
    coyote = 0; buffer = 0; lives = 3; inv = 0; shake = 0; flash = 0;
    coinsTaken = 0; coinScore = 0; spawnIn = 420; coffeeIn = 18;
    obstacles = []; coins = []; coffees = []; particles = [];
    lastReported = 0; reportTimer = 0; hudTimer = 0;
  }

  function setState(s: RunnerState) {
    state = s;
    const sc = score();
    hooks.onState(s, { score: sc, best, isBest: s === 'over' && sc >= best && sc > 0 });
    if (s === 'running' || (s === 'ready' && !reduceMotion)) startLoop();
    else { render(); stopLoop(); }
  }

  function flushScore() {
    const sc = score();
    if (sc > lastReported) {
      hooks.onScoreDelta(sc - lastReported);
      lastReported = sc;
    }
  }

  function gameOver() {
    flushScore();
    const sc = score();
    if (sc > best) {
      best = sc;
      try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* ignore */ }
    }
    hooks.onSfx('gameover');
    hooks.onHud(sc, 0, coinsTaken);
    setState('over');
  }

  /* ---------------- spawning ---------------- */
  function spawn() {
    const v = speed();
    // Spawn just past the widest possible view, not the current one, so
    // obstacles reach the player at the same moment on every screen size.
    const x = MAX_W + 24;
    const roll = Math.random();
    let width: number;
    let topH: number;
    if (roll < 0.34) {
      obstacles.push({ kind: 'bug', x, w: 40, h: 28, seed: Math.random() });
      width = 40; topH = 28;
      if (t > 12 && Math.random() < 0.3) {
        obstacles.push({ kind: 'bug', x: x + 66, w: 40, h: 28, seed: Math.random() });
        width = 106;
      }
    } else if (roll < 0.7) {
      const h = [40, 54, 66][Math.floor(Math.random() * (t > 8 ? 3 : 2))];
      obstacles.push({ kind: 'wall', x, w: 36, h, seed: Math.random() });
      width = 36; topH = h;
    } else {
      const h = t > 10 && Math.random() < 0.5 ? 62 : 50;
      obstacles.push({ kind: 'tower', x, w: 34, h, seed: Math.random() });
      width = 34; topH = h;
    }

    const gap = v * rand(0.85, 1.55) + 120;
    spawnIn = width + gap;

    if (coffeeIn <= 0 && gap > 260) {
      coffees.push({ x: x + width + gap * 0.5 - 16, y: GROUND_Y - 112, taken: false });
      coffeeIn = rand(18, 26);
      return;
    }

    const c = Math.random();
    if (c < 0.45) {
      const mid = x + width / 2;
      const peak = GROUND_Y - Math.min(topH + 74, 150);
      [-46, 0, 46].forEach((dx, i) => coins.push({ x: mid + dx, y: peak + (i === 1 ? 0 : 22), taken: false }));
    } else if (c < 0.8) {
      const start = x + width + gap * 0.35;
      for (let i = 0; i < 3; i++) coins.push({ x: start + i * 34, y: GROUND_Y - 24, taken: false });
    }
  }

  function burst(x: number, y: number, color: string, n: number, spread = 160) {
    if (reduceMotion) return;
    for (let i = 0; i < n; i++) {
      particles.push({
        x, y, vx: rand(-spread, spread), vy: rand(-spread * 1.4, -spread * 0.3),
        life: rand(0.35, 0.6), color, size: Math.random() > 0.5 ? 4 : 3,
      });
    }
    if (particles.length > 120) particles.splice(0, particles.length - 120);
  }

  function toScreen(x: number, y: number): [number, number] {
    const r = canvas.getBoundingClientRect();
    return [r.left + x * scale, r.top + y * scale];
  }

  /* ---------------- update ---------------- */
  function update(dt: number) {
    t += dt;
    const v = speed();
    dist += v * dt;
    if (inv > 0) inv -= dt;
    if (shake > 0) shake -= dt;
    if (flash > 0) flash -= dt;
    coffeeIn -= dt;

    /* jump with coyote time + input buffer */
    if (onGround) coyote = COYOTE;
    else coyote -= dt;
    if (buffer > 0) {
      buffer -= dt;
      if (coyote > 0) {
        vy = -JUMP_V;
        onGround = false;
        coyote = 0;
        buffer = 0;
        hooks.onSfx('jump');
      }
    }
    if (!held && vy < -JUMP_CUT) vy = -JUMP_CUT;

    vy += GRAVITY * dt;
    py += vy * dt;
    const floor = GROUND_Y - PLAYER_H;
    if (py >= floor) {
      if (!onGround && vy > 500) burst(PLAYER_X + 20, GROUND_Y - 2, '#fff8ec', 4, 90);
      py = floor;
      vy = 0;
      onGround = true;
    }

    /* scroll world */
    const dx = v * dt;
    for (const o of obstacles) o.x -= dx;
    for (const c of coins) c.x -= dx;
    for (const c of coffees) c.x -= dx;
    obstacles = obstacles.filter((o) => o.x + o.w > -20);
    coins = coins.filter((c) => c.x > -20 && !c.taken);
    coffees = coffees.filter((c) => c.x > -40 && !c.taken);

    spawnIn -= dx;
    if (spawnIn <= 0) spawn();

    /* particles */
    for (const p of particles) {
      p.life -= dt;
      p.vy += 900 * dt;
      p.x += (p.vx - v * 0.4) * dt;
      p.y += p.vy * dt;
    }
    particles = particles.filter((p) => p.life > 0);

    /* collisions: forgiving hitbox */
    const hx = PLAYER_X + 11, hw = PLAYER_W - 22, hy = py + 8, hh = PLAYER_H - 10;

    for (const c of coins) {
      if (!c.taken && hx < c.x + 9 && hx + hw > c.x - 9 && hy < c.y + 10 && hy + hh > c.y - 10) {
        c.taken = true;
        coinsTaken++;
        coinScore += 25;
        burst(c.x, c.y, '#ffd23f', 5, 120);
        const [sx, sy] = toScreen(c.x, c.y);
        hooks.onCoin(sx - 18, sy - 26);
        hooks.onHud(score(), lives, coinsTaken);
      }
    }

    for (const c of coffees) {
      if (!c.taken && hx < c.x + 32 && hx + hw > c.x && hy < c.y + 32 && hy + hh > c.y) {
        c.taken = true;
        if (lives < 3) lives++;
        else coinScore += 250;
        burst(c.x + 16, c.y + 16, '#fff8ec', 8, 140);
        hooks.onSfx('oneUp');
        hooks.onHud(score(), lives, coinsTaken);
      }
    }

    if (inv <= 0) {
      for (const o of obstacles) {
        const top = GROUND_Y - o.h;
        if (hx < o.x + o.w - 4 && hx + hw > o.x + 4 && hy + hh > top + 4) {
          lives--;
          inv = INVULN;
          shake = 0.25;
          flash = 0.18;
          burst(PLAYER_X + 24, py + 24, '#ef3b4b', 8, 170);
          hooks.onHud(score(), lives, coinsTaken);
          if (lives <= 0) { gameOver(); return; }
          hooks.onSfx('hit');
          break;
        }
      }
    }

    /* batched reporting */
    reportTimer += dt;
    if (reportTimer >= 1) { reportTimer = 0; flushScore(); }
    hudTimer += dt;
    if (hudTimer >= 0.1) { hudTimer = 0; hooks.onHud(score(), lives, coinsTaken); }
  }

  /* ---------------- render ---------------- */
  function dayPhase(): { a: (typeof SKY)[number]; b: (typeof SKY)[number]; k: number; night: number } {
    // 0–45 s day, 45–75 s → dusk, 75–105 s → night, stays night
    if (t < 45) return { a: SKY[0], b: SKY[0], k: 0, night: 0 };
    if (t < 75) return { a: SKY[0], b: SKY[1], k: (t - 45) / 30, night: 0 };
    if (t < 105) { const k = (t - 75) / 30; return { a: SKY[1], b: SKY[2], k, night: k }; }
    return { a: SKY[2], b: SKY[2], k: 0, night: 1 };
  }

  function drawPixelCloud(x: number, y: number, s: number) {
    ctx.fillRect(x + 2 * s, y, 6 * s, 2 * s);
    ctx.fillRect(x, y + 2 * s, 12 * s, 3 * s);
    ctx.fillRect(x + 1 * s, y + 5 * s, 9 * s, 1 * s);
  }

  function drawWall(o: Obstacle) {
    const top = GROUND_Y - o.h;
    ctx.fillStyle = '#15120f';
    ctx.fillRect(o.x - 3, top - 3, o.w + 6, o.h + 3);
    ctx.fillStyle = '#d4561b';
    ctx.fillRect(o.x, top, o.w, o.h);
    ctx.fillStyle = '#9a3412';
    for (let r = 0, yy = top + 12; yy < GROUND_Y; r++, yy += 12) {
      ctx.fillRect(o.x, yy, o.w, 2);
      const off = r % 2 ? 0 : 18;
      for (let xx = o.x + off; xx < o.x + o.w; xx += 18) ctx.fillRect(xx, yy - 12, 2, 12);
    }
    ctx.fillStyle = '#f08a4b';
    ctx.fillRect(o.x, top, o.w, 3);
    /* flames */
    const f = Math.floor((anim * 10 + o.seed * 7) % 3);
    const tongues = [[4, 10 + f * 2], [14, 14 - f * 2], [25, 9 + f]];
    for (const [fx, fh] of tongues) {
      ctx.fillStyle = '#ef3b4b';
      ctx.fillRect(o.x + fx, top - fh, 8, fh);
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(o.x + fx + 2, top - fh + 4, 4, fh - 4);
    }
  }

  function drawTower(o: Obstacle) {
    const top = GROUND_Y - o.h;
    ctx.fillStyle = '#15120f';
    ctx.fillRect(o.x - 3, top - 3, o.w + 6, o.h + 3);
    ctx.fillStyle = '#3b352e';
    ctx.fillRect(o.x, top, o.w, o.h);
    ctx.fillStyle = '#5a5248';
    ctx.fillRect(o.x, top, o.w, 4);
    for (let yy = top + 9, i = 0; yy < GROUND_Y - 6; yy += 10, i++) {
      ctx.fillStyle = '#25211c';
      ctx.fillRect(o.x + 4, yy, o.w - 14, 5);
      const on = Math.sin(anim * 6 + i * 1.7 + o.seed * 9) > 0;
      ctx.fillStyle = on ? (i % 3 === 0 ? '#ef3b4b' : '#22e07a') : '#1c3b2a';
      ctx.fillRect(o.x + o.w - 8, yy, 4, 4);
    }
  }

  function drawCoin(c: Coin) {
    const f = Math.floor((anim * 8 + c.x * 0.02) % 4);
    const w = [14, 10, 4, 10][f];
    const x = Math.round(c.x - w / 2), y = Math.round(c.y - 8);
    ctx.fillStyle = '#15120f';
    ctx.fillRect(x - 2, y, w + 4, 16);
    ctx.fillRect(x, y - 2, w, 20);
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(x, y, w, 16);
    if (w > 4) {
      ctx.fillStyle = '#e0a90a';
      ctx.fillRect(x + w - 3, y + 2, 2, 12);
      ctx.fillStyle = '#fff8ec';
      ctx.fillRect(x + 2, y + 2, 2, 6);
    }
  }

  function render() {
    const phase = dayPhase();
    const sky = {
      top: mix(phase.a.top, phase.b.top, phase.k),
      bot: mix(phase.a.bot, phase.b.bot, phase.k),
      city: mix(phase.a.city, phase.b.city, phase.k),
      hill: mix(phase.a.hill, phase.b.hill, phase.k),
      sun: mix(phase.a.sun, phase.b.sun, phase.k),
    };

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    if (shake > 0 && !reduceMotion) ctx.translate(rand(-3, 3), rand(-2, 2));

    // attract-mode drift on the ready screen
    const scroll = state === 'ready' ? anim * 60 : dist;

    /* sky */
    const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    g.addColorStop(0, sky.top);
    g.addColorStop(1, sky.bot);
    ctx.fillStyle = g;
    ctx.fillRect(-10, -10, W + 20, GROUND_Y + 10);

    /* stars */
    if (phase.night > 0) {
      ctx.globalAlpha = phase.night;
      ctx.fillStyle = '#fff8ec';
      for (const s of stars) ctx.fillRect(Math.round(s.x * W), Math.round(s.y * GROUND_Y), s.s, s.s);
      ctx.globalAlpha = 1;
    }

    /* sun / moon */
    const sx = W - 92, sy = 30;
    ctx.fillStyle = sky.sun;
    ctx.fillRect(sx + 6, sy, 24, 36);
    ctx.fillRect(sx, sy + 6, 36, 24);
    ctx.fillRect(sx + 3, sy + 3, 30, 30);

    /* clouds */
    ctx.fillStyle = phase.night > 0.5 ? 'rgba(255,248,236,0.18)' : 'rgba(255,255,255,0.92)';
    const cloudSpan = W + 220;
    [[60, 38, 4], [330, 64, 3], [620, 28, 4], [860, 58, 3]].forEach(([cx, cy, s]) => {
      const x = (((cx - scroll * 0.12) % cloudSpan) + cloudSpan) % cloudSpan - 110;
      drawPixelCloud(Math.round(x), cy, s);
    });

    /* skyline */
    const cityOff = (scroll * 0.25) % CITY_SPAN;
    for (let base = -cityOff; base < W; base += CITY_SPAN) {
      for (const b of city) {
        const x = Math.round(base + b.x);
        if (x > W || x + b.w < 0) continue;
        ctx.fillStyle = sky.city;
        ctx.fillRect(x, GROUND_Y - 30 - b.h, b.w, b.h + 30);
        if (phase.night > 0.2) {
          ctx.fillStyle = `rgba(255,210,63,${0.75 * phase.night})`;
          let i = 0;
          for (let wy = GROUND_Y - 22 - b.h; wy < GROUND_Y - 40; wy += 14) {
            for (let wx = x + 6; wx < x + b.w - 8; wx += 12) {
              if (b.win[i++ % b.win.length] > 0.55) ctx.fillRect(wx, wy, 5, 6);
            }
          }
        }
      }
    }

    /* stepped hills */
    ctx.fillStyle = sky.hill;
    const hillSpan = 480;
    const hillOff = (scroll * 0.5) % hillSpan;
    for (let base = -hillOff; base < W + hillSpan; base += hillSpan) {
      const steps = [[0, 10], [24, 22], [48, 34], [72, 44], [96, 52], [120, 44], [144, 34], [168, 22], [192, 10]];
      for (const [sx2, sh] of steps) ctx.fillRect(Math.round(base + sx2), GROUND_Y - sh, 24, sh);
      ctx.fillRect(Math.round(base + 280), GROUND_Y - 16, 120, 16);
      ctx.fillRect(Math.round(base + 304), GROUND_Y - 26, 72, 10);
    }

    /* keyboard ground */
    ctx.fillStyle = '#15120f';
    ctx.fillRect(-10, GROUND_Y, W + 20, H - GROUND_Y + 10);
    const KEY = 34;
    const keyOff = scroll % KEY;
    const letters = 'RAJ.EXE ';
    const fontOk = document.fonts?.check?.('8px "Press Start 2P"') ?? false;
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let x = -keyOff - KEY; x < W + KEY; x += KEY) {
      const kx = Math.round(x);
      ctx.fillStyle = '#c9b48f';
      ctx.fillRect(kx + 2, GROUND_Y + 3, KEY - 4, 24);
      ctx.fillStyle = '#f3e6cf';
      ctx.fillRect(kx + 2, GROUND_Y + 3, KEY - 4, 18);
      ctx.fillStyle = '#fffaf0';
      ctx.fillRect(kx + 4, GROUND_Y + 5, KEY - 8, 3);
      if (fontOk) {
        const idx = Math.floor((x + scroll) / KEY + 1000) % letters.length;
        const ch = letters[(idx + letters.length) % letters.length];
        if (ch !== ' ') {
          ctx.fillStyle = '#6b5d48';
          ctx.fillText(ch, kx + KEY / 2, GROUND_Y + 13);
        }
      }
    }
    ctx.fillStyle = '#2a2520';
    ctx.fillRect(-10, GROUND_Y + 30, W + 20, H - GROUND_Y);

    /* coins + coffee */
    for (const c of coins) if (!c.taken) drawCoin(c);
    for (const c of coffees) {
      if (c.taken) continue;
      const bob = Math.round(Math.sin(anim * 4) * 3);
      ctx.drawImage(Math.floor(anim * 4) % 2 ? sprites.coffeeA : sprites.coffeeB, Math.round(c.x), c.y + bob, 32, 32);
    }

    /* obstacles */
    for (const o of obstacles) {
      if (o.kind === 'bug') {
        const fr = Math.floor(anim * 8 + o.seed * 4) % 2 ? sprites.bugA : sprites.bugB;
        ctx.drawImage(fr, Math.round(o.x), GROUND_Y - o.h, o.w, o.h);
      } else if (o.kind === 'wall') drawWall(o);
      else drawTower(o);
    }

    /* player */
    const blink = inv > 0 && Math.floor(inv * 12) % 2 === 0;
    if (!blink) {
      const runFrame = Math.floor((state === 'running' ? t : anim) * 10) % 2;
      const img = !onGround ? sprites.jump : runFrame ? sprites.runA : sprites.runB;
      if (state === 'ready' && reduceMotion) ctx.drawImage(sprites.runA, PLAYER_X, Math.round(py), PLAYER_W, PLAYER_H);
      else ctx.drawImage(img, PLAYER_X, Math.round(py), PLAYER_W, PLAYER_H);
    }

    /* particles */
    for (const p of particles) {
      ctx.globalAlpha = clamp(p.life * 2, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;

    if (flash > 0) {
      ctx.fillStyle = 'rgba(239,59,75,0.25)';
      ctx.fillRect(-10, -10, W + 20, H + 20);
    }
  }

  /* ---------------- loop ---------------- */
  let raf = 0;
  let looping = false;
  let last = 0;
  let acc = 0;

  function frame(now: number) {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    anim += dt;
    if (state === 'running') {
      acc += dt;
      while (acc >= STEP && state === 'running') {
        update(STEP);
        acc -= STEP;
      }
    }
    render();
    if (looping) raf = requestAnimationFrame(frame);
  }

  function startLoop() {
    if (looping || !visible) return;
    looping = true;
    last = performance.now();
    acc = 0;
    raf = requestAnimationFrame(frame);
  }
  function stopLoop() {
    looping = false;
    cancelAnimationFrame(raf);
  }

  /* ---------------- public API ---------------- */
  const onVis = () => {
    if (document.hidden && state === 'running') api.pause();
  };
  document.addEventListener('visibilitychange', onVis);

  const ro = new ResizeObserver(() => resize());
  ro.observe(host);
  resize();
  hooks.onHud(0, lives, 0);

  const api: Runner = {
    start() {
      reset();
      hooks.onHud(0, lives, 0);
      hooks.onSfx('power');
      setState('running');
    },
    pause() {
      if (state !== 'running') return;
      held = false;
      flushScore();
      setState('paused');
    },
    resume() {
      if (state !== 'paused') return;
      setState('running');
    },
    press() {
      if (state !== 'running') return;
      held = true;
      buffer = BUFFER;
    },
    release() {
      held = false;
    },
    setVisible(v: boolean) {
      visible = v;
      if (!v) {
        if (state === 'running') api.pause();
        stopLoop();
      } else if (state === 'running' || (state === 'ready' && !reduceMotion)) {
        startLoop();
      } else {
        render();
      }
    },
    getState: () => state,
    destroy() {
      stopLoop();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    },
  };

  hooks.onState('ready', { score: 0, best, isBest: false });
  return api;
}
