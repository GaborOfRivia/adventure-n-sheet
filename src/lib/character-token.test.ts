import { describe, expect, it, vi } from "vitest";
import { defaultCharacter, normalizeCharacter } from "./character";
import { SRD_CONTENT } from "./rules";
import { assignCharacterToken, linkedTokenForScene, resolveCharacterToken, unlinkCharacterToken } from "./character-token";
import type { OBR } from "./obr";

const token = { id: "token-a", name: "Kék sárkányszülött" };

function mapMock(sceneId: string, items: unknown[]) {
  return {
    scene: {
      isReady: vi.fn().mockResolvedValue(true),
      getId: vi.fn().mockResolvedValue(sceneId),
      items: { getItems: vi.fn().mockResolvedValue(items) },
    },
  } as unknown as OBR;
}

describe("character sheet linked Owlbear token", () => {
  it("persists its token and scene across character save normalization", () => {
    const assigned = assignCharacterToken(defaultCharacter(), token, "scene-1");
    const saved = normalizeCharacter(assigned, [SRD_CONTENT]);
    expect(saved?.linkedToken).toEqual({ ...token, sceneId: "scene-1" });
    expect(normalizeCharacter(saved, [SRD_CONTENT])?.linkedToken).toEqual({ ...token, sceneId: "scene-1" });
    expect(unlinkCharacterToken(assigned).linkedToken).toBeUndefined();
  });

  it("rejects malformed or legacy token assignments on import", () => {
    expect(normalizeCharacter({ ...defaultCharacter(), linkedToken: { id: "x", name: "X" } }, [SRD_CONTENT])?.linkedToken).toBeUndefined();
    expect(normalizeCharacter({ ...defaultCharacter(), linkedToken: { id: "", name: "X", sceneId: "s" } }, [SRD_CONTENT])?.linkedToken).toBeUndefined();
    expect(normalizeCharacter({ ...defaultCharacter(), linkedToken: { id: "x", name: "X", sceneId: "" } }, [SRD_CONTENT])?.linkedToken).toBeUndefined();
  });

  it("requires a real scene ID for assignment and rejects other scenes", () => {
    expect(() => assignCharacterToken(defaultCharacter(), token, "")).toThrow("térkép");
    const link = { ...token, sceneId: "scene-1" };
    expect(linkedTokenForScene(link, "scene-1")).toEqual(link);
    expect(linkedTokenForScene(link, "scene-2")).toBeNull();
  });

  it("validates the token still exists in its original scene without stale fallback", async () => {
    const link = { ...token, sceneId: "scene-1" };
    const valid = { ...token, type: "IMAGE", layer: "CHARACTER", visible: true };
    await expect(resolveCharacterToken(mapMock("scene-1", [valid]), link)).resolves.toEqual(token);
    await expect(resolveCharacterToken(mapMock("scene-2", [valid]), link)).rejects.toThrow("Másik térkép");
    await expect(resolveCharacterToken(mapMock("scene-1", []), link)).rejects.toThrow("nem található");
    await expect(resolveCharacterToken(mapMock("scene-1", [{ ...valid, layer: "PROP" }]), link)).rejects.toThrow("nem található");
    await expect(resolveCharacterToken(mapMock("scene-1", [{ ...valid, visible: false }]), link)).rejects.toThrow("nem található");
    await expect(resolveCharacterToken(mapMock("scene-1", [valid]), undefined)).rejects.toThrow("rendelj");
  });
});
