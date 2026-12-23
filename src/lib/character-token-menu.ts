import { defaultCharacter, type Character } from "./character";
import { assignCharacterTokenOnMap, CHARACTER_TOKEN_KEY } from "./character-token";
import { selectTokenForScene } from "./character-token-scene";
import { createOwlbearIdentity, getSceneIdentity, NS, PLAYER_CHARACTER_KEY, type OBR } from "./obr";

export const PLAYER_TOKEN_LINK_KEY = `${NS}/player-token-link`;
export const TOKEN_CONTEXT_MENU_ID = `${NS}/assign-token`;

type LinkFields = Pick<Character, "linkedToken" | "linkedTokenSceneChoices">;
type TokenRecord = { linkedToken: Character["linkedToken"] | null; choices: Record<string, string> };
type ContextItem = { id: string; name: string; type: string; layer: string; visible: boolean };

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function decodeLink(value: unknown): Character["linkedToken"] {
  if (!isRecord(value) || typeof value.id !== "string" || !value.id.trim() ||
      typeof value.name !== "string" || typeof value.sceneId !== "string" || !value.sceneId.trim()) return undefined;
  return { id: value.id, name: value.name, sceneId: value.sceneId,
    ...(typeof value.characterId === "string" && /^[a-f0-9-]{36}$/i.test(value.characterId) ? { characterId: value.characterId } : {}) };
}

export function tokenRecord(fields: LinkFields): TokenRecord {
  return { linkedToken: fields.linkedToken ?? null, choices: fields.linkedTokenSceneChoices ?? {} };
}

/** The dedicated key is authoritative once written. Older sheets still load their original link. */
export function readPlayerTokenRecord(metadata: Record<string, unknown>): TokenRecord | undefined {
  const dedicated = metadata[PLAYER_TOKEN_LINK_KEY];
  const legacy = metadata[PLAYER_CHARACTER_KEY];
  const raw = isRecord(dedicated) ? dedicated : isRecord(legacy) ? legacy : undefined;
  if (!raw) return undefined;
  const linkedToken = decodeLink(raw.linkedToken);
  const choices = isRecord(dedicated) ? raw.choices : raw.linkedTokenSceneChoices;
  const validChoices = linkedToken?.characterId && isRecord(choices)
    ? Object.fromEntries(Object.entries(choices).slice(0, 100).filter(([k, v]) => k.length > 0 && k.length <= 256 && typeof v === "string" && v.length > 0 && v.length <= 256)) as Record<string, string>
    : {};
  return { linkedToken: linkedToken ?? null, choices: validChoices };
}

export function applyPlayerTokenRecord<T extends LinkFields>(character: T, record: TokenRecord | undefined): T {
  if (!record || JSON.stringify(tokenRecord(character)) === JSON.stringify(record)) return character;
  return { ...character, linkedToken: record.linkedToken ?? undefined,
    linkedTokenSceneChoices: record.linkedToken?.characterId && Object.keys(record.choices).length ? record.choices : undefined };
}

/** Do not write the whole character from the background iframe: the panel may have newer HP, spells, etc. */
export async function savePlayerTokenRecord(obr: OBR, character: LinkFields): Promise<void> {
  const record = tokenRecord(character);
  await obr.player.setMetadata({ [PLAYER_TOKEN_LINK_KEY]: record });
  const metadata = await obr.player.getMetadata();
  const persisted = readPlayerTokenRecord(metadata);
  if (!isRecord(metadata[PLAYER_TOKEN_LINK_KEY]) || !persisted || JSON.stringify(persisted) !== JSON.stringify(record))
    throw new Error("A tokenkapcsolat mentése nem sikerült.");
}

export async function assignFromTokenContextMenu(obr: OBR, items: readonly ContextItem[]): Promise<Character> {
  const item = items.length === 1 ? items[0] : undefined;
  if (!item || item.type !== "IMAGE" || item.layer !== "CHARACTER" || !item.visible)
    throw new Error("Jelölj ki pontosan egy látható karaktertokent.");
  const metadata = await obr.player.getMetadata();
  const character = applyPlayerTokenRecord(defaultCharacter(), readPlayerTokenRecord(metadata));
  const token = { id: item.id, name: item.name.trim() || "Névtelen token" };
  const assigned = await assignCharacterTokenOnMap(obr, character, token,
    character.linkedToken?.characterId ?? createOwlbearIdentity());
  const chosen = selectTokenForScene(assigned, assigned.linkedToken!.sceneId, token, [token]);
  try {
    await savePlayerTokenRecord(obr, chosen);
  } catch (error) {
    // If the first link could not be saved, avoid leaving a token marked with
    // an unknown UUID which would prevent the player from trying again.
    if (!character.linkedToken?.characterId) {
      try {
        if (await getSceneIdentity(obr) === chosen.linkedToken!.sceneId) {
          await obr.scene.items.updateItems([token.id], draft => {
            const current = draft.find(value => value.id === token.id);
            if (current?.metadata?.[CHARACTER_TOKEN_KEY] === chosen.linkedToken!.characterId) {
              const metadata = { ...current.metadata };
              delete metadata[CHARACTER_TOKEN_KEY];
              current.metadata = metadata;
            }
          });
        }
      } catch { /* Still report the original storage error. */ }
    }
    throw error;
  }
  return chosen;
}

/** Registered by the always-on Owlbear background route, independent of sheet selection/focus. */
export async function registerCharacterTokenMenu(obr: OBR): Promise<void> {
  let busy = false;
  await obr.contextMenu.create({
    id: TOKEN_CONTEXT_MENU_ID,
    icons: [{
      icon: "/icon.svg",
      label: "Karakterlaphoz rendelés",
      filter: { min: 1, max: 1, every: [
        { key: "layer", value: "CHARACTER" },
        { key: "type", value: "IMAGE" },
        { key: "visible", value: true },
      ] },
    }],
    onClick: async (context) => {
      if (busy) return;
      busy = true;
      try {
        const updated = await assignFromTokenContextMenu(obr, context.items);
        await obr.notification.show(`Karaktertoken hozzárendelve: ${updated.linkedToken!.name}`, "SUCCESS");
      } catch (error) {
        await obr.notification.show(error instanceof Error ? error.message : "A token hozzárendelése sikertelen.", "ERROR");
      } finally { busy = false; }
    },
  });
}
