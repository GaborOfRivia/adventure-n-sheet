import { WILD_SHAPE_BEASTS_2025 } from "@/data/rules/wild-shape-beasts-2025";
import type { WildShapeForm } from "@/lib/character";
import { validateWildShapeForm } from "@/lib/wild-shape";

interface WildShapeBeastCatalogProps {
  limits: { knownForms: number; maximumChallengeRating: number; canFly: boolean };
  knownFormCount: number;
  onChoose: (form: WildShapeForm) => void;
}

export function WildShapeBeastCatalog({ limits, knownFormCount, onChoose }: WildShapeBeastCatalogProps) {
  return (
    <section className="ddb-wild-shape-catalog" aria-label="2025-ös Szörnyek kézikönyve állatformái">
      <strong>Állatforma-katalógus · 2025-ös Szörnyek kézikönyve</strong>
      <p>Csak a jelenlegi druida szinteden használható formákat választhatod ki. A szürke bejegyzésekhez még nem érted el a szükséges szintet.</p>
      <div className="ddb-wild-shape-list">
        {WILD_SHAPE_BEASTS_2025.map((beast) => {
          const invalid = validateWildShapeForm(beast, limits);
          const full = knownFormCount >= limits.knownForms;
          return (
            <div className="ddb-wild-shape-card" key={beast.id}>
              <div>
                <strong>{beast.name}</strong>
                <small>{beast.size} · FP {beast.challengeRating} · AC {beast.armorClass} · ÉP {beast.hitPoints}</small>
                {invalid && <small>{invalid}</small>}
              </div>
              <button type="button" className="ddb-secondary-button" disabled={Boolean(invalid) || full} onClick={() => onChoose({ ...beast, id: `wild-shape-${beast.id}-${Date.now()}` })}>
                {invalid ? "Szintkorlát" : full ? "Elérted a formakeretet" : "Forma hozzáadása"}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
