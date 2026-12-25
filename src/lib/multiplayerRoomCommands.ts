import { canManageRoom, roomRole, type GameRoom } from "./multiplayerPermissions";
import type { RoomSnapshot, RoomToken } from "./multiplayerRoomSnapshot";

export type RoomCommand = { expectedRevision: number; tokenId: string } & (
  { kind: "delete" } | { kind: "visibility"; hidden: boolean } |
  { kind: "owner"; ownerId: string | null } | { kind: "create"; x: number; y: number }
);
export type RoomCommandResult = { ok: true; snapshot: RoomSnapshot } |
  { ok: false; reason: "forbidden" | "conflict" | "invalid" };
/** Trusted domain reducer; persist atomically and allocate globally unique token IDs server-side. */
export function applyRoomCommand(room: GameRoom, actorId: string, snapshot: RoomSnapshot, command: RoomCommand): RoomCommandResult {
  if (room.id !== snapshot.roomId || !canManageRoom(room, actorId)) return { ok: false, reason: "forbidden" };
  if (!Number.isSafeInteger(snapshot.revision) || snapshot.revision < 0 || snapshot.revision >= Number.MAX_SAFE_INTEGER ||
      !command.tokenId.trim()) return { ok: false, reason: "invalid" };
  if (command.expectedRevision !== snapshot.revision) return { ok: false, reason: "conflict" };
  const existing = snapshot.tokens.find(t => t.tokenId === command.tokenId);
  let tokens: readonly RoomToken[];
  if (command.kind === "create") {
    if (existing || !Number.isFinite(command.x) || !Number.isFinite(command.y)) return { ok: false, reason: "invalid" };
    tokens = [...snapshot.tokens, { roomId: room.id, tokenId: command.tokenId, ownerId: null, hidden: true, x: command.x, y: command.y, revision: 0 }];
  } else {
    if (!existing || existing.roomId !== room.id) return { ok: false, reason: "invalid" };
    if (command.kind === "delete") tokens = snapshot.tokens.filter(t => t.tokenId !== command.tokenId);
    else {
      if (!Number.isSafeInteger(existing.revision) || existing.revision < 0 || existing.revision >= Number.MAX_SAFE_INTEGER ||
          (command.kind === "owner" && command.ownerId !== null && !roomRole(room, command.ownerId)))
        return { ok: false, reason: "invalid" };
      tokens = snapshot.tokens.map(t => t.tokenId !== command.tokenId ? t : {
        ...t, revision: t.revision + 1,
        ...(command.kind === "owner" ? { ownerId: command.ownerId } : { hidden: command.hidden }),
      });
    }
  }
  return { ok: true, snapshot: { ...snapshot, tokens, revision: snapshot.revision + 1 } };
}
