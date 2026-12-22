import { describe, expect, it } from "vitest";
import { defaultCharacter } from "./character";
import { adjustHitPoints } from "./adjust-hit-points";

function hero() {
  const character = defaultCharacter();
  character.hp = { current: 8, max: 20, temp: 4 };
  return character;
}

describe("Quick HP controls", () => {
  it("uses temporary HP first without mutating the preview source", () => {
    const current = hero();
    expect(adjustHitPoints(current, 20, "damage", 3).hp).toMatchObject({ current: 8, temp: 1 });
    expect(adjustHitPoints(current, 20, "damage", 7).hp).toMatchObject({ current: 5, temp: 0 });
    expect(current.hp).toMatchObject({ current: 8, temp: 4 });
  });

  it("caps healing without consuming temporary HP and clears death saves", () => {
    const current = hero();
    current.hp.current = 0;
    current.resources.deathSaves = { successes: 2, failures: 1 };
    const next = adjustHitPoints(current, 20, "healing", 30);
    expect(next.hp).toEqual({ current: 20, max: 20, temp: 4 });
    expect(next.resources.deathSaves).toEqual({ successes: 0, failures: 0 });
  });

  it("ends druid forms at zero HP", () => {
    const current = hero();
    current.druidStarryFormActive = true;
    const next = adjustHitPoints(current, 20, "damage", 12);
    expect(next.hp.current).toBe(0);
    expect(next.druidStarryFormActive).toBe(false);
  });

  it("uses the exact massive damage threshold after temporary HP", () => {
    expect(adjustHitPoints(hero(), 20, "damage", 31).resources.deathSaves?.instantDeath).not.toBe(true);
    expect(adjustHitPoints(hero(), 20, "damage", 32).resources.deathSaves?.instantDeath).toBe(true);
  });

  it.each([0, -1, 0.5, Infinity, NaN])("rejects invalid adjustment %s", amount => {
    const current = hero();
    expect(adjustHitPoints(current, 20, "damage", amount)).toBe(current);
    expect(adjustHitPoints(current, 20, "healing", amount)).toBe(current);
  });
});
