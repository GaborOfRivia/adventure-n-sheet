import { useEffect } from "react";
import { computeResult, type RollRequest, type RollResult as DiceRollResult } from "@/lib/dice";
import { roll, waitForDiceInitialization, type RollResult as RollerResult } from "@/lib/roller";

interface Props {
  request: RollRequest;
  /** When given, the authoritative result from another player is shown instead of the local throw. */
  preset?: DiceRollResult;
  onResult?: (result: DiceRollResult) => void;
  onDone: () => void;
}

function requestFormula(request: RollRequest): string {
  const terms = request.dice.map(({ qty: originalQty, sides }) => {
    let qty = originalQty;
    if (request.crit) qty = Math.max(1, Math.floor(qty / 2));
    if (request.kind !== "damage" && request.mode !== "normal" && sides === 20) qty = 1;
    return `${qty}d${sides}`;
  }).join("+");
  if (!request.modifier) return terms || "0";
  const modifier = `${request.modifier > 0 ? (terms ? "+" : "") : "-"}${Math.abs(request.modifier)}`;
  return `${terms}${modifier}`;
}

function toRollerResult(result: DiceRollResult): RollerResult {
  return {
    label: `${result.who} · ${result.label}`,
    formula: result.formula,
    dice: result.dice.map((die, index) => ({
      ...die,
      values: result.values[index] ?? [],
    })),
    modifier: result.modifier,
    total: result.total,
    kind: result.kind,
    mode: result.mode === "adv" ? "advantage" : result.mode === "dis" ? "disadvantage" : "normal",
    critical: result.crit,
    ...(result.natural === undefined ? {} : { natural: result.natural }),
    time: result.time,
  };
}

export function DiceOverlay({ request, preset, onResult, onDone }: Props) {
  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      try {
        await waitForDiceInitialization();
        if (cancelled) return;

        const result = await roll(requestFormula(request), `${request.who} · ${request.label}`, {
          kind: request.kind,
          mode:
            request.mode === "adv"
              ? "advantage"
              : request.mode === "dis"
                ? "disadvantage"
                : "normal",
          critical: request.crit,
          ...(preset ? { displayResult: toRollerResult(preset) } : {}),
        });
        if (!cancelled && !preset) {
          onResult?.(
            computeResult(
              request,
              result.dice.map((die) => die.values),
            ),
          );
        }
      } catch (error) {
        console.error("A dobás feldolgozása nem sikerült.", error);
      } finally {
        if (!cancelled) onDone();
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
    // The request id identifies a single roll; callbacks may be recreated by the route.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request.id]);

  return null;
}
