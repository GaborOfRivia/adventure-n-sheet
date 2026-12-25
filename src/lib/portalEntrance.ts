export type PortalPhase = "closed" | "opening" | "room";
export const WIZARD_LINES = ["Mellon!", "Alakazam!", "Szezám, tárulj!", "Abrakadabra!", "Hókuszpókusz!", "Pedig tegnap még működött…", "Dobnom kellett volna egy Arkána-próbát.", "Lehet, hogy elfogytak a varázshelyeim."] as const;
export function portalPhase(authenticated: boolean, reducedMotion: boolean): PortalPhase {
  return !authenticated ? "closed" : reducedMotion ? "room" : "opening";
}
export function nextWizardLine(index: number): number {
  return (index + 1) % WIZARD_LINES.length;
}
