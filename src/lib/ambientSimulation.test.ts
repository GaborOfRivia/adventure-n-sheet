import {describe,it,expect} from "vitest";
import {createPartyMotion,partyMembers} from "./ambientParty";
import {startSimulation,stepSimulation} from "./ambientSimulation";
const grid=Array.from({length:5},()=>Array(8).fill(true));
const party=createPartyMotion(Array.from({length:5},(_,x)=>({x,y:0})),1)!;
describe("ambient simulation",()=>{
 it("walks, explores, chooses and resumes without teleporting",()=>{
   let s=startSimulation(party);
   const step=()=>{s=stepSimulation(s,grid,[{x:4,y:4}],0.25,4,()=>0.5)};
   step();
   expect(s.behavior.activity).toBe("exploring");
   const before=partyMembers(s.party);
   for(let i=0;i<22;i++)step();
   expect(s.behavior.activity).toBe("choosing");
   step();
   expect(s.behavior.activity).toBe("walking");
   expect(partyMembers(s.party)).toEqual(before);
   step();
   expect(partyMembers(s.party)[0].position).toEqual({x:4,y:1});
 });
 it("rests before retrying unavailable goals",()=>{
   const s=stepSimulation({party:{...party,distance:4},behavior:{activity:"choosing",remaining:0}},grid,[],0.25,1,()=>0);
   expect(s.behavior).toEqual({activity:"resting",remaining:2});
 });
});
