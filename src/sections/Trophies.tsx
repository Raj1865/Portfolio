import SectionHeader from '../components/SectionHeader';
import PixelArt from '../components/PixelArt';
import LootCrate from '../components/LootCrate';
import { ICONS } from '../art/sprites';
import { ACHIEVEMENTS, CERTIFICATIONS, PATENTS, PUBLICATIONS } from '../data/content';
import SectionBg from '../components/SectionBg';

export default function Trophies() {
  return (
    <section id="trophies" className="sec sec-paper" aria-labelledby="trophies-title">
      <SectionBg variant="trophies" />
      <div className="wrap">
        <SectionHeader
          id="trophies-title"
          tag="WORLD 4 · TROPHY ROOM"
          title={
            <>
              Achievements <span className="hl">unlocked</span>
            </>
          }
          sub="Wins, certifications, research and patents, the stuff that doesn't fit in a commit message."
          aside={<LootCrate id="trophies" />}
        />

        <div className="trophy-grid">
          <div className="trophy-col">
            <article className="card reveal">
              <p className="card-kicker">TROPHIES</p>
              <ul className="t-list">
                {ACHIEVEMENTS.map((a) => (
                  <li key={a.title}>
                    <span className="t-icon t-gold">
                      <PixelArt rows={ICONS[a.icon]} size={28} />
                    </span>
                    <div>
                      <h3>{a.title}</h3>
                      <p className="t-meta">{a.meta}</p>
                      <p>{a.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </article>

            <article className="card reveal">
              <p className="card-kicker">CERTIFICATIONS</p>
              <ul className="t-list">
                {CERTIFICATIONS.map((c) => (
                  <li key={c.title}>
                    <span className="t-icon t-red">
                      <PixelArt rows={ICONS.cert} size={28} />
                    </span>
                    <div>
                      <h3>{c.title}</h3>
                      <p className="t-meta">
                        {c.issuer} · {c.year}
                      </p>
                      <a className="text-link" href={c.href} target="_blank" rel="noopener noreferrer">
                        Verify credential<span className="sr-only"> for {c.title} (opens in a new tab)</span>
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          </div>

          <article className="card reveal research">
            <p className="card-kicker">RESEARCH & PATENTS</p>
            <ul className="t-list">
              {PUBLICATIONS.map((p) => (
                <li key={p.title}>
                  <span className="t-icon t-blue">
                    <PixelArt rows={ICONS.scroll} size={28} />
                  </span>
                  <div>
                    <p className="t-kind">
                      {p.kind} · {p.when}
                    </p>
                    <h3>{p.title}</h3>
                    <p className="t-meta">{p.meta}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="patent-head">INDIAN PATENT APPLICATIONS · PUBLISHED · CO-INVENTOR</p>
            <ol className="patents">
              {PATENTS.map((p) => (
                <li key={p.app}>
                  <span className="t-icon t-yellow">
                    <PixelArt rows={ICONS.bulb} size={24} />
                  </span>
                  <div>
                    <h3>{p.title}</h3>
                    <p className="t-meta">
                      App. No. {p.app} · {p.when}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </article>
        </div>
      </div>
    </section>
  );
}
