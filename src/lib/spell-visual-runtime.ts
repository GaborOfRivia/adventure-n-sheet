import type { OBR } from "./obr";
import { NS, getSceneIdentity } from "./obr";
import { resolveSpellEffectStyle } from "./spell-visual-effects";

export type DarknessVisualTarget = {
  markerId: string;
  sceneId: string;
  ownerId: string;
};

/** Cosmetic visual rings are associated with the existing rules marker. */
export const SHADOW_VFX_PARENT_KEY = `${NS}/shadow-vfx-parent`;
export const SHADOW_VFX_OWNER_KEY = `${NS}/shadow-darkness-owner`;

export function darknessVfxFrame(elapsedMs: number, enabled = true, reducedMotion = false): {
  fillOpacity: number;
  strokeOpacity: number;
  strokeWidth: number;
  ringAOpacity: number;
  ringBOpacity: number;
  ringARotation: number;
  ringBRotation: number;
} {
  const style = resolveSpellEffectStyle("darkness", enabled, reducedMotion);
  if (style.animation === "none" || !Number.isFinite(elapsedMs)) {
    return { fillOpacity: style.opacity, strokeOpacity: 0.8, strokeWidth: 3, ringAOpacity: 0, ringBOpacity: 0, ringARotation: 0, ringBRotation: 0 };
  }
  const phase = ((elapsedMs % 8000) + 8000) % 8000 / 8000 * Math.PI * 2;
  return {
    fillOpacity: style.opacity * (0.91 + 0.09 * Math.sin(phase)),
    strokeOpacity: 0.67 + 0.25 * Math.sin(phase + Math.PI / 3),
    strokeWidth: 2.5 + 0.8 * (0.5 + 0.5 * Math.sin(phase + Math.PI)),
    ringAOpacity: 0.28 + 0.18 * Math.sin(phase),
    ringBOpacity: 0.25 + 0.18 * Math.sin(phase + Math.PI),
    ringARotation: (elapsedMs / 8000 * 360) % 360,
    ringBRotation: (360 - (elapsedMs / 11000 * 360) % 360) % 360,
  };
}

export function isOwnedDarknessVfxItem(item: {
  id: string;
  type: string;
  metadata: Record<string, unknown>;
}, target: DarknessVisualTarget): boolean {
  return item.type === "SHAPE" && item.metadata?.[SHADOW_VFX_OWNER_KEY] === target.ownerId &&
    (item.id === target.markerId || item.metadata?.[SHADOW_VFX_PARENT_KEY] === target.markerId);
}

/** Update only a confirmed caster-owned marker and its optional visual rings. */
export async function updateDarknessVfxFrame(
  obr: OBR,
  target: DarknessVisualTarget,
  elapsedMs: number,
  enabled: boolean,
  reducedMotion: boolean,
): Promise<boolean> {
  if (!target.markerId || !target.ownerId || !target.sceneId ||
      !await obr.scene.isReady() || await getSceneIdentity(obr) !== target.sceneId) return false;

  const items = await obr.scene.items.getItems();
  const marker = items.find(item => item.id === target.markerId);
  if (!marker || !isOwnedDarknessVfxItem(marker, target)) return false;
  const rings = items.filter(item => item.metadata?.[SHADOW_VFX_PARENT_KEY] === target.markerId &&
    isOwnedDarknessVfxItem(item, target));
  const frame = darknessVfxFrame(elapsedMs, enabled, reducedMotion);
  const allIds = [target.markerId, ...rings.map(item => item.id)];
  await obr.scene.items.updateItems(allIds, updatedItems => {
    for (const shape of updatedItems) {
      if (!isOwnedDarknessVfxItem(shape, target) || shape.type !== "SHAPE") continue;
      if (shape.id === target.markerId) {
        shape.style.fillOpacity = frame.fillOpacity;
        shape.style.strokeOpacity = frame.strokeOpacity;
        shape.style.strokeWidth = frame.strokeWidth;
      } else {
        const isFirst = shape.metadata?.[`${NS}/shadow-vfx-ring`] === "a";
        shape.style.fillOpacity = 0;
        shape.style.strokeOpacity = enabled && !reducedMotion ? (isFirst ? frame.ringAOpacity : frame.ringBOpacity) : 0;
        shape.rotation = enabled && !reducedMotion ? (isFirst ? frame.ringARotation : frame.ringBRotation) : 0;
      }
    }
  });
  return true;
}

/**
 * Decorative rings are optional. If Owlbear does not support creating them,
 * spell casting should still succeed with the basic area marker.
 */
export async function createDarknessVfxRings(
  obr: OBR,
  target: DarknessVisualTarget,
): Promise<void> {
  if (!await obr.scene.isReady() || await getSceneIdentity(obr) !== target.sceneId) return;
  const sdk = await import("@owlbear-rodeo/sdk");
  const marker = (await obr.scene.items.getItems([target.markerId]))[0];
  if (!marker || marker.type !== "SHAPE" || !isOwnedDarknessVfxItem(marker, target)) return;
  const existing = await obr.scene.items.getItems();
  const ownedRings = existing.filter(item => item.type === "SHAPE" &&
    item.metadata?.[SHADOW_VFX_PARENT_KEY] === target.markerId &&
    item.metadata?.[SHADOW_VFX_OWNER_KEY] === target.ownerId);
  const existingNames = new Set(ownedRings.map(item => item.metadata?.[`${NS}/shadow-vfx-ring`]));
  if (existingNames.has("a") && existingNames.has("b")) return;
  const makeRing = (ring: "a" | "b") => {
    const fraction = ring === "a" ? 0.68 : 0.86;
    const width = marker.width * fraction;
    const height = marker.height * fraction;
    return sdk.buildShape()
      .name(ring === "a" ? "Sötétség · belső energiaörvény" : "Sötétség · külső energiaörvény")
      .position({ x: marker.position.x + (marker.width - width) / 2, y: marker.position.y + (marker.height - height) / 2 })
      .width(width).height(height)
      .shapeType("CIRCLE")
      .fillColor("#18142b").fillOpacity(0)
      .strokeColor(ring === "a" ? "#a18cff" : "#6f5c99")
      .strokeOpacity(0).strokeWidth(ring === "a" ? 3 : 2)
      .metadata({
        [SHADOW_VFX_OWNER_KEY]: target.ownerId,
        [SHADOW_VFX_PARENT_KEY]: target.markerId,
        [`${NS}/shadow-vfx-ring`]: ring,
      })
      .disableHit(true).build();
  };
  const missing = (["a", "b"] as const).filter(ring => !existingNames.has(ring)).map(makeRing);
  if (missing.length) await obr.scene.items.addItems(missing);
}

/** Remove cosmetic rings first, then the owned rules marker. The final marker
 * removal is independent from decorative cleanup failures. A later call can
 * safely retry orphaned rings, including after returning to the original scene. */
export async function removeOwnedDarknessEffect(
  obr: OBR,
  target: DarknessVisualTarget,
): Promise<{ removedMarker: boolean; removedRings: number }> {
  if (!target.markerId || !target.ownerId || !target.sceneId ||
      !await obr.scene.isReady() || await getSceneIdentity(obr) !== target.sceneId) {
    return { removedMarker: false, removedRings: 0 };
  }
  const items = await obr.scene.items.getItems();
  const marker = items.find(item => item.id === target.markerId);
  // Only an authenticated, owned parent marker authorizes deletion.
  if (marker && !isOwnedDarknessVfxItem(marker, target)) {
    return { removedMarker: false, removedRings: 0 };
  }
  const rings = items.filter(item => item.id !== target.markerId &&
    item.metadata?.[SHADOW_VFX_PARENT_KEY] === target.markerId &&
    isOwnedDarknessVfxItem(item, target));
  if (rings.length) await obr.scene.items.deleteItems(rings.map(item => item.id));
  if (marker) await obr.scene.items.deleteItems([marker.id]);
  return { removedMarker: !!marker, removedRings: rings.length };
}

/** Remove only the decorative rings of the caster's own darkness sphere. */
export async function removeDarknessVfxRings(obr: OBR, target: DarknessVisualTarget): Promise<void> {
  if (!target.markerId || !target.ownerId || !target.sceneId ||
      !await obr.scene.isReady() || await getSceneIdentity(obr) !== target.sceneId) return;
  const items = await obr.scene.items.getItems();
  const marker = items.find(item => item.id === target.markerId);
  if (!marker || !isOwnedDarknessVfxItem(marker, target)) return;
  const rings = items.filter(item => item.id !== target.markerId &&
    item.metadata?.[SHADOW_VFX_PARENT_KEY] === target.markerId &&
    isOwnedDarknessVfxItem(item, target));
  if (rings.length) await obr.scene.items.deleteItems(rings.map(item => item.id));
}
