import { describe, expect, it } from "vitest";
import { dispatchRoomOperation } from "./multiplayerRoomDispatch";
import type { GameRoom } from "./multiplayerPermissions";
import type { RoomSnapshot } from "./multiplayerRoomSnapshot";
const room: GameRoom = { id: "r", members: [{ userId: "dm", role: "dm" }, { userId: "p", role: "player" }] };
const snapshot: RoomSnapshot = { roomId: "r", revision: 5, tokens: [{ roomId: "r", tokenId: "t", ownerId: "p", hidden: false, x: 0, y: 0, revision: 2 }] };
const move = { kind: "move", tokenId: "t", expectedRevision: 2, x: 1, y: 2 } as const;
describe("room operation dispatcher", () => {
  it("increments room and token revisions together", () => {
    const result = dispatchRoomOperation(room, "p", snapshot, move);
    expect(result).toEqual({ ok: true, snapshot: { ...snapshot, revision: 6, tokens: [{ ...snapshot.tokens[0], x: 1, y: 2, revision: 3 }] } });
  });
  it("invalidates stale management commands after movement", () => {
    const moved = dispatchRoomOperation(room, "p", snapshot, move);
    if (!moved.ok) throw new Error("move failed");
    expect(dispatchRoomOperation(room, "dm", moved.snapshot, { kind: "delete", tokenId: "t", expectedRevision: 5 })).toEqual({ ok: false, reason: "conflict" });
  });
  it("rejects unauthorized and repeated moves", () => {
    expect(dispatchRoomOperation(room, "outsider", snapshot, move)).toEqual({ ok: false, reason: "forbidden" });
    const moved = dispatchRoomOperation(room, "p", snapshot, move);
    if (!moved.ok) throw new Error("move failed");
    expect(dispatchRoomOperation(room, "p", moved.snapshot, move)).toEqual({ ok: false, reason: "conflict" });
  });
});
