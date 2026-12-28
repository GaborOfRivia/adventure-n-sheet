import {useEffect,useRef,useState,type PointerEvent} from "react";
import {unprojectMapPoint,type MapToken} from "./battlemapTokens";
import {footprintRadius,overlapsBarrier,type Barrier} from "./battlemapCollision";
import type {Dimensions,Point,View,MapCamera} from "./battlemapMath";

export function placementIssue(p:Point,size:Dimensions,unit:number,tokens:MapToken[],walls:readonly Barrier[],scale=1){
  const r=footprintRadius(unit,scale);
  if(!Number.isFinite(p.x+p.y)||p.x<r||p.y<r||p.x>size.width-r||p.y>size.height-r)return "A térkép szélétől beljebb válassz helyet.";
  if(walls.some(w=>overlapsBarrier(p,r,w)))return "Itt fal vagy akadály van. Válassz másik pontot.";
  if(tokens.some(t=>Math.hypot(t.x-p.x,t.y-p.y)<unit*(scale+t.scale)*.49))return "Itt már áll egy figura. Válassz másik pontot.";
  return "";
}

export function MiniPlacement({mini,size,unit,tokens,walls,camera,view,commit,cancel}:{
  mini:MapToken;size:Dimensions;unit:number;tokens:MapToken[];walls:readonly Barrier[];camera:MapCamera;view:View;
  commit:(token:MapToken)=>void;cancel:()=>void;
}){
  const [notice,setNotice]=useState("");
  const start=useRef<{id:number;x:number;y:number}|null>(null);
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{if(e.key==="Escape")cancel();};
    window.addEventListener("keydown",key);
    return ()=>window.removeEventListener("keydown",key);
  },[cancel]);
  function up(e:PointerEvent<HTMLDivElement>){
    const down=start.current;start.current=null;
    if(!down||down.id!==e.pointerId||Math.hypot(down.x-e.clientX,down.y-e.clientY)>6)return;
    const rect=e.currentTarget.getBoundingClientRect();
    const p=unprojectMapPoint({x:(e.clientX-rect.left-view.x)/view.scale,y:(e.clientY-rect.top-view.y)/view.scale},size,camera);
    const issue=p?placementIssue(p,size,unit,tokens,walls,mini.scale):"Érintsd meg a térképet.";
    if(issue||!p){setNotice(issue);return;}
    commit({...mini,...p});
  }
  return <div style={{position:"absolute",inset:0,zIndex:35,cursor:"crosshair",touchAction:"none"}} aria-label="Mini lerakása"
    onPointerDown={e=>{
      if(e.button!==0||start.current){start.current=null;return;}
      start.current={id:e.pointerId,x:e.clientX,y:e.clientY};
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }} onPointerMove={e=>{const d=start.current;if(d&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>6)start.current=null;}}
    onPointerUp={up} onPointerCancel={()=>{start.current=null;}}>
    <div style={{display:"flex",alignItems:"center",gap:8,position:"absolute",top:8,left:"50%",transform:"translateX(-50%)",width:"max-content",maxWidth:"94%",background:"#201910f5",color:"#ffe1a3",border:"1px solid #b78a51",padding:"6px 10px",borderRadius:10,fontSize:13}}
      onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()}>
      <span role="status">{notice||mini.name+" – koppints a kívánt helyre"}</span>
      <button type="button" className="ans-map-button" onClick={cancel}>Mégse</button>
    </div>
  </div>;
}

export function miniGroup(mini:MapToken,count:number,size:Dimensions,unit:number,tokens:MapToken[],walls:readonly Barrier[]){
  const group:MapToken[]=[];
  const names=new Set(tokens.map(t=>t.name));
  const prefix=mini.name.replace(/ \d+$/,"").slice(0,63);
  let number=1;
  for(let r=0;r<=4&&group.length<count;r++){
    for(let y=-r;y<=r&&group.length<count;y++)for(let x=-r;x<=r&&group.length<count;x++){
      if(Math.max(Math.abs(x),Math.abs(y))!==r)continue;
      const pos={x:mini.x+x*unit*mini.scale,y:mini.y+y*unit*mini.scale};
      if(placementIssue(pos,size,unit,[...tokens,...group],walls,mini.scale)){
        if(!r)return [];
        continue;
      }
      let name=mini.name;
      if(count>1||names.has(name)){
        do{name=prefix+" "+number++;}while(names.has(name));
      }
      names.add(name);
      group.push({...mini,...pos,name,id:group.length?crypto.randomUUID():mini.id});
    }
  }
  return group;
}
