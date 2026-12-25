import { roomRole, type GameRoom } from "./multiplayerPermissions";
import type { SyncedToken } from "./multiplayerTokenSync";

export type RoomToken = SyncedToken & { hidden: boolean };
export type RoomSnapshot = { roomId: string; revision: number; tokens: readonly RoomToken[] };

/** Server-side projection only: never send the unfiltered snapshot to players.
 * Hidden is a DM-only flag, not a replacement for per-player fog-of-war.
 */
export function projectRoomSnapshot(room: GameRoom, actorId: string, snapshot: RoomSnapshot): RoomSnapshot | null {
  const role = roomRole(room, actorId);
  if (!role || room.id !== snapshot.roomId) return null;
  return { roomId: room.id, revision: snapshot.revision, tokens: snapshot.tokens
    .filter(t => t.roomId === room.id && (role === "dm" || !t.hidden))
    .map(t => ({ ...t })) };
}

/** Full authoritative snapshots replace the collection, including deletions.
 * Scope each client cache to one authenticated room membership.
 */
export function acceptRoomSnapshot(current: RoomSnapshot, incoming: RoomSnapshot): RoomSnapshot {
  if (current.roomId !== incoming.roomId || !Number.isSafeInteger(incoming.revision) ||
      incoming.revision <= current.revision || incoming.tokens.some(t => t.roomId !== incoming.roomId) ||
      new Set(incoming.tokens.map(t => t.tokenId)).size !== incoming.tokens.length) return current;
  return { ...incoming, tokens: incoming.tokens.map(t => ({ ...t })) };
}
