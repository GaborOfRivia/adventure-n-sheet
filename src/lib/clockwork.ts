import type { Character } from "./character";
import { mageLevel, points } from "./sorcerer";

export const clockLevel = (c: Character) =>
  c.subclasses?.sorcerer === "clockwork-sorcery" && mageLevel(c) >= 3 ? mageLevel(c) : 0;

export function clockIds(c: Character) {
  const n = clockLevel(c);
  return ["aid","alarm","lesser-restoration","protection-from-evil-and-good",
    "dispel-magic","protection-from-energy","freedom-of-movement","summon-construct",
    "greater-restoration","wall-of-force"].slice(0, !n ? 0 : n < 5 ? 4 : n < 7 ? 6 : n < 9 ? 8 : 10);
}

export type ClockMove = "balance" | "ward" | "trance" | "cavalcade" | "restoreTrance" | "restoreCavalcade";
export function clockMove(c: Character, move: ClockMove, cha: number, count = 0, target = ""): Character {
  const n = clockLevel(c);
  if (!n || c.hp.current <= 0) return c;
  const turn = c.turnActionUsage ?? {action:false, bonusAction:false, reaction:false};
  const spent = c.sorcerySpent ?? 0;
  switch (move) {
    case "balance":
      if (turn.reaction || (c.balanceSpent ?? 0) >= Math.max(1,cha)) return c;
      return {...c, balanceSpent:(c.balanceSpent ?? 0)+1, turnActionUsage:{...turn,reaction:true}};
    case "ward":
      if (n < 6 || turn.action || !Number.isInteger(count) || count < 1 || count > 5 || count > points(c)) return c;
      return {...c, orderWard:{target:target.trim().slice(0,80) || "Önmagam", dice:count},
        sorcerySpent:spent+count, turnActionUsage:{...turn,action:true}};
    case "trance":
      if (n < 14 || turn.bonusAction || c.tranceSpent) return c;
      return {...c,tranceSpent:true,orderRounds:10,turnActionUsage:{...turn,bonusAction:true}};
    case "cavalcade":
      if (n < 18 || turn.action || c.cavalcadeSpent) return c;
      return {...c,cavalcadeSpent:true,turnActionUsage:{...turn,action:true}};
    case "restoreTrance":
      return n >= 14 && c.tranceSpent && points(c)>=5 ? {...c,tranceSpent:false,sorcerySpent:spent+5} : c;
    case "restoreCavalcade":
      return n >= 18 && c.cavalcadeSpent && points(c)>=7 ? {...c,cavalcadeSpent:false,sorcerySpent:spent+7} : c;
  }
}

export function spendWard(c: Character, count: number): Character {
  const w = c.orderWard;
  if (clockLevel(c)<6 || !w || !Number.isInteger(count) || count<1 || count>w.dice) return c;
  return {...c, orderWard:count===w.dice ? undefined : {...w,dice:w.dice-count}};
}

export function tranceTotal(total:number, natural:number) {
  return total + Math.max(0,10-natural);
}
