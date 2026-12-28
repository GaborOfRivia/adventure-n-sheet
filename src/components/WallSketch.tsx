import {useEffect,useRef,useState,type PointerEvent} from "react";
import {projectMapPoint,type Dimensions,type Grid,type MapCamera,type Point,type View} from "./battlemapMath";
import {unprojectMapPoint} from "./battlemapTokens";
import type {TerrainObject} from "./battlemapTerrain";
import {snapTerrain} from "./battlemapTerrain";
import {wallPath} from "./freehandWalls";

export function WallSketch({grid,size,camera,view,snap,objects,finish,vertices,painting=false,landscape=false}:{
  vertices?:Point[];painting?:boolean;landscape?:boolean;
  grid:Grid;size:Dimensions;camera:MapCamera;view:View;snap:boolean;objects:TerrainObject[];finish:(path:Point[])=>void
}){
  const stroke=useRef<{id:number;points:Point[]}|null>(null);
  const [preview,setPreview]=useState<Point[]>([]);
  function reset(){stroke.current=null;setPreview([]);}
  useEffect(()=>{
    const escape=(event:KeyboardEvent)=>{if(event.key==="Escape")reset();};
    window.addEventListener("keydown",escape);
    window.addEventListener("blur",reset);
    return ()=>{window.removeEventListener("keydown",escape);window.removeEventListener("blur",reset);};
  },[]);
  function sample(e:PointerEvent<SVGSVGElement>,first=false){
    const bounds=e.currentTarget.getBoundingClientRect();
    const p=unprojectMapPoint({x:(e.clientX-bounds.left-view.x)/view.scale,y:(e.clientY-bounds.top-view.y)/view.scale},size,camera);
    if(!p||!Number.isFinite(p.x+p.y))return;
    if(first&&(p.x<0||p.y<0||p.x>size.width||p.y>size.height))return;
    return {x:Math.min(size.width,Math.max(0,p.x)),y:Math.min(size.height,Math.max(0,p.y))};
  }
  function draw(e:PointerEvent<SVGSVGElement>,done=false){
    e.stopPropagation();
    const active=stroke.current;
    if(!active||active.id!==e.pointerId)return;
    const p=sample(e),points=active.points,prev=points[points.length-1];
    if(p&&(done||Math.hypot(p.x-prev.x,p.y-prev.y)>grid.size*.065)){
      if(points.length>=1024)active.points=points.filter((_,i)=>i%2===0);
      active.points.push(p);
    }else if(!done)return;
    const path=painting?active.points.slice():vertices?[snapTerrain(active.points[active.points.length-1],grid,size,snap)]:wallPath(active.points,grid,size,snap,objects);
    if(done){reset();finish(path);}
    else setPreview(path.length?path:[points[0]]);
  }
  const screen=(vertices?[...vertices,...preview]:preview).map(p=>{
    const q=projectMapPoint(p,size,camera);
    return {x:view.x+q.x*view.scale,y:view.y+q.y*view.scale};
  });
  const line=screen.map(p=>p.x+","+p.y).join(" ");
  return <svg aria-label={landscape?"Terepfestés":painting?"Padlófestés":vertices?"Sokszögrajzolás":"Szabadkézi falrajzolás"} style={{position:"absolute",inset:0,width:"100%",height:"100%",zIndex:25,touchAction:"none",cursor:"crosshair",pointerEvents:"auto"}}
    onPointerDown={e=>{
      e.stopPropagation();
      if(stroke.current||e.button!==0)return;
      const p=sample(e,true);if(!p)return;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      stroke.current={id:e.pointerId,points:[p]};setPreview([p]);
    }}
    onPointerMove={e=>draw(e)} onPointerUp={e=>draw(e,true)}
    onPointerCancel={e=>{if(stroke.current?.id===e.pointerId)reset();}}
    onLostPointerCapture={e=>{if(stroke.current?.id===e.pointerId)reset();}}>
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none">
      {vertices&&screen.length>=3&&<polygon points={line} fill="#efcb7330" stroke="#efcb73" strokeDasharray="5 6"/>}
      {vertices&&screen.map((p,i)=><circle key={i} cx={p.x} cy={p.y} r={4} fill="#ffda82"/>)}
      <polyline points={line} stroke="#291e17" strokeWidth="6"/>
      <polyline points={line} stroke="#ffda82" strokeWidth="3"/>
      {screen.length>0&&<circle cx={screen[0].x} cy={screen[0].y} r={7} stroke="#ffda82" strokeWidth={2}/>}
    </g>
  </svg>;
}
