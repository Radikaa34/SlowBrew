import Photo from "@/components/ui/Photo";

export default function Intro() {
  return (
    <section className="intro wrap" data-nav="light">
      <div data-reveal className="intro-copy">
        <p className="kicker">A little slower. A lot richer.</p>
        <h2 className="display lg">Not just coffee.<br /><em>A moment to yourself.</em></h2>
        <p>In a world that never stops moving, we believe in slowing down.</p>
        <p>At SLOWBREW, every cup is an invitation to pause, appreciate the little things and enjoy the beauty of a thoughtfully crafted brew.</p>
      </div>
      <div className="frame tall" data-mask data-parallax><Photo id="intro" sizes="(min-width: 900px) 48vw, 100vw" /></div>
    </section>
  );
}
