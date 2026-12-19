import { useState } from "react";
import type { WildShapeAttack } from "@/lib/character";
import type { RollKind, RollResult } from "@/lib/roller";

interface WildShapeAttackControlsProps {
  attacks: WildShapeAttack[];
  disabled?: boolean;
  allowRadiantDamage?: boolean;
  onRoll: (
    formula: string,
    label: string,
    kind: RollKind,
    critical?: boolean,
    target?: string,
  ) => Promise<RollResult | null>;
}

export function WildShapeAttackControls({
  attacks,
  disabled = false,
  allowRadiantDamage = false,
  onRoll,
}: WildShapeAttackControlsProps) {
  const [pendingCritical, setPendingCritical] = useState<Record<string, boolean>>({});
  const [pendingDamage, setPendingDamage] = useState<Record<string, boolean>>({});
  const [pendingRadiantDamage, setPendingRadiantDamage] = useState<Record<string, boolean>>({});

  if (attacks.length === 0) return null;

  async function rollAttack(attack: WildShapeAttack) {
    const result = await onRoll(
      `1d20${attack.attackBonus >= 0 ? "+" : ""}${attack.attackBonus}`,
      `${attack.name} · Vad alak támadása`,
      "attack",
      false,
      "attack.str",
    );
    if (!result) return;
    setPendingCritical((current) => ({ ...current, [attack.id]: result.natural === 20 }));
    setPendingDamage((current) => ({ ...current, [attack.id]: true }));
  }

  async function rollDamage(attack: WildShapeAttack) {
    const damageType = allowRadiantDamage && pendingRadiantDamage[attack.id] ? "sugárzó" : attack.damageType || "típus nincs megadva";
    const result = await onRoll(
      attack.damage,
      `${attack.name} · Sebzés (${damageType})`,
      "damage",
      pendingCritical[attack.id] === true,
      "damage",
    );
    if (result) {
      setPendingCritical((current) => ({ ...current, [attack.id]: false }));
      setPendingDamage((current) => ({ ...current, [attack.id]: false }));
      setPendingRadiantDamage((current) => ({ ...current, [attack.id]: false }));
    }
  }

  return (
    <div className="ddb-wild-shape-attacks">
      <strong>Állatforma támadásai</strong>
      {attacks.map((attack) => (
        <div className="ddb-content-row" key={attack.id}>
          <div>
            <strong>{attack.name}</strong>
            <small>
              Támadás: {attack.attackBonus >= 0 ? "+" : ""}{attack.attackBonus}
              {attack.reach ? ` · Elérés: ${attack.reach}` : ""}
              {attack.range ? ` · Hatótáv: ${attack.range}` : ""}
            </small>
            <small>
              Sebzés: {attack.damage} {attack.damageType}
              {attack.effect ? ` · ${attack.effect}` : ""}
            </small>
            {pendingCritical[attack.id] && <small className="ddb-success">Kritikus találat – a sebzéskockák duplázódnak.</small>}
            {allowRadiantDamage && pendingDamage[attack.id] && (
              <label className="ddb-inline-edit">
                <input
                  type="checkbox"
                  checked={pendingRadiantDamage[attack.id] === true}
                  onChange={(event) => setPendingRadiantDamage((current) => ({ ...current, [attack.id]: event.target.checked }))}
                />
                Sugárzó sebzés (Hold köre)
              </label>
            )}
          </div>
          <div className="ddb-choice-row">
            <button type="button" className="ddb-secondary-button" disabled={disabled} onClick={() => void rollAttack(attack)}>
              Támadódobás
            </button>
            <button type="button" className="ddb-secondary-button" disabled={disabled || !pendingDamage[attack.id]} onClick={() => void rollDamage(attack)}>
              Sebzésdobás
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
