import { useMemo, useState } from "react";
import { isWildShapeFormKnown } from "@/lib/wild-shape";
import { WILD_SHAPE_BEASTS_2025 } from "@/data/rules/wild-shape-beasts-2025";
import type { WildShapeForm } from "@/lib/character";
import { validateWildShapeForm } from "@/lib/wild-shape";

interface WildShapeBeastCatalogProps {
  limits: { knownForms: number; maximumChallengeRating: number; canFly: boolean };
  knownFormCount: number;
  knownFormIds: string[];
  knownForms: Array<Pick<WildShapeForm, "id" | "name">>;
  canReplaceKnownForm: boolean;
  onChoose: (form: WildShapeForm, replaceFormId?: string) => void;
}

const SIZE_LABELS: Record<string, string> = {
  tiny: "Apró", small: "Kicsi", medium: "Közepes", large: "Nagy", huge: "Hatalmas",
};

export function WildShapeBeastCatalog({ limits, knownFormCount, knownFormIds, knownForms, canReplaceKnownForm, onChoose }: WildShapeBeastCatalogProps) {
  const [selectedId, setSelectedId] = useState("");
  const [replaceFormId, setReplaceFormId] = useState("");
  const selectedBeast = useMemo(
    () => WILD_SHAPE_BEASTS_2025.find((beast) => beast.id === selectedId),
    [selectedId],
  );
  const selectedError = selectedBeast ? validateWildShapeForm(selectedBeast, limits) : null;
  const full = knownFormCount >= limits.knownForms;
  const replacing = Boolean(replaceFormId) && canReplaceKnownForm;
  const alreadyKnown = selectedBeast
    ? isWildShapeFormKnown(selectedBeast.id, selectedBeast.name, knownFormIds, knownForms.map((form) => form.name))
    : false;

  return (
    <section className="ddb-wild-shape-catalog" aria-label="2025-ös Szörnyek kézikönyve állatformái">
      <strong>Állatforma kiválasztása</strong>
      <p>A legördülő listából válaszd ki a megtanulni kívánt bestiát. Hosszú pihenő után egy ismert formádat lecserélheted; a szintkorlátba ütköző formák nem választhatók.</p>
      <div className="ddb-wild-shape-picker">
        <label htmlFor="ddb-wild-shape-select">Elérhető állatformák</label>
        <select id="ddb-wild-shape-select" value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
          <option value="">Válassz egy állatot…</option>
          {WILD_SHAPE_BEASTS_2025.map((beast) => {
            const invalid = validateWildShapeForm(beast, limits);
            const known = isWildShapeFormKnown(beast.id, beast.name, knownFormIds, knownForms.map((form) => form.name));
            const disabled = Boolean(invalid) || (full && !replacing) || known;
            const reason = known ? " · már felvetted" : invalid ? ` · ${invalid}` : full && !replacing ? " · betelt a formakeret" : "";
            return (
              <option key={beast.id} value={beast.id} disabled={disabled}>
                {beast.name} · {SIZE_LABELS[beast.size] ?? beast.size} · Kihívási érték {beast.challengeRating}{reason}
              </option>
            );
          })}
        </select>
        {canReplaceKnownForm && knownForms.length > 0 && (
          <label htmlFor="ddb-wild-shape-replace">Lecserélendő ismert forma (hosszú pihenőnként 1)
            <select id="ddb-wild-shape-replace" value={replaceFormId} onChange={(event) => setReplaceFormId(event.target.value)}>
              <option value="">Új forma hozzáadása</option>
              {knownForms.map((form) => <option key={form.id} value={form.id}>{form.name}</option>)}
            </select>
          </label>
        )}
        {selectedBeast && (
          <div className="ddb-wild-shape-preview">
            <strong>{selectedBeast.name}</strong>
            <span>{SIZE_LABELS[selectedBeast.size] ?? selectedBeast.size} · Kihívási érték {selectedBeast.challengeRating} · AC {selectedBeast.armorClass} · ÉP {selectedBeast.hitPoints}</span>
            {selectedError && <small>{selectedError}</small>}
            {alreadyKnown && <small>Ezt a formát már felvetted az ismert alakjaid közé.</small>}
            {full && !replacing && !selectedError && !alreadyKnown && <small>Elérted az ismert formák maximális számát.</small>}
          </div>
        )}
        <button
          type="button"
          className="ddb-secondary-button"
          disabled={!selectedBeast || Boolean(selectedError) || (full && !replacing) || alreadyKnown || (replaceFormId !== "" && !replacing)}
          onClick={() => {
            if (!selectedBeast || selectedError || (full && !replacing) || alreadyKnown || (replaceFormId !== "" && !replacing)) return;
            onChoose({ ...selectedBeast, id: `wild-shape-${selectedBeast.id}-${Date.now()}` }, replacing ? replaceFormId : undefined);
            setSelectedId("");
            setReplaceFormId("");
          }}
        >
          {replacing ? "Forma cseréje" : "Forma hozzáadása"}
        </button>
      </div>
      <small className="ddb-wild-shape-source">Forrás: 2025-ös Szörnyek kézikönyve</small>
    </section>
  );
}
