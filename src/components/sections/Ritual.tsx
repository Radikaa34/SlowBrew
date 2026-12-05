import Photo, { type PhotoId } from "@/components/ui/Photo";

const MOMENTS: [PhotoId, string, string, string][] = [
  ["ritualMorning", "Morning", "Before the world wakes.", "A quiet morning. Fresh coffee. A little peace."],
  ["ritualAfternoon", "Afternoon", "The afternoon pause.", "A warm cup between everything that matters."],
  ["ritualMidnight", "Night", "Long after midnight.", "A deep roast for ideas that refuse to sleep."],
];

export default function Ritual() {
  return (
    <section className="ritual" data-nav="dark">
      <header className="wrap section-head" data-reveal>
        <p className="kicker">The SLOWBREW ritual</p>
        <h2 className="display lg">Make room for the moment.</h2>
      </header>
      {MOMENTS.map(([id, when, title, text]) => (
        <article className="moment" key={id}>
          <div className="moment-media" data-mask data-parallax><Photo id={id} /></div>
          <div className="moment-copy wrap" data-reveal>
            <p className="kicker">{when}</p>
            <h3 className="display md">{title}</h3>
            <p>{text}</p>
          </div>
        </article>
      ))}
    </section>
  );
}
