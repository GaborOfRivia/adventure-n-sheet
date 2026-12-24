import { describe, expect, it, vi } from "vitest";
import { createSimulatedTransport } from "./multiplayerTransport";
import type { MultiplayerRequest } from "./multiplayerProtocol";
const request: MultiplayerRequest = { version: 1, requestId: "req", roomId: "r", command: { kind: "delete", tokenId: "t", expectedRevision: 0 } };
describe("simulated transport contract", () => {
  it("delivers events and records requests", () => {
    const sim = createSimulatedTransport();
    const receive = vi.fn();
    sim.transport.connect("r", receive);
    sim.deliver({ kind: "ready" });
    sim.transport.send(request);
    expect(receive).toHaveBeenCalledWith({ kind: "ready" });
    expect(sim.sent).toEqual([request]);
  });
  it("rejects sends to a foreign room or disconnected session", () => {
    const sim = createSimulatedTransport();
    expect(() => sim.transport.send(request)).toThrow();
    sim.transport.connect("other", vi.fn());
    expect(() => sim.transport.send(request)).toThrow();
  });
  it("does not let old cleanup close a new session", () => {
    const sim = createSimulatedTransport();
    const close = sim.transport.connect("r", vi.fn());
    sim.deliver({ kind: "disconnected" });
    const receive = vi.fn();
    sim.transport.connect("r", receive);
    close();
    sim.deliver({ kind: "ready" });
    expect(receive).toHaveBeenCalledOnce();
  });
});
