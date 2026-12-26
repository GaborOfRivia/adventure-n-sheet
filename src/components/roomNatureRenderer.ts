import { ROOM_IMAGE_WIDTH,ROOM_IMAGE_HEIGHT,type RoomPoint } from "@/lib/integratedRoomParty";
import { ROOM_WATER_OCCLUDERS } from "@/lib/roomLife";
import { WATER_REACHES,WIND_TREES,bendAt,positiveMod,type NatureState } from "@/lib/roomNature";

function surface(w:number,h:number){const c=document.createElement("canvas");c.width=w;c.height=h;return c;}
type Patch=ReturnType<typeof makePatch>;
function makePatch(shape:readonly RoomPoint[],occluders:readonly (readonly RoomPoint[])[]=[]){
  const x=Math.floor(Math.min(...shape.map(p=>p[0])))-5,y=Math.floor(Math.min(...shape.map(p=>p[1])))-5;
  const w=Math.ceil(Math.max(...shape.map(p=>p[0])))-x+5,h=Math.ceil(Math.max(...shape.map(p=>p[1])))-y+5;
  const canvas=surface(w,h),ctx=canvas.getContext("2d")!,mask=surface(w,h),m=mask.getContext("2d")!;
  m.beginPath();shape.forEach(([px,py],i)=>i?m.lineTo(px-x,py-y):m.moveTo(px-x,py-y));m.closePath();m.clip();
  // Blur *inside* the outline only: no changed pixels outside the authored mask.
  m.filter="blur(2px)";m.fillStyle="white";m.fill();m.filter="none";
  // Hard exclusion of solid objects with a small safety margin. Applied to
  // the mask, not the photograph, so the exact stone pixels remain unmodified.
  m.globalCompositeOperation="destination-out";m.fillStyle="black";m.strokeStyle="black";m.lineWidth=3;m.lineJoin="round";
  for(const hole of occluders){m.beginPath();hole.forEach(([px,py],i)=>i?m.lineTo(px-x,py-y):m.moveTo(px-x,py-y));m.closePath();m.fill();m.stroke();}
  return {x,y,w,h,canvas,ctx,mask};
}
function finish(p:Patch,ctx:CanvasRenderingContext2D){
  p.ctx.globalCompositeOperation="destination-in";p.ctx.drawImage(p.mask,0,0);p.ctx.globalCompositeOperation="source-over";
  ctx.drawImage(p.canvas,p.x,p.y);
}
function randomFor(seed:number){let n=seed;return ()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};}
export function createRoomNatureRenderer(background:HTMLImageElement){
  const canvas=surface(ROOM_IMAGE_WIDTH,ROOM_IMAGE_HEIGHT),ctx=canvas.getContext("2d")!;
  const waters=WATER_REACHES.map((reach,i)=>{
    const p=makePatch(reach.shape,ROOM_WATER_OCCLUDERS),rand=randomFor(391+i*29);
    const streaks=Array.from({length:Math.max(14,Math.floor(p.w*p.h/80))},()=>({
      x:rand()*p.w,y:rand()*p.h,speed:.65+rand()*.65,length:5+rand()*12,alpha:.13+rand()*.24,phase:rand()*Math.PI*2,
    }));
    return {p,reach,streaks};
  });
  const trees=WIND_TREES.map(t=>makePatch(t.shape));
  function render(state:NatureState){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if(state.time<=0)return;
    for(const {p,reach,streaks} of waters){
      const c=p.ctx, t=state.time; c.clearRect(0,0,p.w,p.h);
      const [vx,vy]=reach.velocity, v=Math.hypot(vx,vy),ux=vx/v,uy=vy/v;
      // Never resample or warp the photograph in the water pass. Only the
      // independent moving specular/foam layer is rendered over open water.
      // This keeps rock silhouettes, reeds, and the riverbed perfectly fixed.
      // Advected glints / foam flecks follow the current; staggered seeds,
      // tapering ends and edge fading prevent a visible reset at the banks.
      c.lineCap="round";
      for(const s of streaks){
        const x=positiveMod(s.x+vx*t*s.speed,p.w),y=positiveMod(s.y+vy*t*s.speed,p.h);
        const edge=Math.min(1,x/8,(p.w-x)/8,y/6,(p.h-y)/6);
        const life=.45+.55*Math.sin(t*2.8+s.phase)**2;
        const alpha=s.alpha*edge*life*reach.foam;
        if(alpha<.015)continue;
        const len=s.length*(.8+.2*Math.sin(t*1.5+s.phase));
        const x0=x-ux*len/2,y0=y-uy*len/2,x1=x+ux*len/2,y1=y+uy*len/2;
        const g=c.createLinearGradient(x0,y0,x1,y1);
        g.addColorStop(0,"rgba(210,225,217,0)");g.addColorStop(.48,"rgba(220,234,225,"+alpha+")");g.addColorStop(1,"rgba(210,225,217,0)");
        c.strokeStyle=g;c.lineWidth=.65+alpha*2;
        c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x-uy*1.15,y+ux*1.15,x1,y1);c.stroke();
      }
      finish(p,ctx);
    }
    trees.forEach((p,i)=>{
      const c=p.ctx,offset=state.trees[i]!.offset;
      c.clearRect(0,0,p.w,p.h);
      // The tree bends from a fixed base; thin horizontal slices approximate
      // a deformed elastic mesh, preserving the original lighting and details.
      for(let y=0;y<p.h;y+=2){
        const h=Math.min(2,p.h-y),dx=bendAt(offset,1-(y+h*.5)/p.h);
        c.drawImage(background,p.x-dx,p.y+y,p.w,h,0,y,p.w,h);
      }
      finish(p,ctx);
    });
  }
  return {canvas,render};
}
