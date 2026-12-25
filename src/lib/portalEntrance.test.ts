import { describe, expect, it } from "vitest";
import { portalPhase, nextWizardLine, WIZARD_LINES } from "./portalEntrance";
describe("portal entrance", () => {
  it("stays closed without authentication", () => {
    expect(portalPhase(false, false)).toBe("closed");
    expect(portalPhase(false, true)).toBe("closed");
  });
  it("opens only after authentication", () => {
    expect(portalPhase(true, false)).toBe("opening");
    expect(portalPhase(true, true)).toBe("room");
  });
  it("cycles wizard dialogue", () => {
    expect(nextWizardLine(0)).toBe(1);
    expect(nextWizardLine(WIZARD_LINES.length - 1)).toBe(0);
  });
});
