"use client";
import Photo from "@/components/ui/Photo";
import photos from "@/data/photos.json";
import { scrollToId } from "@/lib/scroll";

const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); scrollToId(id); };

export default function Finale() {
  const credits = [...new Set(Object.values(photos).map((p) => p.credit))];
  return (
    <>
      <section className="finale" data-nav="dark">
        <div className="backdrop" data-parallax><Photo id="finale" /></div>
        <div className="wrap" data-reveal>
          <h2 className="display xl">Your next favourite cup is waiting.</h2>
          <p>Find a brew that makes you slow down.</p>
          <div><a className="btn" href="#collection" onClick={go("collection")}>Discover SLOWBREW</a></div>
        </div>
      </section>
      <footer className="footer" data-nav="dark">
        <div className="wrap">
          <a className="logo big" href="#top" onClick={go("top")}>SLOWBREW</a>
          <p className="tag">Good things take their time.</p>
          <nav aria-label="Footer">
            <a href="#top" onClick={go("top")}>Home</a>
            <a href="#story" onClick={go("story")}>Our Story</a>
            <a href="#collection" onClick={go("collection")}>Coffee Collection</a>
            <a href="#brewing" onClick={go("brewing")}>Brewing Guide</a>
            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">Instagram</a>
            <a href="mailto:hello@slowbrew.example">Contact</a>
          </nav>
          <p className="credits">Photography via Unsplash: {credits.join(", ")}.</p>
          <p className="legal">© 2026 SLOWBREW. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}
