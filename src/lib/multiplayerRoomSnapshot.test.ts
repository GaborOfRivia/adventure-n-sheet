import { describe, expect, it } from "vitest";
import { acceptRoomSnapshot, projectRoomSnapshot, type RoomSnapshot } from "./multiplayerRoomSnapshot";
import type { GameRoom } from "./multiplayerPermissions";
const room: GameRoom = { id: "r", members: [{ userId: "dm", role: "dm" }, { userId: "p", role: "player" }] };
const token = { roomId: "r", tokenId: "t", ownerId: "p", x: 0, y: 0, revision: 0, hidden: true };
const snapshot: RoomSnapshot = { roomId: "r", revision: 1, tokens: [token] };
describe("room snapshot projection and replacement", () => {
  it("does not disclose hidden tokens even to their player owner", () => {
    expect(projectRoomSnapshot(room, "p", snapshot)?.tokens).toEqual([]);
    expect(projectRoomSnapshot(room, "dm", snapshot)?.tokens).toEqual([token]);
  });
  it("rejects outsiders and foreign rooms", () => {
    expect(projectRoomSnapshot(room, "outsider", snapshot)).toBeNull();
    expect(projectRoomSnapshot(room, "dm", { ...snapshot, roomId: "other" })).toBeNull();
  });
  it("replaces deleted tokens and ignores older snapshots", () => {
    const deleted = acceptRoomSnapshot(snapshot, { ...snapshot, revision: 2, tokens: [] });
    expect(deleted.tokens).toEqual([]);
    expect(acceptRoomSnapshot(deleted, snapshot)).toBe(deleted);
  });
  it("rejects duplicate identities and foreign tokens", () => {
    expect(acceptRoomSnapshot(snapshot, { ...snapshot, revision: 2, tokens: [token, token] })).toBe(snapshot);
    expect(acceptRoomSnapshot(snapshot, { ...snapshot, revision: 2, tokens: [{ ...token, roomId: "other" }] })).toBe(snapshot);
  });
});
