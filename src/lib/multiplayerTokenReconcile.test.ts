import { describe, expect, it } from "vitest";
import { reconcileToken } from "./multiplayerTokenReconcile";
import type { SyncedToken } from "./multiplayerTokenSync";

const current: SyncedToken = { roomId: "r", tokenId: "t", ownerId: "p", x: 5, y: 6, revision: 3 };
describe("trusted token snapshot reconciliation", () => {
  it("accepts a newer complete snapshot even after missed revisions", () => {
    const incoming = { ...current, x: 10, revision: 7 };
    expect(reconcileToken(current, incoming)).toEqual({ status: "updated", token: incoming });
  });
  it("ignores delayed snapshots", () => {
    expect(reconcileToken(current, { ...current, x: 0, revision: 2 })).toEqual({ status: "stale", token: current });
  });
  it("recognizes duplicate snapshots", () => {
    expect(reconcileToken(current, { ...current }).status).toBe("unchanged");
  });
  it("requests resync on conflicting equal revisions", () => {
    expect(reconcileToken(current, { ...current, ownerId: null }).status).toBe("resync");
  });
  it("rejects foreign or malformed snapshots", () => {
    for (const incoming of [{ ...current, roomId: "other" }, { ...current, tokenId: "other" }, { ...current, x: NaN }, { ...current, revision: -1 }])
      expect(reconcileToken(current, incoming)).toEqual({ status: "resync", token: current });
  });
});
