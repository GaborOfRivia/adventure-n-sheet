export type ConnectionState = "offline" | "connecting" | "synchronizing" | "online";
export type ConnectionEvent = "connect" | "transportReady" | "snapshotReady" | "disconnect";
export function nextConnectionState(state: ConnectionState, event: ConnectionEvent): ConnectionState {
  if (event === "disconnect") return "offline";
  if (state === "offline" && event === "connect") return "connecting";
  if (state === "connecting" && event === "transportReady") return "synchronizing";
  if (state === "synchronizing" && event === "snapshotReady") return "online";
  return state;
}
/** Bounded exponential retry delay; attempt zero is the first retry.
 * Supply a random sample from the transport adapter for jitter.
 */
export function reconnectDelay(attempt: number, sample: number): number {
  const n = Number.isFinite(attempt) ? Math.max(0, Math.min(6, Math.floor(attempt))) : 0;
  const jitter = Number.isFinite(sample) ? Math.max(0, Math.min(1, sample)) : 0.5;
  return Math.min(30000, Math.round(500 * 2 ** n * (0.5 + jitter)));
}
