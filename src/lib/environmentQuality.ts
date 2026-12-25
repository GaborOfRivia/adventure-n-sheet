export type EnvironmentQuality = "low" | "medium" | "high";
export type EnvironmentProfile = Readonly<{
  pixelRatioCap: number;
  shadowMapSize: number;
  shadows: boolean;
  postprocessing: boolean;
  ambientAnimation: boolean;
}>;
const profiles: Record<EnvironmentQuality, EnvironmentProfile> = {
  low: { pixelRatioCap: 1, shadowMapSize: 512, shadows: false, postprocessing: false, ambientAnimation: true },
  medium: { pixelRatioCap: 1.5, shadowMapSize: 1024, shadows: true, postprocessing: false, ambientAnimation: true },
  high: { pixelRatioCap: 2, shadowMapSize: 2048, shadows: true, postprocessing: true, ambientAnimation: true },
};
export function environmentProfile(quality: EnvironmentQuality, reducedMotion = false): EnvironmentProfile {
  return { ...profiles[quality], ambientAnimation: !reducedMotion };
}
export function initialEnvironmentQuality(coarsePointer: boolean): EnvironmentQuality {
  return coarsePointer ? "low" : "medium";
}
