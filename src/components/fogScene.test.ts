import {describe,it,expect} from "vitest";
import {fogMarkers,fogLighting} from "./fogScene";
import {computeVision,inside,normalizeSenses,type Vision,type Detection} from "./battlemapVision";
import {createTerrain} from "./battlemapTerrain";
import {createLight} from "./battlemapLighting";
import type {MapToken} from "./battlemapTokens";
const size={width:100,height:100},grid=10;
const token=(id:string,x:number,y:number,extra:Partial<MapToken>={}):MapToken=>({id,name:"Private "+id,x,y,style:"topdown",rotation:0,scale:1,...extra});
const observer=token("self",20,50);
const wall=createTerrain("wall",{x:50,y:0},{x:50,y:100},grid,"wall")!;
describe("protected fog scene projection",()=>{
  it("only sends normal positions that really lie inside the observer's optical regions",()=>{
    const seen=token("seen",30,60),behind=token("behind",80,50),hidden=token("hidden",25,50,{invisible:true}),illusion=token("illusion",25,40,{illusion:true});
    const tokens=[observer,seen,behind,hidden,illusion],sight=computeVision(observer,tokens,[wall],[],size,grid,"day");
    expect(fogMarkers(observer,tokens,sight,size,grid)).toEqual([{x:30,y:60,radius:5,kind:"normal"}]);
  });
  it("shows anonymous sense markers, not identities or optical images in darkness",()=>{
    const normal=token("normal",25,50),hidden=token("hidden",30,50,{invisible:true}),illusion=token("illusion",35,50,{illusion:true}),tremor=token("tremor",80,50);
    const sight:Vision={regions:[{sense:"blindsight",points:[{x:0,y:0},{x:45,y:0},{x:45,y:100},{x:0,y:100}]}],special:[],detections:new Map<string,Detection>([["normal","normal"],["hidden","blindsight"],["illusion","truesight"],["tremor","tremorsense"]])};
    const markers=fogMarkers(observer,[observer,normal,hidden,illusion,tremor],sight,size,grid);
    expect(markers.map(m=>m.kind)).toEqual(["blindsight","blindsight","truesight","tremorsense"]);
    expect(markers.every(m=>Object.keys(m).sort().join(",")==="kind,radius,x,y")).toBe(true);
  });
  it("stays dark at night until a sense or a local light supplies real vision",()=>{
    const other=token("other",30,50),tokens=[observer,other];
    expect(fogMarkers(observer,tokens,computeVision(observer,tokens,[],[],size,grid,"night"),size,grid)).toEqual([]);
    const dark=token("self",20,50,{senses:normalizeSenses({normal:0,darkvision:60})});
    expect(fogMarkers(dark,[dark,other],computeVision(dark,[dark,other],[],[],size,grid,"night"),size,grid)[0]?.kind).toBe("normal");
  });
  it("clips local lights by opaque walls and follows attached tokens",()=>{
    const torch={...createLight("torch",{x:5,y:5},grid,"torch"),radius:90,tokenId:"self"};
    const lighting=fogLighting([observer],[wall],[torch,{...torch,id:"off",enabled:false}],size,"night",125);
    expect(lighting.strength).toBe(100);expect(lighting.lights).toHaveLength(1);
    expect(lighting.lights[0]).toMatchObject({x:20,y:50,radius:90});
    expect(inside({x:30,y:50},lighting.lights[0].points)).toBe(true);
    expect(inside({x:80,y:50},lighting.lights[0].points)).toBe(false);
  });
});
