import type { SyncedToken } from "./multiplayerTokenSync";

export type ReconcileResult =
  | { status: "updated" | "unchanged" | "stale"; token: SyncedToken }
  | { status: "resync"; token: SyncedToken };

/** Reconcile a trusted, complete server token snapshot, not an untrusted client command. */
export function reconcileToken(current: SyncedToken, incoming: SyncedToken): ReconcileResult {
  if (current.roomId !== incoming.roomId || current.tokenId !== incoming.tokenId ||
      !Number.isSafeInteger(incoming.revision) || incoming.revision < 0 ||
      !Number.isFinite(incoming.x) || !Number.isFinite(incoming.y))
    return { status: "resync", token: current };
  if (incoming.revision < current.revision) return { status: "stale", token: current };
  if (incoming.revision === current.revision) {
    const same = current.x === incoming.x && current.y === incoming.y && current.ownerId === incoming.ownerId;
    return { status: same ? "unchanged" : "resync", token: current };
  }
  return { status: "updated", token: { ...incoming } };
}
