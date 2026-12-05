"use client";
import { useState } from "react";
import Photo, { type PhotoId } from "@/components/ui/Photo";

const BLENDS: { name: string; text: string; notes: string; photo: PhotoId; tone: string; more: string }[] = [
  { name: "The Morning Blend", text: "Smooth, balanced and full of warmth.", notes: "Milk Chocolate · Hazelnut · Caramel", photo: "blendMorning", tone: "#d9a66b", more: "Medium roast. Lovely as a pour over, and generous with a splash of milk." },
  { name: "Midnight Roast", text: "Deep, bold and beautifully intense.", notes: "Dark Cocoa · Roasted Almond · Spice", photo: "blendMidnight", tone: "#593a2b", more: "Dark roast. Made for the French press and a long, unhurried steep." },
  { name: "Golden Hour", text: "Bright, aromatic and effortlessly refreshing.", notes: "Citrus · Honey · Brown Sugar", photo: "blendGolden", tone: "#c66b3d", more: "Light roast. At its best as a filter brew, or poured slowly over ice." },
];

export default function Collection() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id="collection" className="collection" data-nav="light">
      <div className="wrap">
        <header data-reveal className="section-head">
          <p className="kicker">Our signature collection</p>
          <h2 className="display lg">Find your perfect brew.</h2>
        </header>
        <div className="blends">
          {BLENDS.map((b, i) => (
            <article key={b.name} className="blend" style={{ "--tone": b.tone } as React.CSSProperties}>
              <div className="frame" data-mask><Photo id={b.photo} sizes="(min-width: 900px) 32vw, 100vw" /><span className="no">N°{i + 1}</span></div>
              <div className="blend-body" data-reveal>
                <h3>{b.name}</h3>
                <p>{b.text}</p>
                <p className="notes">{b.notes}</p>
                <div>
                  <button className="textlink" aria-expanded={open === i} aria-controls={`blend-${i}`} onClick={() => setOpen(open === i ? null : i)}>
                    {open === i ? "Close" : "Explore blend"} <span aria-hidden>→</span>
                  </button>
                  <div id={`blend-${i}`} className={`more ${open === i ? "is-open" : ""}`}><p>{b.more}</p></div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
