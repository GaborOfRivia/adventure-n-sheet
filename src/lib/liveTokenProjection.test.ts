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
