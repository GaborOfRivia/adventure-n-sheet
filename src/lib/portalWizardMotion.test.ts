import { describe, expect, it } from "vitest";
import { portalWizardMotion, wizardFacingPortal, WIZARD_ATTEMPT_SECONDS } from "./portalWizardMotion";

describe("Portal wizard pose and casting attempt", () => {
  it("faces from the wizard position toward the portal rather than the camera", () => {
    const x=-2.62,z=1.2;
    const yaw=wizardFacingPortal(x,z);
    const length=Math.hypot(x,z);
    expect(Math.sin(yaw)).toBeCloseTo(-x/length);
    expect(Math.cos(yaw)).toBeCloseTo(-z/length);
  });
  it("charges, casts and fizzles during each closed portal loop", () => {
    expect(portalWizardMotion(0,0).beam).toBe(0);
    expect(portalWizardMotion(1.48,0).charge).toBeGreaterThan(.9);
    expect(portalWizardMotion(1.85,0).beam).toBeGreaterThan(.5);
    expect(portalWizardMotion(2.18,0).impact).toBeGreaterThan(.9);
    expect(portalWizardMotion(3.2,0).impact).toBe(0);
    expect(portalWizardMotion(WIZARD_ATTEMPT_SECONDS+1.85,0).beam).toBeCloseTo(portalWizardMotion(1.85,0).beam);
  });
  it("cycles three distinct 4.5-second gestures with identical magic timing", () => {
    const base=portalWizardMotion(1.85,0);
    for(let i=1;i<=2;i++){
      const motion=portalWizardMotion(i*WIZARD_ATTEMPT_SECONDS+1.85,0);
      expect(motion.poseSeconds).toBeCloseTo(base.poseSeconds+i*WIZARD_ATTEMPT_SECONDS);
      expect(motion.charge).toBeCloseTo(base.charge);
      expect(motion.beam).toBeCloseTo(base.beam);
      expect(motion.impact).toBeCloseTo(base.impact);
    }
    expect(portalWizardMotion(3*WIZARD_ATTEMPT_SECONDS+1.85,0).poseSeconds).toBeCloseTo(base.poseSeconds);
  });
  it("keeps single-cycle custom models compatible", () => {
    expect(portalWizardMotion(5.5,0,false,1).poseSeconds).toBeCloseTo(1);
    expect(portalWizardMotion(10,0,false,2).poseSeconds).toBeCloseTo(1);
  });
  it("uses a deliberate held casting pose as the authenticated portal opens", () => {
    expect(portalWizardMotion(2,1).poseSeconds).toBeCloseTo(1.74);
    expect(portalWizardMotion(2,.5).beam).toBeGreaterThan(0);
  });
  it("keeps a still pose and disables effects when reduced motion is requested", () => {
    expect(portalWizardMotion(1.85,0,true)).toEqual({poseSeconds:.1,charge:0,flight:0,beam:0,impact:0});
    expect(portalWizardMotion(1.85,.5,true).beam).toBe(0);
  });
});
