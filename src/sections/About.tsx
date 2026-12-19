import SectionHeader from '../components/SectionHeader';
import { CHARACTER_SHEET, EDUCATION } from '../data/content';
import SectionBg from '../components/SectionBg';

export default function About() {
  return (
    <section id="about" className="sec sec-paper" aria-labelledby="about-title">
      <SectionBg variant="about" />
      <div className="wrap">
        <SectionHeader
          id="about-title"
          tag="WORLD 1 · PLAYER PROFILE"
          title={
            <>
              Full-stack brain, <span className="hl">designer's eye</span>
            </>
          }
          sub="I like owning things end to end: the API, the app, the model and the way it all feels in someone's hands."
        />

        <div className="about-grid">
          <article className="card about-bio reveal">
            <p className="card-kicker">CHARACTER BIO</p>
            <h3 className="card-title">A builder who ships, a designer who cares.</h3>
            <p>
              I'm Raj, a final-year B.Tech Information Technology student at VIT Vellore. I've built REST backends on
              Node.js and MongoDB, Android apps in Java, real-time dashboards on Firebase, and fine-tuned transformer
              models for NLP.
            </p>
            <p>
              As Design Head of the DLA Club I led the team behind its UI/UX, branding, event promotions and social
              content, so I care as much about how software feels as how it works. I'm looking for a team where I can
              ship fast, learn faster and own real problems.
            </p>
            <dl className="sheet">
              {CHARACTER_SHEET.map((row) => (
                <div key={row.k}>
                  <dt>{row.k}</dt>
                  <dd>{row.v}</dd>
                </div>
              ))}
            </dl>
          </article>

          <article className="card about-edu reveal">
            <p className="card-kicker">SAVE POINTS · EDUCATION</p>
            <ul className="edu-list">
              {EDUCATION.map((e) => (
                <li key={e.school}>
                  <div className="edu-top">
                    <div>
                      <h3>{e.school}</h3>
                      <p className="edu-detail">
                        {e.detail} · {e.place}
                      </p>
                    </div>
                    <span className="edu-when">{e.when}</span>
                  </div>
                  <div className="meter-row">
                    <div
                      className="meter"
                      role="img"
                      aria-label={`${e.detail}: ${e.score}${e.unit === '%' ? '%' : ' CGPA out of 10'}`}
                    >
                      <span className="meter-fill" style={{ '--w': `${e.pct}%` } as React.CSSProperties} />
                    </div>
                    <span className="meter-val">
                      {e.score}
                      <small>{e.unit === '%' ? '%' : ' CGPA'}</small>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
