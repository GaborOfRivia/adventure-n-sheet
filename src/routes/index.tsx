import { useEffect, useState } from "react";
import OBR from "@owlbear-rodeo/sdk";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Owlbear Sheet – D&D 5e karakterlap" },
      {
        name: "description",
        content: "Magyar nyelvű D&D 5e (2024) karakterlap Owlbear Rodeo-hoz.",
      },
    ],
    component: Index,
  }),
  component: Index,
});

function Index() {
  const [obrReady, setObrReady] = useState(false);

  useEffect(() => {
    if (!OBR.isAvailable) return;
    return OBR.onReady(() => setObrReady(true));
  }, []);

  return (
    <main className="sheet-app">
      <header className="sheet-header">
        <div className="sheet-brand">
          <img src="/icon.svg" alt="" />
          <div>
            <p className="sheet-kicker">DUNGEONS & DRAGONS · 2024</p>
            <h1>Owlbear Sheet</h1>
          </div>
        </div>
        <span className={`obr-status ${obrReady ? "is-ready" : ""}`}>
          <span className="status-dot" />
          {obrReady ? "Owlbear csatlakoztatva" : OBR.isAvailable ? "Kapcsolódás…" : "Előnézeti mód"}
        </span>
      </header>

      <section className="sheet-intro">
        <p className="sheet-kicker">KARAKTERLAP</p>
        <h2>A kalandod története</h2>
        <p>
          A karakterlap alapja készül. A következő fejlesztési lépésben a
          karakteradatok, képességértékek és automatikusan számolt módosítók
          kerülnek ide.
        </p>
      </section>

      <section className="sheet-placeholder" aria-label="Karakterlap előnézet">
        <div className="placeholder-heading">
          <div>
            <span className="sheet-kicker">ÚJ KARAKTER</span>
            <h3>Karakter áttekintése</h3>
          </div>
          <span className="level-chip">1. SZINT</span>
        </div>
        <div className="placeholder-grid">
          <div className="placeholder-field">
            <span>NÉV</span>
            <strong>Ismeretlen kalandor</strong>
          </div>
          <div className="placeholder-field">
            <span>KASZT</span>
            <strong>—</strong>
          </div>
          <div className="placeholder-field">
            <span>FAJ</span>
            <strong>—</strong>
          </div>
          <div className="placeholder-field">
            <span>HÁTTÉR</span>
            <strong>—</strong>
          </div>
        </div>
        <div className="coming-soon">
          <span className="coming-soon-mark">✦</span>
          <div>
            <strong>Hamarosan: teljes karakterlap</strong>
            <p>Képességek · képzettségek · mentődobások · támadások · 3D kockák</p>
          </div>
        </div>
      </section>

      <footer className="sheet-footer">
        <span>Owlbear Sheet</span>
        <span>Fejlesztés alatt</span>
      </footer>
    </main>
  );
}
