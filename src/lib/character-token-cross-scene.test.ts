import { describe, expect, it, vi } from "vitest";
import { webcrypto } from "node:crypto";
import { defaultCharacter, normalizeCharacter } from "./character";
import { SRD_CONTENT } from "./rules";
import {
  CHARACTER_TOKEN_KEY, assignCharacterToken, assignCharacterTokenOnMap, findAssignedCharacterTokens,
  findCharacterTokenMatches, listAssignableCharacterTokens, resolveCharacterToken, unlinkCharacterTokenOnMap,
} from "./character-token";
import { SCENE_ID_KEY, type OBR } from "./obr";

const characterId = "11111111-2222-4333-8444-555555555555";
const token = { id: "token-a", name: "Kék sárkányszülött" };
const valid = (id: string, marker: unknown = characterId) => ({
  id, name: "Kék sárkányszülött", type: "IMAGE", layer: "CHARACTER", visible: true,
  metadata: marker === null ? {} : { [CHARACTER_TOKEN_KEY]: marker },
});

function mapMock(sceneId: string, items: ReturnType<typeof valid>[]) {
  const snapshot = items.map(item => ({ ...item, metadata: { ...item.metadata } }));
  return {
    scene: {
      isReady: vi.fn().mockResolvedValue(true),
      getId: vi.fn().mockResolvedValue(sceneId),
      items: {
        getItems: vi.fn().mockImplementation(async (ids?: string[]) => ids ? snapshot.filter(i => ids.includes(i.id)) : snapshot),
        updateItems: vi.fn().mockImplementation(async (ids: string[], update: (items: typeof snapshot) => void) => {
          update(snapshot.filter(i => ids.includes(i.id)));
        }),
      },
    },
  } as unknown as OBR;
}

describe("character metadata linking across Owlbear scenes", () => {
  it("writes the persistent character ID into token metadata and character data", async () => {
    const obr = mapMock("map-one", [valid("token-a", null)]);
    const character = await assignCharacterTokenOnMap(obr, defaultCharacter(), token, characterId);
    expect(character.linkedToken).toEqual({ ...token, sceneId: "map-one", characterId });
    expect(normalizeCharacter(character, [SRD_CONTENT])?.linkedToken).toEqual(character.linkedToken);
    expect(await obr.scene.items.getItems(["token-a"])).toEqual([
      expect.objectContaining({ metadata: { [CHARACTER_TOKEN_KEY]: characterId } }),
    ]);
  });

  it("assigns successfully with SDK 3.1, which has no scene.getId method", async () => {
    const mock = mapMock("map-one", [valid("token-a", null)]);
    const obr = { scene: {
      isReady: mock.scene.isReady,
      items: mock.scene.items,
      getMetadata: vi.fn().mockResolvedValue({ [SCENE_ID_KEY]: "map-one" }),
      setMetadata: vi.fn(),
      onReadyChange: vi.fn(() => () => {}),
    } } as unknown as OBR;
    vi.stubGlobal("crypto", webcrypto);
    try {
      const next = await assignCharacterTokenOnMap(obr, defaultCharacter(), token, characterId);
      expect(next.linkedToken).toEqual({ ...token, sceneId: "map-one", characterId });
      await expect(resolveCharacterToken(obr, next.linkedToken)).resolves.toEqual(token);
    } finally { vi.unstubAllGlobals(); }
  });

  it("lists only visible, unclaimed or own character tokens for explicit mobile selection", async () => {
    const obr = mapMock("map-one", [valid("free", null), valid("own"), valid("other", "other-character"),
      { ...valid("hidden", null), visible: false }, { ...valid("prop", null), layer: "PROP" }]);
    expect((await listAssignableCharacterTokens(obr, undefined)).tokens.map(t => t.id)).toEqual(["free"]);
    expect((await listAssignableCharacterTokens(obr, { ...token, sceneId: "map-one", characterId })).tokens.map(t => t.id)).toEqual(["free", "own"]);
  });

  it("rejects a stale picker after a scene change before updating metadata", async () => {
    const obr = mapMock("map-two", [valid("token-a", null)]);
    await expect(assignCharacterTokenOnMap(obr, defaultCharacter(), token, characterId, "map-one")).rejects.toThrow("térkép megváltozott");
    expect(obr.scene.items.updateItems).not.toHaveBeenCalled();
  });

  it("does not claim success when Owlbear silently ignores a token update", async () => {
    const obr = mapMock("map-one", [valid("token-a", null)]);
    vi.mocked(obr.scene.items.updateItems).mockResolvedValue(undefined);
    await expect(assignCharacterTokenOnMap(obr, defaultCharacter(), token, characterId)).rejects.toThrow("nem mentette");
  });

  it("finds copied tokens on other scenes when metadata survives copying", async () => {
    const linked = { ...token, sceneId: "map-one", characterId };
    const obr = mapMock("map-two", [valid("copied-token"), valid("other", "other-character")]);
    await expect(resolveCharacterToken(obr, linked)).resolves.toEqual({ id: "copied-token", name: token.name });
    await expect(findAssignedCharacterTokens(obr, linked)).resolves.toHaveLength(1);
  });

  it("never guesses among matching copies or wrongly matches by name", async () => {
    const obr = mapMock("map-two", [valid("copy-a"), valid("copy-b"), valid("same-name", null)]);
    const linked = { ...token, sceneId: "map-one", characterId };
    await expect(resolveCharacterToken(obr, linked)).rejects.toThrow("Több token");
    await expect(resolveCharacterToken(obr, linked, "copy-b")).resolves.toEqual({ id: "copy-b", name: token.name });
    await expect(resolveCharacterToken(obr, linked, "not-a-token")).rejects.toThrow("Több token");
    expect(findCharacterTokenMatches([valid("same-name", null)], characterId)).toHaveLength(0);
  });

  it("does not claim to find copied tokens without their marker", async () => {
    const obr = mapMock("map-two", [valid("same-name", null)]);
    const linked = { ...token, sceneId: "map-one", characterId };
    await expect(resolveCharacterToken(obr, linked)).rejects.toThrow("nem található");
  });

  it("does not allow stealing an existing token assigned to another character", async () => {
    const obr = mapMock("map-one", [valid("token-a", "another-character")]);
    await expect(assignCharacterTokenOnMap(obr, defaultCharacter(), token, characterId)).rejects.toThrow("másik karakter");
  });

  it("removes own current token marker when unlinking", async () => {
    const obr = mapMock("map-one", [valid("token-a")]);
    await unlinkCharacterTokenOnMap(obr, { ...token, sceneId: "map-one", characterId });
    const [item] = await obr.scene.items.getItems(["token-a"]);
    expect(item.metadata?.[CHARACTER_TOKEN_KEY]).toBeUndefined();
  });

  it("retains pre-existing scene-only link compatibility", async () => {
    const obr = mapMock("map-one", [valid("token-a", null)]);
    await expect(resolveCharacterToken(obr, { ...token, sceneId: "map-one" })).resolves.toEqual(token);
  });
  it("replacing a token on the same scene clears the old marker", async () => {
    const obr = mapMock("map-one", [valid("token-a"), valid("replacement", null)]);
    const old = assignCharacterToken(defaultCharacter(), token, "map-one", characterId);
    const next = await assignCharacterTokenOnMap(obr, old, { id: "replacement", name: "Új token" }, characterId);
    expect(next.linkedToken).toEqual({ id: "replacement", name: "Új token", sceneId: "map-one", characterId });
    const items = await obr.scene.items.getItems();
    expect(items.find(item => item.id === "token-a")?.metadata?.[CHARACTER_TOKEN_KEY]).toBeUndefined();
    expect(items.find(item => item.id === "replacement")?.metadata?.[CHARACTER_TOKEN_KEY]).toBe(characterId);
    await expect(resolveCharacterToken(obr, next.linkedToken)).resolves.toEqual({ id: "replacement", name: "Kék sárkányszülött" });
  });

  it("unlinking clears all matching markers on the current scene, including copies", async () => {
    const obr = mapMock("map-two", [valid("copy-a"), valid("copy-b"), valid("other", "other-character")]);
    await unlinkCharacterTokenOnMap(obr, { ...token, sceneId: "map-one", characterId });
    const items = await obr.scene.items.getItems();
    expect(items.find(item => item.id === "copy-a")?.metadata?.[CHARACTER_TOKEN_KEY]).toBeUndefined();
    expect(items.find(item => item.id === "copy-b")?.metadata?.[CHARACTER_TOKEN_KEY]).toBeUndefined();
    expect(items.find(item => item.id === "other")?.metadata?.[CHARACTER_TOKEN_KEY]).toBe("other-character");
  });

});
