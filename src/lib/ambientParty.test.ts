import { describe, it, expect } from "vitest";
import { createPartyMotion, advanceParty, partyMembers, PARTY_IDS } from "./ambientParty";
const route = Array.from({length: 8}, (_, x) => ({x,y:0}));
describe("ambient party", () => {
  it("creates exactly four unique members with spacing", () => {
    const members = partyMembers(createPartyMotion(route,1)!);
    expect(members.map(m => m.id)).toEqual(PARTY_IDS);
    expect(members.map(m => m.position.x)).toEqual([3,2,1,0]);
  });
  it("moves and stops the entire party together", () => {
    const party = advanceParty(createPartyMotion(route,1)!,2,1);
    expect(partyMembers(party).map(m => m.position.x)).toEqual([5,4,3,2]);
    expect(partyMembers(advanceParty(party,2,0))).toEqual(partyMembers(party));
    expect(partyMembers(advanceParty(party,100,1)).map(m => m.position.x)).toEqual([7,6,5,4]);
  });
  it("rejects insufficient route length or invalid spacing", () => {
    expect(createPartyMotion(route.slice(0,2),1)).toBeNull();
    expect(createPartyMotion(route,0)).toBeNull();
  });
});
