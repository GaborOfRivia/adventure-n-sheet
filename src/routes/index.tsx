import { useEffect, useState } from "react";
import OBR from "@owlbear-rodeo/sdk";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Owlbear Sheet – Kalandornapló" }, { name: "description", content: "D&D 5e (2024) kalandor karakterlap Owlbear Rodeo-hoz." }] }),
  component: Index,
});

function AdventurerCrest() {
  return <svg className="adventurer-crest" viewBox="0 0 100 112" aria-hidden="true">
    <path d="M50 5 88 19v34c0 25-16 42-38 54C28 95 12 78 12 53V19Z" />
    <path d="M50 13 80 24v29c0 20-12 34-30 45C32 87 20 73 20 53V24Z" />
    <path d="m50 27 5 16 16 5-16 5-5 16-5-16-16-5 16-5Z" />
    <path d="M50 27v-8M50 69v14M29 48h-8M79 48h-8" />
    <path d="m36 82 14-9 14 9" />
  </svg>;
}

function Index() {
  const [obrReady, setObrReady] = useState(false);
  useEffect(() => {
    if (!OBR.isAvailable) return;
    return OBR.onReady(() => setObrReady(true));
  }, []);

  return <main className="sheet-app adventurer-theme">
    <div className="map-contour contour-one" aria-hidden="true" />
    <div className="map-contour contour-two" aria-hidden="true" />
    <header className="sheet-header">
      <div className="sheet-brand">
        <div className="crest-holder"><AdventurerCrest /></div>
        <div>
          <p className="sheet-kicker">KALANDOROK SZÖVETSÉGE</p>
          <h1>Owlbear <span>Adventurer's Ledger</span></h1>
        </div>
      </div>
      <span className={`obr-status ${obrReady ? "is-ready" : ""}`}>
        <span className="status-dot" />
        {obrReady ? "Csatlakoztatva az asztalhoz" : OBR.isAvailable ? "Kapcsolódás…" : "Önálló előnézet"}
      </span>
    </header>

    <section className="sheet-intro">
      <div className="compass-mark" aria-hidden="true">
        <span className="compass-ring" /><span className="compass-needle">✦</span><span className="compass-north">N</span>
      </div>
      <p className="sheet-kicker">DUNGEONS & DRAGONS · 5. KIADÁS · 2024</p>
      <h2>Felkészülni a <em>kalandra.</em></h2>
      <p>Jegyezd fel, ki vagy, honnan indultál, és mire vagy képes. Minden nagy történet egy jól felszerelt kalandorral kezdődik.</p>
      <div className="intro-tags">
        <span>⚔ Karakteradatok</span><span>⬡ Képességek és jártasságok</span><span>◈ Dobások az asztalnál</span>
      </div>
    </section>

    <section className="sheet-placeholder" aria-label="Karakterlap előnézet">
      <div className="ledger-topline"><span>✦</span><span>KALANDORI NYILVÁNTARTÁS</span><span>✦</span></div>
      <div className="placeholder-heading">
        <div><span className="sheet-kicker">SZEMÉLYAZONOSSÁG</span><h3>A kalandor adatai</h3></div>
        <div className="level-seal"><span>Ⅰ</span><small>1. SZINT</small></div>
      </div>
      <div className="placeholder-grid">
        <div className="placeholder-field"><span>◈ &nbsp; NÉV</span><strong>Ismeretlen kalandor</strong></div>
        <div className="placeholder-field"><span>⚔ &nbsp; KASZT</span><strong>—</strong></div>
        <div className="placeholder-field"><span>⬡ &nbsp; FAJ</span><strong>—</strong></div>
        <div className="placeholder-field"><span>⌖ &nbsp; HÁTTÉR</span><strong>—</strong></div>
      </div>
      <div className="coming-soon">
        <div className="coming-icon"><AdventurerCrest /></div>
        <div>
          <strong>A felszerelés és az adatlap előkészítés alatt</strong>
          <p>Hamarosan: hat képesség, képzettségek, mentődobások, életerő, védelem, fegyverek és 3D kockadobások.</p>
        </div>
        <span className="coming-star">⚔</span>
      </div>
      <div className="ledger-bottomline"><span>VIGYÁZZ AZ UTAKON</span><span>✦</span><span>ÉS JÓ SZERENCSÉT</span></div>
    </section>

    <footer className="sheet-footer"><span>OWLBEAR · KALANDORI NYILVÁNTARTÁS</span><span>Az út a térképen túl kezdődik.</span></footer>
  </main>;
}
