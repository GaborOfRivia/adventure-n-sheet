import { describe, it, expect } from "vitest";
import { createPartyMotion, advanceParty, partyMembers } from "./ambientParty";
import { continueParty } from "./ambientPartyContinuation";
const route = Array.from({length:8},(_,x)=>({x,y:0}));
const stopped = advanceParty(createPartyMotion(route)!,100,1);
describe("party continuation",()=>{
  it("preserves all four positions and trims history",()=>{
    const next = continueParty(stopped,[{x:7,y:0},{x:7,y:1},{x:7,y:2}])!;
    expect(partyMembers(next)).toEqual(partyMembers(stopped));
    expect(next.route.length).toBe(5);
    expect(partyMembers(advanceParty(next,1,1))[0].position).toEqual({x:7,y:1});
  });
  it("rejects disconnected, diagonal and reversing paths",()=>{
    for(const next of [[{x:8,y:0},{x:9,y:0}],[{x:7,y:0},{x:8,y:1}],[{x:7,y:0},{x:6,y:0}]]) expect(continueParty(stopped,next)).toBeNull();
  });
  it("rejects premature transitions",()=>{
    expect(continueParty(createPartyMotion(route)!,[{x:7,y:0},{x:8,y:0}])).toBeNull();
  });
});
