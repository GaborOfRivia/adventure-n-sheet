import { describe, expect, it } from "vitest";
import { isPersistentSpellEffect, resolveSpellEffectStyle } from "./spell-visual-effects";

describe("shared cosmetic spell visual effects", () => {
  it("defines darkness as a persistent violet-black effect", () => {
    const effect = resolveSpellEffectStyle("darkness");
    expect(effect.color).toBe("#18142b");
    expect(effect.glowColor).toBe("#a18cff");
    expect(effect.animation).toBe("swirl");
    expect(isPersistentSpellEffect("darkness")).toBe(true);
  });

  it("keeps a visible static indicator without moving effects", () => {
    expect(resolveSpellEffectStyle("darkness", true, true).animation).toBe("none");
    const disabled = resolveSpellEffectStyle("darkness", false);
    expect(disabled.animation).toBe("none");
    expect(disabled.opacity).toBeLessThan(resolveSpellEffectStyle("darkness").opacity);
  });

  it("supports future single-shot healing, lightning, fire and teleport effects", () => {
    for (const kind of ["fire", "lightning", "healing", "shield", "shadow-step"] as const) {
      expect(isPersistentSpellEffect(kind)).toBe(false);
      expect(resolveSpellEffectStyle(kind).durationMs).toBeGreaterThan(0);
    }
  });

  it("returns independent style objects so consumer changes never alter defaults", () => {
    const original = resolveSpellEffectStyle("darkness");
    original.opacity = 0;
    expect(resolveSpellEffectStyle("darkness").opacity).toBeGreaterThan(0);
  });
});
