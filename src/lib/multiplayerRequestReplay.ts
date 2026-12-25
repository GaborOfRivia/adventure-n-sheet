import type { MultiplayerRequest } from "./multiplayerProtocol";

export type RequestReceipt = { actorId: string; roomId: string; requestId: string; fingerprint: string };
export function requestFingerprint(request: MultiplayerRequest): string {
  const c = request.command;
  const base = [request.version, c.kind, c.tokenId, c.expectedRevision];
  switch (c.kind) {
    case "move": case "create": return JSON.stringify([...base, c.x, c.y]);
    case "owner": return JSON.stringify([...base, c.ownerId]);
    case "visibility": return JSON.stringify([...base, c.hidden]);
    case "delete": return JSON.stringify(base);
  }
}
/** Call after authenticating and authorizing the current actor.
 * Receipt lookup and successful mutation must share an atomic transaction.
 */
export function classifyRequest(actorId: string, request: MultiplayerRequest, receipt: RequestReceipt | null): "new" | "duplicate" | "conflict" {
  if (!receipt) return "new";
  if (receipt.actorId !== actorId || receipt.roomId !== request.roomId || receipt.requestId !== request.requestId) return "conflict";
  return receipt.fingerprint === requestFingerprint(request) ? "duplicate" : "conflict";
}
