import { describe, expect, it, vi } from "vitest";
import { defaultCharacter, normalizeCharacter } from "./character";
import { SRD_CONTENT } from "./rules";
import { assignCharacterToken, unlinkCharacterToken } from "./character-token";
import { choiceForScene, inspectLinkedTokenScene, resetTargetForSceneChange, selectTokenForScene } from "./character-token-scene";
import type { OBR } from "./obr";

const id = "11111111-2222-4333-8444-555555555555";
const first = { id: "token-a", name: "Saját token" };
const second = { id: "token-b", name: "Másolat" };

function mapMock(sceneId: string, ready = true): OBR {
  return { scene: { getId: vi.fn().mockResolvedValue(sceneId), isReady: vi.fn().mockResolvedValue(ready) } } as unknown as OBR;
}

describe("Persistent scene token choice and map refresh", () => {
  const character = assignCharacterToken(defaultCharacter(), first, "scene-one", id);

  it("saves selected matching copies independently on multiple scenes", () => {
    const chosenOne = selectTokenForScene(character, "scene-one", second, [first, second]);
    const chosenTwo = selectTokenForScene(chosenOne, "scene-two", first, [first, second]);
    expect(chosenTwo.linkedTokenSceneChoices).toEqual({ "scene-one": "token-b", "scene-two": "token-a" });
    expect(normalizeCharacter(chosenTwo, [SRD_CONTENT])?.linkedTokenSceneChoices).toEqual(chosenTwo.linkedTokenSceneChoices);
    expect(choiceForScene(chosenTwo.linkedTokenSceneChoices, "scene-one", [first, second])).toBe("token-b");
    expect(choiceForScene(chosenTwo.linkedTokenSceneChoices, "scene-two", [first, second])).toBe("token-a");
  });

  it("does not reuse a selection when a token is absent or on another scene", () => {
    const chosen = selectTokenForScene(character, "scene-one", second, [first, second]);
    expect(choiceForScene(chosen.linkedTokenSceneChoices, "scene-two", [first, second])).toBeNull();
    expect(choiceForScene(chosen.linkedTokenSceneChoices, "scene-one", [first])).toBeNull();
    expect(() => selectTokenForScene(chosen, "scene-two", second, [first])).toThrow("nem szerepel");
  });

  it("keeps all scene choices out of unrelated or unlinked character saves", () => {
    const chosen = selectTokenForScene(character, "scene-one", first, [first]);
    expect(unlinkCharacterToken(chosen).linkedTokenSceneChoices).toBeUndefined();
    expect(assignCharacterToken(chosen, second, "scene-two", id).linkedTokenSceneChoices).toBeUndefined();
    expect(normalizeCharacter({ ...defaultCharacter(), linkedTokenSceneChoices: { x: "y" } }, [SRD_CONTENT])?.linkedTokenSceneChoices).toBeUndefined();
  });

  it("recognizes source scene change and invalidates old map targets", () => {
    expect(resetTargetForSceneChange("scene-one", "scene-two")).toBe(true);
    expect(resetTargetForSceneChange("scene-one", null)).toBe(true);
    expect(resetTargetForSceneChange(null, "scene-one")).toBe(true);
    expect(resetTargetForSceneChange("scene-one", "scene-one")).toBe(false);
  });

  it("loads saved preferred copy automatically when the new scene has matches", async () => {
    const saved = selectTokenForScene(character, "scene-two", second, [first, second]);
    const status = await inspectLinkedTokenScene(mapMock("scene-two"), saved, async () => [first, second]);
    expect(status).toEqual({ sceneId: "scene-two", matches: [first, second], preferredId: "token-b" });
  });

  it("does not guess between duplicate tokens without a preference", async () => {
    const status = await inspectLinkedTokenScene(mapMock("scene-two"), character, async () => [first, second]);
    expect(status.preferredId).toBeNull();
    expect(status.matches).toHaveLength(2);
  });

  it("handles absent scenes and tokens without keeping stale references", async () => {
    expect(await inspectLinkedTokenScene(mapMock("scene-two", false), character, async () => [first])).toEqual({ sceneId: null, matches: [], preferredId: null });
    expect(await inspectLinkedTokenScene(mapMock("scene-three"), character, async () => [])).toEqual({ sceneId: "scene-three", matches: [], preferredId: null });
  });
});
