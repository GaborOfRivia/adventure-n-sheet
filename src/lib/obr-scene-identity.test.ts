import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { webcrypto } from "node:crypto";
import { getSceneIdentity, SCENE_ID_KEY, type OBR } from "./obr";

function sdk31(canWrite = true) {
  let metadata: Record<string, unknown> = { "other-extension/key": true };
  let onReady: (ready: boolean) => void = () => {};
  const scene = {
    isReady: vi.fn().mockResolvedValue(true),
    getMetadata: vi.fn(async () => ({ ...metadata })),
    setMetadata: vi.fn(async (update: Record<string, unknown>) => {
      if (!canWrite) throw new Error("Permission denied");
      metadata = { ...metadata, ...update };
    }),
    onReadyChange: vi.fn((callback: (ready: boolean) => void) => { onReady = callback; return () => {}; }),
  };
  return {
    obr: { scene } as unknown as OBR,
    scene,
    changeScene(nextMetadata: Record<string, unknown> = {}) {
      onReady(false);
      metadata = nextMetadata;
      onReady(true);
    },
  };
}

describe("scene identity using the real SDK 3.1 API shape", () => {
  beforeEach(() => vi.stubGlobal("crypto", webcrypto));
  afterEach(() => vi.unstubAllGlobals());
  it("works without scene.getId and persists a namespaced ID without replacing unrelated metadata", async () => {
    const { obr, scene, changeScene } = sdk31();
    const [id, same] = await Promise.all([getSceneIdentity(obr), getSceneIdentity(obr)]);
    expect(id).toBeTruthy();
    expect(same).toBe(id);
    expect(scene.setMetadata).toHaveBeenCalledTimes(1);
    expect(await scene.getMetadata()).toEqual({ "other-extension/key": true, [SCENE_ID_KEY]: id });
    changeScene({ [SCENE_ID_KEY]: "different" });
    expect(await getSceneIdentity(obr)).toBe("different");
    changeScene({ [SCENE_ID_KEY]: id });
    expect(await getSceneIdentity(obr)).toBe(id);
  });

  it("uses a stable loaded-scene identity if metadata writes are forbidden", async () => {
    const { obr, scene, changeScene } = sdk31(false);
    const id = await getSceneIdentity(obr);
    expect(await getSceneIdentity(obr)).toBe(id);
    expect(scene.setMetadata).toHaveBeenCalledTimes(1);
    changeScene();
    expect(await getSceneIdentity(obr)).not.toBe(id);
  });

  it("rejects when there is no active scene", async () => {
    const { obr, scene } = sdk31();
    scene.isReady.mockResolvedValue(false);
    await expect(getSceneIdentity(obr)).rejects.toThrow("Nincs aktív térkép");
  });
});
