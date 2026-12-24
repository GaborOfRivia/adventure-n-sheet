import { describe, expect, it } from "vitest";
import { canAssignToken, canManageRoom, canMoveToken, type GameRoom } from "./multiplayerPermissions";

const room: GameRoom = { id: "room-a", members: [
  { userId: "dm", role: "dm" },
  { userId: "alice", role: "player" },
  { userId: "bob", role: "player" },
] };
const token = { roomId: room.id, tokenId: "token-a", ownerId: "alice" };
describe("multiplayer permissions", () => {
  it("allows the DM and token owner to move a token", () => {
    expect(canMoveToken(room, "dm", token)).toBe(true);
    expect(canMoveToken(room, "alice", token)).toBe(true);
  });
  it("denies other players and outsiders", () => {
    expect(canMoveToken(room, "bob", token)).toBe(false);
    expect(canMoveToken(room, "outsider", token)).toBe(false);
    expect(canMoveToken(room, "outsider", { ...token, ownerId: "outsider" })).toBe(false);
  });
  it("rejects cross-room operations even for the DM", () => {
    expect(canMoveToken(room, "dm", { ...token, roomId: "room-b" })).toBe(false);
    expect(canAssignToken(room, "dm", { ...token, roomId: "room-b" }, "alice")).toBe(false);
  });
  it("restricts ownership changes to the DM and room members", () => {
    expect(canManageRoom(room, "alice")).toBe(false);
    expect(canAssignToken(room, "alice", token, "bob")).toBe(false);
    expect(canAssignToken(room, "dm", token, "outsider")).toBe(false);
    expect(canAssignToken(room, "dm", token, "bob")).toBe(true);
    expect(canAssignToken(room, "dm", token, null)).toBe(true);
  });
  it("denies ambiguous membership", () => {
    const duplicate: GameRoom = { ...room, members: [...room.members, { userId: "alice", role: "dm" }] };
    expect(canMoveToken(duplicate, "alice", token)).toBe(false);
  });
});
