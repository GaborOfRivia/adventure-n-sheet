import { useState, type ReactNode } from "react";
import { Dices, Shield, Swords, Flame, Footprints, BookOpen } from "lucide-react";
import type { RollResult, RollKind } from "@/lib/roller";

const categories = {
  attack: ["Támadás", Swords], damage: ["Sebzés", Flame], save: ["Mentődobás", Shield],
  initiative: ["Kezdeményezés", Footprints], skill: ["Képzettség", BookOpen], check: ["Próba", Dices],
} as const;
const fold = (s:string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
export function highlight(r:RollResult) {
  if (r.kind === "damage") return r.critical ? "Kritikus sebzés" : "";
  if (r.kind === "attack" && r.natural !== undefined && r.natural >= (r.criticalThreshold ?? 20)) return "Kritikus találat";
  return r.natural === 20 ? "Természetes 20" : "";
}
export function matchesRoll(r:RollResult, query:string, filter:string) {
  return (!filter || (filter === "special" ? !!highlight(r) : filter === r.kind)) &&
    fold([r.playerName,r.characterName,r.label,r.formula,categories[r.kind]?.[0]].join(" ")).includes(fold(query.trim()));
}
const clock = new Intl.DateTimeFormat("hu-HU",{hour:"2-digit",minute:"2-digit",second:"2-digit"});
export function RollJournal({entries,actions}:{entries:RollResult[];actions:(entry:RollResult)=>ReactNode}) {
  const [query,setQuery] = useState("");
  const [filter,setFilter] = useState("");
  const visible = entries.filter(r=>matchesRoll(r,query,filter));
  return <section className="journal">
    <div className="journal-tools">
      <input type="search" aria-label="Keresés a dobások között" placeholder="Játékos, karakter, dobás…" value={query} onChange={e=>setQuery(e.target.value)}/>
      <select aria-label="Dobástípus" value={filter} onChange={e=>setFilter(e.target.value)}>
        <option value="">Minden dobás</option>
        {(Object.keys(categories) as RollKind[]).map(k=><option key={k} value={k}>{categories[k][0]}</option>)}
        <option value="special">Kritikus és természetes 20</option>
      </select>
    </div>
    <p role="status">{!entries.length ? "A dobások itt jelennek meg." : visible.length ? visible.length + " találat · legfrissebb elöl" : "Nincs találat."}</p>
    <ol>{visible.map((r,i)=>{
      const [name,Icon] = categories[r.kind] ?? categories.check;
      const badge=highlight(r);
      const prefix=r.playerName+" · ";
      const title=r.playerName && r.label.startsWith(prefix) ? r.label.slice(prefix.length) : r.label;
      const owner=[...new Set([r.playerName,r.characterName].filter(Boolean))].join(" · ");
      return <li key={r.localRollId ?? ("remote-" + (r.sharedRollId ?? i))} data-special={!!badge}>
        <div className="journal-info">
          <div className="journal-kind"><Icon size={17} aria-hidden="true"/>{name}
            {r.mode !== "normal" && <span>{r.mode==="advantage"?"Előny":"Hátrány"}</span>}
            {Number.isFinite(r.time) && Math.abs(r.time)<8.64e15 && <time>{clock.format(r.time)}</time>}
          </div>
          <div>{owner || "Játékos"}</div><h4>{title}</h4>
          {badge && <mark>{badge}</mark>}
          <div className="journal-dice">{r.dice.map((die,d)=>die.values.map((value,v)=>{
            const kept=d===0 && die.sides===20 && value===r.natural && v===die.values.indexOf(value);
            return <span key={d+"-"+v} data-kept={kept}>d{die.sides} <b>{value}</b>{kept && " ✓"}</span>;
          }))}</div>
          <code>{r.formula}</code>
        </div>
        <b aria-label={"Végeredmény " + r.total}>{r.total}</b>
        {actions(r)}
      </li>;
    })}</ol>
  </section>;
}
