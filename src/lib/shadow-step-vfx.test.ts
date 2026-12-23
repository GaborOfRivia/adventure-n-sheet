import { describe, expect, it } from "vitest";
import { NS } from "./obr";
import { isOwnedShadowStepVfxItem, shadowStepVfxFrame, SHADOW_STEP_VFX_DURATION_MS } from "./shadow-step-vfx";

describe("Árnylépés fekete köd animációja", () => {
  it("uses the agreed 1.8 s departure and arrival sequence", () => {
    expect(SHADOW_STEP_VFX_DURATION_MS).toBe(1800);
    expect(shadowStepVfxFrame(0).sourceOpacity).toBe(0);
    expect(shadowStepVfxFrame(650).sourceOpacity).toBeGreaterThan(0.7);
    expect(shadowStepVfxFrame(850).sourceOpacity).toBe(0);
    expect(shadowStepVfxFrame(850).destinationOpacity).toBeGreaterThan(0);
    expect(shadowStepVfxFrame(1100).destinationOpacity).toBeGreaterThan(0.4);
    expect(shadowStepVfxFrame(1800).destinationOpacity).toBe(0);
  });

  it("bounds invalid and out-of-range time values", () => {
    expect(shadowStepVfxFrame(-100)).toEqual(shadowStepVfxFrame(0));
    expect(shadowStepVfxFrame(Infinity)).toEqual(shadowStepVfxFrame(0));
    expect(shadowStepVfxFrame(5000)).toEqual(shadowStepVfxFrame(1800));
  });

  it("recognizes only its own cosmetic scene items", () => {
    const item = { type: "SHAPE", metadata: { [`${NS}/shadow-step-vfx-owner`]: "monk", [`${NS}/shadow-step-vfx-cast`]: "cast-1" } };
    expect(isOwnedShadowStepVfxItem(item, "cast-1", "monk")).toBe(true);
    expect(isOwnedShadowStepVfxItem(item, "cast-2", "monk")).toBe(false);
    expect(isOwnedShadowStepVfxItem(item, "cast-1", "other")).toBe(false);
    expect(isOwnedShadowStepVfxItem({ ...item, type: "IMAGE" }, "cast-1", "monk")).toBe(false);
  });
});
