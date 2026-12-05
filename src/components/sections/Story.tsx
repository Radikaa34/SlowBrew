"use client";
import { useRef } from "react";
import Photo from "@/components/ui/Photo";
import { gsap, useGSAP } from "@/lib/gsap";

const PARAS = [
  "We started with a simple belief: coffee deserves more than a hurried moment.",
  "From the beans we select to the way every blend is crafted, we care about the little details that make a difference.",
  "SLOWBREW is more than a coffee brand. It is a reminder to pause, breathe and enjoy the moment.",
];

export default function Story() {
  const ref = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(".w", { opacity: 0.14 }, { opacity: 1, stagger: 0.1, ease: "none",
        scrollTrigger: { trigger: ".story-text", start: "top 82%", end: "bottom 68%", scrub: 0.5 } });
    });
  }, { scope: ref });
  const words = (s: string) => s.split(" ").map((w, i) => <span className="w" key={i}>{w} </span>);
  return (
    <section ref={ref} id="story" className="brand" data-nav="dark">
      <div className="backdrop" data-parallax><Photo id="story" /></div>
      <div className="wrap story-text">
        <h2 className="display lg">{words("We believe good things take their time.")}</h2>
        {PARAS.map((p) => <p key={p}>{words(p)}</p>)}
      </div>
    </section>
  );
}
