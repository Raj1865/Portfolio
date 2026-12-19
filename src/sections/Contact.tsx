import { useRef, useState } from 'react';
import SectionHeader from '../components/SectionHeader';
import PixelArt from '../components/PixelArt';
import { BOSS } from '../art/sprites';
import { PROFILE } from '../data/content';
import { useGame } from '../game/useGame';
import SectionBg from '../components/SectionBg';

const MAX_HP = 100;
const HIT = 25;

export default function Contact() {
  const [hp, setHp] = useState(MAX_HP);
  const [hitKey, setHitKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const bossRef = useRef<HTMLButtonElement>(null);
  const { play, addCoin, toast, popup } = useGame();
  const defeated = hp <= 0;

  const attack = () => {
    if (defeated) return;
    const next = Math.max(0, hp - HIT);
    setHp(next);
    setHitKey((k) => k + 1);
    const r = bossRef.current?.getBoundingClientRect();
    if (r) popup(r.left + r.width / 2 - 20 + (Math.random() * 40 - 20), r.top + 6, `-${HIT}`);
    if (next === 0) {
      play('oneUp');
      addCoin(500);
      toast('BOSS DEFEATED! LOOT: ONE INBOX, READY FOR YOUR MESSAGE');
    } else {
      play('boss');
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      play('click');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast(PROFILE.email);
    }
  };

  return (
    <section id="contact" className="sec sec-purple" aria-labelledby="contact-title">
      <SectionBg variant="contact" />
      <div className="wrap contact-wrap">
        <SectionHeader
          id="contact-title"
          tag="FINAL WORLD · BOSS ROOM"
          title={
            <>
              Defeat the boss: <span className="hl hl-yellow">hire the player</span>
            </>
          }
          sub="The Inbox Guardian stands between you and a great hire. Its only weakness is a well-aimed email. I'm open to full-time software engineering and AI/ML roles."
        />

        <div className={`boss-arena reveal ${defeated ? 'is-defeated' : ''}`}>
          <button
            ref={bossRef}
            type="button"
            className="boss"
            onClick={attack}
            disabled={defeated}
            aria-label={defeated ? 'Inbox Guardian defeated' : `Attack the Inbox Guardian, ${hp} HP left`}
          >
            <span key={hitKey} className={hitKey ? 'boss-sprite hit' : 'boss-sprite'}>
              <PixelArt rows={BOSS} size={112} />
            </span>
          </button>
          <div className="boss-ui">
            <div className="boss-name">
              <span>INBOX GUARDIAN</span>
              <span>
                HP {hp}/{MAX_HP}
              </span>
            </div>
            <div className="boss-bar" aria-hidden="true">
              <span className="boss-hp" style={{ width: `${hp}%` }} />
            </div>
            <p className="boss-hint">
              {defeated ? 'DEFEATED · THE INBOX IS OPEN' : 'CLICK OR TAP THE GUARDIAN TO ATTACK'}
            </p>
          </div>
        </div>

        <div className="contact-cta reveal">
          <a
            href={`mailto:${PROFILE.email}?subject=${encodeURIComponent("Let's talk")}`}
            className="coin-slot"
            onClick={() => play('coin')}
          >
            <span className="slot" aria-hidden="true" />
            <span className="cs-text">
              <small>INSERT COIN</small>
              {PROFILE.email}
            </span>
          </a>
          <button type="button" className="btn btn-cream" onClick={copyEmail} aria-live="polite">
            {copied ? 'Copied!' : 'Copy email'}
          </button>
        </div>

        <div className="contact-links reveal">
          <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-cream" onClick={() => play('click')}>
            LinkedIn<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className="btn btn-cream" onClick={() => play('click')}>
            GitHub<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a href={PROFILE.resume} target="_blank" rel="noopener" className="btn btn-yellow" onClick={() => play('power')}>
            Resume PDF<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
