import { useEffect, useState } from 'react';
import { NAV } from '../data/content';
import { TOTAL_CRATES, useGame } from '../game/useGame';

export default function HUD() {
  const { score, coins, crates, soundOn, toggleSound, play } = useGame();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>('');
  const [scrolled, setScrolled] = useState(false);

  /* scroll-spy: highlight the section in view */
  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      if (window.scrollY < 200) setActive('');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  /* close the mobile menu on Escape or when resizing up to desktop */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const mq = window.matchMedia('(min-width: 1100px)');
    const onMq = () => mq.matches && setOpen(false);
    window.addEventListener('keydown', onKey);
    mq.addEventListener('change', onMq);
    return () => {
      window.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onMq);
    };
  }, [open]);

  const go = () => {
    play('click');
    setOpen(false);
  };

  return (
    <header className={`hud ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
      <div className="hud-inner">
        <a href="#top" className="logo" onClick={go} aria-label="RAJ.EXE, back to top">
          <span className="logo-mark" aria-hidden="true">R</span>
          <span>RAJ.EXE</span>
        </a>

        <nav className="hud-nav" aria-label="Sections">
          <ul>
            {NAV.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} className={active === n.id ? 'active' : ''} onClick={go}>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hud-stats">
          <span className="stat" title="Site score">
            <span className="stat-k">SCORE</span>
            <span className="stat-v">{String(score).padStart(6, '0')}</span>
          </span>
          <span className="stat" title={`Coins · ${crates.length}/${TOTAL_CRATES} loot crates found`}>
            <i className="coin-ico" aria-hidden="true" />
            <span className="stat-v">×{String(coins).padStart(2, '0')}</span>
          </span>
          <button
            type="button"
            className="hud-btn"
            onClick={toggleSound}
            aria-pressed={soundOn}
            aria-label={soundOn ? 'Mute sound effects' : 'Turn sound effects on'}
          >
            <SoundIcon on={soundOn} />
          </button>
          <button
            type="button"
            className="hud-btn menu-btn"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            <span className="burger" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </button>
        </div>
      </div>

      <nav id="mobile-menu" className="mobile-menu" aria-label="Sections" hidden={!open}>
        <ul>
          {NAV.map((n, i) => (
            <li key={n.id}>
              <a href={`#${n.id}`} onClick={go} className={active === n.id ? 'active' : ''}>
                <span className="mm-num">{String(i + 1).padStart(2, '0')}</span>
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="mm-foot">
          LOOT CRATES FOUND {crates.length}/{TOTAL_CRATES}
        </p>
      </nav>
    </header>
  );
}

function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 9 9" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="0" y="3" width="2" height="3" fill="currentColor" />
      <rect x="2" y="2" width="1" height="5" fill="currentColor" />
      <rect x="3" y="1" width="1" height="7" fill="currentColor" />
      {on ? (
        <>
          <rect x="5" y="3" width="1" height="3" fill="currentColor" />
          <rect x="7" y="2" width="1" height="5" fill="currentColor" />
        </>
      ) : (
        <>
          <rect x="5" y="3" width="1" height="1" fill="currentColor" />
          <rect x="6" y="4" width="1" height="1" fill="currentColor" />
          <rect x="7" y="5" width="1" height="1" fill="currentColor" />
          <rect x="7" y="3" width="1" height="1" fill="currentColor" />
          <rect x="5" y="5" width="1" height="1" fill="currentColor" />
        </>
      )}
    </svg>
  );
}
