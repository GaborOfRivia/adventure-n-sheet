import { describe, expect, it } from "vitest";
import { monkProgression, monkFocusSaveDC, monkUnarmoredAC } from "./monk";

describe("Monk PHB 2024 progression", () => {
  it("matches all twenty levels", () => {
    const dice = [6,6,6,6,8,8,8,8,8,8,10,10,10,10,10,10,12,12,12,12];
    const movement = [0,10,10,10,10,15,15,15,15,20,20,20,20,25,25,25,25,30,30,30];
    for (let level = 1; level <= 20; level++) {
      expect(monkProgression(level)).toEqual({focusPoints: level === 1 ? 0 : level, martialArtsDie: dice[level-1], unarmoredMovement: movement[level-1]});
    }
  });
  it("handles absent Monk levels", () => {
    expect(monkProgression(0)).toEqual({focusPoints:0,martialArtsDie:0,unarmoredMovement:0});
  });
  it("calculates defense and focus DC", () => {
    expect(monkUnarmoredAC(3, 2)).toBe(15);
    expect(monkFocusSaveDC(3, 2)).toBe(13);
  });
});
