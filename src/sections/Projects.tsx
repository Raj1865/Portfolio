import SectionHeader from '../components/SectionHeader';
import LootCrate from '../components/LootCrate';
import { MAIN_QUESTS, PROFILE, SIDE_QUESTS } from '../data/content';
import { useGame } from '../game/useGame';
import SectionBg from '../components/SectionBg';

function Ext() {
  return (
    <svg width="10" height="10" viewBox="0 0 5 5" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="1" y="0" width="4" height="1" fill="currentColor" />
      <rect x="4" y="0" width="1" height="4" fill="currentColor" />
      <rect x="3" y="1" width="1" height="1" fill="currentColor" />
      <rect x="2" y="2" width="1" height="1" fill="currentColor" />
      <rect x="1" y="3" width="1" height="1" fill="currentColor" />
      <rect x="0" y="4" width="1" height="1" fill="currentColor" />
    </svg>
  );
}

export default function Projects() {
  const { play } = useGame();
  return (
    <section id="projects" className="sec sec-blue" aria-labelledby="projects-title">
      <SectionBg variant="projects" />
      <div className="wrap">
        <SectionHeader
          id="projects-title"
          tag="WORLD 3 · QUEST LOG"
          title={
            <>
              Completed <span className="hl hl-yellow">quests</span>
            </>
          }
          sub="Three main quests with real results, plus the side quests that taught me along the way."
          aside={<LootCrate id="projects" />}
        />

        <div className="quest-grid">
          {MAIN_QUESTS.map((q, i) => (
            <article className={`card quest reveal ${i === 0 ? 'featured' : ''}`} key={q.title}>
              <div className="quest-top">
                <span className={`badge badge-${q.badgeTone}`}>{q.badge}</span>
                {q.metric && (
                  <p className="quest-metric">
                    <b>{q.metric.value}</b>
                    <span>{q.metric.label}</span>
                  </p>
                )}
              </div>
              <div className="quest-head">
                <p className="quest-no">QUEST {String(i + 1).padStart(2, '0')}</p>
                <h3>{q.title}</h3>
                <p className="quest-subtitle">{q.subtitle}</p>
              </div>
              <p className="quest-summary">{q.summary}</p>
              <ul className="quest-points">
                {q.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <ul className="chips chips-sm" aria-label="Tech stack">
                {q.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <div className="quest-links">
                {q.links.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-btn"
                    onClick={() => play('click')}
                  >
                    {l.label} <Ext />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ))}
              </div>
            </article>
          ))}
        </div>

        <h3 className="sub-head reveal">SIDE QUESTS</h3>
        <div className="side-grid">
          {SIDE_QUESTS.map((s) => (
            <a
              key={s.title}
              className="side-quest reveal"
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => play('click')}
            >
              <span className="side-title">
                {s.title} <Ext />
              </span>
              <span className="side-desc">{s.desc}</span>
              <span className="side-stack">{s.stack}</span>
              <span className="sr-only"> (GitHub, opens in a new tab)</span>
            </a>
          ))}
        </div>

        <div className="center reveal">
          <a
            href={`${PROFILE.github}?tab=repositories`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-yellow"
            onClick={() => play('click')}
          >
            All repositories on GitHub
          </a>
        </div>
      </div>
    </section>
  );
}
