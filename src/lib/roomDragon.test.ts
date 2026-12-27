import { describe,expect,it } from "vitest";
import { ROOM_DRAGON_COVERS,ROOM_DRAGON_ROUTES,nextRoomDragon,roomDragonPose } from "./roomDragon";
import type { RoomPoint } from "./integratedRoomParty";
function inside([x,y]:RoomPoint,shape:readonly RoomPoint[]){
  let contained=false;
  for(let i=0,j=shape.length-1;i<shape.length;j=i++){
    const [xi,yi]=shape[i]!,[xj,yj]=shape[j]!;
    if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)contained=!contained;
  }
  return contained;
}
describe("integrated room dragon",()=>{
  it("uses eight distinct corridors with both endpoints behind authored cover",()=>{
    expect(ROOM_DRAGON_ROUTES).toHaveLength(8);
    for(const route of ROOM_DRAGON_ROUTES){
      expect(route.covers.some(id=>inside(route.points[0],ROOM_DRAGON_COVERS[id]!)),route.name+" entrance").toBe(true);
      expect(route.covers.some(id=>inside(route.points[3],ROOM_DRAGON_COVERS[id]!)),route.name+" exit").toBe(true);
      expect(route.points[0]).not.toEqual(route.points[3]);
    }
  });
  it("randomizes without immediate repeats and visits every route before recycling",()=>{
    let flight=nextRoomDragon(0,undefined,()=>.4);
    const visited=new Set([flight.route]);
    for(let i=1;i<8;i++){const next=nextRoomDragon(flight.start+flight.duration,flight,()=>.4);
      expect(next.route).not.toBe(flight.route);visited.add(next.route);flight=next;}
    expect(visited.size).toBe(8);
    expect(nextRoomDragon(flight.start+flight.duration,flight,()=>.4).route).not.toBe(flight.route);
  });
  it("travels continuously at bounded speed and has smooth fully hidden endpoints",()=>{
    for(let route=0;route<8;route++){
      const values=[(route+.5)/8,.6,.5,.5,.5];let n=0;
      const flight=nextRoomDragon(0,undefined,()=>values[n++]??.5);
      expect(flight.route).toBe(route);
      expect(roomDragonPose(flight,flight.start-.01)).toBeNull();
      expect(roomDragonPose(flight,flight.start+flight.duration+.01)).toBeNull();
      const start=roomDragonPose(flight,flight.start)!;
      expect(start.alpha).toBe(0);
      expect([start.x,start.y]).toEqual(ROOM_DRAGON_ROUTES[route]!.points[0]);
      let prev=start;
      for(let i=1;i<100;i++){
        const pose=roomDragonPose(flight,flight.start+flight.duration*i/100)!;
        expect(Math.hypot(pose.x-prev.x,pose.y-prev.y)).toBeLessThan(9);
        expect(pose.facing).toBe(start.facing);
        expect(pose.covers).toBe(start.covers);
        expect(pose.x).toBeGreaterThan(420);expect(pose.x).toBeLessThan(1100);
        expect(pose.y).toBeGreaterThan(285);expect(pose.y).toBeLessThan(550);
        prev=pose;
      }
      const end=roomDragonPose(flight,flight.start+flight.duration-1e-8)!;
      expect(end.alpha).toBeLessThan(.001);
      expect(end.x).toBeCloseTo(ROOM_DRAGON_ROUTES[route]!.points[3][0],4);
      expect(end.y).toBeCloseTo(ROOM_DRAGON_ROUTES[route]!.points[3][1],4);
    }
  });
});
