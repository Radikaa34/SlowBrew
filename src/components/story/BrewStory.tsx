"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { story } from "@/lib/timeline";
import { scrollToId } from "@/lib/scroll";
import Photo from "@/components/ui/Photo";
import Boundary from "./Boundary";

const Scene = dynamic(() => import("@/components/three/Scene"), { ssr: false });

type Mode = "pending" | "film" | "still" | "photo";

const hasWebGL = () => {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch { return false; }
};

const Title = ({ lines }: { lines: string[] }) => (
  <>{lines.map((l) => <span className="mask" key={l}><span className="line">{l}</span></span>)}</>
);

const Reveal = () => (
  <>
    <p className="wordmark" aria-label="SLOWBREW">
      {"SLOWBREW".split("").map((c, i) => <span className="mask" aria-hidden key={i}><span className="letter">{c}</span></span>)}
    </p>
    <h2 className="reveal-title r">Good things take their time.</h2>
    <p className="reveal-sub r">Discover coffee made for moments worth slowing down.</p>
    <a className="btn r" href="#collection" onClick={(e) => { e.preventDefault(); scrollToId("collection"); }}>Explore our coffee</a>
  </>
);

export default function BrewStory() {
  const root = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<Mode>("pending");
  const [lite, setLite] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pick = () => setMode(!hasWebGL() ? "photo" : motion.matches ? "still" : "film");
    setLite(window.innerWidth < 820 || (navigator.hardwareConcurrency ?? 8) <= 4);
    pick();
    motion.addEventListener("change", pick);
    return () => motion.removeEventListener("change", pick);
  }, []);

  useGSAP(() => {
    if (mode !== "film") return;
    const el = root.current!;
    const q = gsap.utils.selector(el);
    story.progress = 0;
    // opening headline plays once on load; everything after is scrubbed
    gsap.from(q(".s1 .line"), { yPercent: 110, duration: 1.4, stagger: 0.14, ease: "expo.out", delay: 0.2 });
    const tl = gsap.timeline({
      defaults: { ease: "power2.out" },
      scrollTrigger: {
        trigger: el, start: "top top", end: () => `+=${window.innerHeight * 7.5}`,
        pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: (self) => {
          const nav = self.progress > 0.855 ? "light" : "dark";
          if (el.dataset.nav !== nav) { el.dataset.nav = nav; window.dispatchEvent(new Event("navtheme")); }
        },
        onToggle: (self) => setActive(self.isActive || self.progress < 1),
        onLeave: () => setActive(false), onEnterBack: () => setActive(true),
      },
    });
    tl.to(story, { progress: 1, duration: 100, ease: "none" }, 0)
      .to(q(".progress i"), { scaleY: 1, duration: 100, ease: "none" }, 0)
      .to(q(".cue"), { autoAlpha: 0, duration: 3 }, 1)
      .to(q(".s1"), { autoAlpha: 0, y: -50, duration: 6 }, 9);
    const show = (sel: string, from: number, to: number) => {
      tl.fromTo(q(sel), { autoAlpha: 0 }, { autoAlpha: 1, duration: 2 }, from)
        .fromTo(q(`${sel} .line`), { yPercent: 110 }, { yPercent: 0, duration: 4, stagger: 0.8 }, from)
        .to(q(sel), { autoAlpha: 0, y: -40, duration: 4 }, to);
    };
    q(".copy .fade").forEach((f) => {
      const at = f.closest(".s2") ? 24 : 39;
      tl.fromTo(f, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 4 }, at);
    });
    show(".s2", 22, 31);
    show(".s3", 37, 50);
    show(".s4", 59, 76);
    tl.fromTo(q(".cream"), { opacity: 0 }, { opacity: 1, duration: 9, ease: "sine.inOut" }, 81)
      .to(q(".vignette"), { opacity: 0, duration: 7 }, 81)
      .fromTo(q(".s5"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 86)
      .fromTo(q(".s5 .letter"), { yPercent: 115 }, { yPercent: 0, duration: 5, stagger: 0.55 }, 86)
      .fromTo(q(".s5 .r"), { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 4, stagger: 1.2 }, 91)
      .to({}, { duration: 3 }, 99);
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }, { scope: root, dependencies: [mode], revertOnUpdate: true });

  if (mode === "still" || mode === "photo") {
    const visual = (p: number, id: "beans" | "espresso" | "ritualMorning") =>
      mode === "still"
        ? <div className="still"><Boundary fallback={<Photo id={id} className="h-full" />}><Scene lite still={p} /></Boundary></div>
        : <div className="still"><Photo id={id} className="h-full" sizes="(min-width: 800px) 50vw, 100vw" /></div>;
    return (
      <section ref={root} className="story-static" aria-label="From bean to brew">
        <div className="panel dark" data-nav="dark">
          {visual(0.12, "beans")}
          <div><h1 className="display">A slower kind of morning.</h1><p>Every great cup begins somewhere.</p>
            <h2 className="display sm">The art of slow extraction.</h2><p>Carefully selected beans. Thoughtfully crafted flavour. Nothing rushed.</p></div>
        </div>
        <div className="panel dark" data-nav="dark">
          {visual(0.31, "espresso")}
          <h2 className="display">And finally, the perfect pour.</h2>
        </div>
        <div className="panel light" data-nav="light">
          {visual(0.86, "ritualMorning")}
          <div className="reveal-static"><Reveal /></div>
        </div>
      </section>
    );
  }

  return (
    <section ref={root} className="story" data-nav="dark" aria-label="From bean to brew">
      <div className="cream" />
      <div className="vignette" />
      <div className={`canvas ${ready ? "is-ready" : ""}`}>
        {mode === "film" && (
          <Boundary onError={() => setMode("photo")}>
            <Scene lite={lite} active={active} onReady={() => setReady(true)} onLost={() => setMode("photo")} />
          </Boundary>
        )}
      </div>
      <div className={`loader ${ready ? "is-done" : ""}`} role="status"><span>{ready ? "" : "Warming the roaster"}</span></div>

      <div className="copy s1">
        <h1 className="display"><Title lines={["A slower kind", "of morning."]} /></h1>
        <p>Every great cup begins somewhere.</p>
      </div>
      <div className="copy side s2" aria-hidden="true">
        <p className="display md"><Title lines={["The heart", "of the bean."]} /></p>
        <p className="fade">Patience, opened up.</p>
      </div>
      <div className="copy side right s3">
        <h2 className="display md"><Title lines={["The art of", "slow extraction."]} /></h2>
        <p className="fade">Carefully selected beans. Thoughtfully crafted flavour. Nothing rushed.</p>
      </div>
      <div className="copy top s4">
        <h2 className="display md"><Title lines={["And finally,", "the perfect pour."]} /></h2>
      </div>
      <div className="copy reveal s5"><Reveal /></div>

      <div className="cue" aria-hidden="true"><span>Scroll to brew</span><i /></div>
      <div className="progress" aria-hidden="true"><i /></div>
    </section>
  );
}
