import { useMemo, useState } from "react";
import type { Character } from "@/lib/character";
import { spellDisplayName } from "@/lib/rules";
import {
  canCastCommandWithMantle,
  canChangeLoreMagicalDiscoveries,
  canReplaceBardSpellSelection,
  bardAutomaticSpellIds,
  bardCantripLimit,
  bardClassLevel,
  bardPreparationLimit,
  canChooseBardSpell,
  isBardSpell,
  loreMagicalDiscoveryOptions,
  loreMagicalDiscoverySpellIds,
  manuallyPreparedBardSpells,
  preparedBardSpells,
  selectedBardCantrips,
  toggleBardSpell,
} from "@/lib/bard-spellbook";
import type { SpellRule } from "@/types/rules";

interface BardSpellbookProps {
  character: Character;
  spells: SpellRule[];
  onCharacterChange: (character: Character) => void;
  onCast: (spell: SpellRule, viaMantle?: boolean) => void;
}

export function BardSpellbook({ character, spells, onCharacterChange, onCast }: BardSpellbookProps) {
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [expandedSpellId, setExpandedSpellId] = useState<string | null>(null);
  const [selectedAvailableSpellId, setSelectedAvailableSpellId] = useState("");
  const bardLevel = bardClassLevel(character);
  const discoveryIds = loreMagicalDiscoverySpellIds(character, spells);
  const discoveryOptions = loreMagicalDiscoveryOptions(spells, bardLevel);
  const selectedDiscoveries = spells.filter((spell) => discoveryIds.includes(spell.id));
  const canEditDiscoveries = canChangeLoreMagicalDiscoveries(character);
  const bardSpells = useMemo(
    () => spells.filter((spell) => canChooseBardSpell(spell, bardLevel, character.subclasses?.bard, discoveryIds))
      .sort((a, b) => a.level - b.level || spellDisplayName(a).localeCompare(spellDisplayName(b), "hu")),
    [spells, bardLevel, character.subclasses?.bard, discoveryIds.join("|")],
  );
  const cantrips = selectedBardCantrips(character, spells);
  const prepared = preparedBardSpells(character, spells);
  const manuallyPrepared = manuallyPreparedBardSpells(character, spells);
  const automaticPreparedIds = new Set(bardAutomaticSpellIds(bardLevel, character.subclasses?.bard, discoveryIds));
  const cantripLimit = bardCantripLimit(bardLevel);
  const preparationLimit = bardPreparationLimit(bardLevel);
  const maxSpellLevel = Math.min(9, Math.floor((bardLevel + 1) / 2));
  const filteredSpells = bardSpells.filter((spell) => {
    if (spell.level > maxSpellLevel) return false;
    const query = search.trim().toLocaleLowerCase("hu-HU");
    const matchesQuery = !query || [spellDisplayName(spell), spell.englishName, spell.description, spell.school]
      .some((value) => value?.toLocaleLowerCase("hu-HU").includes(query));
    return matchesQuery && (levelFilter === "all" || spell.level === Number(levelFilter));
  });
  const selectedIds = new Set([...cantrips, ...prepared]);

  function toggle(spell: SpellRule) {
    onCharacterChange(toggleBardSpell(character, spell, spells));
  }

  function displayName(spell: SpellRule) {
    return spell.englishName ? `${spellDisplayName(spell)} (${spell.englishName})` : spellDisplayName(spell);
  }

  return (
    <section className="ddb-cleric-spellbook" aria-label="Bárd varázskönyve">
      <div className="ddb-spellbook-toolbar">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Varázslat keresése név vagy leírás alapján…"
          aria-label="Bárd varázslatok keresése"
        />
        <select value={levelFilter} onChange={(event) => setLevelFilter(event.target.value)} aria-label="Varázslatszint szűrése">
          <option value="all">Minden szint</option>
          <option value="0">Varázstrükkök</option>
          {Array.from({ length: 9 }, (_, index) => (
            <option key={index + 1} value={String(index + 1)}>{index + 1}. szint</option>
          ))}
        </select>
      </div>
      <div className="ddb-spellbook-limits">
        <span>Varázstrükkök: {cantrips.length}/{cantripLimit}</span>
        <span>Előkészített varázslatok: {manuallyPrepared.length}/{preparationLimit}</span>
        <span>Karizma módosító: {character.abilities.cha >= 10 ? "+" : ""}{Math.floor((character.abilities.cha - 10) / 2)}</span>
      </div>
      <section className="ddb-prepared-spells" aria-label="Kiválasztott bárd varázstrükkök">
        <h4>Kiválasztott varázstrükkök</h4>
        {bardSpells.filter((spell) => spell.level === 0 && cantrips.includes(spell.id)).length ? (
          <div className="ddb-prepared-spell-list">
            {bardSpells.filter((spell) => spell.level === 0 && cantrips.includes(spell.id)).map((spell) => (
              <div className="ddb-prepared-spell" key={spell.id}>
                <div className="ddb-prepared-spell-main">
                  <strong>{displayName(spell)}</strong>
                  <small>Varázstrükk · {spell.school ?? "Iskola nincs megadva"}</small>
                  <button type="button" className="ddb-spellbook-detail-button"
                    aria-expanded={expandedSpellId === `cantrip:${spell.id}`}
                    onClick={() => setExpandedSpellId(expandedSpellId === `cantrip:${spell.id}` ? null : `cantrip:${spell.id}`)}>
                    {expandedSpellId === `cantrip:${spell.id}` ? "Leírás elrejtése" : "Részletes leírás"}
                  </button>
                </div>
                <button type="button" onClick={() => onCast(spell)}>Elmondás</button>
                {expandedSpellId === `cantrip:${spell.id}` && <SpellDetails spell={spell} />}
              </div>
            ))}
          </div>
        ) : <p className="ddb-muted">Még nincs kiválasztott varázstrükk.</p>}
      </section>
      {character.subclasses?.bard === "college-of-lore" && bardLevel >= 6 && (
        <section className="ddb-prepared-spells" aria-label="Mágikus felfedezések">
          <h4>Mágikus felfedezések (Magical Discoveries)</h4>
          <p className="ddb-muted">Válassz két varázslatot a papi, druida vagy varázsló listáról. Ezek mindig elő vannak készítve, bárdvarázslatnak számítanak, és nem foglalják a bárd előkészíthető varázslatainak helyét. A választásaidat csak bárdszintlépéskor cserélheted le, egyszerre legfeljebb az egyiket.</p>
          {Array.from({ length: 2 }, (_, index) => {
            const selectedId = discoveryIds[index] ?? "";
            return (
              <label className="ddb-inline-edit" key={"bard-lore-discovery-" + index}>
                {index + 1}. felfedezett varázslat
                <select
                  aria-label={"Mágikus felfedezés " + (index + 1) + ". választás"}
                  value={selectedId}
                  disabled={!canEditDiscoveries}
                  onChange={(event) => {
                    if (!event.target.value) return;
                    const next = [...discoveryIds];
                    next[index] = event.target.value;
                    onCharacterChange({
                      ...character,
                      bardLoreMagicalDiscoverySpellIds: [...new Set(next)].slice(0, 2),
                      bardLoreMagicalDiscoveryLastChangedAtLevel: bardLevel,
                    });
                  }}
                >
                  {!selectedId && <option value="">Válassz varázslatot…</option>}
                  {discoveryOptions.filter((spell) =>
                    !discoveryIds.includes(spell.id) || spell.id === selectedId
                  ).map((spell) => (
                    <option key={spell.id} value={spell.id}>
                      {spellDisplayName(spell)} · {spell.level === 0 ? "Varázstrükk" : spell.level + ". szint"}
                    </option>
                  ))}
                </select>
              </label>
            );
          })}
          {!canEditDiscoveries && selectedDiscoveries.length === 2 && (
            <p className="ddb-muted">A következő cserére a következő bárdszint elérésekor lesz lehetőséged.</p>
          )}
          {selectedDiscoveries.map((spell) => (
            <div className="ddb-prepared-spell" key={spell.id}>
              <div className="ddb-prepared-spell-main">
                <strong>{displayName(spell)}</strong>
                <small>{spell.level === 0 ? "Varázstrükk" : spell.level + ". szint"} · Mindig előkészítve · Bárdvarázslat</small>
                <button type="button" className="ddb-spellbook-detail-button"
                  aria-expanded={expandedSpellId === "discovery:" + spell.id}
                  onClick={() => setExpandedSpellId(expandedSpellId === "discovery:" + spell.id ? null : "discovery:" + spell.id)}>
                  {expandedSpellId === "discovery:" + spell.id ? "Leírás elrejtése" : "Részletes leírás"}
                </button>
              </div>
              <button type="button" onClick={() => onCast(spell)}>Elmondás</button>
              {expandedSpellId === "discovery:" + spell.id && <SpellDetails spell={spell} />}
            </div>
          ))}
        </section>
      )}
      <section className="ddb-prepared-spells" aria-label="Előkészített bárdvarázslatok">
        <h4>Előkészített varázslatok</h4>
        {bardSpells.filter((spell) => spell.level > 0 && prepared.includes(spell.id) && !discoveryIds.includes(spell.id)).length ? (
          <div className="ddb-prepared-spell-list">
            {bardSpells.filter((spell) => spell.level > 0 && prepared.includes(spell.id) && !discoveryIds.includes(spell.id)).map((spell) => (
              <div className="ddb-prepared-spell" key={spell.id}>
                <div className="ddb-prepared-spell-main">
                  <strong>{displayName(spell)}</strong>
                  <small>{spell.level}. szint · {spell.school ?? "Iskola nincs megadva"} · {automaticPreparedIds.has(spell.id) ? automaticPreparedIds.has(spell.id) && character.subclasses?.bard === "college-of-glamour" ? "Automatikusan előkészítve · A Káprázat kollégiuma" : "Automatikusan előkészítve · Teremtés szavai" : "Előkészítve"}</small>
                  <button type="button" className="ddb-spellbook-detail-button"
                    aria-expanded={expandedSpellId === `prepared:${spell.id}`}
                    onClick={() => setExpandedSpellId(expandedSpellId === `prepared:${spell.id}` ? null : `prepared:${spell.id}`)}>
                    {expandedSpellId === `prepared:${spell.id}` ? "Leírás elrejtése" : "Részletes leírás"}
                  </button>
                </div>
                <button type="button" onClick={() => onCast(spell)}>Elmondás</button>
                {spell.id === "command" && canCastCommandWithMantle(bardLevel, character.subclasses?.bard, character.concentrationSpell?.spellId === "mantle-of-majesty") && (
                  <button type="button" onClick={() => onCast(spell, true)}>Parancs · bónuszakció · varázshely nélkül</button>
                )}
                {expandedSpellId === `prepared:${spell.id}` && <SpellDetails spell={spell} />}
              </div>
            ))}
          </div>
        ) : <p className="ddb-muted">Még nincs kiválasztott varázslat.</p>}
      </section>
      <section className="ddb-prepared-spells ddb-compact-spell-picker" aria-label="Választható bárdvarázslatok">
        <h4>Választható varázslatok</h4>
        <label className="ddb-field">Varázslat kiválasztása
          <select value={selectedAvailableSpellId} onChange={(event) => setSelectedAvailableSpellId(event.target.value)}>
            <option value="">Válassz varázslatot…</option>
            {filteredSpells.map((spell) => (
              <option key={spell.id} value={spell.id}>
                {displayName(spell)} · {spell.level === 0 ? "Varázstrükk" : spell.level + ". szint"}
              </option>
            ))}
          </select>
        </label>
        {(() => {
          const spell = filteredSpells.find((entry) => entry.id === selectedAvailableSpellId);
          if (!spell) return <p className="ddb-muted">Válassz egy varázslatot a teljes leírás megtekintéséhez.</p>;
          const isCantrip = spell.level === 0;
          const selected = selectedIds.has(spell.id);
          const automatic = automaticPreparedIds.has(spell.id);
          const atLimit = isCantrip ? cantrips.length >= cantripLimit : manuallyPrepared.length >= preparationLimit;
          const canSelect = automatic ? false : selected ? canReplaceBardSpellSelection(character, isCantrip) : !atLimit;
          return (
            <div className="ddb-compact-spell-preview">
              <strong>{displayName(spell)}</strong>
              <small>{isCantrip ? "Varázstrükk" : spell.level + ". szint"} · {spell.school ?? "Iskola nincs megadva"}</small>
              <SpellDetails spell={spell} />
              <button type="button" disabled={!canSelect} onClick={() => toggle(spell)}>
                {automatic ? "Automatikusan előkészítve" : selected ? "Csere szintlépéskor" : isCantrip ? "Varázstrükk kiválasztása" : "Előkészítés"}
              </button>
            </div>
          );
        })()}
        {!filteredSpells.length && <p className="ddb-muted">Nincs a keresésnek megfelelő, jelenleg elérhető varázslat.</p>}
      </section>
    </section>
  );
}

function SpellDetails({ spell }: { spell: SpellRule }) {
  return (
    <div className="ddb-spellbook-details ddb-prepared-spell-details">
      <p>{spell.description || "Ehhez a varázslathoz még nincs leírás."}</p>
      <div className="ddb-spellbook-metadata">
        <span>Varázslási idő: {spell.castingTime}</span>
        <span>Hatótáv: {spell.range}</span>
        <span>Időtartam: {spell.duration ?? "—"}</span>
        <span>Összetevők: {[spell.components.verbal ? "V" : "", spell.components.somatic ? "S" : "", spell.components.material ? "M" : ""].filter(Boolean).join(", ") || "—"}{spell.components.material && spell.components.materialDescription ? ` · ${spell.components.materialDescription}` : ""}</span>
        <span>{spell.concentration ? "Összpontosítást igényel" : "Nem igényel összpontosítást"}</span>
        {spell.ritual && <span>Rituálé: +10 perc, varázshely nélkül</span>}
      </div>
    </div>
  );
}
