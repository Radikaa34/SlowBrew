import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useLayoutEffect, useRef, type DependencyList, type RefObject } from "react";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Scoped GSAP context with guaranteed cleanup. */
export function useGSAP(fn: () => void, opts: { scope: RefObject<HTMLElement | null>; dependencies?: DependencyList; revertOnUpdate?: boolean }) {
  const saved = useRef(fn);
  saved.current = fn;
  useIso(() => {
    const ctx = gsap.context(() => saved.current(), opts.scope.current ?? undefined);
    return () => ctx.revert();
  }, opts.dependencies ?? []);
}
export { gsap, ScrollTrigger };
