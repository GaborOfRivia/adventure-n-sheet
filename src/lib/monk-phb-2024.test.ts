import { describe, expect, it } from "vitest";
import { CLASSES, SRD_CONTENT, toClassDef } from "./rules";

describe("PHB 2024 Monk rules data", () => {
  const monk = SRD_CONTENT.classes.find(rule => rule.id === "monk");
  it("replaces the SRD Monk with the full 2024 progression", () => {
    expect(monk).toBeTruthy();
    expect(toClassDef(monk!).hitDie).toBe(8);
    expect(monk?.primaryAbilities).toEqual(["dex", "wis"]);
    expect(monk?.savingThrows).toEqual(["str", "dex"]);
    expect(CLASSES.some(rule => rule.id === "monk" && rule.features.some(feature => feature.id === "monks-focus" && feature.level === 2))).toBe(true);
    expect(monk?.features.find(feature => feature.id === "martial-arts")?.scaling?.values).toEqual([
      { level: 1, value: "1d6" }, { level: 5, value: "1d8" }, { level: 11, value: "1d10" }, { level: 17, value: "1d12" },
    ]);
  });
  it("registers exactly the four PHB 2024 Monk subclasses and their level milestones", () => {
    const subclasses = SRD_CONTENT.subclasses.filter(rule => rule.classId === "monk");
    expect(subclasses.map(rule => rule.id).sort()).toEqual([
      "warrior-of-elements", "warrior-of-mercy", "warrior-of-open-hand", "warrior-of-shadow",
    ]);
    for (const subclass of subclasses) {
      expect(subclass.selectionLevel).toBe(3);
      expect(subclass.features.map(feature => feature.level).sort((a,b) => a-b)).toEqual(subclass.id === "warrior-of-mercy" ? [3,3,3,6,11,17] : subclass.id === "warrior-of-elements" ? [3,3,6,11,17] : [3,6,11,17]);
    }
  });
  it("defines Monk focus as a short-rest resource scaling with Monk levels", () => {
    const focus = monk?.features.find(feature => feature.id === "monks-focus");
    expect(focus?.uses).toEqual({ max: "@class.monk.level", recharge: "short" });
    expect(focus?.effects.some(effect => effect.type === "grantResource")).toBe(false);
  });
});
