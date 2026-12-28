// @vitest-environment jsdom
import {act} from "react";
import {createRoot} from "react-dom/client";
import {expect,it,vi} from "vitest";
import {MiniPlacement} from "./MiniPlacement";
import {projectMapPoint} from "./battlemapMath";
import type {MapToken} from "./battlemapTokens";

it.each(["top","tilted"] as const)("places at the chosen point after drag and occupied point in %s",mode=>{
  const host=document.createElement("div"),root=createRoot(host),commit=vi.fn(),cancel=vi.fn();
  const camera={mode,tilt:48,yaw:35},view={x:-120,y:25,scale:1.75},size={width:900,height:600};
  const mini:MapToken={id:"new",name:"Őr",x:0,y:0,scale:1,rotation:30,style:"topdown"};
  act(()=>root.render(<MiniPlacement {...{mini,view,camera,size,commit,cancel}} unit={60} walls={[]} tokens={[{...mini,id:"old",x:450,y:300}]}/>));
  const send=(type:string,x:number)=>{
    const p=projectMapPoint({x,y:300},size,camera);
    act(()=>{host.firstElementChild!.dispatchEvent(new MouseEvent(type,{bubbles:true,clientX:view.x+p.x*view.scale,clientY:view.y+p.y*view.scale}));});
  };
  send("pointerdown",200);send("pointermove",330);send("pointerup",200);
  send("pointerdown",450);send("pointerup",450);
  expect(commit).not.toHaveBeenCalled();
  expect(host.textContent).toContain("már áll");
  send("pointerdown",250);send("pointerup",250);
  expect(commit).toHaveBeenCalledTimes(1);
  const t=commit.mock.calls[0][0];
  expect(Math.hypot(t.x-250,t.y-300)).toBeLessThan(2);
  expect(t.rotation).toBe(30);
  act(()=>root.unmount());
});
