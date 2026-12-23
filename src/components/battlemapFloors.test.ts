
import {describe,it,expect} from "vitest";
import {normalizeBook,findPortal,portalCell,normalizeDepth,nextLevel,type Portal} from "./battlemapFloors";
import {DEFAULT_GRID} from "./battlemapMath";
const map={id:"base",name:"base.png",blob:new Blob(["x"]),kind:"image" as const};
describe("floor system",()=>{
  it("migrates the existing map without changing its storage identity",()=>{
    const b=normalizeBook(undefined,map);expect(b.activeId).toBe("base");expect(b.floors[0]).toMatchObject({level:0,id:"base",blob:map.blob});
    expect(nextLevel(b.floors,1)).toBe(1);expect(nextLevel(b.floors,-1)).toBe(-1);
    expect(normalizeBook({...b,floors:[...b.floors,...b.floors]},map).floors).toHaveLength(1);
  });
  it("requires entry into a portal and prevents automatic bounce on arrival",()=>{
    const p:Portal={id:"stairs",from:"base",to:"upper",entry:{x:105,y:105,size:70},exit:{x:245,y:105,size:70},name:"Lépcső",bidirectional:true};
    expect(findPortal([p],"base",{x:35,y:105},{x:105,y:105})).toMatchObject({target:"upper",point:{x:245,y:105}});
    expect(findPortal([p],"upper",{x:245,y:105},{x:250,y:105})).toBeNull();
    expect(findPortal([p],"upper",{x:175,y:105},{x:245,y:105})).toMatchObject({target:"base",point:{x:105,y:105}});
    expect(findPortal([{...p,bidirectional:false}],"upper",{x:175,y:105},{x:245,y:105})).toBeNull();
  });
  it("uses the current grid and validates depth settings",()=>{
    expect(portalCell({x:101,y:145},DEFAULT_GRID,{width:500,height:500})).toEqual({x:105,y:175,size:70});
    expect(normalizeDepth({blur:100,darkness:-4,mode:"unknown"})).toMatchObject({blur:12,darkness:0,mode:"ascend"});
  });
});
