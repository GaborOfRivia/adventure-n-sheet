import { describe, expect, it } from "vitest";
import {
  addActiveSpellEffect,
  advanceActiveSpellEffect,
  removeActiveSpellEffect,
  type ActiveSpellEffect,
} from "./spell-effects";

const bless: ActiveSpellEffect = {
  spellId: "bless",
  name: "Áldás",
  duration: "1 perc",
  remainingSeconds: 60,
};

describe("active timed spell effects", () => {
  it("tracks separate spells and refreshes an existing spell instead of stacking it", () => {
    const first = addActiveSpellEffect([], bless);
    const second = addActiveSpellEffect(first, { spellId: "aid", name: "Segítség", remainingSeconds: 28800 });
    const refreshed = addActiveSpellEffect(second, { ...bless, remainingSeconds: 120 });
    expect(refreshed).toHaveLength(2);
    expect(refreshed.find((effect) => effect.spellId === "bless")?.remainingSeconds).toBe(120);
  });

  it("advances only the selected effect and removes it when its duration expires", () => {
    const effects = [bless, { spellId: "aid", name: "Segítség", remainingSeconds: 3600 }];
    const advanced = advanceActiveSpellEffect(effects, "bless", 6);
    expect(advanced.find((effect) => effect.spellId === "bless")?.remainingSeconds).toBe(54);
    expect(advanced.find((effect) => effect.spellId === "aid")?.remainingSeconds).toBe(3600);
    expect(advanceActiveSpellEffect(advanced, "bless", 60).map((effect) => effect.spellId)).toEqual(["aid"]);
  });

  it("can end an effect manually", () => {
    expect(removeActiveSpellEffect([bless], "bless")).toEqual([]);
  });
});
