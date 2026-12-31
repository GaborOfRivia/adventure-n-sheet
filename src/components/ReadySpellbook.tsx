import { useState } from "react";
import type { SpellRule } from "@/types/rules";
import type { DerivedSpellSlot } from "@/lib/engine";
import { spellDisplayName } from "@/lib/rules";
import { Shield, Orbit, Eye, Heart, Flame, Moon, Skull, Sparkles, BookOpen } from "lucide-react";

const schools = [
  { icon: Shield, match: /abjur|védő|elhár/i, color: "#93caff" },
  { icon: Orbit, match: /conjur|^idézés|^megidézés/i, color: "#95e6d9" },
  { icon: Eye, match: /divin|jósl/i, color: "#ffda85" },
  { icon: Heart, match: /enchant|bűbáj|bájol/i, color: "#ffacd9" },
  { icon: Flame, match: /evoc|evok|felidéz/i, color: "#ffad85" },
  { icon: Moon, match: /illus|illúz/i, color: "#cab0ff" },
  { icon: Skull, match: /necro|nekro/i, color: "#b9d1c1" },
  { icon: Sparkles, match: /transm|transz|átalak/i, color: "#bfe890" },
];

function normalize(value: string) {
  return value.toLocaleLowerCase("hu").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function action(spell: SpellRule) {
  if (spell.healingMode || /gyógyítás|healing/i.test(spell.damageType ?? "")) return "Gyógyítás";
  if (spell.damageType && spell.damageFormula) return "Sebzés";
  return "Elmondás";
}

interface Props {
  spells: SpellRule[];
  slots: DerivedSpellSlot[];
  ready: boolean;
  free: (spell: SpellRule) => boolean;
  /** A class feature that casts without spending a spell slot (but may use another resource). */
  featureCast?: (spell: SpellRule) => { label: string; available: boolean } | undefined;
  wizardCast?: (spell:SpellRule)=>{label:string;cast:()=>void}|undefined;
  ritualOnly: (spell: SpellRule) => boolean;
  available: (spell: SpellRule) => DerivedSpellSlot[];
  targetCount?: (spell: SpellRule, level: number) => number | undefined;
  cast: (spell: SpellRule, ritual: boolean, level?: number) => void;
}

export function ReadySpellbook({ spells, slots, ready, free, featureCast, wizardCast, ritualOnly, available, targetCount, cast }: Props) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [levels, setLevels] = useState<Record<string, number>>({});
  const term = normalize(query.trim());
  const matches = spells.filter(spell => {
    if (filter === "Rituálé" && !spell.ritual) return false;
    if (filter === "Összpontosítás" && !spell.concentration) return false;
    if (["Sebzés", "Gyógyítás"].includes(filter) && action(spell) !== filter) return false;
    return !term || normalize([spellDisplayName(spell), spell.englishName, spell.school, spell.description].join(" ")).includes(term);
  });
  const groups = [...new Set(matches.map(spell => spell.level))].sort((a,b) => a-b);

  return <section className="ready-book" aria-label="Előkészített és ismert varázslatok">
    {slots.length > 0 && <div className="ready-slots" aria-label="Varázslathelyek">
      {slots.map(slot => <div key={slot.id}>
        <span>{slot.casterType === "pact" ? "Paktum · " : ""}{slot.level}. szint</span>
        <strong>{slot.current}/{slot.max}</strong>
        <div aria-hidden="true">{Array.from({ length: slot.max }, (_, i) =>
          <i className={i < slot.current ? "filled" : ""} key={i} />)}</div>
      </div>)}
    </div>}
    <h3>Előkészített és ismert varázslatok</h3>
    <div className="ready-search">
      <input type="search" aria-label="Keresés az előkészített és ismert varázslatokban" placeholder="Név, iskola vagy leírás…" value={query} onChange={event => setQuery(event.target.value)} />
      <select aria-label="Varázslat jellege" value={filter} onChange={event => setFilter(event.target.value)}>
        <option value="">Minden típus</option>
        {["Sebzés", "Gyógyítás", "Összpontosítás", "Rituálé"].map(name => <option key={name}>{name}</option>)}
      </select>
    </div>
    <small role="status">{!spells.length ? "A kaszt varázskönyvében választhatsz varázslatokat." :
      !matches.length ? "Nincs találat. Próbálj más keresést vagy szűrőt." : matches.length + " / " + spells.length + " varázslat"}</small>
    {groups.map(level => {
      const entries = matches.filter(spell => spell.level === level)
        .sort((a,b) => spellDisplayName(a).localeCompare(spellDisplayName(b), "hu"));
      return <details className="ready-level" key={level + ":" + String(Boolean(term)) + filter} open>
        <summary>{level ? level + ". szint" : "Varázstrükkök"} · {entries.length}</summary>
        {entries.map(spell => {
          const school = schools.find(item => item.match.test(spell.school ?? ""));
          const Icon = school?.icon ?? BookOpen;
          const ritual = spell.ritual && level > 0;
          const wizard=wizardCast?.(spell);
          const only = ritualOnly(spell);
          const feature = featureCast?.(spell);
          const noSlot = !level || free(spell) || !!feature;
          const options = only || noSlot ? [] : available(spell);
          const chosen = options.find(slot => slot.level === levels[spell.id]) ?? options[0];
          const count = targetCount?.(spell, chosen?.level ?? level);
          const components = [spell.components.verbal && "V", spell.components.somatic && "S", spell.components.material && "M"].filter(Boolean).join(", ");
          const kind = action(spell);
          return <article className="ready-entry" key={spell.id}>
            <details>
              <summary><Icon size={20} color={school?.color ?? "currentColor"} aria-hidden="true" />
                <span>{spellDisplayName(spell)}<small>{[spell.school, spell.castingTime, spell.range, spell.concentration && "Összpontosítás", ritual && "Rituálé"].filter(Boolean).join(" · ")}</small></span>
              </summary>
              <p>{[spell.duration, components, spell.components.materialDescription].filter(Boolean).join(" · ")}</p>
              <p>{spell.description || "A leírás még nem érhető el."}</p>
            </details>
            <div className="ready-actions">
              {count !== undefined && <small>Legfeljebb {count} célpont</small>}
              {feature && <small>{feature.label} · varázshely nélkül</small>}
              {wizard&&<button type="button" className="ddb-primary-button" disabled={!ready} onClick={wizard.cast}>{wizard.label} · {level}. szint · varázshely nélkül</button>}
              {options.length > 0 && <select aria-label={spellDisplayName(spell) + " varázslathelye"} value={chosen?.level}
                onChange={event => { const value = Number(event.target.value); setLevels(old => ({ ...old, [spell.id]: value })); }}>
                {options.map(slot => <option key={slot.id} value={slot.level}>{slot.level}. szint · {slot.current}/{slot.max}</option>)}
              </select>}
              {!only && (!wizard||chosen) && <button type="button" className="ddb-primary-button" disabled={!ready || (!noSlot && !chosen) || (feature !== undefined && !feature.available)}
                onClick={() => cast(spell, false, chosen?.level)}>
                {wizard ? "Varázshellyel" : feature && !feature.available ? "A kasztképesség most nem használható" : !noSlot && !chosen ? "Nincs varázslathely" : kind === "Elmondás" ? kind : "Elmondás · " + kind}
              </button>}
              {ritual && <button type="button" className="ddb-secondary-button" disabled={!ready} onClick={() => cast(spell, true)}>Rituálé · +10 perc</button>}
            </div>
          </article>;
        })}
      </details>;
    })}
  </section>;
}
