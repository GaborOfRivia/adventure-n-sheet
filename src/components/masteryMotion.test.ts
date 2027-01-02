import {it,expect} from "vitest";
import {pushMini,tickMarks} from "./masteryMotion";
import type {MapToken} from "./battlemapTokens";
const a:MapToken={id:"a",x:50,y:100,name:"A",rotation:0,scale:1,style:"portrait"};
const t={...a,id:"t",x:100};
const field={size:{width:300,height:300},barriers:[]};
it("moves directly away, respecting maximum distance and bounds",()=>{
 expect(pushMini([a,t],"a",t,10,50,field)).toMatchObject({x:200,y:100});
 expect(pushMini([a,t],"a",t,11,50,field)).toBeUndefined();
 expect(pushMini([a,t],"a",{...t,x:250},5,50,field)).toBeUndefined();
 expect(pushMini([a,t],"a",{...t,y:150},5,50,field)?.x).toBeCloseTo(135.355);
});
it("does not slide around a wall or cross another miniature",()=>{
 expect(pushMini([a,t,{...t,x:150,y:150,id:"b"}],"a",t,10,50,field)?.x).toBe(200);
 expect(pushMini([a,t,{...t,x:100,y:150,id:"b"}],"a",{...t,x:50,y:150},5,50,field)?.y).toBe(200);
 const wall={id:"w",a:{x:150,y:0},b:{x:150,y:200},radius:2,opaque:true};
 expect(pushMini([a,t],"a",t,10,50,{...field,barriers:[wall]})).toBeUndefined();
 expect(pushMini([a,t,{...t,x:150,id:"b"}],"a",t,10,50,field)).toBeUndefined();
});
it("expires only the acting hero's marks at their correct turn boundary",()=>{
 const token:MapToken={...t,masteryMarks:["slow","sap","numb","topple","vex"],masteryTimers:["slow","sap","numb","vex"].map(id=>({id,by:id==="sap"?"other":"self",phase:"start"}))};
 const start=tickMarks(tickMarks(token,"self","end"),"self","start");
 expect(start.masteryMarks).toEqual(["sap","topple","vex"]);
 expect(tickMarks(start,"self","end").masteryMarks).toEqual(["sap","topple"]);
});
