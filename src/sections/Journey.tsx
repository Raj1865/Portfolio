import SectionHeader from '../components/SectionHeader';
import LootCrate from '../components/LootCrate';
import { JOURNEY } from '../data/content';
import SectionBg from '../components/SectionBg';

export default function Journey() {
  const cleared = JOURNEY.length - 1;
  const pct = Math.round((cleared / JOURNEY.length) * 100);

  return (
    <section id="journey" className="sec sec-green" aria-labelledby="journey-title">
      <SectionBg variant="journey" />
      <div className="wrap">
        <SectionHeader
          id="journey-title"
          tag="WORLD 5 · WORLD MAP"
          title={
            <>
              The save file <span className="hl hl-yellow">so far</span>
            </>
          }
          sub="From the first save point to the castle gate."
          aside={<LootCrate id="journey" />}
        />

        <div className="journey-layout">
          <ol className="map">
            {JOURNEY.map((m, i) => {
              const last = i === JOURNEY.length - 1;
              return (
                <li className={`map-node reveal ${last ? 'is-next' : ''}`} key={m.when}>
                  <span className="map-dot" aria-hidden="true">
                    {last ? <Flag /> : String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="card map-card">
                    <p className="map-when">
                      {m.when} · {m.level}
                    </p>
                    <h3>{m.title}</h3>
                    <p>{m.desc}</p>
                  </div>
                </li>
              );
            })}
          </ol>

          <aside className="card progress-card reveal" aria-label="Progress summary">
            <p className="card-kicker">PROGRESS</p>
            <p className="progress-big">
              {pct}
              <small>%</small>
            </p>
            <div className="meter" role="img" aria-label={`${cleared} of ${JOURNEY.length} levels cleared`}>
              <span className="meter-fill" style={{ '--w': `${pct}%` } as React.CSSProperties} />
            </div>
            <dl className="progress-list">
              <div>
                <dt>LEVELS CLEARED</dt>
                <dd>
                  {cleared}/{JOURNEY.length}
                </dd>
              </div>
              <div>
                <dt>CURRENT</dt>
                <dd>Final year, B.Tech IT</dd>
              </div>
              <div>
                <dt>NEXT OBJECTIVE</dt>
                <dd>Join a team that ships</dd>
              </div>
            </dl>
            <a href="#contact" className="btn btn-red btn-block">
              Help me clear it
            </a>
          </aside>
        </div>
      </div>
    </section>
  );
}

function Flag() {
  return (
    <svg width="22" height="22" viewBox="0 0 11 11" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="2" y="1" width="1" height="10" fill="currentColor" />
      <rect x="3" y="1" width="5" height="1" fill="currentColor" />
      <rect x="3" y="2" width="6" height="2" fill="currentColor" />
      <rect x="3" y="4" width="5" height="1" fill="currentColor" />
    </svg>
  );
}
