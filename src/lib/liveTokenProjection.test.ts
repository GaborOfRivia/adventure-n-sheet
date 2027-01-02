import {describe,it,expect} from "vitest";
import {projectLiveTokens,parseLiveTokens} from "./liveTokenProjection";
import type {MapToken} from "@/components/battlemapTokens";
const token:MapToken={id:"hero",name:"Hős",x:500,y:100,scale:2,rotation:0,style:"topdown",senses:{darkvision:60} as MapToken["senses"],top:{blob:new Blob(["x"]),name:"secret.png",kind:"image"}};
describe("public token projection",()=>{
  it("shares only explicitly chosen public geometry, never assets or private properties",()=>{
    const tokens=[token,{...token,id:"hidden",invisible:true},{...token,id:"illusion",illusion:true},{...token,id:"unselected"}];
    const projected=projectLiveTokens(tokens,new Set(["hero","hidden","illusion"]),{width:1000,height:500},70);
    expect(projected).toEqual([{id:"hero",label:"Hős",x:.5,y:.2,diameter:.14}]);
    expect(parseLiveTokens(projected)).toEqual(projected);
    expect(projectLiveTokens(tokens,new Set(),{width:1000,height:500},70)).toEqual([]);
  });
  it("rejects malformed or duplicate published markers",()=>{
    const good={id:"a",label:"A",x:.5,y:.2,diameter:.1};
    expect(()=>parseLiveTokens([{...good,secret:"no"}])).toThrow();
    expect(()=>parseLiveTokens([{...good,x:2}])).toThrow();
    expect(()=>parseLiveTokens([good,good])).toThrow();
  });
});

import {mergeEffects} from "./liveMastery";
it("publishes only known effects within the live label limit",()=>{
 const marked={...token,name:"H".repeat(90),masteryMarks:["slow","slow","topple","secret"],encounter:{current:17}};
 const projected=projectLiveTokens([marked],new Set(["hero"]),{width:1000,height:500},70);
 expect(projected[0].label).toHaveLength(80);
 expect(projected[0].label.endsWith(" ⟡ −10 láb · Földön")).toBe(true);
 expect(parseLiveTokens(projected)).toEqual(projected);
 expect(projected[0]).not.toHaveProperty("encounter");
});
it("only updates already published, selected minis and keeps remote positions on expiry",()=>{
 const snapshot=[{id:"hero",label:"Hős",x:.1,y:.3,diameter:.1}];
 const selected=new Set(["hero"]);
 const changes=[{...token,masteryMarks:["slow"]},{...token,id:"other"}];
 const pushed=mergeEffects(snapshot,changes,selected,{width:1000,height:500});
 expect(pushed).toEqual([{...snapshot[0],x:.5,y:.2,label:"Hős ⟡ −10 láb"}]);
 expect(mergeEffects(snapshot,changes,new Set())).toEqual(snapshot);
 expect(mergeEffects(snapshot,[{...token,invisible:true}],selected,{width:1000,height:500})).toEqual(snapshot);
 expect(mergeEffects(pushed,[{...token,x:7}],selected)).toEqual([{...pushed[0],label:"Hős"}]);
});
