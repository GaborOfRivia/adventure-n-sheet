import {useEffect,useRef} from "react";
import type {Dimensions} from "./battlemapMath";
import type {TerrainObject} from "./battlemapTerrain";

export function paintLandscape(c:CanvasRenderingContext2D,items:readonly TerrainObject[],phase=0){
  c.save();
  c.lineCap="round";c.lineJoin="round";
  for(const kind of ["road","lake","river","ford","bridge"] as const)for(const o of items){
    if(o.kind!=="landscape"||o.feature!==kind||!o.outline)continue;
    const points=o.outline,u=o.unit,w=u*o.scale;
    c.save();c.beginPath();
    points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));
    const stroke=(color:string,width:number)=>{c.strokeStyle=color;c.lineWidth=width;c.stroke();};
    if(kind==="road"){
      stroke("#63492f",w*1.07);stroke("#98704b",w);stroke("#bf9161",w*.77);
      c.setLineDash([u*.14,u*.38,u*.05,u*.7]);stroke("#e2ba8388",w*.12);
    }else if(kind==="river"){
      stroke("#685d42",w*1.15);stroke("#85b6a4",w*1.02);stroke("#408a90",w*.88);stroke("#266478",w*.55);
      c.setLineDash([u*.46,u*.7,u*.14,u]);c.lineDashOffset=-phase*u;
      stroke("#a4f3e8ac",w*.043);
    }else if(kind==="lake"){
      c.closePath();stroke("#72664a",u*.33);stroke("#93c9ad",u*.2);
      c.fillStyle="#347e87";c.fill();c.clip();
      const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
      const left=Math.min(...xs),top=Math.min(...ys),dx=Math.max(...xs)-left,dy=Math.max(...ys)-top;
      const grad=c.createRadialGradient(left+dx/2,top+dy/2,0,left+dx/2,top+dy/2,Math.max(dx,dy)*.56);
      grad.addColorStop(0,"#18485f");grad.addColorStop(1,"#69ae9e");c.fillStyle=grad;c.fillRect(left,top,dx,dy);
      c.beginPath();
      for(let i=0;i<Math.min(260,dx*dy*2/(u*u));i++){
        const x=left+(i*.618%1)*dx+Math.sin(phase*2+i)*u*.13,y=top+(i*.417%1)*dy;
        c.moveTo(x,y);c.quadraticCurveTo(x+u*.14,y+Math.sin(i+phase)*u*.07,x+u*.32,y);
      }
      stroke("#aaf4eb80",u*.027);
    }else{
      const [a,b]=points,len=Math.hypot(a.x-b.x,a.y-b.y);
      c.translate(a.x,a.y);c.rotate(Math.atan2(b.y-a.y,b.x-a.x));
      const n=Math.max(1,Math.min(160,Math.ceil(len/(u*(kind==="ford"?.46:.23)))));
      if(kind==="bridge"){
        c.fillStyle="#412f28";c.fillRect(0,-w*.5,len,w);
        for(let i=0;i<n;i++){
          c.fillStyle=["#ad7750","#bc8b5a","#996341"][i%3];
          c.fillRect(i*len/n,-w*.47,len/n*.92,w*.94);
        }
        for(const y of [-.42,.42]){
          c.fillStyle="#503624";c.fillRect(0,y*w-u*.04,len,u*.08);
          c.fillStyle="#d6aa73";c.fillRect(0,y*w-u*.04,len,u*.023);
        }
      }else for(let i=0;i<n;i++){
        c.beginPath();c.ellipse((i+.5)*len/n,Math.sin(i*4)*w*.15,len/n*.44,w*.22,.15,0,Math.PI*2);
        c.fillStyle=i%2?"#a7a48a":"#858474";c.fill();stroke("#504e41",u*.035);
      }
    }
    c.restore();
  }
  c.restore();
}

export function LandscapeLayer({items,size}:{items:TerrainObject[];size:Dimensions}){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current,ctx=canvas?.getContext("2d");if(!canvas||!ctx)return;
    const ratio=Math.min(1,1536/Math.max(size.width,size.height));
    canvas.width=Math.ceil(size.width*ratio);canvas.height=Math.ceil(size.height*ratio);
    ctx.scale(canvas.width/size.width,canvas.height/size.height);
    const render=()=>{
      if(document.hidden)return;
      ctx.clearRect(0,0,size.width,size.height);paintLandscape(ctx,items,performance.now()/1550);
    };
    render();
    const motion=window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const timer=!motion?.matches&&items.some(o=>o.feature==="river"||o.feature==="lake")?window.setInterval(render,125):undefined;
    document.addEventListener("visibilitychange",render);
    return ()=>{window.clearInterval(timer);document.removeEventListener("visibilitychange",render);};
  },[items,size]);
  return <canvas aria-hidden="true" ref={ref} style={{position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none",zIndex:1}}/>;
}
