import { describe, expect, it } from "vitest";
import { canAssignToken, type GameRoom } from "./multiplayerPermissions";
import { applyTokenMove, type SyncedToken } from "./multiplayerTokenSync";
import { reconcileToken } from "./multiplayerTokenReconcile";
import { nextConnectionState, reconnectDelay } from "./multiplayerConnection";

const room: GameRoom = { id: "room", members: [
  { userId: "dm", role: "dm" }, { userId: "alice", role: "player" }, { userId: "bob", role: "player" },
] };
const initial: SyncedToken = { roomId: room.id, tokenId: "t", ownerId: "alice", x: 0, y: 0, revision: 0 };
const move = { tokenId: "t", expectedRevision: 0, x: 10, y: 20 };

describe("multiplayer domain integration (simulated transport)", () => {
  it("serializes competing moves and converges despite delayed delivery", () => {
    const first = applyTokenMove(room, "alice", initial, move);
    if (!first.ok) throw new Error("expected authorized move");
    expect(applyTokenMove(room, "dm", first.token, { ...move, x: 30 })).toEqual({ ok: false, reason: "conflict" });
    const second = applyTokenMove(room, "dm", first.token, { ...move, expectedRevision: 1, x: 30 });
    if (!second.ok) throw new Error("expected retry success");
    const client = reconcileToken(initial, second.token);
    expect(client.status).toBe("updated");
    expect(reconcileToken(client.token, first.token)).toEqual({ status: "stale", token: second.token });
    expect(reconcileToken(client.token, second.token).status).toBe("unchanged");
  });
  it("enforces changed ownership and revoked membership against current state", () => {
    expect(canAssignToken(room, "dm", initial, "bob")).toBe(true);
    const reassigned = { ...initial, ownerId: "bob", revision: 1 };
    expect(reconcileToken(initial, reassigned).token.ownerId).toBe("bob");
    expect(applyTokenMove(room, "alice", reassigned, { ...move, expectedRevision: 1 })).toEqual({ ok: false, reason: "forbidden" });
    const revoked = { ...room, members: room.members.filter(m => m.userId !== "bob") };
    expect(applyTokenMove(revoked, "bob", reassigned, { ...move, expectedRevision: 1 })).toEqual({ ok: false, reason: "forbidden" });
  });
  it("requires reconciliation before the simulated client returns online", () => {
    const offline = nextConnectionState("online", "disconnect");
    expect(reconnectDelay(0, 0.5)).toBe(500);
    const connecting = nextConnectionState(offline, "connect");
    const syncing = nextConnectionState(connecting, "transportReady");
    const invalid = reconcileToken(initial, { ...initial, roomId: "foreign" });
    expect(invalid.status).toBe("resync");
    expect(syncing).toBe("synchronizing");
    const result = applyTokenMove(room, "dm", initial, move);
    if (!result.ok) throw new Error("expected authorized move");
    const fresh = reconcileToken(initial, result.token);
    expect(fresh.status).toBe("updated");
    expect(nextConnectionState(syncing, "snapshotReady")).toBe("online");
  });
});
