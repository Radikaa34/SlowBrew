"use client";
import { useState } from "react";
import Photo, { type PhotoId } from "@/components/ui/Photo";

const METHODS: { id: PhotoId; name: string; text: string; ratio: string; time: string }[] = [
  { id: "pourOver", name: "Pour Over", text: "A slow spiral of hot water draws out clarity and delicate aroma. A ritual that rewards attention.", ratio: "1 : 16", time: "3–4 min" },
  { id: "frenchPress", name: "French Press", text: "Full immersion for a rich, rounded body. Steep, wait, and press down gently.", ratio: "1 : 15", time: "4–5 min" },
  { id: "espresso", name: "Espresso", text: "Concentrated, syrupy and crowned with crema. Small in size, generous in character.", ratio: "1 : 2", time: "25–30 sec" },
];

export default function Brewing() {
  const [on, setOn] = useState(0);
  return (
    <section id="brewing" className="brewing" data-nav="light">
      <div className="wrap">
        <header className="section-head" data-reveal>
          <p className="kicker">Brew it your way</p>
          <h2 className="display lg">The perfect cup is personal.</h2>
        </header>
        <div className="methods">
          {METHODS.map((m, i) => (
            <article key={m.id} className={`method ${on === i ? "is-on" : ""}`} onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)}>
              <Photo id={m.id} sizes="(min-width: 900px) 55vw, 100vw" />
              <div className="method-copy">
                <h3><button onClick={() => setOn(i)} onFocus={() => setOn(i)} aria-expanded={on === i}>{m.name}</button></h3>
                <div className="method-detail">
                  <p>{m.text}</p>
                  <dl><div><dt>Coffee to water</dt><dd>{m.ratio}</dd></div><div><dt>Time</dt><dd>{m.time}</dd></div></dl>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
