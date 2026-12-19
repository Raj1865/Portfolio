import type { CSSProperties, ReactNode } from 'react';
import PixelArt from './PixelArt';
import { CLOUD, ICONS, SPARKLE } from '../art/sprites';
import type { IconName } from '../data/content';

/**
 * Animated, purely decorative section backdrops.
 * Everything moves with CSS transforms only (GPU-composited), pauses while the
 * section is off screen (see useLiveSections in App) and stands still for
 * prefers-reduced-motion users.
 */

export type BgVariant = 'hero' | 'play' | 'about' | 'skills' | 'projects' | 'trophies' | 'journey' | 'contact';

type Vars = Record<`--${string}`, string | number>;
const css = (v: Vars) => v as CSSProperties;
const MONO = { x: 'currentColor' };
const OUTLINE = { k: 'currentColor' };

/* deterministic pseudo-random numbers so the layout is identical on every load */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pixel stars as box-shadows, drawn twice side by side so the layer loops seamlessly. */
const STAR_TILE = 1920;
function stars(seed: number, count: number, size: number, colors: string[]) {
  const r = rng(seed);
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const x = Math.round(r() * STAR_TILE);
    const y = Math.round(r() * 1700);
    const c = colors[i % colors.length];
    out.push(`${x}px ${y}px 0 ${size}px ${c}`, `${x + STAR_TILE}px ${y}px 0 ${size}px ${c}`);
  }
  return out.join(',');
}
const STARS_FAR = stars(11, 110, 0, ['rgba(255,248,236,0.35)', 'rgba(255,248,236,0.22)']);
const STARS_MID = stars(23, 50, 0.5, ['rgba(255,248,236,0.6)', 'rgba(159,216,239,0.55)']);
const STARS_NEAR = stars(37, 20, 1, ['rgba(255,210,63,0.75)', 'rgba(255,248,236,0.7)']);

/* ---------------- small building blocks ---------------- */
type CloudSpec = { x: string; y: string; size: number; d: string; delay: string; depth: number; o?: number; m?: boolean };
function Clouds({ list }: { list: CloudSpec[] }) {
  return (
    <>
      {list.map((c, i) => (
        <span
          key={i}
          className={`bg-cloud${c.m ? ' m-hide' : ''}`}
          style={css({ '--x': c.x, '--y': c.y, '--d': c.d, '--delay': c.delay, '--depth': c.depth, '--o': c.o ?? 1 })}
        >
          <PixelArt rows={CLOUD} size={c.size} />
        </span>
      ))}
    </>
  );
}

type SparkSpec = { x: string; y: string; c: string; s: number; d: string; delay: string; m?: boolean };
function Sparkles({ list }: { list: SparkSpec[] }) {
  return (
    <>
      {list.map((p, i) => (
        <span
          key={i}
          className={`bg-spark${p.m ? ' m-hide' : ''}`}
          style={css({ '--x': p.x, '--y': p.y, '--c': p.c, '--d': p.d, '--delay': p.delay })}
        >
          <PixelArt rows={SPARKLE} size={p.s} palette={MONO} />
        </span>
      ))}
    </>
  );
}

type Float = { x: string; y: string; d: string; delay: string; r: string; m?: boolean };
function Floater({ f, className, style, children }: { f: Float; className: string; style?: Vars; children: ReactNode }) {
  return (
    <span
      className={`bg-float ${className}${f.m ? ' m-hide' : ''}`}
      style={css({ '--x': f.x, '--y': f.y, '--d': f.d, '--delay': f.delay, '--r': f.r, ...style })}
    >
      {children}
    </span>
  );
}

/* ---------------- data per section ---------------- */
const HERO_CLOUDS: CloudSpec[] = [
  { x: '8vw', y: '13%', size: 150, d: '95s', delay: '-20s', depth: 26, o: 0.9 },
  { x: '62vw', y: '7%', size: 96, d: '120s', delay: '-75s', depth: 14, o: 0.75 },
  { x: '30vw', y: '58%', size: 120, d: '105s', delay: '-50s', depth: 20, o: 0.3, m: true },
  { x: '80vw', y: '40%', size: 70, d: '140s', delay: '-110s', depth: 10, o: 0.3, m: true },
];
const HERO_SPARKS: SparkSpec[] = [
  { x: '6%', y: '30%', c: 'var(--red)', s: 21, d: '2.6s', delay: '-0.4s' },
  { x: '46%', y: '12%', c: 'var(--blue)', s: 14, d: '3.1s', delay: '-1.6s', m: true },
  { x: '54%', y: '70%', c: 'var(--orange)', s: 18, d: '2.2s', delay: '-1s', m: true },
  { x: '93%', y: '22%', c: 'var(--ink)', s: 14, d: '2.9s', delay: '-2.1s' },
  { x: '40%', y: '86%', c: 'var(--red)', s: 14, d: '3.4s', delay: '-0.9s' },
  { x: '88%', y: '84%', c: 'var(--blue)', s: 21, d: '2.4s', delay: '-1.3s', m: true },
  { x: '22%', y: '6%', c: 'var(--orange)', s: 14, d: '3s', delay: '-2.6s', m: true },
];

const ABOUT_SHAPES: (Float & { k: 'sq' | 'ci' | 'pl' | 'tr' | 'zz'; c: string; s: number })[] = [
  { k: 'sq', x: '3%', y: '9%', s: 46, c: 'var(--red)', d: '9s', delay: '-2s', r: '35deg' },
  { k: 'ci', x: '91%', y: '7%', s: 58, c: 'var(--blue)', d: '11s', delay: '-5s', r: '-20deg' },
  { k: 'pl', x: '94%', y: '58%', s: 38, c: 'var(--ink)', d: '8s', delay: '-1s', r: '90deg' },
  { k: 'tr', x: '2%', y: '72%', s: 52, c: 'var(--green)', d: '10s', delay: '-6s', r: '-30deg' },
  { k: 'zz', x: '46%', y: '94%', s: 64, c: 'var(--orange)', d: '12s', delay: '-3s', r: '8deg', m: true },
  { k: 'pl', x: '52%', y: '3%', s: 26, c: 'var(--purple)', d: '7s', delay: '-4s', r: '-90deg', m: true },
];
function Shape({ k }: { k: string }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 4, strokeLinejoin: 'miter' as const };
  return (
    <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true" focusable="false">
      {k === 'sq' && <rect x="4" y="4" width="32" height="32" {...p} />}
      {k === 'ci' && <circle cx="20" cy="20" r="16" {...p} />}
      {k === 'pl' && <path d="M20 4v32M4 20h32" {...p} strokeWidth={6} />}
      {k === 'tr' && <path d="M20 5 36 34H4Z" {...p} />}
      {k === 'zz' && <path d="M2 26 9 14l7 12 7-12 7 12 7-12" {...p} />}
    </svg>
  );
}

const SKILL_RISERS: { n: IconName; x: string; s: number; d: string; delay: string; ry: string; m?: boolean }[] = [
  { n: 'code', x: '2%', s: 64, d: '30s', delay: '-4s', ry: '-70%' },
  { n: 'chip', x: '13%', s: 44, d: '24s', delay: '-16s', ry: '-30%', m: true },
  { n: 'database', x: '27%', s: 52, d: '34s', delay: '-27s', ry: '-85%' },
  { n: 'bot', x: '44%', s: 40, d: '26s', delay: '-9s', ry: '-15%', m: true },
  { n: 'chart', x: '58%', s: 58, d: '32s', delay: '-21s', ry: '-55%' },
  { n: 'server', x: '72%', s: 46, d: '28s', delay: '-2s', ry: '-90%', m: true },
  { n: 'wrench', x: '84%', s: 60, d: '36s', delay: '-13s', ry: '-40%' },
  { n: 'bulb', x: '94%', s: 42, d: '25s', delay: '-19s', ry: '-75%' },
];

const PROJECT_GLYPHS: (Float & { t: string; fs: string })[] = [
  { t: '</>', x: '3%', y: '6%', fs: '2.6rem', d: '9s', delay: '-1s', r: '-8deg' },
  { t: '{ }', x: '88%', y: '4%', fs: '2.2rem', d: '11s', delay: '-4s', r: '10deg' },
  { t: '01', x: '93%', y: '38%', fs: '1.6rem', d: '8s', delay: '-2s', r: '-6deg', m: true },
  { t: '=>', x: '2%', y: '44%', fs: '1.8rem', d: '10s', delay: '-6s', r: '8deg' },
  { t: '[ ]', x: '90%', y: '76%', fs: '2rem', d: '12s', delay: '-3s', r: '-10deg' },
  { t: '//', x: '4%', y: '84%', fs: '2.2rem', d: '9.5s', delay: '-7s', r: '6deg', m: true },
  { t: '&&', x: '48%', y: '97%', fs: '1.5rem', d: '8.5s', delay: '-5s', r: '-4deg', m: true },
];

const CONFETTI: { x: string; s: number; c: string; d: string; delay: string; ry: string; m?: boolean }[] = [
  { x: '4%', s: 12, c: 'var(--red)', d: '13s', delay: '-2s', ry: '12%' },
  { x: '11%', s: 9, c: 'var(--blue)', d: '16s', delay: '-9s', ry: '64%' },
  { x: '19%', s: 11, c: 'var(--yellow)', d: '12s', delay: '-5s', ry: '38%', m: true },
  { x: '31%', s: 8, c: 'var(--green)', d: '15s', delay: '-12s', ry: '82%' },
  { x: '42%', s: 12, c: 'var(--orange)', d: '14s', delay: '-1s', ry: '22%', m: true },
  { x: '55%', s: 9, c: 'var(--purple)', d: '17s', delay: '-7s', ry: '56%' },
  { x: '66%', s: 11, c: 'var(--red)', d: '13.5s', delay: '-11s', ry: '90%', m: true },
  { x: '77%', s: 8, c: 'var(--yellow)', d: '15.5s', delay: '-4s', ry: '30%' },
  { x: '86%', s: 12, c: 'var(--blue)', d: '12.5s', delay: '-8s', ry: '70%' },
  { x: '95%', s: 9, c: 'var(--green)', d: '16.5s', delay: '-14s', ry: '8%', m: true },
];

const JOURNEY_CLOUDS: CloudSpec[] = [
  { x: '10vw', y: '6%', size: 120, d: '110s', delay: '-30s', depth: 0, o: 0.5 },
  { x: '70vw', y: '30%', size: 84, d: '135s', delay: '-90s', depth: 0, o: 0.38, m: true },
  { x: '40vw', y: '62%', size: 140, d: '125s', delay: '-60s', depth: 0, o: 0.42 },
  { x: '85vw', y: '88%', size: 96, d: '150s', delay: '-15s', depth: 0, o: 0.35, m: true },
];

const CONTACT_SPARKS: SparkSpec[] = [
  { x: '8%', y: '14%', c: 'var(--yellow)', s: 21, d: '2.8s', delay: '-0.6s' },
  { x: '90%', y: '20%', c: 'var(--paper-2)', s: 14, d: '3.2s', delay: '-1.9s' },
  { x: '14%', y: '70%', c: 'var(--paper-2)', s: 14, d: '2.4s', delay: '-1.2s', m: true },
  { x: '84%', y: '78%', c: 'var(--yellow)', s: 18, d: '3s', delay: '-2.4s' },
  { x: '50%', y: '6%', c: 'var(--red)', s: 14, d: '2.6s', delay: '-0.2s', m: true },
];

/* ---------------- component ---------------- */
export default function SectionBg({ variant }: { variant: BgVariant }) {
  return (
    <div className={`bg bg-${variant}`} aria-hidden="true">
      {variant === 'hero' && (
        <>
          <div className="bg-aurora">
            <i />
            <i />
            <i />
          </div>
          <div className="bg-floor" />
          <Clouds list={HERO_CLOUDS} />
          <Sparkles list={HERO_SPARKS} />
        </>
      )}

      {variant === 'play' && (
        <>
          <i className="bg-stars" style={{ '--d': '120s', boxShadow: STARS_FAR } as CSSProperties} />
          <i className="bg-stars" style={{ '--d': '60s', boxShadow: STARS_MID } as CSSProperties} />
          <i className="bg-stars" style={{ '--d': '28s', boxShadow: STARS_NEAR } as CSSProperties} />
          <i className="bg-shoot" style={css({ '--y': '14%', '--delay': '-1.5s' })} />
          <i className="bg-shoot m-hide" style={css({ '--y': '58%', '--delay': '-6.5s' })} />
        </>
      )}

      {variant === 'about' &&
        ABOUT_SHAPES.map((s, i) => (
          <Floater key={i} f={s} className="bg-shape" style={{ '--s': `${s.s}px`, '--c': s.c }}>
            <Shape k={s.k} />
          </Floater>
        ))}

      {variant === 'skills' &&
        SKILL_RISERS.map((r, i) => (
          <span
            key={i}
            className={`bg-riser${r.m ? ' m-hide' : ''}`}
            style={css({ '--x': r.x, '--s': `${r.s}px`, '--d': r.d, '--delay': r.delay, '--ry': r.ry })}
          >
            <span>
              <PixelArt rows={ICONS[r.n]} size={r.s} palette={OUTLINE} />
            </span>
          </span>
        ))}

      {variant === 'projects' && (
        <>
          <i className="bg-scan" />
          {PROJECT_GLYPHS.map((g, i) => (
            <Floater key={i} f={g} className="bg-glyph" style={{ '--fs': g.fs }}>
              {g.t}
            </Floater>
          ))}
        </>
      )}

      {variant === 'trophies' && (
        <>
          <i className="bg-rays" />
          {CONFETTI.map((c, i) => (
            <span
              key={i}
              className={`bg-confetti${c.m ? ' m-hide' : ''}`}
              style={css({ '--x': c.x, '--s': `${c.s}px`, '--c': c.c, '--d': c.d, '--delay': c.delay, '--ry': c.ry })}
            >
              <i />
            </span>
          ))}
        </>
      )}

      {variant === 'journey' && <Clouds list={JOURNEY_CLOUDS} />}

      {variant === 'contact' && (
        <>
          <i className="bg-glow" />
          <i className="bg-ring" style={css({ '--delay': '0s' })} />
          <i className="bg-ring" style={css({ '--delay': '-2.6s' })} />
          <i className="bg-ring" style={css({ '--delay': '-5.2s' })} />
          <Sparkles list={CONTACT_SPARKS} />
        </>
      )}
    </div>
  );
}
