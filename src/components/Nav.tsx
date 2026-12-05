"use client";
import { useEffect, useState } from "react";
import { scrollToId, scroller } from "@/lib/scroll";

const LINKS = [["Our Story", "story"], ["Coffee", "collection"], ["Brewing Guide", "brewing"]] as const;

export default function Nav() {
  const [theme, setTheme] = useState("dark");
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      let t = "light";
      document.querySelectorAll<HTMLElement>("[data-nav]").forEach((s) => {
        const r = s.getBoundingClientRect();
        if (r.top <= 36 && r.bottom > 36) t = s.dataset.nav!;
      });
      setTheme(t);
      const film = document.querySelector(".story");
      setSolid(film ? film.getBoundingClientRect().bottom < 80 : window.scrollY > 40);
    };
    const queue = () => { frame ||= requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    window.addEventListener("navtheme", queue);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", queue); window.removeEventListener("resize", queue); window.removeEventListener("navtheme", queue); };
  }, []);

  useEffect(() => {
    if (!open) return;
    scroller.lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => { scroller.lenis?.start(); document.documentElement.style.overflow = ""; window.removeEventListener("keydown", esc); };
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    scroller.lenis?.start();
    document.documentElement.style.overflow = "";
    requestAnimationFrame(() => scrollToId(id));
  };

  return (
    <header className={`nav ${open ? "dark is-open" : theme} ${solid && !open ? "is-solid" : ""}`}>
      <a className="logo" href="#top" onClick={go("top")}>SLOWBREW</a>
      <nav aria-label="Primary" className="nav-links">
        {LINKS.map(([label, id]) => <a key={id} href={`#${id}`} onClick={go(id)}>{label}</a>)}
      </nav>
      <a className="nav-cta" href="#collection" onClick={go("collection")}>Explore Coffee</a>
      <button className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}><i /><i /></button>
      <div id="menu" className="menu" inert={!open}>
        {LINKS.map(([label, id]) => <a key={id} href={`#${id}`} onClick={go(id)}>{label}</a>)}
        <a className="btn" href="#collection" onClick={go("collection")}>Explore Coffee</a>
      </div>
    </header>
  );
}
