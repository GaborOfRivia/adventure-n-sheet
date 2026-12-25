import { describe, expect, it } from "vitest";
import { initialRecovery, startRecovery, recoveryTransportReady, recoveryDisconnected, recoverySnapshot } from "./multiplayerRecovery";
const snapshot = { roomId: "r", revision: 1, tokens: [] };
describe("room recovery coordinator", () => {
  it("becomes online only after a current room snapshot", () => {
    const syncing = recoveryTransportReady(startRecovery(initialRecovery("r")), 1);
    expect(recoverySnapshot(syncing, 1, { ...snapshot, roomId: "other" })).toBe(syncing);
    expect(recoverySnapshot(syncing, 1, snapshot).connection.state).toBe("online");
  });
  it("clears cached data on disconnect and rejects obsolete callbacks", () => {
    const online = recoverySnapshot(recoveryTransportReady(startRecovery(initialRecovery("r")), 1), 1, snapshot);
    const disconnected = recoveryDisconnected(online, 1, 0.5);
    expect(disconnected.retryMs).toBe(500);
    expect(disconnected.state.snapshot).toBeNull();
    const syncing = recoveryTransportReady(startRecovery(disconnected.state), 2);
    expect(recoverySnapshot(syncing, 1, snapshot)).toBe(syncing);
    expect(recoverySnapshot(syncing, 2, snapshot).connection.state).toBe("online");
  });
  it("increases retry delay and ignores duplicate disconnects", () => {
    const first = recoveryDisconnected(startRecovery(initialRecovery("r")), 1, 0.5);
    expect(recoveryDisconnected(first.state, 1, 0.5).retryMs).toBeNull();
    expect(recoveryDisconnected(startRecovery(first.state), 2, 0.5).retryMs).toBe(1000);
  });
});
