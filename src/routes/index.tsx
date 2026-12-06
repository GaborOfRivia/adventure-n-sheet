import { useEffect, useState } from "react";
import OBR from "@owlbear-rodeo/sdk";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Owlbear Sheet – D&D karakterlap" }, { name: "description", content: "D&D 5e (2024) karakterlap Owlbear Rodeo-hoz." }] }),
  component: Index,
});

const abilities = [
  ["ERŐ", "STR"], ["ÜGYESSÉG", "DEX"], ["ÁLLÓKÉPESSÉG", "CON"],
  ["INTELLIGENCIA", "INT"], ["BÖLCSESSÉG", "WIS"], ["KARIZMA", "CHA"],
] as const;

const skills = [
  "Akrobatika", "Állatidomítás", "Arcana", "Atlétika", "Átverés", "Észlelés",
  "Előadás", "Fenyegetés", "Gyógyítás", "Idegenvezetés", "Megérzés", "Megtévesztés",
];

function Index() {
  const [obrReady, setObrReady] = useState(false);
  useEffect(() => {
    if (!OBR.isAvailable) return;
    return OBR.onReady(() => setObrReady(true));
  }, []);

  return <main className="ddb-app">
    <header className="ddb-topbar">
      <div className="ddb-brand"><span className="ddb-brand-mark">✦</span><span>OWLBEAR <b>SHEET</b></span></div>
      <nav className="ddb-nav"><span className="active">KARAKTERLAP</span><span>KÉPESSÉGEK</span><span>FELSZERELÉS</span><span>VARÁZSLATOK</span></nav>
      <div className="ddb-connection"><i className={obrReady ? "connected" : ""} />{obrReady ? "Owlbear csatlakoztatva" : "Önálló mód"}</div>
    </header>

    <section className="ddb-character-banner">
      <div className="ddb-avatar">?</div>
      <div className="ddb-character-title">
        <span className="ddb-eyebrow">KARAKTER ÁTTEKINTÉS</span>
        <h1>Új kalandor</h1>
        <p>Válaszd ki a kasztodat, fajodat és hátteredet a karakterlap beállításához.</p>
      </div>
      <div className="ddb-character-meta">
        <div><small>KASZT ÉS SZINT</small><strong>—</strong></div>
        <div><small>FAJ</small><strong>—</strong></div>
        <div><small>HÁTTÉR</small><strong>—</strong></div>
      </div>
      <button className="ddb-primary-button" type="button" disabled>Karakter szerkesztése</button>
    </section>

    <div className="ddb-layout">
      <aside className="ddb-sidebar">
        <div className="ddb-sidebar-heading">KARAKTER</div>
        <a className="selected">Áttekintés</a><a>Képességek</a><a>Képzettségek</a>
        <a>Felszerelés</a><a>Varázslatok</a><a>Jegyzetek</a>
        <div className="ddb-sidebar-note"><span>✦</span><strong>Úton a kaland felé</strong><p>A karakterlap funkciói fokozatosan válnak elérhetővé.</p></div>
      </aside>

      <section className="ddb-main">
        <div className="ddb-section-heading"><div><span className="ddb-eyebrow">ALAPADATOK</span><h2>Képességpontok</h2></div><span className="ddb-section-hint">D&D 5. KIADÁS · 2024</span></div>
        <div className="ddb-ability-grid">
          {abilities.map(([name, short]) => <article className="ddb-ability-card" key={short}>
            <span>{name}</span><strong>—</strong><small>{short}</small><b>MÓDOSÍTÓ</b>
          </article>)}
        </div>

        <div className="ddb-combat-grid">
          <article className="ddb-panel">
            <div className="ddb-panel-heading"><h3>HARC ÉS VÉDELEM</h3><span>⚔</span></div>
            <div className="ddb-combat-stats">
              <div><small>PÁNCÉLOSZTÁLY</small><strong>—</strong></div>
              <div><small>KEZDEMÉNYEZÉS</small><strong>—</strong></div>
              <div><small>SEBESSÉG</small><strong>—</strong></div>
            </div>
            <div className="ddb-hp"><div><small>ÉLETERŐ</small><strong>— <em>/ —</em></strong></div><div className="ddb-hp-track"><i /></div><small>TEMPORÁLIS HP: —</small></div>
          </article>
          <article className="ddb-panel">
            <div className="ddb-panel-heading"><h3>JÁRTASSÁGI BÓNUSZ</h3><span>⬡</span></div>
            <div className="ddb-proficiency"><strong>—</strong><span>PROFICIENCY BONUS</span></div>
            <p className="ddb-muted">A karakter szintje alapján automatikusan számolódik.</p>
          </article>
        </div>

        <article className="ddb-panel ddb-skills-panel">
          <div className="ddb-panel-heading"><div><span className="ddb-eyebrow">PRÓBÁK ÉS MENTŐDOBÁSOK</span><h3>Képzettségek</h3></div><span>◈</span></div>
          <div className="ddb-skills-grid">{skills.map(skill => <div className="ddb-skill-row" key={skill}><i /> <span>{skill}</span><b>—</b></div>)}</div>
        </article>

        <div className="ddb-coming"><span>✦</span><div><strong>A karakterlap fejlesztés alatt áll</strong><p>Következőként érkeznek a szerkeszthető karakteradatok, támadások, mentődobások és a közös 3D kockadobás.</p></div></div>
      </section>
    </div>
    <footer className="ddb-footer"><span>OWLBEAR SHEET</span><span>Karakterlap D&D 5e (2024) szabályokhoz</span></footer>
  </main>;
}
