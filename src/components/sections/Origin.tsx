"use client";
import { useRef } from "react";
import Photo, { type PhotoId } from "@/components/ui/Photo";
import { gsap, useGSAP } from "@/lib/gsap";

const STEPS: [PhotoId, string, string][] = [
  ["plantation", "The slopes", "Cool nights and high ground let each cherry ripen slowly, building sweetness."],
  ["cherries", "The cherry", "Two seeds sit inside each red fruit. These are the beans we wait for."],
  ["harvest", "The harvest", "Picked by hand, a few ripe cherries at a time, with careful eyes."],
  ["beans", "The selection", "Dried, rested and sorted before they travel from farm to roastery."],
  ["roasting", "The roast", "Small batches, watched closely, until each origin finds its voice."],
];

export default function Origin() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      const track = root.current!.querySelector<HTMLElement>(".gallery")!;
      const view = root.current!.querySelector<HTMLElement>(".gallery-view")!;
      view.classList.add("is-driven");
      view.scrollLeft = 0;
      const distance = () => Math.max(0, track.scrollWidth - view.clientWidth);
      const move = gsap.to(track, { x: () => -distance(), ease: "none",
        scrollTrigger: { trigger: root.current!.querySelector(".origin-pin"), start: "top top", end: () => `+=${distance()}`, pin: true, scrub: 0.7, invalidateOnRefresh: true } });
      gsap.utils.toArray<HTMLElement>(".step", root.current).forEach((s) => {
        gsap.fromTo(s.querySelector(".photo"), { scale: 1.28 }, { scale: 1, ease: "none",
          scrollTrigger: { trigger: s, containerAnimation: move, start: "left right", end: "center center", scrub: true } });
      });
      return () => view.classList.remove("is-driven");
    });
  }, { scope: root });

  return (
    <section ref={root} id="origin" className="origin" data-nav="sage">
      <div className="origin-pin">
        <header className="wrap origin-head" data-reveal>
          <p className="kicker">The origin</p>
          <h2 className="display lg">Every bean has a story.</h2>
          <p>Great coffee begins long before it reaches your cup. We source with care, from farms where altitude, shade and patient hands do the quiet work, then bring each harvest home to roast.</p>
        </header>
        <div className="gallery-view" tabIndex={0} role="region" aria-label="From farm to roastery">
          <ol className="gallery">
            {STEPS.map(([id, title, text], i) => (
              <li className="step" key={id}>
                <div className="frame"><Photo id={id} sizes="(min-width: 900px) 46vw, 82vw" /></div>
                <div className="caption"><span>0{i + 1}</span><div><h3>{title}</h3><p>{text}</p></div></div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
