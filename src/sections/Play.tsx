import SectionHeader from '../components/SectionHeader';
import BonusStage from '../components/BonusStage';
import SectionBg from '../components/SectionBg';

export default function Play() {
  return (
    <section id="play" className="sec sec-ink" aria-labelledby="play-title">
      <SectionBg variant="play" />
      <div className="wrap">
        <SectionHeader
          id="play-title"
          tag="BONUS STAGE · 1-UP ZONE"
          title={
            <>
              Take a quick <span className="hl hl-yellow">break</span>
            </>
          }
          sub="An endless runner I wrote from scratch on the HTML canvas. Fixed-timestep physics and a scaled logical world mean it plays the same on a phone, a laptop or a 144 Hz monitor."
        />
        <div className="reveal">
          <BonusStage />
        </div>
      </div>
    </section>
  );
}
