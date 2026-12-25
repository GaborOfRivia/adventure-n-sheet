import { describe, expect, it } from "vitest";
import { applyTokenMove, type SyncedToken } from "./multiplayerTokenSync";
import type { GameRoom } from "./multiplayerPermissions";
const room: GameRoom = { id: "r", members: [{ userId: "p", role: "player" }, { userId: "dm", role: "dm" }] };
const token: SyncedToken = { roomId: "r", tokenId: "t", ownerId: "p", x: 0, y: 0, revision: 0 };
const move = { tokenId: "t", expectedRevision: 0, x: 5, y: 10 };
describe("token synchronization", () => {
  it("applies an authorized move without mutating input", () => {
    expect(applyTokenMove(room, "p", token, move)).toEqual({ ok: true, token: { ...token, x: 5, y: 10, revision: 1 } });
    expect(token.revision).toBe(0);
  });
  it("rejects stale updates", () => {
    expect(applyTokenMove(room, "dm", { ...token, revision: 1 }, move)).toEqual({ ok: false, reason: "conflict" });
  });
  it("rejects outsiders and cross-room tokens", () => {
    expect(applyTokenMove(room, "other", token, move)).toEqual({ ok: false, reason: "forbidden" });
    expect(applyTokenMove(room, "dm", { ...token, roomId: "other" }, move)).toEqual({ ok: false, reason: "forbidden" });
  });
  it("rejects malformed moves", () => {
    for (const command of [{ ...move, x: Infinity }, { ...move, tokenId: "other" }, { ...move, expectedRevision: -1 }])
      expect(applyTokenMove(room, "p", token, command)).toEqual({ ok: false, reason: "invalid" });
  });
});
