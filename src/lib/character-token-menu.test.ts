import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { webcrypto } from "node:crypto";
import { defaultCharacter } from "./character";
import { CHARACTER_TOKEN_KEY } from "./character-token";
import { applyPlayerTokenRecord, assignFromTokenContextMenu, PLAYER_TOKEN_LINK_KEY,
  readPlayerTokenRecord, registerCharacterTokenMenu, savePlayerTokenRecord, TOKEN_CONTEXT_MENU_ID } from "./character-token-menu";
import { PLAYER_CHARACTER_KEY, savePlayerCharacter, type OBR } from "./obr";

const characterId = "11111111-2222-4333-8444-555555555555";
const token = { id: "token-a", name: "Szerzetes", type: "IMAGE", layer: "CHARACTER", visible: true, metadata: {} as Record<string, unknown> };

function mockOwlbear(initial: Record<string, unknown> = {}, marker?: string) {
  const metadata = { ...initial };
  const items: typeof token[] = [{ ...token, metadata: marker ? { [CHARACTER_TOKEN_KEY]: marker } : {} }];
  const obr = {
    player: {
      getMetadata: vi.fn(async () => ({ ...metadata })),
      setMetadata: vi.fn(async (update: Record<string, unknown>) => { Object.assign(metadata, update); }),
    },
    scene: {
      isReady: vi.fn().mockResolvedValue(true),
      getId: vi.fn().mockResolvedValue("scene-one"),
      items: {
        getItems: vi.fn(async (ids?: string[]) => ids ? items.filter(i => ids.includes(i.id)) : items),
        updateItems: vi.fn(async (ids: string[], update: (draft: typeof items) => void) => update(items.filter(i => ids.includes(i.id)))),
      },
    },
    contextMenu: { create: vi.fn(async (_menu: Parameters<OBR["contextMenu"]["create"]>[0]) => {}) },
    notification: { show: vi.fn().mockResolvedValue("notice") },
  };
  return { obr: obr as unknown as OBR, mock: obr, metadata, items };
}

describe("Owlbear character token context menu", () => {
  beforeEach(() => { vi.stubGlobal("crypto", webcrypto); });
  afterEach(() => { vi.unstubAllGlobals(); });

  it("registers exactly one visible character image menu item, and assigns through its context", async () => {
    const { obr, mock, metadata } = mockOwlbear();
    await registerCharacterTokenMenu(obr);
    const menu = mock.contextMenu.create.mock.calls[0][0];
    expect(menu).toMatchObject({ id: TOKEN_CONTEXT_MENU_ID, icons: [{
      label: "Karakterlaphoz rendelés",
      filter: { min: 1, max: 1, every: [
        { key: "layer", value: "CHARACTER" }, { key: "type", value: "IMAGE" }, { key: "visible", value: true },
      ] },
    }] });
    await menu.onClick!({ items: [token] } as Parameters<NonNullable<typeof menu.onClick>>[0], "element");
    expect(readPlayerTokenRecord(metadata)?.linkedToken?.id).toBe(token.id);
    expect(mock.notification.show).toHaveBeenCalledWith(expect.stringContaining(token.name), "SUCCESS");
  });

  it("assigns even without an existing character save, and never overwrites unrelated metadata", async () => {
    const { obr, metadata, items } = mockOwlbear({ "other-extension/key": 3 });
    const assigned = await assignFromTokenContextMenu(obr, [token]);
    expect(assigned.linkedToken).toMatchObject({ id: token.id, name: token.name, sceneId: "scene-one" });
    expect(items[0].metadata[CHARACTER_TOKEN_KEY]).toBe(assigned.linkedToken?.characterId);
    expect(metadata["other-extension/key"]).toBe(3);
    expect(metadata[PLAYER_CHARACTER_KEY]).toBeUndefined();
    expect(applyPlayerTokenRecord(defaultCharacter(), readPlayerTokenRecord(metadata)).linkedToken).toEqual(assigned.linkedToken);
  });

  it("survives stale full-sheet autosaves without overwriting live HP or spells", async () => {
    const character = { ...defaultCharacter(), name: "Mentett", hp: { ...defaultCharacter().hp, current: 3 } };
    const { obr, metadata } = mockOwlbear({ [PLAYER_CHARACTER_KEY]: character });
    const assigned = await assignFromTokenContextMenu(obr, [token]);
    const newer = { ...character, name: "Saját karakter", hp: { ...character.hp, current: 2 } };
    await savePlayerCharacter(obr, newer);
    const synced = applyPlayerTokenRecord(newer, readPlayerTokenRecord(metadata));
    expect(synced.name).toBe("Saját karakter");
    expect(synced.hp.current).toBe(2);
    expect(synced.linkedToken).toEqual(assigned.linkedToken);
    expect(metadata[PLAYER_CHARACTER_KEY]).toEqual(newer);
  });

  it("respects legacy links and explicit unlink, even if a stale sheet is later saved", async () => {
    const character = { ...defaultCharacter(), linkedToken: { id: token.id, name: token.name, sceneId: "scene-one", characterId } };
    const { obr, metadata } = mockOwlbear({ [PLAYER_CHARACTER_KEY]: character });
    expect(readPlayerTokenRecord(metadata)?.linkedToken).toEqual(character.linkedToken);
    await savePlayerTokenRecord(obr, defaultCharacter());
    await savePlayerCharacter(obr, character);
    expect(applyPlayerTokenRecord(character, readPlayerTokenRecord(metadata)).linkedToken).toBeUndefined();
  });

  it("rejects multiple selections, hidden images, and ownership conflicts", async () => {
    const { obr, mock } = mockOwlbear({}, characterId);
    await expect(assignFromTokenContextMenu(obr, [token, token])).rejects.toThrow("pontosan egy");
    await expect(assignFromTokenContextMenu(obr, [{ ...token, visible: false }])).rejects.toThrow("pontosan egy");
    await expect(assignFromTokenContextMenu(obr, [token])).rejects.toThrow("másik karakter");
    expect(mock.player.setMetadata).not.toHaveBeenCalled();
  });

  it("reports failure rather than success when the player token record is not persisted", async () => {
    const { obr, mock, metadata, items } = mockOwlbear();
    mock.player.setMetadata.mockResolvedValue(undefined);
    await registerCharacterTokenMenu(obr);
    const menu = mock.contextMenu.create.mock.calls[0][0];
    await menu.onClick!({ items: [token] } as Parameters<NonNullable<typeof menu.onClick>>[0], "element");
    expect(metadata[PLAYER_TOKEN_LINK_KEY]).toBeUndefined();
    expect(items[0].metadata[CHARACTER_TOKEN_KEY]).toBeUndefined();
    expect(mock.notification.show).toHaveBeenCalledWith(expect.stringContaining("mentése"), "ERROR");
  });
});
