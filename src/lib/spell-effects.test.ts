import { describe, expect, it } from "vitest";
import {
  addActiveSpellEffect,
  advanceActiveSpellEffect,
  removeActiveSpellEffect,
  syncSpellDefenses,
  removeSpellDefenses,
  aidHitPointBonus,
  adjustAidHitPoints,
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

  it("adds all damage resistances for Warding Bond and all except psychic for Feign Death", () => {
    const wardingBond = syncSpellDefenses([], { spellId: "warding-bond", name: "Védelmező kötelék", remainingSeconds: 3600, targetIsSelf: true });
    expect(wardingBond).toHaveLength(13);
    expect(wardingBond.every((defense) => defense.kind === "resistance")).toBe(true);

    const feignDeath = syncSpellDefenses([], { spellId: "feign-death", name: "Tetszhalott", remainingSeconds: 3600, targetIsSelf: true });
    expect(feignDeath).toHaveLength(12);
    expect(feignDeath.every((defense) => defense.kind === "resistance")).toBe(true);
    expect(feignDeath.some((defense) => defense.damageType === "psychic")).toBe(false);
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


describe("Aura of Life spell defense", () => {
  it("automatically grants the caster necrotic resistance because the spell is self-centered", () => {
    const active = syncSpellDefenses([], {
      spellId: "aura-of-life",
      name: "Életerő aurája",
      remainingSeconds: 600,
    });
    expect(active).toHaveLength(1);
    expect(active[0]).toMatchObject({
      kind: "resistance",
      damageType: "necrotic",
      source: "spell",
      sourceId: "aura-of-life",
      active: true,
      remainingSeconds: 600,
    });
  });

  it("refreshes and removes Aura of Life resistance with the spell duration", () => {
    const first = syncSpellDefenses([], {
      spellId: "aura-of-life",
      name: "Életerő aurája",
      remainingSeconds: 600,
    });
    const refreshed = syncSpellDefenses(first, {
      spellId: "aura-of-life",
      name: "Életerő aurája",
      remainingSeconds: 300,
    });
    expect(refreshed).toHaveLength(1);
    expect(refreshed[0]?.remainingSeconds).toBe(300);
    expect(removeSpellDefenses(refreshed, "aura-of-life")).toEqual([]);
  });
});


describe("Aura of Purity spell defense", () => {
  it("automatically grants poison resistance because the aura is centered on the caster", () => {
    const active = syncSpellDefenses([], {
      spellId: "aura-of-purity",
      name: "Tisztaság aurája",
      remainingSeconds: 600,
    });
    expect(active).toHaveLength(1);
    expect(active[0]).toMatchObject({
      kind: "resistance",
      damageType: "poison",
      source: "spell",
      sourceId: "aura-of-purity",
      active: true,
      remainingSeconds: 600,
    });
  });

  it("refreshes and removes Aura of Purity poison resistance with concentration", () => {
    const first = syncSpellDefenses([], {
      spellId: "aura-of-purity",
      name: "Tisztaság aurája",
      remainingSeconds: 600,
    });
    const refreshed = syncSpellDefenses(first, {
      spellId: "aura-of-purity",
      name: "Tisztaság aurája",
      remainingSeconds: 300,
    });
    expect(refreshed).toHaveLength(1);
    expect(refreshed[0]?.remainingSeconds).toBe(300);
    expect(removeSpellDefenses(refreshed, "aura-of-purity")).toEqual([]);
  });
});

describe("Stoneskin spell defense", () => {
  it("grants bludgeoning, piercing, and slashing resistance only when self-targeted", () => {
    const effect = { spellId: "stoneskin", name: "Kőbőr", remainingSeconds: 3600 };
    expect(syncSpellDefenses([], effect)).toEqual([]);
    const active = syncSpellDefenses([], { ...effect, targetIsSelf: true });
    expect(active).toHaveLength(3);
    expect(active.map((defense) => defense.damageType).sort()).toEqual(["bludgeoning", "piercing", "slashing"]);
    expect(active.every((defense) => defense.kind === "resistance" && defense.sourceId === "stoneskin")).toBe(true);
  });

  it("refreshes rather than stacks and removes all Stoneskin defenses when concentration ends", () => {
    const first = syncSpellDefenses([], { spellId: "stoneskin", name: "Kőbőr", remainingSeconds: 3600, targetIsSelf: true });
    const refreshed = syncSpellDefenses(first, { spellId: "stoneskin", name: "Kőbőr", remainingSeconds: 1800, targetIsSelf: true });
    expect(refreshed).toHaveLength(3);
    expect(refreshed.every((defense) => defense.remainingSeconds === 1800)).toBe(true);
    expect(removeSpellDefenses(refreshed, "stoneskin")).toEqual([]);
  });
});


describe("Fire Shield spell defense", () => {
  it("grants the selected resistance only while the self-targeted shield is active", () => {
    const effect = { spellId: "fire-shield", name: "Tűzpajzs", remainingSeconds: 600, targetIsSelf: true };
    expect(syncSpellDefenses([], effect)).toEqual([]);
    const warmShield = syncSpellDefenses([], { ...effect, damageType: "cold" });
    expect(warmShield).toHaveLength(1);
    expect(warmShield[0]).toMatchObject({ kind: "resistance", damageType: "cold", sourceId: "fire-shield" });
    const chillShield = syncSpellDefenses([], { ...effect, damageType: "fire" });
    expect(chillShield).toHaveLength(1);
    expect(chillShield[0]).toMatchObject({ kind: "resistance", damageType: "fire", sourceId: "fire-shield" });
    expect(syncSpellDefenses([], { ...effect, targetIsSelf: false, damageType: "cold" })).toEqual([]);
  });

  it("refreshes the selected shield resistance and removes it when the effect ends", () => {
    const first = syncSpellDefenses([], { spellId: "fire-shield", name: "Tűzpajzs", remainingSeconds: 600, targetIsSelf: true, damageType: "cold" });
    const refreshed = syncSpellDefenses(first, { spellId: "fire-shield", name: "Tűzpajzs", remainingSeconds: 300, targetIsSelf: true, damageType: "fire" });
    expect(refreshed).toHaveLength(1);
    expect(refreshed[0]).toMatchObject({ damageType: "fire", remainingSeconds: 300 });
    expect(removeSpellDefenses(refreshed, "fire-shield")).toEqual([]);
  });
});


describe("Aid hit point increase", () => {
  it("adds 5 HP per slot level above 2, including the base slot", () => {
    expect(aidHitPointBonus(2)).toBe(5);
    expect(aidHitPointBonus(3)).toBe(10);
    expect(aidHitPointBonus(5)).toBe(20);
    expect(aidHitPointBonus(9)).toBe(40);
  });

  it("increases current and maximum HP, then reverses the exact bonus on expiry", () => {
    const original = { current: 12, max: 24, temp: 3 };
    const active = adjustAidHitPoints(original, aidHitPointBonus(4));
    expect(active).toEqual({ current: 27, max: 39, temp: 3 });
    expect(adjustAidHitPoints(active, -aidHitPointBonus(4))).toEqual(original);
  });

  it("adjusts only the difference when Aid is recast at another slot level", () => {
    const original = { current: 12, max: 24, temp: 0 };
    const first = adjustAidHitPoints(original, aidHitPointBonus(2));
    const recast = adjustAidHitPoints(first, aidHitPointBonus(5) - aidHitPointBonus(2));
    expect(recast).toEqual({ current: 32, max: 44, temp: 0 });
  });
});
