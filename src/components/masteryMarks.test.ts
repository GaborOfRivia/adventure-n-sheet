import {expect,it} from "vitest";
import {markTarget,labels} from "./masteryMarks";
import type {MapToken} from "./battlemapTokens";
const t:MapToken={id:"b",name:"B",x:1,y:2,scale:1,rotation:0,style:"portrait",encounter:{current:3,max:10}};
it("keeps all five marks distinct without stacking",()=>{
 let token=t;
 for(const id of Object.keys(labels)){
  token=markTarget(token,id,0)!;
  expect(markTarget(token,id,0)).toBeUndefined();
 }
 expect(token.masteryMarks).toHaveLength(5);
 expect(token.encounter).toEqual(t.encounter);
});
it("checks the displayed HP and never drops below zero",()=>{
 expect(markTarget(t,"graze",7,3)?.encounter).toEqual({current:0,max:10});
 expect(markTarget(t,"graze",2,4)).toBeUndefined();
 expect(markTarget(t,"graze",-2,3)).toBeUndefined();
 expect(t.encounter?.current).toBe(3);
});
it("excludes hidden targets, illusions and unsupported effects",()=>{
 expect(markTarget({...t,invisible:true},"slow",0)).toBeUndefined();
 expect(markTarget({...t,illusion:true},"graze",2,3)).toBeUndefined();
 expect(markTarget(t,"push",0)).toBeUndefined();
});
