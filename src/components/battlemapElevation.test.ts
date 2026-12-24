import {describe,it,expect} from "vitest";
import {elevationPatch,tokenElevation,tokenGrounded,tokenDistance} from "./battlemapElevation";
import {tokenProjection,unprojectMapPoint,type MapToken} from "./battlemapTokens";
import {createTerrain} from "./battlemapTerrain";
import {terrainBarriers,moveWithCollision} from "./battlemapCollision";
const size={width:1000,height:800},grid=70;
const token:MapToken={id:"a",name:"A",x:500,y:400,scale:1,rotation:0,style:"topdown"};
describe("native VTT elevation",()=>{
  it("preserves old grounded state and clamps heights",()=>{
    expect(tokenGrounded(token)).toBe(true);
    expect(tokenGrounded({...token,grounded:false})).toBe(false);
    expect(elevationPatch(700,"hovering")).toEqual({elevation:600,movementMode:"hovering",grounded:false});
    expect(elevationPatch(-5,"flying")).toEqual({elevation:0,movementMode:"ground",grounded:true});
    expect(tokenElevation({elevation:NaN})).toBe(0);
  });
  it("measures geometric distance in three dimensions",()=>{
    expect(tokenDistance(token,{...token,x:920,elevation:40},grid)).toEqual({horizontal:30,vertical:40,spatial:50});
  });
  it("raises standees while preserving the map coordinates and drag inversion",()=>{
    const fly={...token,x:530,y:440,elevation:10};
    const camera={mode:"tilted",yaw:35,tilt:45} as const;
    const p=tokenProjection(fly,size,camera,grid);
    expect(p.anchor.y).toBeLessThan(p.groundAnchor.y);
    const inverse=unprojectMapPoint(p.anchor,size,camera,p.z)!;
    expect(inverse.x).toBeCloseTo(fly.x);expect(inverse.y).toBeCloseTo(fly.y);
    expect(tokenProjection(fly,size,{...camera,mode:"top"},grid).anchor).toEqual({x:fly.x,y:fly.y});
  });
  it("blocks below a wall but lets tokens fly over it",()=>{
    const wall=createTerrain("wall",{x:400,y:100},{x:400,y:700},grid,"wall")!;
    const b=terrainBarriers([wall]),from={x:100,y:400},to={x:900,y:400};
    expect(moveWithCollision(from,to,20,b,size,b[0].height!/2).blocked).toBe(true);
    expect(moveWithCollision(from,to,20,b,size,b[0].height!+1).point).toEqual(to);
  });
});
