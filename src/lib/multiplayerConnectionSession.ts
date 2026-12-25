import { nextConnectionState, type ConnectionState } from "./multiplayerConnection";
export type ConnectionSession = { generation: number; state: ConnectionState };
export const initialConnection: ConnectionSession = { generation: 0, state: "offline" };
export function beginConnection(current: ConnectionSession): ConnectionSession {
  if (current.state !== "offline") return current;
  if (current.generation >= Number.MAX_SAFE_INTEGER) throw new Error("Connection generation exhausted");
  return { generation: current.generation + 1, state: "connecting" };
}
export function receiveConnectionEvent(current: ConnectionSession, generation: number, event: "transportReady" | "snapshotReady" | "disconnect"): ConnectionSession {
  if (generation !== current.generation || current.state === "offline") return current;
  const state = nextConnectionState(current.state, event);
  return state === current.state ? current : { ...current, state };
}
export function canSendOperation(current: ConnectionSession, generation: number): boolean {
  return current.generation === generation && current.state === "online";
}
export function canReceiveSnapshot(current: ConnectionSession, generation: number): boolean {
  return current.generation === generation && (current.state === "synchronizing" || current.state === "online");
}
