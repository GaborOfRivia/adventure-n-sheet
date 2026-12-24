import { describe, expect, it } from "vitest";
import { parseMultiplayerRequest } from "./multiplayerProtocol";
const request = { version: 1, requestId: "req-1", roomId: "room-1", command: { kind: "move", tokenId: "t", expectedRevision: 0, x: 1, y: 2 } };
const parse = (value: unknown) => parseMultiplayerRequest(JSON.stringify(value));
describe("multiplayer wire validation", () => {
  it("accepts valid commands", () => {
    expect(parse(request)).toEqual(request);
    for (const command of [
      { kind: "create", tokenId: "t", expectedRevision: 0, x: 0, y: 0 },
      { kind: "delete", tokenId: "t", expectedRevision: 0 },
      { kind: "visibility", tokenId: "t", expectedRevision: 0, hidden: true },
      { kind: "owner", tokenId: "t", expectedRevision: 0, ownerId: null },
    ]) expect(parse({ ...request, command })).not.toBeNull();
  });
  it("rejects identity and role injection", () => {
    expect(parse({ ...request, actorId: "dm" })).toBeNull();
    expect(parse({ ...request, command: { ...request.command, role: "dm" } })).toBeNull();
  });
  it("rejects unsupported versions and unknown commands", () => {
    expect(parse({ ...request, version: 2 })).toBeNull();
    expect(parse({ ...request, command: { ...request.command, kind: "unknown" } })).toBeNull();
  });
  it("rejects malformed revisions, identifiers and coordinates", () => {
    for (const patch of [{ expectedRevision: -1 }, { expectedRevision: 1.5 }, { tokenId: "" }, { x: "1" }, { y: null }])
      expect(parse({ ...request, command: { ...request.command, ...patch } })).toBeNull();
  });
  it("rejects malformed or oversized JSON", () => {
    expect(parseMultiplayerRequest("{")).toBeNull();
    expect(parseMultiplayerRequest(" ".repeat(8193))).toBeNull();
  });
});
