import type { MultiplayerRequest } from "./multiplayerProtocol";
import type { RoomSnapshot } from "./multiplayerRoomSnapshot";

export type TransportEvent =
  | { kind: "ready" }
  | { kind: "snapshot"; snapshot: RoomSnapshot }
  | { kind: "disconnected" };
export interface RoomTransport {
  connect(roomId: string, receive: (event: TransportEvent) => void): () => void;
  send(request: MultiplayerRequest): void;
}
/** Deterministic test transport only. No authentication or network security. */
export function createSimulatedTransport() {
  let active: { roomId: string; receive: (event: TransportEvent) => void } | null = null;
  const sent: MultiplayerRequest[] = [];
  const transport: RoomTransport = {
    connect(roomId, receive) {
      if (active) throw new Error("Already connected");
      const session = { roomId, receive };
      active = session;
      return () => { if (active === session) active = null; };
    },
    send(request) {
      if (!active || active.roomId !== request.roomId) throw new Error("No matching connection");
      sent.push(JSON.parse(JSON.stringify(request)) as MultiplayerRequest);
    },
  };
  return { transport, sent, deliver(event: TransportEvent) {
    const session = active;
    if (!session) return;
    if (event.kind === "disconnected") active = null;
    session.receive(event);
  } };
}
