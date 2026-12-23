// Browser-only: always called from effects/handlers. The SDK is imported lazily so SSR never evaluates it.
import type OBRType from "@owlbear-rodeo/sdk";
import type { RollRequest, RollResult } from "./dice";
import { encodeRoll } from "./dice";

export type OBR = typeof OBRType;
export const NS = "hu.dnd5e-karakterlap";
export const SHEET_KEY = `${NS}/character`;
export const LOG_KEY = `${NS}/log`;
export const ROLL_CHANNEL = `${NS}/roll`;
export const DICE_MODAL_ID = `${NS}/dice`;
export const ROLL_ACK_CHANNEL = `${NS}/roll-ack`;
export const PLAYER_CHARACTER_KEY = `${NS}/player-character`;
const LOG_LIMIT = 25;

export const SCENE_ID_KEY = `${NS}/scene-id`;
type SceneIdentityState = { fallbackId: string; generation: number; pending?: Promise<string>; triedWrite: boolean };
const sceneIdentities = new WeakMap<OBR, SceneIdentityState>();

export function createOwlbearIdentity(): string {
  const crypto = globalThis.crypto;
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/**
 * SDK 3.1 has no scene.getId(). Store a namespaced ID in scene metadata.
 * If the host forbids scene metadata writes, keep a fresh ID for this loaded
 * scene only. Token metadata still identifies copies across scenes.
 */
export async function getSceneIdentity(obr: OBR): Promise<string> {
  const scene = obr.scene;
  // Accept a native ID if a future SDK exposes one (also used by legacy mocks).
  const nativeGetId = (scene as typeof scene & { getId?: () => Promise<string> }).getId;
  if (typeof nativeGetId === "function") return nativeGetId.call(scene);
  if (!await scene.isReady()) throw new Error("Nincs aktív térkép.");
  let state = sceneIdentities.get(obr);
  if (!state) {
    const created: SceneIdentityState = { fallbackId: createOwlbearIdentity(), generation: 0, triedWrite: false };
    sceneIdentities.set(obr, created);
    scene.onReadyChange(() => {
      created.generation++;
      created.fallbackId = createOwlbearIdentity();
      created.pending = undefined;
      created.triedWrite = false;
    });
    state = created;
  }
  if (state.pending) return state.pending;
  const current = state;
  const generation = current.generation;
  const fallback = current.fallbackId;
  const checkScene = () => {
    if (current.generation !== generation) throw new Error("A térkép megváltozott. Próbáld újra.");
  };
  const read = async () => {
    let metadata = await scene.getMetadata();
    checkScene();
    let id = metadata[SCENE_ID_KEY];
    if (typeof id === "string" && id.trim()) return id;
    if (!current.triedWrite) {
      current.triedWrite = true;
      // The SDK merges metadata updates, so preserve other extensions' keys.
      try { await scene.setMetadata({ [SCENE_ID_KEY]: fallback }); }
      catch { /* Players may lack scene metadata write permission. */ }
      checkScene();
      metadata = await scene.getMetadata();
      checkScene();
      id = metadata[SCENE_ID_KEY];
      if (typeof id === "string" && id.trim()) return id;
    }
    return fallback;
  };
  const pending = read();
  current.pending = pending;
  try { return await pending; }
  finally { if (current.pending === pending) current.pending = undefined; }
}


let ready: Promise<OBR | null> | null = null;

function waitForOwlbear(obr: OBR): Promise<OBR | null> {
  if (!obr.isAvailable) return Promise.resolve(null);
  return new Promise<OBR>(resolve => {
    if (obr.isReady) resolve(obr);
    else obr.onReady(() => resolve(obr));
  });
}

/** Called by the browser entry before hydration so the SDK receives the host's ready message. */
export function initializeOwlbear(obr: OBR): void {
  ready ??= waitForOwlbear(obr);
}

export function getOBR(): Promise<OBR | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  ready ??= import("@owlbear-rodeo/sdk")
    .then(mod => waitForOwlbear(mod.default))
    .catch(error => {
      console.error("Owlbear SDK initialization failed; continuing in standalone mode.", error);
      return null;
    });
  return ready;
}

export function diceUrl(param: "roll" | "show", data: RollRequest | RollResult) {
  return `${window.location.origin}/dice?${param}=${encodeRoll(data)}`;
}

export async function openDiceModal(OBR: OBR, param: "roll" | "show", data: RollRequest | RollResult) {
  await OBR.modal.open({
    id: DICE_MODAL_ID,
    url: diceUrl(param, data),
    fullScreen: true,
    hidePaper: true,
    hideBackdrop: true,
    disablePointerEvents: true,
  });
}

export async function loadPlayerCharacter<T>(OBR: OBR): Promise<T | null> {
  const metadata = await OBR.player.getMetadata();
  const value = metadata[PLAYER_CHARACTER_KEY];
  return value && typeof value === "object" ? (value as T) : null;
}

export async function savePlayerCharacter(OBR: OBR, character: unknown): Promise<void> {
  // Player metadata updates are merged by the SDK. Never overwrite the background token link key.
  await OBR.player.setMetadata({ [PLAYER_CHARACTER_KEY]: character });
}

export async function getPlayerName(OBR: OBR): Promise<string> {
  try {
    return (await OBR.player.getName()) || "Játékos";
  } catch {
    return "Játékos";
  }
}

export async function appendRoomLog(OBR: OBR, result: RollResult) {
  const meta = await OBR.room.getMetadata();
  const prev = Array.isArray(meta[LOG_KEY]) ? (meta[LOG_KEY] as RollResult[]) : [];
  const existingIndex = prev.findIndex((entry) => entry && typeof entry === "object" && "id" in entry && entry.id === result.id);
  const next = existingIndex < 0
    ? [result, ...prev]
    : prev.map((entry, index) => index === existingIndex ? result : entry);
  await OBR.room.setMetadata({ [LOG_KEY]: next.slice(0, LOG_LIMIT) });
}
