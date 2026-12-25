import { describe, expect, it } from "vitest";
import { environmentProfile, initialEnvironmentQuality } from "./environmentQuality";
describe("environment quality", () => {
  it("defaults conservatively on touch devices", () => {
    expect(initialEnvironmentQuality(true)).toBe("low");
    expect(initialEnvironmentQuality(false)).toBe("medium");
  });
  it("scales rendering cost", () => {
    expect(environmentProfile("low").shadows).toBe(false);
    expect(environmentProfile("high").shadowMapSize).toBeGreaterThan(environmentProfile("medium").shadowMapSize);
    expect(environmentProfile("high").postprocessing).toBe(true);
  });
  it("respects reduced motion at every quality", () => {
    for (const quality of ["low", "medium", "high"] as const) {
      expect(environmentProfile(quality, true).ambientAnimation).toBe(false);
      expect(environmentProfile(quality).ambientAnimation).toBe(true);
    }
  });
});
