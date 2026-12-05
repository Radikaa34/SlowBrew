import type Lenis from "lenis";

export const scroller: { lenis: Lenis | null } = { lenis: null };

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (scroller.lenis) scroller.lenis.scrollTo(el, { duration: 1.8 });
  else el.scrollIntoView();
  history.replaceState(null, "", id === "top" ? location.pathname : `#${id}`);
}
