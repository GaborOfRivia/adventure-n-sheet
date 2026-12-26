export const WIZARD_ATTEMPT_SECONDS = 4.5;
export const WIZARD_ATTEMPT_VARIANTS = 3;
export const WIZARD_ATTEMPT_MS = WIZARD_ATTEMPT_SECONDS * 1000;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => {
  const x = clamp01(value);
  return x*x*(3-2*x);
};

export function wizardFacingPortal(x: number, z: number) {
  // The GLB's authored forward direction is +Z.
  return Math.atan2(-x, -z);
}

export function portalWizardMotion(seconds: number, opening: number, reducedMotion = false, variantCount = WIZARD_ATTEMPT_VARIANTS) {
  if (reducedMotion) return { poseSeconds: 0.1, charge: 0, flight: 0, beam: 0, impact: 0 };
  const progress = clamp01(opening);
  const phase = ((seconds % WIZARD_ATTEMPT_SECONDS) + WIZARD_ATTEMPT_SECONDS) % WIZARD_ATTEMPT_SECONDS;
  // Three authored gestures share charge / flight / impact timing; a legacy one-cycle GLB stays compatible.
  const variants = Math.max(1, Math.min(WIZARD_ATTEMPT_VARIANTS, Math.floor(variantCount) || 1));
  const attempt = Math.floor(seconds / WIZARD_ATTEMPT_SECONDS);
  const variant = ((attempt % variants) + variants) % variants;
  // Authentication alone drives the energy surface. Before then, every spell fizzles.
  if (progress > 0) {
    return {
      poseSeconds: 0.68 + 1.06*smooth(progress),
      charge: smooth(progress),
      flight: clamp01((progress - 0.15)/0.55),
      beam: smooth((progress - 0.1)/0.12)*(1-smooth((progress - 0.68)/0.22)),
      impact: smooth((progress - .55)/.2)*(1-smooth((progress-.8)/.2)),
    };
  }
  return {
    poseSeconds: variant * WIZARD_ATTEMPT_SECONDS + phase,
    charge: smooth((phase-.62)/.85)*(1-smooth((phase-1.72)/.6)),
    flight: clamp01((phase-1.53)/.58),
    beam: smooth((phase-1.53)/.12)*(1-smooth((phase-2.03)/.21)),
    impact: smooth((phase-2.02)/.14)*(1-smooth((phase-2.20)/.38)),
  };
}
