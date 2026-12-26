import { describe,expect,it } from "vitest";
import { initialRoomParty, roomPartyMembers, stepRoomParty, ROOM_PARTY_TRACKS, terrainPoint } from "./integratedRoomParty";
describe("party in the supplied room art",()=>{
  it("anchors the route to the supplied bridge and terrain",()=>{
    expect(ROOM_PARTY_TRACKS[0].path[0]).toEqual(terrainPoint([785,366]));
    expect(ROOM_PARTY_TRACKS[0].path.at(-1)).toEqual(ROOM_PARTY_TRACKS[0].path[0]);
    expect(ROOM_PARTY_TRACKS[1].path.at(-1)).toEqual(ROOM_PARTY_TRACKS[1].path[0]);
    for(const route of ROOM_PARTY_TRACKS)for(const [x,y] of route.path){expect(x).toBeGreaterThan(620);expect(x).toBeLessThan(940);expect(y).toBeGreaterThan(425);expect(y).toBeLessThan(555);}
  });
  it("walks four miniature adventurers with continuous motion and no teleporting on route changes",()=>{
    let state=initialRoomParty(),members=roomPartyMembers(state),changed=false;
    expect(members).toHaveLength(4);
    for(let i=0;i<2200;i++){
      const before=members;
      const next=stepRoomParty(state,.25,()=>.9);
      changed ||= next.route!==state.route;state=next;members=roomPartyMembers(state);
      for(let j=0;j<members.length;j++){expect(Math.hypot(members[j]!.x-before[j]!.x,members[j]!.y-before[j]!.y)).toBeLessThan(3);}
    }
    expect(changed).toBe(true);
  });
});
