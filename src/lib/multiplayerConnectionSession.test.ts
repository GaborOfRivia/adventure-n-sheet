import { describe, expect, it } from "vitest";
import { initialConnection, beginConnection, receiveConnectionEvent, canSendOperation, canReceiveSnapshot } from "./multiplayerConnectionSession";
describe("connection generation guards", () => {
  it("blocks sending until the current snapshot is ready", () => {
    const connecting = beginConnection(initialConnection);
    expect(canSendOperation(connecting, 1)).toBe(false);
    expect(canReceiveSnapshot(connecting, 1)).toBe(false);
    const syncing = receiveConnectionEvent(connecting, 1, "transportReady");
    expect(canReceiveSnapshot(syncing, 1)).toBe(true);
    expect(canSendOperation(syncing, 1)).toBe(false);
    expect(canSendOperation(receiveConnectionEvent(syncing, 1, "snapshotReady"), 1)).toBe(true);
  });
  it("ignores callbacks and snapshots from obsolete connections", () => {
    const first = beginConnection(initialConnection);
    const offline = receiveConnectionEvent(first, 1, "disconnect");
    const second = beginConnection(offline);
    expect(receiveConnectionEvent(second, 1, "transportReady")).toBe(second);
    expect(receiveConnectionEvent(second, 1, "disconnect")).toBe(second);
    const syncing = receiveConnectionEvent(second, 2, "transportReady");
    expect(receiveConnectionEvent(syncing, 1, "snapshotReady")).toBe(syncing);
    expect(canReceiveSnapshot(syncing, 1)).toBe(false);
  });
  it("ignores premature readiness and duplicate connection attempts", () => {
    const connecting = beginConnection(initialConnection);
    expect(beginConnection(connecting)).toBe(connecting);
    expect(receiveConnectionEvent(connecting, 1, "snapshotReady")).toBe(connecting);
    const offline = receiveConnectionEvent(connecting, 1, "disconnect");
    expect(receiveConnectionEvent(offline, 1, "transportReady")).toBe(offline);
  });
});
