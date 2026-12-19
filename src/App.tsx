import { useEffect, useRef } from 'react';
import { GameProvider } from './game/GameContext';
import { useGame } from './game/useGame';
import { MARQUEE, PROFILE } from './data/content';
import HUD from './components/HUD';
import Hero from './sections/Hero';
import Play from './sections/Play';
import About from './sections/About';
import Skills from './sections/Skills';
import Projects from './sections/Projects';
import Trophies from './sections/Trophies';
import Journey from './sections/Journey';
import Contact from './sections/Contact';

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

/** Fade/slide elements in as they enter the viewport (once). */
function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

/** Toggle .is-live on sections near the viewport so off-screen backdrops stop animating. */
function useLiveSections() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.hero, .sec'));
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-live'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('is-live', e.isIntersecting)),
      { rootMargin: '120px 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function Shell() {
  const { toast, addScore, play } = useGame();
  const gameRef = useRef({ toast, addScore, play });
  useEffect(() => {
    gameRef.current = { toast, addScore, play };
  }, [toast, addScore, play]);

  useReveal();
  useLiveSections();

  /* konami code easter egg */
  useEffect(() => {
    let progress = 0;
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      progress = key === KONAMI[progress] ? progress + 1 : key === KONAMI[0] ? 1 : 0;
      if (progress === KONAMI.length) {
        progress = 0;
        gameRef.current.play('oneUp');
        gameRef.current.addScore(3000);
        gameRef.current.toast('CHEAT CODE ACCEPTED · +3000 · 30 LIVES (WORTHLESS BUT IMPRESSIVE)');
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        for (let i = 0; i < 24; i++) {
          const c = document.createElement('div');
          c.className = 'rain-coin';
          c.style.left = `${Math.random() * 100}vw`;
          c.style.animationDuration = `${1.2 + Math.random() * 1.6}s`;
          c.style.animationDelay = `${Math.random() * 0.8}s`;
          document.body.appendChild(c);
          window.setTimeout(() => c.remove(), 3800);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <HUD />
      <main id="main">
        <Hero />
        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {[...MARQUEE, ...MARQUEE].map((w, i) => (
              <span key={i} className={i % 2 ? 'hl' : ''}>
                {w}
                <i className="mq-dot" />
              </span>
            ))}
          </div>
        </div>
        <Play />
        <About />
        <Skills />
        <Projects />
        <Trophies />
        <Journey />
        <Contact />
      </main>
      <footer className="footer">
        <div className="wrap footer-inner">
          <p>
            © 2026 {PROFILE.name.toUpperCase()} · DESIGNED &amp; BUILT FROM SCRATCH
          </p>
          <p className="footer-cheat">
            CHEAT CODE: <b>UP UP DOWN DOWN LEFT RIGHT LEFT RIGHT B A</b>
          </p>
          <a href="#top" className="footer-top">
            BACK TO TOP
          </a>
        </div>
      </footer>
    </>
  );
}

export default function App() {
  return (
    <GameProvider>
      <Shell />
    </GameProvider>
  );
}
