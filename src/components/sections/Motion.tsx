"use client";
import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * Declarative scrubbed motion for everything inside it:
 *  [data-reveal]   staggered text rise
 *  [data-mask]     image unveiled by a moving mask
 *  [data-parallax] photograph drifts inside its frame
 */
export default function Motion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]", ref.current).forEach((group) => {
        gsap.fromTo(group.children, { y: 48, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.18, ease: "power2.out",
          scrollTrigger: { trigger: group, start: "top 92%", end: "top 58%", scrub: 0.6 } });
      });
      gsap.utils.toArray<HTMLElement>("[data-mask]", ref.current).forEach((m) => {
        gsap.fromTo(m, { clipPath: "inset(18% 12% 18% 12%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none",
          scrollTrigger: { trigger: m, start: "top 95%", end: "top 35%", scrub: true } });
      });
      gsap.utils.toArray<HTMLElement>("[data-parallax]", ref.current).forEach((m) => {
        gsap.fromTo(m.querySelector(".photo"), { yPercent: -7 }, { yPercent: 7, ease: "none",
          scrollTrigger: { trigger: m, start: "top bottom", end: "bottom top", scrub: true } });
      });
    });
  }, { scope: ref });
  return <div ref={ref}>{children}</div>;
}
