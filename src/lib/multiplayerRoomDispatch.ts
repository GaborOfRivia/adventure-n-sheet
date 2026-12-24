import type { GameRoom } from "./multiplayerPermissions";
import { applyRoomCommand, type RoomCommand, type RoomCommandResult } from "./multiplayerRoomCommands";
import type { RoomSnapshot } from "./multiplayerRoomSnapshot";
import { applyTokenMove, type MoveCommand } from "./multiplayerTokenSync";

export type RoomOperation = RoomCommand | ({ kind: "move" } & MoveCommand);
/** Trusted domain dispatcher. Persist result atomically using the prior room revision.
 * Move expectedRevision is token-scoped; management expectedRevision is room-scoped.
 * Caller must validate map bounds, collisions and authenticated identity.
 */
export function dispatchRoomOperation(room: GameRoom, actorId: string, snapshot: RoomSnapshot, operation: RoomOperation): RoomCommandResult {
  if (room.id !== snapshot.roomId) return { ok: false, reason: "forbidden" };
  if (operation.kind !== "move") return applyRoomCommand(room, actorId, snapshot, operation);
  if (!Number.isSafeInteger(snapshot.revision) || snapshot.revision < 0 || snapshot.revision >= Number.MAX_SAFE_INTEGER)
    return { ok: false, reason: "invalid" };
  const matches = snapshot.tokens.filter(t => t.tokenId === operation.tokenId);
  if (matches.length !== 1) return { ok: false, reason: "forbidden" };
  const token = matches[0];
  const result = applyTokenMove(room, actorId, token, operation);
  if (!result.ok) return result;
  return { ok: true, snapshot: { ...snapshot, revision: snapshot.revision + 1,
    tokens: snapshot.tokens.map(t => t.tokenId === token.tokenId ? { ...token, ...result.token } : t) } };
}
