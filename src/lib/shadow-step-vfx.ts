import type { OBR } from "./obr";
import { NS, getSceneIdentity } from "./obr";

/** Cosmetic, shared scene items. Never change the character's rules state here. */
export const SHADOW_STEP_VFX_OWNER_KEY = `${NS}/shadow-step-vfx-owner`;
export const SHADOW_STEP_VFX_CAST_KEY = `${NS}/shadow-step-vfx-cast`;
export const SHADOW_STEP_VFX_DURATION_MS = 1800;

export type ShadowStepVfxFrame = {
  sourceOpacity: number;
  destinationOpacity: number;
  sourceRotation: number;
  destinationRotation: number;
  sourceScale: number;
  destinationScale: number;
};

/** A 1.8 s departure/arrival sequence; values are bounded for SDK shape updates. */
export function shadowStepVfxFrame(elapsedMs: number): ShadowStepVfxFrame {
  const t = Math.max(0, Math.min(SHADOW_STEP_VFX_DURATION_MS, Number.isFinite(elapsedMs) ? elapsedMs : 0));
  const depart = Math.min(1, t / 650);
  const arrive = Math.max(0, Math.min(1, (t - 800) / 550));
  const fade = Math.max(0, Math.min(1, (t - 1300) / 500));
  return {
    sourceOpacity: t < 800 ? Math.min(0.82, depart * 0.82) : 0,
    destinationOpacity: t < 800 ? 0 : 0.82 * arrive * (1 - fade),
    sourceRotation: t * 0.34,
    destinationRotation: -t * 0.31,
    sourceScale: 0.76 + 0.24 * depart,
    destinationScale: 0.78 + 0.22 * arrive,
  };
}

export function isOwnedShadowStepVfxItem(item: {
  type: string;
  metadata: Record<string, unknown>;
}, castId: string, ownerId: string): boolean {
  return item.type === "SHAPE" && item.metadata?.[SHADOW_STEP_VFX_CAST_KEY] === castId &&
    item.metadata?.[SHADOW_STEP_VFX_OWNER_KEY] === ownerId;
}

export type ShadowStepVisualLocation = { x: number; y: number; width: number; height: number };
export type ShadowStepVisualOptions = {
  source: ShadowStepVisualLocation;
  destination: ShadowStepVisualLocation;
  sceneId: string;
  ownerId: string;
  reducedMotion: boolean;
};

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * The caller validates the movement before running this effect. Decorative
 * shapes are published as scene items, so other players see them too.
 * The token is moved only once, never shown flying between locations.
 * If animation APIs or scene access fail, preserve the normal teleport.
 */
export async function playShadowStepVfx(
  obr: OBR,
  tokenId: string,
  destinationPosition: { x: number; y: number },
  options: ShadowStepVisualOptions,
): Promise<void> {
  const { source, destination, sceneId, ownerId, reducedMotion } = options;
  const verifyScene = async () => await obr.scene.isReady() && await getSceneIdentity(obr) === sceneId;
  if (!await verifyScene()) throw new Error("A térkép megváltozott.");
  if (reducedMotion) {
    await obr.scene.items.updateItems([tokenId], items => {
      for (const item of items) if (item.id === tokenId && item.type === "IMAGE") item.position = { ...destinationPosition };
    });
    return;
  }
  const sdk = await import("@owlbear-rodeo/sdk");
  const castId = `shadow-step-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const makeCloud = (name: string, center: ShadowStepVisualLocation, phase: string) => {
    const diameter = Math.max(32, Math.max(center.width, center.height) * 1.22);
    return sdk.buildShape().name(name)
      .position({ x: center.x - diameter / 2, y: center.y - diameter / 2 })
      .width(diameter).height(diameter).shapeType("CIRCLE")
      .fillColor("#08080d").fillOpacity(0)
      .strokeColor("#242331").strokeOpacity(0).strokeWidth(Math.max(2, diameter / 24))
      .metadata({
        [SHADOW_STEP_VFX_OWNER_KEY]: ownerId,
        [SHADOW_STEP_VFX_CAST_KEY]: castId,
        [`${NS}/shadow-step-vfx-phase`]: phase,
      }).disableHit(true).build();
  };
  const departure = makeCloud("Árnylépés · örvénylő fekete köd", source, "departure");
  const arrival = makeCloud("Árnylépés · érkezési árnyékköd", destination, "arrival");
  const cloudIds = [departure.id, arrival.id];
  let cloudsPublished = false;
  let moved = false;
  let cloudIdsForCleanup: string[] = [];
  try {
    try {
      await obr.scene.items.addItems([departure, arrival]);
      cloudsPublished = true;
      cloudIdsForCleanup = cloudIds;
    } catch (error) {
      // Cosmetic creation failures must not block a valid teleport.
      console.warn("Árnylépés vizuális effektje nem hozható létre.", error);
    }
    const start = Date.now();
    const updateClouds = async (ms: number) => {
      if (!cloudsPublished || !await verifyScene()) return;
      const frame = shadowStepVfxFrame(ms);
      try {
        await obr.scene.items.updateItems(cloudIds, items => {
          for (const item of items) {
            if (!isOwnedShadowStepVfxItem(item, castId, ownerId) || item.type !== "SHAPE") continue;
            const sourceCloud = item.id === departure.id;
            const opacity = sourceCloud ? frame.sourceOpacity : frame.destinationOpacity;
            item.style.fillOpacity = opacity;
            item.style.strokeOpacity = opacity * 0.48;
            item.rotation = sourceCloud ? frame.sourceRotation : frame.destinationRotation;
          }
        });
      } catch (error) {
        console.warn("Árnylépés köd-animációja nem frissíthető.", error);
      }
    };
    await updateClouds(200);
    await delay(450);
    await updateClouds(650);
    if (!await verifyScene()) throw new Error("A térkép megváltozott.");
    await obr.scene.items.updateItems([tokenId], items => {
      for (const item of items) if (item.id === tokenId && item.type === "IMAGE") item.position = { ...destinationPosition };
    });
    moved = true;
    await updateClouds(820);
    await delay(280);
    await updateClouds(1100);
    await delay(250);
    await updateClouds(1350);
    await delay(Math.max(0, SHADOW_STEP_VFX_DURATION_MS - (Date.now() - start)));
    await updateClouds(SHADOW_STEP_VFX_DURATION_MS);
  } catch (error) {
    // When a cosmetic step fails before movement, ensure the teleport
    // remains functional if the original scene is still available.
    if (!moved && await verifyScene()) {
      await obr.scene.items.updateItems([tokenId], items => {
        for (const item of items) if (item.id === tokenId && item.type === "IMAGE") item.position = { ...destinationPosition };
      });
    } else if (!moved) {
      throw error;
    }
  } finally {
    if (cloudIdsForCleanup.length && await verifyScene()) {
      try {
        const existing = await obr.scene.items.getItems(cloudIds);
        const ownedIds = existing.filter(item => isOwnedShadowStepVfxItem(item, castId, ownerId)).map(item => item.id);
        if (ownedIds.length) await obr.scene.items.deleteItems(ownedIds);
      } catch (error) { console.warn("Árnylépés köd-eltávolítása sikertelen.", error); }
    }
  }
}
