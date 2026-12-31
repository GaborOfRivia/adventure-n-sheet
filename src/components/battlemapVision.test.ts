
import {describe,it,expect} from "vitest";
import {pactObserver,computeVision,normalizeSenses,explore,inRegion,MEMORY_GRID,normalizeMemory} from "./battlemapVision";
import {createTerrain} from "./battlemapTerrain";
import {createLight} from "./battlemapLighting";
import type {MapToken} from "./battlemapTokens";
const size={width:1000,height:800},grid=50;
const token=(id:string,x:number,y:number,patch:Partial<MapToken>={}):MapToken=>({id,x,y,name:id,style:"topdown",rotation:0,scale:1,...patch});
describe("native VTT vision",()=>{
  it("only reveals the observer's lit line of sight at night",()=>{
    const a=token("a",100,400),b=token("b",250,400),c=token("c",600,400);
    const light=createLight("torch",{x:250,y:400},grid,"l");
    const v=computeVision(a,[a,b,c],[],[light],size,grid,"night");
    expect(v.detections.get("b")).toBe("normal");expect(v.detections.has("c")).toBe(false);
    expect(computeVision(a,[a,b],[],[],size,grid,"night").detections.has("b")).toBe(false);
  });
  it("supports darkvision, blindsight and truesight with opaque wall occlusion",()=>{
    const a=token("a",100,400,{senses:{...normalizeSenses({}),darkvision:60,blindsight:30,truesight:10}});
    const near=token("near",170,400,{invisible:true}),middle=token("middle",300,400,{invisible:true}),visible=token("visible",350,400),behind=token("behind",520,400);
    const wall=createTerrain("wall",{x:450,y:0},{x:450,y:800},grid,"wall")!;
    const v=computeVision(a,[a,near,middle,visible,behind],[wall],[],size,grid,"night");
    expect(v.detections.get("near")).toBe("truesight");expect(v.detections.get("middle")).toBe("blindsight");expect(v.detections.get("visible")).toBe("normal");expect(v.detections.has("behind")).toBe(false);
    expect(v.regions.some(r=>inRegion(behind,r))).toBe(false);
  });
  it("tremorsense locates grounded creatures without exposing the map or aerial targets",()=>{
    const a=token("a",100,400,{senses:normalizeSenses({normal:0,tremorsense:60})});
    const ground=token("ground",250,400,{invisible:true}),air=token("air",250,450,{grounded:false});
    const v=computeVision(a,[a,ground,air],[],[],size,grid,"night");
    expect(v.regions).toHaveLength(0);expect(v.detections.get("ground")).toBe("tremorsense");expect(v.detections.has("air")).toBe(false);
    expect(computeVision({...a,grounded:false},[a,ground],[],[],size,grid,"night").detections.has("ground")).toBe(false);
  });
  it("retains explored cells and rejects invalid stored memory",()=>{
    const a=token("a",100,400,{senses:normalizeSenses({normal:15})});
    const v=computeVision(a,[a],[],[],size,grid,"day");
    const first=explore([],v.regions,size);expect(first.length).toBeGreaterThan(0);
    const second=explore(first,[],size);expect(second).toBe(first);
    expect(normalizeMemory([0,0,-1,MEMORY_GRID**2,"1"])).toEqual([0]);
  });
});

it("applies pact senses only to the linked observer without overwriting map settings",()=>{
 const hero={linkedMiniId:"hero",prayers:["devil","witch"]};
 const t=token("hero",100,100,{senses:normalizeSenses({darkvision:150})});
 const seen=pactObserver(t,hero);
 expect(seen.senses).toMatchObject({darkvision:150,truesight:60});
 expect(t.senses?.truesight).toBe(0);
 expect(pactObserver(t,{...hero,linkedMiniId:"other"})).toBe(t);
 expect(pactObserver({...t,senses:undefined},hero).senses?.darkvision).toBe(120);
 const hidden=token("hidden",200,100,{invisible:true});
 expect(computeVision(seen,[t,hidden],[],[],size,grid,"night").detections.get("hidden")).toBe("truesight");
});

it("applies Third Eye darkvision only to the current linked diviner",()=>{
 const hero={linkedMiniId:"hero",thirdEye:"dark",subclasses:{wizard:"diviner"},classLevels:[{classId:"wizard",level:10}]};
 const t=token("hero",20,20);
 expect(pactObserver(t,hero).senses?.darkvision).toBe(120);
 expect(pactObserver(t,{...hero,thirdEye:"read"})).toBe(t);
 expect(pactObserver(t,{...hero,linkedMiniId:"other"})).toBe(t);
});
