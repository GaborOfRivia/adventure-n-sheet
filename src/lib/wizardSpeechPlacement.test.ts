import { describe, expect, it } from "vitest";
import { placeWizardSpeech } from "./wizardSpeechPlacement";

describe("Wizard dialogue projection", () => {
  it("places the dialogue above the character's projected head", () => {
    expect(placeWizardSpeech(180,160,360,340,120,40)).toEqual({left:120,top:109,tailX:60});
  });
  it("clamps near the left edge while keeping the tail directed toward the wizard", () => {
    expect(placeWizardSpeech(35,150,360,340,180,52)).toEqual({left:8,top:87,tailX:27});
  });
  it("clamps near the right edge on a narrow phone", () => {
    const p=placeWizardSpeech(285,120,300,300,160,44)!;
    expect(p.left+p.tailX).toBe(281);
    expect(p.left+160).toBeLessThanOrEqual(292);
    expect(p.top+44).toBeLessThan(120);
  });
  it("keeps a long speech readable at the top of the scene", () => {
    expect(placeWizardSpeech(60,40,300,280,190,70)?.top).toBe(8);
  });
  it("hides the dialogue if the head leaves the camera frame", () => {
    expect(placeWizardSpeech(-20,100,300,300,120,40)).toBeUndefined();
    expect(placeWizardSpeech(100,400,300,300,120,40)).toBeUndefined();
    expect(placeWizardSpeech(NaN,100,300,300,120,40)).toBeUndefined();
  });
});
