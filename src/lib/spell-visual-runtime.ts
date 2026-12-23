import type { OBR } from "./obr";
import { NS } from "./obr";
import { resolveSpellEffectStyle } from "./spell-visual-effects";

export const DARKNESS_VFX_KEY = `${NS}/shadow-darkness-vfx`;

/** Passive, cosmetic updates of an existing Shadow Arts sphere. No extra scene items are created. */
export function darknessVfxFrame(elapsedMs: number, enabled = true, reducedMotion = false): { fillOpacity: number; strokeOpacity: number; strokeWidth: number } {
  const style = resolveSpellEffectStyle("darkness", enabled, reducedMotion);
  if (style.animation === "none" || !Number.isFinite(elapsedMs)) {
    return { fillOpacity: style.opacity, strokeOpacity: 0.8, strokeWidth: 3 };
  }
  const phase = (elapsedMs % 3600) / 3600 * Math.PI * 2;
  return {
    fillOpacity: style.opacity * (0.91 + 0.09 * Math.sin(phase)),
    strokeOpacity: 0.67 + 0.25 * Math.sin(phase + Math.PI / 3),
    strokeWidth: 2.5 + 0.8 * (0.5 + 0.5 * Math.sin(phase + Math.PI)),
  };
}

export type DarknessVisualTarget = {
  markerId: string;
  sceneId: string;
  ownerId: string;
};

/** Recheck scene and marker metadata on every update to avoid touching other people's drawings. */
export async function updateDarknessVfxFrame(
  obr: OBR,
  target: DarknessVisualTarget,
  elapsedMs: number,
  enabled: boolean,
  reducedMotion: boolean,
): Promise<boolean> {
  if (!target.markerId || !target.ownerId || !target.sceneId ||
      !await obr.scene.isReady() || await obr.scene.getId() !== target.sceneId) return false;
  const item = (await obr.scene.items.getItems([target.markerId]))[0];
  if (!item || item.type !== "SHAPE" ||
      item.metadata?.[`${NS}/shadow-darkness-owner`] !== target.ownerId) return false;
  const frame = darknessVfxFrame(elapsedMs, enabled, reducedMotion);
  await obr.scene.items.updateItems([target.markerId], items => {
    for (const shape of items) {
      if (shape.id !== target.markerId || shape.type !== "SHAPE" ||
          shape.metadata?.[`${NS}/shadow-darkness-owner`] !== target.ownerId) continue;
      shape.style.fillOpacity = frame.fillOpacity;
      shape.style.strokeOpacity = frame.strokeOpacity;
      shape.style.strokeWidth = frame.strokeWidth;
    }
  });
  return true;
}
