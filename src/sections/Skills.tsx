import SectionHeader from '../components/SectionHeader';
import PixelArt from '../components/PixelArt';
import LootCrate from '../components/LootCrate';
import { ICONS } from '../art/sprites';
import { SKILLS } from '../data/content';
import SectionBg from '../components/SectionBg';

/* 4-column desktop grid: these take two columns so every row is full */
const WIDE = new Set(['Backend & Mobile', 'AI / Agentic Tools', 'Core CS', 'Analytics', 'Tools']);

export default function Skills() {
  return (
    <section id="skills" className="sec sec-yellow" aria-labelledby="skills-title">
      <SectionBg variant="skills" />
      <div className="wrap">
        <SectionHeader
          id="skills-title"
          tag="WORLD 2 · INVENTORY"
          title={
            <>
              Collected <span className="hl">power-ups</span>
            </>
          }
          sub="Everything here has been used in a real project, a hackathon or a deadline. No filler items."
          aside={<LootCrate id="skills" />}
        />

        <div className="skill-grid">
          {SKILLS.map((s) => (
            <article className={`card skill-card reveal ${WIDE.has(s.name) ? 'wide' : ''}`} key={s.name}>
              <div className="skill-head">
                <span className="skill-icon" style={{ background: s.color }}>
                  <PixelArt rows={ICONS[s.icon]} size={30} />
                </span>
                <div>
                  <h3>{s.name}</h3>
                  <p className="skill-tag">{s.tag}</p>
                </div>
                <span className="skill-count" aria-label={`${s.items.length} items`}>
                  ×{s.items.length}
                </span>
              </div>
              <ul className="chips">
                {s.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
