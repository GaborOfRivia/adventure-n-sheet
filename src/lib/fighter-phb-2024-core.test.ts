import { describe, expect, it } from "vitest";
import { CLASSES } from "@/lib/rules";

const fighter = CLASSES.find((entry) => entry.id === "fighter");

describe("PHB 2024 Fighter class progression", () => {
  it("contains the core Fighter features at the correct levels", () => {
    expect(fighter?.source).toBe("PHB2024");
    expect(fighter?.features.map(({ id, level }) => [id, level])).toEqual([
      ["fighting-style", 1],
      ["second-wind", 1],
      ["weapon-mastery", 1],
      ["action-surge", 2],
      ["tactical-mind", 2],
      ["fighter-subclass", 3],
      ["ability-score-improvement", 4],
      ["extra-attack", 5],
      ["tactical-shift", 5],
      ["indomitable", 9],
      ["tactical-master", 9],
      ["two-extra-attacks", 11],
      ["studied-attacks", 13],
      ["epic-boon", 19],
      ["three-extra-attacks", 20],
    ]);
    const asi = fighter?.features.find(({ id }) => id === "ability-score-improvement");
    expect(asi?.description).toContain("4., 6., 8., 12., 14. és 16.");
  });

  it("keeps the Fighter resource progressions PHB-aligned", () => {
    const secondWind = fighter?.features.find(({ id }) => id === "second-wind");
    expect(secondWind?.uses).toMatchObject({
      max: "2",
      recharge: "short",
      shortRestRecovery: 1,
      scaling: { classId: "fighter", values: [{ level: 4, value: "3" }, { level: 10, value: "4" }] },
    });

    const actionSurge = fighter?.features.find(({ id }) => id === "action-surge");
    expect(actionSurge?.uses).toMatchObject({
      max: "1",
      recharge: "short",
      scaling: { classId: "fighter", values: [{ level: 17, value: "2" }] },
    });

    const indomitable = fighter?.features.find(({ id }) => id === "indomitable");
    expect(indomitable?.uses).toMatchObject({
      max: "1",
      recharge: "long",
      scaling: { classId: "fighter", values: [{ level: 13, value: "2" }, { level: 17, value: "3" }] },
    });
  });
});
