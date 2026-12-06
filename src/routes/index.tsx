import { useEffect, useState } from "react";
import OBR from "@owlbear-rodeo/sdk";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Owlbear Sheet – A kalandor grimoárja" },
      {
        name: "description",
        content: "Varázslatos, magyar nyelvű D&D 5e (2024) karakterlap Owlbear Rodeo-hoz.",
      },
    ],
  }),
  component: Index,
});

function ArcaneSeal() {
  return (
    <svg className="arcane-seal" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="44" />
      <circle cx="50" cy="50" r="37" />
      <path d="M50 8 86 29 86 71 50 92 14 71 14 29Z" />
      <path d="M50 20 76 35 76 65 50 80 24 65 24 35Z" />
      <path d="M50 8V20M86 29 76 35M86 71 76 65M50 92V80M14 71 24 65M14 29 24 35" />
      <path d="m50 29 5 15 15 6-15 6-5 15-5-15-15-6 15-6Z" />
      <circle cx="50" cy="50" r="3" />
    </svg>
  );
}

function Index() {
  const [obrReady, setObrReady] = useState(false);

  useEffect(() => {
    if (!OBR.isAvailable) return;
    return OBR.onReady(() => setObrReady(true));
  }, []);

  return (
    <main className="sheet-app grimoire-theme">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="rune-rail rune-rail-left" aria-hidden="true">ᚠ　ᚱ　ᛟ　✧　ᚷ　ᚨ</div>
      <div className="rune-rail rune-rail-right" aria-hidden="true">ᛞ　✧　ᛉ　ᚹ　ᛇ　ᚾ</div>

      <header className="sheet-header">
        <div className="sheet-brand">
          <div className="brand-seal"><ArcaneSeal /></div>
          <div>
            <p className="sheet-kicker">A KALANDOR KRÓNIKÁJA</p>
            <h1>Owlbear <span>Grimoár</span></h1>
          </div>
        </div>
        <span className={`obr-status ${obrReady ? "is-ready" : ""}`}>
          <span className="status-dot" />
          {obrReady ? "A varázskör aktív" : OBR.isAvailable ? "Kapcsolódás a síkok között…" : "Mágikus előnézet"}
        </span>
      </header>

      <section className="sheet-intro">
        <div className="intro-ornament"><span />✧<span /></div>
        <p className="sheet-kicker">DUNGEONS & DRAGONS · ÖTÖDIK KIADÁS · 2024</p>
        <h2>Írd meg a <em>legendádat.</em></h2>
        <p>
          Minden hős egy történettel érkezik. Rögzítsd a képességeidet,
          őrizd meg a fontos értékeidet, és hagyd, hogy a kockák döntsenek a sorsodról.
        </p>
        <div className="intro-tags">
          <span>✦ Karakterlap</span>
          <span>✧ Automatikus számítások</span>
          <span>✦ Elvarázsolt kockák</span>
        </div>
      </section>

      <section className="sheet-placeholder" aria-label="Karakterlap előnézet">
        <div className="card-top-rule"><span>✧</span><span>AZ ÚJ KALAND KEZDETE</span><span>✧</span></div>
        <div className="placeholder-heading">
          <div>
            <span className="sheet-kicker">A HŐS ADATLAPJA</span>
            <h3>Karakter áttekintése</h3>
          </div>
          <div className="level-seal"><span>✦</span><small>1. SZINT</small></div>
        </div>
        <div className="placeholder-grid">
          <div className="placeholder-field">
            <span>✧ &nbsp; NÉV</span>
            <strong>Ismeretlen kalandor</strong>
          </div>
          <div className="placeholder-field">
            <span>✧ &nbsp; KASZT</span>
            <strong>—</strong>
          </div>
          <div className="placeholder-field">
            <span>✧ &nbsp; FAJ</span>
            <strong>—</strong>
          </div>
          <div className="placeholder-field">
            <span>✧ &nbsp; HÁTTÉR</span>
            <strong>—</strong>
          </div>
        </div>
        <div className="coming-soon">
          <div className="coming-icon"><ArcaneSeal /></div>
          <div>
            <strong>A grimoár lapjai még formálódnak</strong>
            <p>A következő fejezetben megnyílnak a képességek, képzettségek, mentődobások, támadások és a 3D kockák.</p>
          </div>
          <span className="coming-star">✧</span>
        </div>
        <div className="card-bottom-rule"><span>✦</span></div>
      </section>

      <footer className="sheet-footer">
        <span>✧ OWLBEAR GRIMOÁR</span>
        <span>A sors fonala a te kezedben van</span>
      </footer>
    </main>
  );
}
