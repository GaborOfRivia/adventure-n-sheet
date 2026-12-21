import { describe, expect, it } from "vitest";
import {
  championHeroicRallyHealing,
  championSurvivorDeathSaveAdvantage,
  championSurvivorDeathSaveCountsAsTwenty,
} from "./champion-survivor";

describe("Champion Survivor · PHB 2024", () => {
  it("grants advantage on death saving throws only to level 18+ Champions", () => {
    expect(championSurvivorDeathSaveAdvantage(17, "champion")).toBe(false);
    expect(championSurvivorDeathSaveAdvantage(18, "champion")).toBe(true);
    expect(championSurvivorDeathSaveAdvantage(20, "battle-master")).toBe(false);
  });

  it("treats natural 18–20 on a Champion death save as rolling a 20", () => {
    expect(championSurvivorDeathSaveCountsAsTwenty(17, 18, "champion")).toBe(false);
    expect(championSurvivorDeathSaveCountsAsTwenty(18, 18, "champion")).toBe(true);
    expect(championSurvivorDeathSaveCountsAsTwenty(19, 18, "champion")).toBe(true);
    expect(championSurvivorDeathSaveCountsAsTwenty(20, 18, "champion")).toBe(true);
    expect(championSurvivorDeathSaveCountsAsTwenty(20, 20, "battle-master")).toBe(false);
  });

  it("heals a living Bloodied level 18+ Champion by 5 plus Constitution modifier", () => {
    expect(championHeroicRallyHealing(10, 30, 2, 18, "champion")).toBe(7);
    expect(championHeroicRallyHealing(15, 30, -2, 20, "champion")).toBe(3);
  });

  it("does not heal a non-Bloodied, unconscious-at-0-HP, or non-Champion character", () => {
    expect(championHeroicRallyHealing(16, 30, 2, 18, "champion")).toBe(0);
    expect(championHeroicRallyHealing(0, 30, 2, 18, "champion")).toBe(0);
    expect(championHeroicRallyHealing(5, 30, 2, 20, "psi-warrior")).toBe(0);
    expect(championHeroicRallyHealing(5, 30, 2, 17, "champion")).toBe(0);
  });
});
