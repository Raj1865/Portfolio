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
        />
        <div className="reveal">
          <BonusStage />
        </div>
      </div>
    </section>
  );
}
