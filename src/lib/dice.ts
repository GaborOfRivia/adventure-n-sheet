export type RollMode = "normal" | "adv" | "dis";
export interface DiceTerm { qty: number; sides: number }

export interface RollRequest {
  id: string;
  rollerId: string;
  who: string;
  characterName?: string;
  sheetKind?: import("./roller").RollKind;
  criticalThreshold?: number;
  color: string;
  label: string;
  kind: "check" | "attack" | "damage";
  attackId?: string;
  mode: RollMode;
  crit: boolean;
  dice: DiceTerm[];
  modifier: number;
}

export interface RollResult extends RollRequest {
  /** values per dice term, same order as dice */
  values: number[][];
  /** kept d20 for check/attack rolls */
  natural?: number;
  total: number;
  formula: string;
  time: number;
}

const TERM = /([+-])?\s*(?:(\d*)\s*[dk](\d+)|(\d+))/giy;

/** Parses "2d6+1d4+3" style formulas. Returns null on invalid input. */
export function parseFormula(input: string): { dice: DiceTerm[]; modifier: number } | null {
  const s = input.replace(/\s+/g, "").toLowerCase();
  if (!s) return null;
  const dice: DiceTerm[] = [];
  let modifier = 0;
  TERM.lastIndex = 0;
  let pos = 0;
  while (pos < s.length) {
    TERM.lastIndex = pos;
    const m = TERM.exec(s);
    if (!m || m.index !== pos) return null;
    if (pos > 0 && !m[1]) return null;
    const sign = m[1] === "-" ? -1 : 1;
    if (m[3]) {
      const qty = m[2] ? parseInt(m[2], 10) : 1;
      const sides = parseInt(m[3], 10);
      if (qty < 1 || qty > 50 || sides < 2 || sign < 0) return null;
      dice.push({ qty, sides });
    } else if (m[4]) {
      modifier += sign * parseInt(m[4], 10);
    }
    pos = TERM.lastIndex;
  }
  return { dice, modifier };
}

/** Critical hit: every damage die is rolled twice (modifiers are not doubled). */
export const critDice = (dice: DiceTerm[]) => dice.map((d) => ({ ...d, qty: d.qty * 2 }));

/** Dice to actually throw: advantage/disadvantage throws 2d20. */
export function diceToThrow(req: Pick<RollRequest, "kind" | "mode" | "dice">): DiceTerm[] {
  if (req.kind !== "damage" && req.mode !== "normal") return [{ qty: 2, sides: 20 }];
  return req.dice;
}

export function formatFormula(req: Pick<RollRequest, "kind" | "mode" | "dice" | "modifier">) {
  const parts = req.dice.map((d) =>
    req.kind !== "damage" && d.sides === 20 && req.mode !== "normal"
      ? `2d20${req.mode === "adv" ? "kh1" : "kl1"}`
      : `${d.qty}d${d.sides}`,
  );
  let f = parts.join("+");
  if (req.modifier) f += `${req.modifier > 0 ? (f ? "+" : "") : "-"}${Math.abs(req.modifier)}`;
  return f || "0";
}

export function computeResult(req: RollRequest, values: number[][]): RollResult {
  const formula = formatFormula(req);
  if (req.kind !== "damage") {
    const d20s = values[0] ?? [];
    let natural = d20s[0] ?? 1;
    if (req.mode === "adv") natural = Math.max(...d20s);
    if (req.mode === "dis") natural = Math.min(...d20s);
    return { ...req, values, natural, total: natural + req.modifier, formula, time: Date.now() };
  }
  const sum = values.flat().reduce((a, b) => a + b, 0);
  return { ...req, values, total: Math.max(0, sum + req.modifier), formula, time: Date.now() };
}


/** Replaces exactly one rolled die and recalculates the result using the new value. */
export function replaceRolledDie(
  result: RollResult,
  dieIndex: number,
  valueIndex: number,
  newValue: number,
): RollResult | null {
  const die = result.dice[dieIndex];
  if (
    !die ||
    !Number.isInteger(valueIndex) ||
    valueIndex < 0 ||
    valueIndex >= (result.values[dieIndex]?.length ?? 0) ||
    !Number.isInteger(newValue) ||
    newValue < 1 ||
    newValue > die.sides
  ) return null;

  const values = result.values.map((term) => [...term]);
  values[dieIndex]![valueIndex] = newValue;
  let natural = result.natural;
  let total: number;

  if (result.kind !== "damage") {
    const d20s = values[0] ?? [];
    if (dieIndex === 0 && die.sides === 20) {
      natural = result.mode === "adv"
        ? Math.max(...d20s)
        : result.mode === "dis"
          ? Math.min(...d20s)
          : d20s[0];
    }
    const diceTotal = values.reduce((sum, termValues, index) => {
      if (index === 0 && result.dice[index]?.sides === 20 && result.mode !== "normal") {
        return sum + (result.mode === "adv" ? Math.max(...termValues) : Math.min(...termValues));
      }
      return sum + termValues.reduce((termSum, value) => termSum + value, 0);
    }, 0);
    total = diceTotal + result.modifier;
  } else {
    total = Math.max(0, values.flat().reduce((sum, value) => sum + value, 0) + result.modifier);
  }

  return {
    ...result,
    values,
    ...(natural === undefined ? {} : { natural }),
    total,
    time: Date.now(),
  };
}

export function randomValues(dice: DiceTerm[]): number[][] {
  return dice.map((d) => {
    const buf = new Uint32Array(d.qty);
    crypto.getRandomValues(buf);
    return Array.from(buf, (n) => (n % d.sides) + 1);
  });
}

export const encodeRoll = (o: unknown) => encodeURIComponent(JSON.stringify(o));
