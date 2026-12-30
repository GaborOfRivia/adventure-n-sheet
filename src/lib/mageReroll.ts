import type { RollResult } from "./roller";

export function damageSelection(input: string, count: number, charisma: number) {
  const ids = input.trim().split(/[,\s]+/).map(Number);
  if (ids.length > Math.max(1, charisma) || new Set(ids).size !== ids.length ||
      ids.some(i => !Number.isInteger(i) || i < 1 || i > count)) return null;
  return ids.map(i => i - 1);
}

export async function empowerDamage(result: RollResult, charisma: number,
  choose: (message: string) => string | null, draw: (formula: string) => Promise<number[]>) {
  const dice = result.dice.flatMap(d => d.values.map(value => ({ sides: d.sides, value })));
  if (!dice.length) return result;
  const list = dice.map((d,i) => (i+1) + ". d" + d.sides + " → " + d.value).join("\n");
  const input = choose(result.label + " · " + result.total + "\n" + list +
    "\nAdd meg az újradobandó kockák sorszámát vesszővel elválasztva (legfeljebb " +
    Math.max(1,charisma) + "). Üresen hagyva marad az eredeti dobás.");
  if (!input?.trim()) return result;
  const ids = damageSelection(input, dice.length, charisma);
  if (!ids) {
    window.alert("Érvénytelen választás. Az eredeti dobás megmaradt, pontot nem költöttél.");
    return result;
  }
  const next = result.dice.map(d => ({...d, values: [...d.values]}));
  let total = result.total;
  for (const sides of new Set(ids.map(i => dice[i].sides))) {
    const group = ids.filter(i => dice[i].sides === sides);
    const values = await draw(group.length + "d" + sides);
    if (values.length !== group.length) return result;
    group.forEach((id,i) => {
      let index = id;
      for (const die of next) {
        if (index < die.values.length) {
          total += values[i] - die.values[index];
          die.values[index] = values[i];
          break;
        }
        index -= die.values.length;
      }
    });
  }
  return {...result, total, dice: next, label: result.label + " · Felerősített (" + result.total + " → " + total + ")"};
}
