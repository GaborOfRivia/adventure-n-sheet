import { describe, expect, it } from "vitest";
import { applyRoomCommand } from "./multiplayerRoomCommands";
import { projectRoomSnapshot, type RoomSnapshot } from "./multiplayerRoomSnapshot";
import type { GameRoom } from "./multiplayerPermissions";
const room: GameRoom = { id: "r", members: [{ userId: "dm", role: "dm" }, { userId: "p", role: "player" }] };
const empty: RoomSnapshot = { roomId: "r", revision: 0, tokens: [] };
const create = { kind: "create", tokenId: "t", expectedRevision: 0, x: 1, y: 2 } as const;
describe("room commands", () => {
  it("creates hidden tokens by default and supports explicit reveal", () => {
    const created = applyRoomCommand(room, "dm", empty, create);
    if (!created.ok) throw new Error("create failed");
    expect(projectRoomSnapshot(room, "p", created.snapshot)?.tokens).toEqual([]);
    const revealed = applyRoomCommand(room, "dm", created.snapshot, { kind: "visibility", tokenId: "t", expectedRevision: 1, hidden: false });
    if (!revealed.ok) throw new Error("reveal failed");
    expect(projectRoomSnapshot(room, "p", revealed.snapshot)?.tokens).toHaveLength(1);
    expect(revealed.snapshot.tokens[0].revision).toBe(1);
  });
  it("rejects player management and stale commands", () => {
    expect(applyRoomCommand(room, "p", empty, create)).toEqual({ ok: false, reason: "forbidden" });
    expect(applyRoomCommand(room, "dm", { ...empty, revision: 1 }, create)).toEqual({ ok: false, reason: "conflict" });
  });
  it("assigns only members and deletes with a new room revision", () => {
    const created = applyRoomCommand(room, "dm", empty, create);
    if (!created.ok) throw new Error("create failed");
    const owner = { kind: "owner", tokenId: "t", expectedRevision: 1 } as const;
    expect(applyRoomCommand(room, "dm", created.snapshot, { ...owner, ownerId: "outsider" })).toEqual({ ok: false, reason: "invalid" });
    const assigned = applyRoomCommand(room, "dm", created.snapshot, { ...owner, ownerId: "p" });
    if (!assigned.ok) throw new Error("assign failed");
    expect(assigned.snapshot.tokens[0].ownerId).toBe("p");
    expect(applyRoomCommand(room, "dm", assigned.snapshot, { kind: "delete", tokenId: "t", expectedRevision: 2 })).toEqual({ ok: true, snapshot: { ...empty, revision: 3 } });
  });
});
