import { canMoveToken, type GameRoom, type TokenOwnership } from "./multiplayerPermissions";

export type SyncedToken = TokenOwnership & { x: number; y: number; revision: number };
export type MoveCommand = { tokenId: string; expectedRevision: number; x: number; y: number };
export type MoveResult = { ok: true; token: SyncedToken } | { ok: false; reason: "forbidden" | "invalid" | "conflict" };
/** Call with authenticated actor and authoritative state, inside an atomic server transaction.
 * Map bounds, collision and floor rules must also be enforced by the caller.
 */
export function applyTokenMove(room: GameRoom, actorId: string, token: SyncedToken, command: MoveCommand): MoveResult {
  if (!canMoveToken(room, actorId, token)) return { ok: false, reason: "forbidden" };
  if (command.tokenId !== token.tokenId || !Number.isFinite(command.x) || !Number.isFinite(command.y) ||
      !Number.isSafeInteger(command.expectedRevision) || command.expectedRevision < 0 ||
      !Number.isSafeInteger(token.revision) || token.revision < 0 || token.revision >= Number.MAX_SAFE_INTEGER)
    return { ok: false, reason: "invalid" };
  if (command.expectedRevision !== token.revision) return { ok: false, reason: "conflict" };
  return { ok: true, token: { ...token, x: command.x, y: command.y, revision: token.revision + 1 } };
}
