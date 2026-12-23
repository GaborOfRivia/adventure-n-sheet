import { describe, expect, it, vi } from "vitest";
import type { OBR } from "./obr";
import { darknessVfxFrame, updateDarknessVfxFrame } from "./spell-visual-runtime";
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
