import { describe, expect, it } from "vitest";
import {
  addActiveSpellEffect,
  advanceActiveSpellEffect,
  removeActiveSpellEffect,
  syncSpellDefenses,
  removeSpellDefenses,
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

describe("spell-granted active defenses", () => {
  it("adds poison resistance only when Protection from Poison targets this character", () => {
    const effect = { spellId: "protection-from-poison", name: "Védelem a méregtől", remainingSeconds: 3600 };
    expect(syncSpellDefenses([], effect)).toEqual([]);
    const active = syncSpellDefenses([], { ...effect, targetIsSelf: true });
    expect(active).toHaveLength(1);
    expect(active[0]).toMatchObject({ kind: "resistance", damageType: "poison", source: "spell", active: true });
  });

  it("requires a selected damage type for Protection from Energy", () => {
    const effect = { spellId: "protection-from-energy", name: "Védelem az energiától", remainingSeconds: 3600, targetIsSelf: true };
    expect(syncSpellDefenses([], effect)).toEqual([]);
    expect(syncSpellDefenses([], { ...effect, damageType: "fire" })[0]).toMatchObject({ damageType: "fire", sourceId: "protection-from-energy" });
  });

  it("adds all damage resistances for Warding Bond and Feign Death", () => {
    for (const spellId of ["warding-bond", "feign-death"]) {
      const result = syncSpellDefenses([], { spellId, name: spellId, remainingSeconds: 3600, targetIsSelf: true });
      expect(result).toHaveLength(13);
      expect(result.every((defense) => defense.kind === "resistance")).toBe(true);
    }
  });

  it("refreshes rather than stacks defenses and removes them when the spell ends", () => {
    const effect = { spellId: "protection-from-poison", name: "Védelem a méregtől", remainingSeconds: 3600, targetIsSelf: true };
    const first = syncSpellDefenses([], effect);
    const refreshed = syncSpellDefenses(first, { ...effect, remainingSeconds: 120 });
    expect(refreshed).toHaveLength(1);
    expect(refreshed[0]?.remainingSeconds).toBe(120);
    expect(removeSpellDefenses(refreshed, effect.spellId)).toEqual([]);
  });
});

  it("preserves self-targeting and selected damage type when a timed spell is refreshed", () => {
    const active = addActiveSpellEffect([], {
      spellId: "protection-from-energy",
      name: "Védelem az energiától",
      remainingSeconds: 1800,
      targetIsSelf: true,
      damageType: "cold",
    });
    const refreshed = addActiveSpellEffect(active, {
      spellId: "protection-from-energy",
      name: "Védelem az energiától",
      remainingSeconds: 3600,
    });
    expect(refreshed).toHaveLength(1);
    expect(refreshed[0]).toMatchObject({ targetIsSelf: true, damageType: "cold", remainingSeconds: 3600 });
  });
