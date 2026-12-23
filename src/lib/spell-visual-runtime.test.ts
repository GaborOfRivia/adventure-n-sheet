import { describe, expect, it, vi } from "vitest";
import type { OBR } from "./obr";
import { darknessVfxFrame, isOwnedDarknessVfxItem, updateDarknessVfxFrame } from "./spell-visual-runtime";
import { NS } from "./obr";

describe("Darkness cosmetic animation", () => {
  it("uses a bounded pulse with a static reduced-motion option", () => {
    const initial = darknessVfxFrame(0);
    const later = darknessVfxFrame(900);
    expect(initial.fillOpacity).toBeGreaterThan(0);
    expect(initial.fillOpacity).toBeLessThan(1);
    expect(later.fillOpacity).toBeGreaterThan(0);
    expect(later.fillOpacity).toBeLessThan(1);
    expect(initial.strokeOpacity).not.toBe(later.strokeOpacity);
    expect(darknessVfxFrame(900, true, true)).toEqual(darknessVfxFrame(0, true, true));
    expect(darknessVfxFrame(900, false)).toEqual(darknessVfxFrame(0, false));
  });

  function mockScene(owner = "caster", sceneId = "scene-a") {
    const item = {
      id: "sphere", type: "SHAPE",
      metadata: { [`${NS}/shadow-darkness-owner`]: owner },
      style: { fillOpacity: 0.6, strokeOpacity: 0.8, strokeWidth: 3 },
    };
    const updateItems = vi.fn(async (_ids: string[], callback: (items: typeof item[]) => void) => callback([item]));
    const obr = {
      scene: {
        isReady: vi.fn().mockResolvedValue(true),
        getId: vi.fn().mockResolvedValue(sceneId),
        items: { getItems: vi.fn().mockResolvedValue([item]), updateItems },
      },
    } as unknown as OBR;
    return { obr, item, updateItems };
  }

  it("updates only an owned shape on the correct scene", async () => {
    const scene = mockScene();
    await expect(updateDarknessVfxFrame(scene.obr, { markerId: "sphere", sceneId: "scene-a", ownerId: "caster" }, 500, true, false)).resolves.toBe(true);
    expect(scene.updateItems).toHaveBeenCalledTimes(1);
    expect(scene.item.style.strokeWidth).not.toBe(3);
  });

  it("ignores another caster, another map, or an absent marker", async () => {
    const scene = mockScene("someone-else");
    expect(await updateDarknessVfxFrame(scene.obr, { markerId: "sphere", sceneId: "scene-a", ownerId: "caster" }, 500, true, false)).toBe(false);
    expect(await updateDarknessVfxFrame(scene.obr, { markerId: "sphere", sceneId: "scene-b", ownerId: "someone-else" }, 500, true, false)).toBe(false);
    expect(await updateDarknessVfxFrame(scene.obr, { markerId: "", sceneId: "scene-a", ownerId: "someone-else" }, 500, true, false)).toBe(false);
    expect(scene.updateItems).not.toHaveBeenCalled();
  });
});

describe("Sötétség díszgyűrűk", () => {
  const target = { markerId: "sphere", sceneId: "scene-a", ownerId: "caster" };
  it("only identifies the caster's own marker or associated decoration", () => {
    const marker = { id: "sphere", type: "SHAPE", metadata: { [`${NS}/shadow-darkness-owner`]: "caster" } };
    const ring = { id: "ring-a", type: "SHAPE", metadata: { [`${NS}/shadow-darkness-owner`]: "caster", [`${NS}/shadow-vfx-parent`]: "sphere" } };
    expect(isOwnedDarknessVfxItem(marker, target)).toBe(true);
    expect(isOwnedDarknessVfxItem(ring, target)).toBe(true);
    expect(isOwnedDarknessVfxItem({ ...ring, metadata: { ...ring.metadata, [`${NS}/shadow-darkness-owner`]: "other" } }, target)).toBe(false);
    expect(isOwnedDarknessVfxItem({ ...ring, type: "IMAGE" }, target)).toBe(false);
    expect(isOwnedDarknessVfxItem({ ...ring, metadata: { ...ring.metadata, [`${NS}/shadow-vfx-parent`]: "elsewhere" } }, target)).toBe(false);
  });

  it("rotates decorative rings and keeps them hidden when motion is reduced", () => {
    const a = darknessVfxFrame(0);
    const b = darknessVfxFrame(500);
    expect(a.ringARotation).not.toBe(b.ringARotation);
    expect(a.ringBRotation).not.toBe(b.ringBRotation);
    const reduced = darknessVfxFrame(500, true, true);
    expect(reduced.ringAOpacity).toBe(0);
    expect(reduced.ringBOpacity).toBe(0);
    expect(darknessVfxFrame(500, false).ringAOpacity).toBe(0);
  });
});
