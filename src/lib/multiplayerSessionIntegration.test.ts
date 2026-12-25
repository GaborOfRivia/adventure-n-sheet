import { describe, expect, it } from "vitest";
import { createSimulatedTransport } from "./multiplayerTransport";
import { initialRecovery, startRecovery, recoveryTransportReady, recoveryDisconnected, recoverySnapshot } from "./multiplayerRecovery";
import { projectRoomSnapshot, type RoomSnapshot } from "./multiplayerRoomSnapshot";
import { dispatchRoomOperation } from "./multiplayerRoomDispatch";
import { parseMultiplayerRequest, type MultiplayerRequest } from "./multiplayerProtocol";
import { classifyRequest, requestFingerprint, type RequestReceipt } from "./multiplayerRequestReplay";
import { canSendOperation } from "./multiplayerConnectionSession";
import type { GameRoom } from "./multiplayerPermissions";

describe("three-client simulated room", () => {
  it("converges after moves, duplicate delivery, hidden tokens and reconnect", () => {
    const room: GameRoom = { id: "r", members: [{ userId: "dm", role: "dm" }, { userId: "a", role: "player" }, { userId: "b", role: "player" }] };
    let server: RoomSnapshot = { roomId: "r", revision: 0, tokens: [
      { roomId: "r", tokenId: "hero", ownerId: "a", x: 0, y: 0, revision: 0, hidden: false },
      { roomId: "r", tokenId: "secret", ownerId: null, x: 3, y: 3, revision: 0, hidden: true },
    ] };
    const receipts = new Map<string, RequestReceipt>();
    const clients = room.members.map(member => {
      const sim = createSimulatedTransport();
      let state = initialRecovery(room.id);
      function connect() {
        state = startRecovery(state);
        const generation = state.connection.generation;
        sim.transport.connect(room.id, event => {
          if (event.kind === "ready") state = recoveryTransportReady(state, generation);
          else if (event.kind === "snapshot") state = recoverySnapshot(state, generation, event.snapshot);
          else state = recoveryDisconnected(state, generation, 0.5).state;
        });
        sim.deliver({ kind: "ready" });
      }
      return { member, sim, connect, get state() { return state; } };
    });
    function publish() {
      for (const c of clients) {
        const snapshot = projectRoomSnapshot(room, c.member.userId, server);
        if (snapshot) c.sim.deliver({ kind: "snapshot", snapshot });
      }
    }
    function submit(index: number, request: MultiplayerRequest) {
      const c = clients[index];
      if (!canSendOperation(c.state.connection, c.state.connection.generation)) return "offline";
      c.sim.transport.send(request);
      const parsed = parseMultiplayerRequest(JSON.stringify(c.sim.sent[c.sim.sent.length - 1]));
      if (!parsed) throw new Error("invalid request");
      const actorId = c.member.userId;
      const key = JSON.stringify([actorId, room.id, parsed.requestId]);
      const replay = classifyRequest(actorId, parsed, receipts.get(key) ?? null);
      if (replay !== "new") return replay;
      const result = dispatchRoomOperation(room, actorId, server, parsed.command);
      if (!result.ok) return result.reason;
      server = result.snapshot;
      receipts.set(key, { actorId, roomId: room.id, requestId: parsed.requestId, fingerprint: requestFingerprint(parsed) });
      publish();
      return "ok";
    }
    clients.forEach(c => c.connect());
    publish();
    expect(clients.map(c => c.state.snapshot?.tokens.length)).toEqual([2, 1, 1]);
    const move: MultiplayerRequest = { version: 1, roomId: "r", requestId: "move", command: { kind: "move", tokenId: "hero", expectedRevision: 0, x: 2, y: 1 } };
    expect(submit(2, move)).toBe("forbidden");
    expect(submit(1, move)).toBe("ok");
    expect(submit(1, move)).toBe("duplicate");
    expect(server.revision).toBe(1);
    clients[2].sim.deliver({ kind: "disconnected" });
    expect(submit(2, move)).toBe("offline");
    expect(submit(0, { ...move, requestId: "delete", command: { kind: "delete", tokenId: "hero", expectedRevision: 1 } })).toBe("ok");
    clients[2].connect();
    publish();
    expect(clients.map(c => c.state.snapshot?.revision)).toEqual([2, 2, 2]);
    expect(clients.map(c => c.state.snapshot?.tokens.length)).toEqual([1, 0, 0]);
  });
});
