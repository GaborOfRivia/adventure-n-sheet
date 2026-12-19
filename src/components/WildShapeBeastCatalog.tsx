import { useMemo, useState } from "react";
import { WILD_SHAPE_BEASTS_2025 } from "@/data/rules/wild-shape-beasts-2025";
import type { WildShapeForm } from "@/lib/character";
import { validateWildShapeForm } from "@/lib/wild-shape";

interface WildShapeBeastCatalogProps {
  limits: { knownForms: number; maximumChallengeRating: number; canFly: boolean };
  knownFormCount: number;
  knownFormIds: string[];
  onChoose: (form: WildShapeForm) => void;
}

const SIZE_LABELS: Record<string, string> = {
  tiny: "Apró", small: "Kicsi", medium: "Közepes", large: "Nagy", huge: "Hatalmas",
};

export function WildShapeBeastCatalog({ limits, knownFormCount, knownFormIds, onChoose }: WildShapeBeastCatalogProps) {
  const [selectedId, setSelectedId] = useState("");
  const selectedBeast = useMemo(
    () => WILD_SHAPE_BEASTS_2025.find((beast) => beast.id === selectedId),
    [selectedId],
  );
  const selectedError = selectedBeast ? validateWildShapeForm(selectedBeast, limits) : null;
  const full = knownFormCount >= limits.knownForms;
  const alreadyKnown = selectedBeast
    ? knownFormIds.some((id) => id.startsWith(`wild-shape-${selectedBeast.id}-`))
    : false;

  return (
    <section className="ddb-wild-shape-catalog" aria-label="2025-ös Szörnyek kézikönyve állatformái">
      <strong>Állatforma kiválasztása</strong>
      <p>A legördülő listából válaszd ki a megtanult állatformáid közé felvenni kívánt bestiát. A szintkorlátba ütköző formák nem választhatók.</p>
      <div className="ddb-wild-shape-picker">
        <label htmlFor="ddb-wild-shape-select">Elérhető állatformák</label>
        <select id="ddb-wild-shape-select" value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
          <option value="">Válassz egy állatot…</option>
          {WILD_SHAPE_BEASTS_2025.map((beast) => {
            const invalid = validateWildShapeForm(beast, limits);
            const known = knownFormIds.some((id) => id.startsWith(`wild-shape-${beast.id}-`));
            const disabled = Boolean(invalid) || full || known;
            const reason = known ? " · már felvetted" : invalid ? ` · ${invalid}` : full ? " · betelt a formakeret" : "";
            return (
              <option key={beast.id} value={beast.id} disabled={disabled}>
                {beast.name} · {SIZE_LABELS[beast.size] ?? beast.size} · Kihívási érték {beast.challengeRating}{reason}
              </option>
            );
          })}
        </select>
        {selectedBeast && (
          <div className="ddb-wild-shape-preview">
            <strong>{selectedBeast.name}</strong>
            <span>{SIZE_LABELS[selectedBeast.size] ?? selectedBeast.size} · Kihívási érték {selectedBeast.challengeRating} · AC {selectedBeast.armorClass} · ÉP {selectedBeast.hitPoints}</span>
            {selectedError && <small>{selectedError}</small>}
            {alreadyKnown && <small>Ezt a formát már felvetted az ismert alakjaid közé.</small>}
            {full && !selectedError && !alreadyKnown && <small>Elérted az ismert formák maximális számát.</small>}
          </div>
        )}
        <button
          type="button"
          className="ddb-secondary-button"
          disabled={!selectedBeast || Boolean(selectedError) || full || alreadyKnown}
          onClick={() => {
            if (!selectedBeast || selectedError || full || alreadyKnown) return;
            onChoose({ ...selectedBeast, id: `wild-shape-${selectedBeast.id}-${Date.now()}` });
            setSelectedId("");
          }}
        >
          Forma hozzáadása
        </button>
      </div>
      <small className="ddb-wild-shape-source">Forrás: 2025-ös Szörnyek kézikönyve</small>
    </section>
  );
}
