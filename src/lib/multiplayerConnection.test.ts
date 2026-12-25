import { describe, expect, it } from "vitest";
import { nextConnectionState, reconnectDelay } from "./multiplayerConnection";
describe("multiplayer connection policy", () => {
  it("requires a fresh snapshot before becoming online", () => {
    expect(nextConnectionState("offline", "connect")).toBe("connecting");
    expect(nextConnectionState("connecting", "transportReady")).toBe("synchronizing");
    expect(nextConnectionState("synchronizing", "snapshotReady")).toBe("online");
  });
  it("ignores out-of-order events", () => {
    expect(nextConnectionState("offline", "snapshotReady")).toBe("offline");
    expect(nextConnectionState("connecting", "snapshotReady")).toBe("connecting");
  });
  it("returns offline on disconnect", () => {
    expect(nextConnectionState("online", "disconnect")).toBe("offline");
    expect(nextConnectionState("synchronizing", "disconnect")).toBe("offline");
  });
  it("backs off and caps retry delay", () => {
    expect(reconnectDelay(0, 0.5)).toBe(500);
    expect(reconnectDelay(2, 0.5)).toBe(2000);
    expect(reconnectDelay(100, 1)).toBe(30000);
  });
  it("handles invalid retry inputs", () => {
    expect(reconnectDelay(NaN, NaN)).toBe(500);
    expect(reconnectDelay(-1, -1)).toBe(250);
  });
});
