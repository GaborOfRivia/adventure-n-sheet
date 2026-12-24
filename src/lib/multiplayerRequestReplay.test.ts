import { describe, expect, it } from "vitest";
import { classifyRequest, requestFingerprint } from "./multiplayerRequestReplay";
import type { MultiplayerRequest } from "./multiplayerProtocol";
const request: MultiplayerRequest = { version: 1, roomId: "r", requestId: "req", command: { kind: "move", tokenId: "t", expectedRevision: 0, x: 1, y: 2 } };
const receipt = { actorId: "p", roomId: "r", requestId: "req", fingerprint: requestFingerprint(request) };
describe("request replay classification", () => {
  it("recognizes new and repeated requests", () => {
    expect(classifyRequest("p", request, null)).toBe("new");
    expect(classifyRequest("p", request, receipt)).toBe("duplicate");
  });
  it("rejects changed payloads with the same request ID", () => {
    expect(classifyRequest("p", { ...request, command: { kind: "delete", tokenId: "t", expectedRevision: 0 } }, receipt)).toBe("conflict");
  });
  it("rejects receipts from another actor or room", () => {
    expect(classifyRequest("other", request, receipt)).toBe("conflict");
    expect(classifyRequest("p", { ...request, roomId: "other" }, receipt)).toBe("conflict");
  });
});
