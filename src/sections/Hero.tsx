import { lazy, Suspense, useEffect, useRef, useState, type RefObject } from 'react';
import { HERO_STATS, PROFILE } from '../data/content';
import { useGame } from '../game/useGame';
import LootCrate from '../components/LootCrate';
import PixelArt from '../components/PixelArt';
import { HEART } from '../art/sprites';
import SectionBg from '../components/SectionBg';

const ThreeScene = lazy(() => import('../components/ThreeScene'));

function useShow3D() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    // defer the WebGL scene until the page is idle so text paints first
    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    const id = ric ? ric(() => setShow(true)) : window.setTimeout(() => setShow(true), 600);
    return () => {
      const cic = (window as unknown as { cancelIdleCallback?: (n: number) => void }).cancelIdleCallback;
      if (ric && cic) cic(id);
      else window.clearTimeout(id);
    };
  }, []);
  return show;
}

/** Mouse parallax: exposes --mx / --my (-0.5..0.5) on the hero for the backdrop layers. */
function useParallax(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    let x = 0;
    let y = 0;
    const onMove = (e: PointerEvent) => {
      x = e.clientX / window.innerWidth - 0.5;
      y = e.clientY / window.innerHeight - 0.5;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        el.style.setProperty('--mx', x.toFixed(3));
        el.style.setProperty('--my', y.toFixed(3));
      });
    };
    el.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      el.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [ref]);
}

export default function Hero() {
  const { play } = useGame();
  const show3D = useShow3D();
  const heroRef = useRef<HTMLElement>(null);
  useParallax(heroRef);

  return (
    <section id="top" className="hero" aria-labelledby="hero-title" ref={heroRef}>
      <SectionBg variant="hero" />
      {show3D && (
        <Suspense fallback={null}>
          <ThreeScene />
        </Suspense>
      )}
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="hero-badge reveal">
            <span className="dot-live" aria-hidden="true" /> PLAYER 1 · OPEN TO <span className="hide-xs">FULL-TIME </span>ROLES
          </p>
          <h1 className="hero-title reveal" id="hero-title">
            Hi, I'm <span className="px-word">RAJ<span className="sr-only"> Kokate</span>.</span>
            <span className="hero-line">I build intelligent systems &amp; ship them.</span>
          </h1>
          <p className="hero-sub reveal">
            Final-year IT engineer at <b>VIT Vellore</b> building across <b>full-stack</b>, <b>Android</b> and{' '}
            <b>AI/ML</b>. Hackathon winner, published researcher and co-inventor on multiple Indian patent
            applications. This portfolio is a game, because I built it and couldn't help myself.
          </p>
          <div className="hero-btns reveal">
            <a href="#play" className="btn btn-red" onClick={() => play('power')}>
              Start game
            </a>
            <a href="#projects" className="btn btn-cream" onClick={() => play('click')}>
              See quests
            </a>
            <a href={PROFILE.resume} className="btn btn-yellow" target="_blank" rel="noopener" onClick={() => play('coin')}>
              Resume PDF
            </a>
          </div>
          <ul className="hero-stats reveal" aria-label="Highlights">
            {HERO_STATS.map((s) => (
              <li key={s.label}>
                <b>{s.value}</b>
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-card-wrap reveal">
          <div className="hero-sun" aria-hidden="true">
            <i />
          </div>
          <figure className="player-card">
            <span className="pc-sticker">CLASS OF 2027</span>
            <div className="pc-frame">
              <img
                src="/assets/portrait-720.webp"
                srcSet="/assets/portrait-720.webp 720w, /assets/portrait-1200.webp 1200w"
                sizes="(max-width: 900px) 92vw, 480px"
                width={720}
                height={483}
                alt="Illustrated portrait of Raj Kokate coding on a laptop, surrounded by game controllers, books and coffee"
                fetchPriority="high"
                decoding="async"
              />
            </div>
            <figcaption className="pc-caption">
              <span>RAJ KOKATE</span>
              <span className="pc-hearts" aria-label="3 lives">
                <PixelArt rows={HEART} size={14} />
                <PixelArt rows={HEART} size={14} />
                <PixelArt rows={HEART} size={14} />
              </span>
            </figcaption>
            <div className="pc-meta">
              <span>SDE · AI/ML</span>
              <span>INDORE, IN</span>
            </div>
          </figure>
          <div className="hero-crates" aria-label="Hidden loot">
            <LootCrate id="hero-1" />
            <LootCrate id="hero-2" />
          </div>
        </div>
      </div>
      <a href="#play" className="scroll-cue" aria-label="Scroll to the bonus stage">
        <span>SCROLL</span>
        <span className="scroll-arrow" aria-hidden="true" />
      </a>
    </section>
  );
}
