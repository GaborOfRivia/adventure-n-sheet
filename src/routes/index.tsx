import { useEffect, useRef, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  abilityMod,
  attackBonus,
  defaultCharacter,
  damageFormula,
  effectiveAbilities,
  initiative,
  maximumHitPoints,
  normalizeCharacter,
  proficiencyBonus,
  saveBonus,
  signed,
  skillBonus,
  type Character,
  type ProfLevel,
} from "@/lib/character";
import { loadCharacter, saveCharacter } from "@/lib/storage";
import {
  ABILITIES,
  ABILITY_IDS,
  BACKGROUNDS,
  CHARACTER_OPTIONS,
  CLASSES,
  SKILLS,
  SPECIES,
  type AbilityId,
} from "@/lib/rules";
import {
  getDiceStatus,
  roll,
  subscribeToDiceStatus,
  type DiceStatus,
  type RollKind,
  type RollMode,
  type RollResult,
} from "@/lib/roller";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Owlbear karakterlap – D&D" },
      { name: "description", content: "D&D 5e (2024) karakterlap Owlbear Rodeo-hoz." },
    ],
  }),
  component: Index,
});

const steps = ["Kaszt és szint", "Eredet", "Képességpontok", "Részletek"];
function selectedClassSkills(character: Character): string[] {
  const options = CLASSES.find((item) => item.id === character.classId)?.skillOptions;
  return !options || options === "any" ? SKILLS.map((skill) => skill.id) : options;
}

function Index() {
  const [character, setCharacter] = useState(defaultCharacter);
  const [hydrated, setHydrated] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Character | null>(null);
  const [step, setStep] = useState(0);
  const [importMessage, setImportMessage] = useState("");
  const importRef = useRef<HTMLInputElement>(null);
  const [rollMode, setRollMode] = useState<RollMode>("normal");
  const [diceStatus, setDiceStatus] = useState<DiceStatus>(getDiceStatus);
  const [pendingRolls, setPendingRolls] = useState(0);
  const [rollError, setRollError] = useState("");
  const [rollLog, setRollLog] = useState<RollResult[]>([]);
  const [pendingCritical, setPendingCritical] = useState<Record<string, boolean>>({});

  const isRolling = pendingRolls > 0;
  const rollReady = !diceStatus.loading;

  useEffect(() => {
    setCharacter(loadCharacter() ?? defaultCharacter());
    setHydrated(true);
  }, []);

  useEffect(() => subscribeToDiceStatus(setDiceStatus), []);

  useEffect(() => {
    if (hydrated) saveCharacter(character);
  }, [character, hydrated]);

  const characterClass = CLASSES.find((item) => item.id === character.classId) ?? CLASSES[0]!;
  const species = SPECIES.find((item) => item.id === character.speciesId) ?? SPECIES[0]!;
  const background =
    BACKGROUNDS.find((item) => item.id === character.backgroundId) ?? BACKGROUNDS[0]!;
  const scores = effectiveAbilities(character);
  const maxHp = maximumHitPoints(character);
  const armorClass = character.acOverride ?? 10 + abilityMod(scores.dex);

  function openEditor() {
    setDraft({
      ...character,
      abilities: { ...character.abilities },
      skills: { ...character.skills },
      saves: { ...character.saves },
    });
    setStep(0);
    setEditing(true);
  }

  function finishEditing(event: FormEvent) {
    event.preventDefault();
    if (!draft) return;
    const newMax = maximumHitPoints(draft);
    setCharacter({
      ...draft,
      speed: SPECIES.find((item) => item.id === draft.speciesId)?.speed ?? 30,
      hp: {
        ...draft.hp,
        max: newMax,
        current:
          draft.hp.current >= maximumHitPoints(character)
            ? newMax
            : Math.min(draft.hp.current, newMax),
      },
    });
    setEditing(false);
    setDraft(null);
  }

  function updateClass(classId: string) {
    if (!draft) return;
    const nextClass = CLASSES.find((item) => item.id === classId);
    if (!nextClass) return;
    const backgroundSkills =
      BACKGROUNDS.find((item) => item.id === draft.backgroundId)?.skills ?? [];
    const options =
      nextClass.skillOptions === "any" ? SKILLS.map((skill) => skill.id) : nextClass.skillOptions;
    const nextSkills = options
      .filter((skill) => !backgroundSkills.includes(skill))
      .slice(0, nextClass.skillChoices);
    setDraft({
      ...draft,
      classId,
      classSkills: nextSkills,
      saves: Object.fromEntries(
        ABILITY_IDS.map((ability) => [ability, nextClass.saves.includes(ability) ? 1 : 0]),
      ) as Character["saves"],
      skills: updateTraining(draft.skills, draft.classSkills, nextSkills, backgroundSkills),
    });
  }

  function updateBackground(backgroundId: string) {
    if (!draft) return;
    const nextBackground = BACKGROUNDS.find((item) => item.id === backgroundId);
    if (!nextBackground) return;
    const previousBackgroundSkills =
      BACKGROUNDS.find((item) => item.id === draft.backgroundId)?.skills ?? [];
    const options = selectedClassSkills(draft);
    const nextClassSkills = draft.classSkills.filter(
      (skill) => options.includes(skill) && !nextBackground.skills.includes(skill),
    );
    const nextClass = CLASSES.find((item) => item.id === draft.classId)!;
    const filledClassSkills = [
      ...nextClassSkills,
      ...options.filter(
        (skill) => !nextBackground.skills.includes(skill) && !nextClassSkills.includes(skill),
      ),
    ].slice(0, nextClass.skillChoices);
    setDraft({
      ...draft,
      backgroundId,
      backgroundBoosts: nextBackground.abilities.slice(0, draft.boostMode === "three" ? 3 : 2),
      classSkills: filledClassSkills,
      skills: updateTraining(
        draft.skills,
        draft.classSkills,
        filledClassSkills,
        nextBackground.skills,
        previousBackgroundSkills,
      ),
    });
  }

  function updateTraining(
    current: Character["skills"],
    previousClassSkills: string[],
    nextClassSkills: string[],
    backgroundSkills: string[],
    previousBackgroundSkills: string[] = backgroundSkills,
  ): Character["skills"] {
    const next = { ...current };
    for (const skill of new Set([...previousClassSkills, ...previousBackgroundSkills])) {
      if (
        !backgroundSkills.includes(skill) &&
        !nextClassSkills.includes(skill) &&
        next[skill] === 1
      ) {
        next[skill] = 0;
      }
    }
    for (const skill of backgroundSkills) next[skill] = Math.max(next[skill] ?? 0, 1) as ProfLevel;
    for (const skill of nextClassSkills) next[skill] = Math.max(next[skill] ?? 0, 1) as ProfLevel;
    return next;
  }

  async function performRoll(
    formula: string,
    label: string,
    kind: RollKind,
    critical = false,
  ): Promise<RollResult | null> {
    if (!rollReady) return null;
    setPendingRolls((count) => count + 1);
    setRollError("");
    try {
      const result = await roll(formula, label, {
        kind,
        mode: kind === "damage" ? "normal" : rollMode,
        critical,
      });
      setRollLog((previous) => [result, ...previous].slice(0, 20));
      return result;
    } catch (error) {
      console.error("A dobás nem sikerült.", error);
      setRollError(error instanceof Error ? error.message : "A dobás nem sikerült.");
      return null;
    } finally {
      setPendingRolls((count) => Math.max(0, count - 1));
    }
  }

  async function performAttackRoll(attack: Character["attacks"][number]) {
    const result = await performRoll(
      `1d20${signed(attackBonus(character, attack))}`,
      `${attack.name} támadása`,
      "attack",
    );
    setPendingCritical((previous) => ({ ...previous, [attack.id]: result?.natural === 20 }));
  }

  async function performDamageRoll(attack: Character["attacks"][number]) {
    const critical = pendingCritical[attack.id] ?? false;
    await performRoll(
      damageFormula(character, attack),
      `${attack.name} sebzése`,
      "damage",
      critical,
    );
    if (critical) {
      setPendingCritical((previous) => ({ ...previous, [attack.id]: false }));
    }
  }

  function exportCharacter() {
    const blob = new Blob([JSON.stringify(character, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${character.name.trim().replace(/[^\w-]+/g, "-") || "karakter"}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function importCharacter(file?: File) {
    if (!file) return;
    try {
      const imported = normalizeCharacter(JSON.parse(await file.text()));
      if (!imported) throw new Error("Érvénytelen karakteradat.");
      setCharacter(imported);
      setImportMessage("A karakter importálása sikerült.");
    } catch (error) {
      console.error("Karakter importálása nem sikerült.", error);
      setImportMessage("A fájl nem olvasható karakteradatként.");
    } finally {
      if (importRef.current) importRef.current.value = "";
    }
  }

  return (
    <main className="ddb-app">
      <header className="ddb-topbar">
        <div className="ddb-brand">
          <span className="ddb-brand-mark">✦</span>
          <span>
            OWLBEAR <b>KARAKTERLAP</b>
          </span>
        </div>
        <nav className="ddb-nav">
          <span className="active">KARAKTERLAP</span>
          <span>KÉPESSÉGEK</span>
          <span>FELSZERELÉS</span>
          <span>VARÁZSLATOK</span>
        </nav>
        <div className="ddb-connection">
          <i />
          Önálló mód
        </div>
      </header>

      <section className="ddb-character-banner">
        <div className="ddb-avatar">
          {character.name.trim().charAt(0).toLocaleUpperCase("hu") || "?"}
        </div>
        <div className="ddb-character-title">
          <span className="ddb-eyebrow">KARAKTER ÁTTEKINTÉS</span>
          <h1>{character.name}</h1>
          <p>
            {character.alignment
              ? `${CHARACTER_OPTIONS.alignments.find((item) => item.id === character.alignment)?.name ?? character.alignment} · `
              : ""}
            {background.feat}
          </p>
        </div>
        <div className="ddb-character-meta">
          <div>
            <small>KASZT ÉS SZINT</small>
            <strong>
              {characterClass.name} {character.level}. szint
            </strong>
          </div>
          <div>
            <small>FAJ</small>
            <strong>{species.name}</strong>
          </div>
          <div>
            <small>HÁTTÉR</small>
            <strong>{background.name}</strong>
          </div>
        </div>
        <button className="ddb-primary-button" type="button" onClick={openEditor}>
          Karakter szerkesztése
        </button>
      </section>

      <div className="ddb-layout">
        <aside className="ddb-sidebar">
          <div className="ddb-sidebar-heading">KARAKTER</div>
          <a className="selected">Áttekintés</a>
          <a href="#kepessegek">Képességek</a>
          <a href="#kepzettsegek">Képzettségek</a>
          <a href="#jegyzetek">Jegyzetek</a>
          <div className="ddb-sidebar-note">
            <span>✦</span>
            <strong>Úton a kaland felé</strong>
            <p>A karakter adatai automatikusan mentődnek ezen az eszközön.</p>
          </div>
          <div className="ddb-export-actions">
            <button type="button" onClick={exportCharacter}>
              JSON exportálása
            </button>
            <button type="button" onClick={() => importRef.current?.click()}>
              JSON importálása
            </button>
            <input
              ref={importRef}
              className="ddb-visually-hidden"
              type="file"
              accept="application/json,.json"
              onChange={(event) => void importCharacter(event.currentTarget.files?.[0])}
            />
            {importMessage && <small role="status">{importMessage}</small>}
          </div>
        </aside>

        <section className="ddb-main">
          <div className="ddb-section-heading" id="kepessegek">
            <div>
              <span className="ddb-eyebrow">ALAPADATOK</span>
              <h2>Képességpontok</h2>
            </div>
            <span className="ddb-section-hint">D&D 5. KIADÁS · 2024</span>
          </div>
          <div className="ddb-roll-toolbar" aria-label="Dobás módja">
            <span>Dobás módja</span>
            <div>
              {(
                [
                  ["advantage", "Előny"],
                  ["normal", "Normál"],
                  ["disadvantage", "Hátrány"],
                ] as const
              ).map(([mode, title]) => (
                <button
                  type="button"
                  key={mode}
                  className={rollMode === mode ? "active" : ""}
                  aria-pressed={rollMode === mode}
                  onClick={() => setRollMode(mode)}
                >
                  {title}
                </button>
              ))}
            </div>
            <small>
              {isRolling
                ? "Dobás folyamatban…"
                : diceStatus.loading
                  ? "Kocka betöltése…"
                  : diceStatus.available
                    ? "3D kocka kész"
                    : "3D kocka nélkül"}
            </small>
          </div>
          {(rollError || diceStatus.error) && (
            <p className="ddb-roll-error" role="alert">
              {rollError || diceStatus.error}
            </p>
          )}
          <div className="ddb-ability-grid">
            {ABILITIES.map(({ id, name, short }) => (
              <article className="ddb-ability-card" key={id}>
                <span>{name.toLocaleUpperCase("hu")}</span>
                <strong>{scores[id]}</strong>
                <small>{short}</small>
                <b>{signed(abilityMod(scores[id]))} MÓDOSÍTÓ</b>
                <button
                  className="ddb-roll-button"
                  type="button"
                  disabled={!rollReady}
                  onClick={() =>
                    void performRoll(
                      `1d20${signed(abilityMod(scores[id]))}`,
                      `${name} próba`,
                      "check",
                    )
                  }
                >
                  Dobás
                </button>
              </article>
            ))}
          </div>

          <div className="ddb-combat-grid">
            <article className="ddb-panel">
              <div className="ddb-panel-heading">
                <h3>HARC ÉS VÉDELEM</h3>
                <span>⚔</span>
              </div>
              <div className="ddb-combat-stats">
                <div>
                  <small>PÁNCÉLOSZTÁLY</small>
                  <strong>{armorClass}</strong>
                  <label className="ddb-inline-edit">
                    Egyéni érték{" "}
                    <input
                      aria-label="Páncélosztály felülírása"
                      type="number"
                      min="1"
                      max="40"
                      step="1"
                      value={character.acOverride ?? ""}
                      placeholder={String(10 + abilityMod(scores.dex))}
                      onChange={(event) =>
                        setCharacter({
                          ...character,
                          acOverride:
                            event.target.value === ""
                              ? null
                              : Math.min(40, Math.max(1, Math.floor(Number(event.target.value)))),
                        })
                      }
                    />
                  </label>
                </div>
                <div>
                  <small>KEZDEMÉNYEZÉS</small>
                  <strong>{signed(initiative(character))}</strong>
                  <button
                    className="ddb-row-roll"
                    type="button"
                    disabled={!rollReady}
                    onClick={() =>
                      void performRoll(
                        `1d20${signed(initiative(character))}`,
                        "Kezdeményezés",
                        "initiative",
                      )
                    }
                  >
                    Dobás
                  </button>
                </div>
                <div>
                  <small>SEBESSÉG</small>
                  <strong>{species.speed} láb</strong>
                </div>
              </div>
              <div className="ddb-hp">
                <div>
                  <small>ÉLETERŐ</small>
                  <strong>
                    {Math.min(character.hp.current, maxHp)} <em>/ {maxHp}</em>
                  </strong>
                </div>
                <div className="ddb-hp-track">
                  <i
                    style={{
                      width: `${Math.min(100, Math.max(0, (character.hp.current / maxHp) * 100))}%`,
                    }}
                  />
                </div>
                <small>TEMPORÁLIS ÉLETERŐ: {character.hp.temp}</small>
              </div>
            </article>
            <article className="ddb-panel">
              <div className="ddb-panel-heading">
                <h3>JÁRTASSÁGI BÓNUSZ</h3>
                <span>⬡</span>
              </div>
              <div className="ddb-proficiency">
                <strong>{signed(proficiencyBonus(character.level))}</strong>
                <span>JÁRTASSÁGI BÓNUSZ</span>
              </div>
              <p className="ddb-muted">A karakter szintje alapján automatikusan számolódik.</p>
              <div className="ddb-defense-heading">MENTŐDOBÁSOK</div>
              <div className="ddb-saving-grid">
                {ABILITIES.map(({ id, name }) => (
                  <div className="ddb-skill-row" key={id}>
                    <button
                      type="button"
                      className={`ddb-proficiency-toggle ${character.saves[id] ? "is-proficient" : ""}`}
                      aria-label={`${name} mentődobás jártasságának váltása`}
                      aria-pressed={character.saves[id] > 0}
                      onClick={() =>
                        setCharacter({
                          ...character,
                          saves: { ...character.saves, [id]: character.saves[id] ? 0 : 1 },
                        })
                      }
                    >
                      {character.saves[id] ? "J" : "·"}
                    </button>
                    <span>{name}</span>
                    <button
                      className="ddb-row-roll"
                      type="button"
                      disabled={!rollReady}
                      aria-label={`${name} mentődobás: ${signed(saveBonus(character, id))}`}
                      onClick={() =>
                        void performRoll(
                          `1d20${signed(saveBonus(character, id))}`,
                          `${name} mentődobás`,
                          "save",
                        )
                      }
                    >
                      {signed(saveBonus(character, id))}
                    </button>
                  </div>
                ))}
              </div>
            </article>
          </div>

          <article className="ddb-panel ddb-skills-panel" id="kepzettsegek">
            <div className="ddb-panel-heading">
              <div>
                <span className="ddb-eyebrow">PRÓBÁK</span>
                <h3>Képzettségek</h3>
              </div>
              <span>◈</span>
            </div>
            <div className="ddb-skills-grid">
              {SKILLS.map((skill) => (
                <div className="ddb-skill-row" key={skill.id}>
                  <button
                    type="button"
                    className={`ddb-proficiency-toggle ${character.skills[skill.id] ? "is-proficient" : ""}`}
                    aria-label={`${skill.name} jártasságának váltása`}
                    aria-pressed={(character.skills[skill.id] ?? 0) > 0}
                    onClick={() =>
                      setCharacter({
                        ...character,
                        skills: {
                          ...character.skills,
                          [skill.id]: (((character.skills[skill.id] ?? 0) + 1) % 3) as ProfLevel,
                        },
                      })
                    }
                  >
                    {(character.skills[skill.id] ?? 0) === 2
                      ? "E"
                      : (character.skills[skill.id] ?? 0) === 1
                        ? "J"
                        : "·"}
                  </button>
                  <span>
                    {skill.name}{" "}
                    <small>
                      ({ABILITIES.find((ability) => ability.id === skill.ability)?.short})
                    </small>
                  </span>
                  <button
                    className="ddb-row-roll"
                    type="button"
                    disabled={!rollReady}
                    aria-label={`${skill.name}: ${signed(skillBonus(character, skill.id))}`}
                    onClick={() =>
                      void performRoll(
                        `1d20${signed(skillBonus(character, skill.id))}`,
                        skill.name,
                        "skill",
                      )
                    }
                  >
                    {signed(skillBonus(character, skill.id))}
                  </button>
                </div>
              ))}
            </div>
          </article>
          <article className="ddb-panel ddb-attacks-panel">
            <div className="ddb-panel-heading">
              <div>
                <span className="ddb-eyebrow">DOBÁSOK</span>
                <h3>Támadások</h3>
              </div>
              <span>⚔</span>
            </div>
            {character.attacks.length === 0 ? (
              <p className="ddb-muted">Ehhez a karakterhez még nincs támadás felvéve.</p>
            ) : (
              <div className="ddb-attack-list">
                {character.attacks.map((attack) => (
                  <div className="ddb-attack-row" key={attack.id}>
                    <div>
                      <strong>{attack.name}</strong>
                      <small>
                        Támadás {signed(attackBonus(character, attack))} ·{" "}
                        {damageFormula(character, attack)} {attack.damageType}
                      </small>
                    </div>
                    <button
                      type="button"
                      disabled={!rollReady}
                      onClick={() => void performAttackRoll(attack)}
                    >
                      Támadás
                    </button>
                    <button
                      type="button"
                      disabled={!rollReady}
                      onClick={() => void performDamageRoll(attack)}
                    >
                      Sebzés{pendingCritical[attack.id] ? " · kritikus" : ""}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </article>
          <article className="ddb-panel ddb-roll-log">
            <div className="ddb-panel-heading">
              <div>
                <span className="ddb-eyebrow">ELŐZMÉNYEK</span>
                <h3>Dobásnapló</h3>
              </div>
              <span>{rollLog.length}/20</span>
            </div>
            {rollLog.length === 0 ? (
              <p className="ddb-muted">A dobások itt jelennek meg.</p>
            ) : (
              <ol>
                {rollLog.map((entry, index) => (
                  <li key={`${entry.time}-${index}`}>
                    <span>
                      <strong>{entry.label}</strong>
                      <small>{entry.formula}</small>
                    </span>
                    <b>{entry.total}</b>
                  </li>
                ))}
              </ol>
            )}
          </article>
          {character.notes && (
            <article className="ddb-panel ddb-notes" id="jegyzetek">
              <div className="ddb-panel-heading">
                <h3>JEGYZETEK</h3>
              </div>
              <p>{character.notes}</p>
            </article>
          )}
        </section>
      </div>
      <footer className="ddb-footer">
        <span>OWLBEAR KARAKTERLAP</span>
        <span>Karakterlap D&D 5e (2024) szabályokhoz</span>
      </footer>

      {editing && draft && (
        <div
          className="ddb-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setEditing(false);
              setDraft(null);
            }
          }}
        >
          <form
            className="ddb-editor"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ddb-editor-title"
            onSubmit={(event) => {
              if (step < steps.length - 1) {
                event.preventDefault();
                setStep(step + 1);
              } else finishEditing(event);
            }}
          >
            <header className="ddb-editor-header">
              <div>
                <span className="ddb-eyebrow">
                  KARAKTER BEÁLLÍTÁSA · {step + 1}/{steps.length}
                </span>
                <h2 id="ddb-editor-title">{steps[step]}</h2>
              </div>
              <button
                type="button"
                className="ddb-close-button"
                aria-label="Szerkesztő bezárása"
                onClick={() => {
                  setEditing(false);
                  setDraft(null);
                }}
              >
                ×
              </button>
            </header>
            <div className="ddb-editor-content">
              {step === 0 && (
                <>
                  <label className="ddb-field">
                    Kaszt
                    <select
                      value={draft.classId}
                      onChange={(event) => updateClass(event.target.value)}
                    >
                      {CLASSES.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="ddb-field">
                    Szint (1–20)
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={draft.level}
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          level: Math.min(20, Math.max(1, Number(event.target.value) || 1)),
                        })
                      }
                    />
                  </label>
                  <fieldset className="ddb-choice-group">
                    <legend>
                      Válassz {CLASSES.find((item) => item.id === draft.classId)?.skillChoices}{" "}
                      kasztképzettséget
                    </legend>
                    {selectedClassSkills(draft).map((id) => {
                      const skill = SKILLS.find((item) => item.id === id);
                      const bgSkills =
                        BACKGROUNDS.find((item) => item.id === draft.backgroundId)?.skills ?? [];
                      const checked = draft.classSkills.includes(id);
                      return skill ? (
                        <label
                          className={bgSkills.includes(id) ? "ddb-check disabled" : "ddb-check"}
                          key={id}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={bgSkills.includes(id)}
                            onChange={() => {
                              if (
                                !checked &&
                                draft.classSkills.length >=
                                  (CLASSES.find((item) => item.id === draft.classId)
                                    ?.skillChoices ?? 0)
                              )
                                return;
                              const selected = checked
                                ? draft.classSkills.filter((value) => value !== id)
                                : [...draft.classSkills, id];
                              setDraft({
                                ...draft,
                                classSkills: selected,
                                skills: updateTraining(
                                  draft.skills,
                                  draft.classSkills,
                                  selected,
                                  bgSkills,
                                ),
                              });
                            }}
                          />
                          {skill.name}
                          {bgSkills.includes(id) ? " · háttér adja" : ""}
                        </label>
                      ) : null;
                    })}
                  </fieldset>
                </>
              )}

              {step === 1 && (
                <>
                  <label className="ddb-field">
                    Háttér
                    <select
                      value={draft.backgroundId}
                      onChange={(event) => updateBackground(event.target.value)}
                    >
                      {BACKGROUNDS.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="ddb-origin-info">
                    <strong>Származási adottság</strong>
                    <span>{BACKGROUNDS.find((item) => item.id === draft.backgroundId)?.feat}</span>
                  </div>
                  <fieldset className="ddb-choice-group">
                    <legend>Képességnövelés (csak a háttér képességeiből)</legend>
                    <div className="ddb-choice-row">
                      <label className="ddb-check">
                        <input
                          type="radio"
                          name="boostMode"
                          checked={draft.boostMode === "two"}
                          onChange={() =>
                            setDraft({
                              ...draft,
                              boostMode: "two",
                              backgroundBoosts: BACKGROUNDS.find(
                                (item) => item.id === draft.backgroundId,
                              )!.abilities.slice(0, 2),
                            })
                          }
                        />
                        +2 és +1
                      </label>
                      <label className="ddb-check">
                        <input
                          type="radio"
                          name="boostMode"
                          checked={draft.boostMode === "three"}
                          onChange={() =>
                            setDraft({
                              ...draft,
                              boostMode: "three",
                              backgroundBoosts: BACKGROUNDS.find(
                                (item) => item.id === draft.backgroundId,
                              )!.abilities.slice(0, 3),
                            })
                          }
                        />
                        +1, +1 és +1
                      </label>
                    </div>
                    {draft.backgroundBoosts.map((selected, index) => (
                      <label className="ddb-field" key={`${draft.boostMode}-${index}`}>
                        {draft.boostMode === "three"
                          ? `+1 képesség ${index + 1}.`
                          : index === 0
                            ? "+2 képesség"
                            : "+1 képesség"}
                        <select
                          value={selected}
                          onChange={(event) => {
                            const boosts = [...draft.backgroundBoosts];
                            boosts[index] = event.target.value as AbilityId;
                            setDraft({ ...draft, backgroundBoosts: boosts });
                          }}
                        >
                          {BACKGROUNDS.find((item) => item.id === draft.backgroundId)!
                            .abilities.filter(
                              (ability) =>
                                ability === selected || !draft.backgroundBoosts.includes(ability),
                            )
                            .map((ability) => (
                              <option key={ability} value={ability}>
                                {ABILITIES.find((item) => item.id === ability)?.name}
                              </option>
                            ))}
                        </select>
                      </label>
                    ))}
                  </fieldset>
                  <label className="ddb-field">
                    Faj
                    <select
                      value={draft.speciesId}
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          speciesId: event.target.value,
                          speed:
                            SPECIES.find((item) => item.id === event.target.value)?.speed ?? 30,
                        })
                      }
                    >
                      {SPECIES.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} · {item.speed} láb
                        </option>
                      ))}
                    </select>
                  </label>
                  <p className="ddb-muted">A faj nem ad képességpont-növelést.</p>
                </>
              )}

              {step === 2 && (
                <>
                  <fieldset className="ddb-choice-group">
                    <legend>Képességpontok módszere</legend>
                    <div className="ddb-choice-row">
                      <label className="ddb-check">
                        <input
                          type="radio"
                          name="abilityMethod"
                          checked={draft.abilityMethod === "standard"}
                          onChange={() =>
                            setDraft({
                              ...draft,
                              abilityMethod: "standard",
                              abilities: assignStandardArray(),
                            })
                          }
                        />
                        Standard értéksor
                      </label>
                      <label className="ddb-check">
                        <input
                          type="radio"
                          name="abilityMethod"
                          checked={draft.abilityMethod === "point-buy"}
                          onChange={() =>
                            setDraft({
                              ...draft,
                              abilityMethod: "point-buy",
                              abilities: Object.fromEntries(
                                ABILITY_IDS.map((id) => [id, 8]),
                              ) as Character["abilities"],
                            })
                          }
                        />
                        Pontvásárlás
                      </label>
                      <label className="ddb-check">
                        <input
                          type="radio"
                          name="abilityMethod"
                          checked={draft.abilityMethod === "manual"}
                          onChange={() => setDraft({ ...draft, abilityMethod: "manual" })}
                        />
                        Kézi megadás
                      </label>
                    </div>
                  </fieldset>
                  {draft.abilityMethod === "point-buy" && (
                    <div className="ddb-points-used">
                      Elköltött pont:{" "}
                      {ABILITY_IDS.reduce(
                        (sum, id) =>
                          sum + (CHARACTER_OPTIONS.pointBuyCosts[String(draft.abilities[id])] ?? 0),
                        0,
                      )}{" "}
                      / {CHARACTER_OPTIONS.pointBuyBudget}
                    </div>
                  )}
                  <div className="ddb-score-editor">
                    {ABILITIES.map(({ id, name }) => (
                      <label className="ddb-field" key={id}>
                        {name}
                        {draft.abilityMethod === "standard" ? (
                          <select
                            value={draft.abilities[id]}
                            onChange={(event) => {
                              const nextScore = Number(event.target.value);
                              setDraft({
                                ...draft,
                                abilities: { ...draft.abilities, [id]: nextScore },
                              });
                            }}
                          >
                            {[
                              ...new Set([
                                draft.abilities[id],
                                ...CHARACTER_OPTIONS.standardArray.filter(
                                  (score) =>
                                    !ABILITY_IDS.some(
                                      (other) => other !== id && draft.abilities[other] === score,
                                    ),
                                ),
                              ]),
                            ]
                              .sort((a, b) => b - a)
                              .map((score) => (
                                <option key={score} value={score}>
                                  {score}
                                </option>
                              ))}
                          </select>
                        ) : draft.abilityMethod === "point-buy" ? (
                          <select
                            value={draft.abilities[id]}
                            onChange={(event) =>
                              setDraft({
                                ...draft,
                                abilities: { ...draft.abilities, [id]: Number(event.target.value) },
                              })
                            }
                          >
                            {Object.keys(CHARACTER_OPTIONS.pointBuyCosts).map((score) => (
                              <option key={score} value={score}>
                                {score}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="number"
                            min="1"
                            max="20"
                            value={draft.abilities[id]}
                            onChange={(event) =>
                              setDraft({
                                ...draft,
                                abilities: {
                                  ...draft.abilities,
                                  [id]: Math.min(20, Math.max(1, Number(event.target.value) || 1)),
                                },
                              })
                            }
                          />
                        )}
                        <small>
                          Háttérrel:{" "}
                          {draft.abilities[id] +
                            (draft.boostMode === "three"
                              ? draft.backgroundBoosts.filter((a) => a === id).length
                              : draft.backgroundBoosts[0] === id
                                ? 2
                                : draft.backgroundBoosts[1] === id
                                  ? 1
                                  : 0)}
                        </small>
                      </label>
                    ))}
                  </div>
                  {draft.abilityMethod === "point-buy" &&
                    ABILITY_IDS.reduce(
                      (sum, id) =>
                        sum + (CHARACTER_OPTIONS.pointBuyCosts[String(draft.abilities[id])] ?? 0),
                      0,
                    ) > CHARACTER_OPTIONS.pointBuyBudget && (
                      <p className="ddb-validation">
                        Túllépted a pontvásárlás {CHARACTER_OPTIONS.pointBuyBudget} pontos keretét.
                      </p>
                    )}
                </>
              )}

              {step === 3 && (
                <>
                  <label className="ddb-field">
                    Karakter neve
                    <input
                      autoFocus
                      maxLength={60}
                      value={draft.name}
                      onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                    />
                  </label>
                  <label className="ddb-field">
                    Jellem
                    <select
                      value={draft.alignment}
                      onChange={(event) => setDraft({ ...draft, alignment: event.target.value })}
                    >
                      {CHARACTER_OPTIONS.alignments.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="ddb-field">
                    Jegyzetek
                    <textarea
                      rows={5}
                      value={draft.notes}
                      onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
                    />
                  </label>
                </>
              )}
            </div>
            <footer className="ddb-editor-footer">
              <button
                type="button"
                className="ddb-secondary-button"
                onClick={() => {
                  if (step === 0) {
                    setEditing(false);
                    setDraft(null);
                  } else setStep(step - 1);
                }}
              >
                {step === 0 ? "Mégse" : "Vissza"}
              </button>
              <span>{steps[step]}</span>
              <button
                type="submit"
                className="ddb-primary-button"
                disabled={
                  (step === 0 &&
                    draft.classSkills.length !==
                      (CLASSES.find((item) => item.id === draft.classId)?.skillChoices ?? 0)) ||
                  (step === 2 &&
                    draft.abilityMethod === "point-buy" &&
                    ABILITY_IDS.reduce(
                      (sum, id) =>
                        sum + (CHARACTER_OPTIONS.pointBuyCosts[String(draft.abilities[id])] ?? 0),
                      0,
                    ) > CHARACTER_OPTIONS.pointBuyBudget) ||
                  (step === steps.length - 1 && !draft.name.trim())
                }
              >
                {step === steps.length - 1 ? "Mentés" : "Tovább"}
              </button>
            </footer>
          </form>
        </div>
      )}
    </main>
  );
}

function assignStandardArray(): Character["abilities"] {
  return Object.fromEntries(
    ABILITY_IDS.map((id, index) => [id, CHARACTER_OPTIONS.standardArray[index]]),
  ) as Character["abilities"];
}
