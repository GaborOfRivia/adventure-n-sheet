import { beginConnection, initialConnection, receiveConnectionEvent, canReceiveSnapshot, type ConnectionSession } from "./multiplayerConnectionSession";
import { reconnectDelay } from "./multiplayerConnection";
import type { RoomSnapshot } from "./multiplayerRoomSnapshot";

export type Recovery = { connection: ConnectionSession; roomId: string; snapshot: RoomSnapshot | null; attempts: number };
export function initialRecovery(roomId: string): Recovery {
  return { connection: initialConnection, roomId, snapshot: null, attempts: 0 };
}
export function startRecovery(state: Recovery): Recovery {
  const connection = beginConnection(state.connection);
  return connection === state.connection ? state : { ...state, connection };
}
export function recoveryTransportReady(state: Recovery, generation: number): Recovery {
  return { ...state, connection: receiveConnectionEvent(state.connection, generation, "transportReady") };
}
export function recoveryDisconnected(state: Recovery, generation: number, sample: number): { state: Recovery; retryMs: number | null } {
  const connection = receiveConnectionEvent(state.connection, generation, "disconnect");
  if (connection === state.connection) return { state, retryMs: null };
  return { state: { ...state, connection, snapshot: null, attempts: Math.min(7, state.attempts + 1) }, retryMs: reconnectDelay(state.attempts, sample) };
}
/** Input must be an authenticated, runtime-validated, actor-filtered full snapshot.
 * Transport adapter must schedule retries and discard obsolete timer callbacks. */
export function recoverySnapshot(state: Recovery, generation: number, snapshot: RoomSnapshot): Recovery {
  if (!canReceiveSnapshot(state.connection, generation) || snapshot.roomId !== state.roomId ||
      !Number.isSafeInteger(snapshot.revision) || snapshot.revision < 0 ||
      snapshot.tokens.some(t => t.roomId !== state.roomId) ||
      new Set(snapshot.tokens.map(t => t.tokenId)).size !== snapshot.tokens.length ||
      (state.snapshot && snapshot.revision <= state.snapshot.revision)) return state;
  return { ...state, snapshot: { ...snapshot, tokens: snapshot.tokens.map(t => ({ ...t })) },
    connection: receiveConnectionEvent(state.connection, generation, "snapshotReady"), attempts: 0 };
}
