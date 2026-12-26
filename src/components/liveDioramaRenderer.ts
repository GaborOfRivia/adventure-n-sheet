import { PARTY_IDS } from "@/lib/ambientParty";
import { dioramaMembers, initialDioramaState, stepDiorama, type DioramaPoint } from "@/lib/liveDiorama";

const ROOT="/assets/dm-room/diorama/";
export const DIORAMA_BACKGROUND=ROOT+"woodland.jpg";
export const DIORAMA_SPRITES=PARTY_IDS.map(id=>ROOT+id+".webp");
const W=900,H=506;
const water:readonly (readonly DioramaPoint[])[]=[
  [[157,380],[199,371],[224,369],[216,391],[195,411],[169,412]],
  [[297,389],[323,378],[356,374],[390,364],[418,351],[433,346],[452,350],[444,366],[405,380],[384,382],[355,397],[350,417],[316,422]],
  [[377,407],[412,390],[447,385],[484,372],[519,353],[550,346],[565,342],[564,352],[530,371],[498,390],[450,405],[409,419],[383,425]],
  [[508,286],[528,278],[553,276],[578,269],[595,263],[612,269],[624,284],[609,297],[590,303],[567,300],[545,295],[527,293]],
  [[472,348],[490,340],[511,339],[535,342],[523,352],[500,359],[482,360]],
];
const canopies:readonly [number,number,number,number][]=[[109,143,32,28],[282,123,33,27],[382,150,22,25],[750,152,34,27],[714,224,29,25],[254,345,34,31]];
// Repaint only the foreground rail and nearby foliage to preserve correct depth.
const occluders:readonly (readonly DioramaPoint[])[]=[
  [[447,283],[452,281],[455,302],[461,308],[470,307],[472,294],[477,298],[477,313],[490,319],[501,318],[503,304],[508,307],[509,324],[521,327],[535,327],[537,310],[542,311],[543,331],[551,334],[565,334],[569,320],[575,318],[576,338],[566,342],[544,339],[520,333],[493,325],[465,316],[447,311]],
];
function polygon(ctx:CanvasRenderingContext2D,points:readonly DioramaPoint[]){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();}
function image(src:string):Promise<HTMLImageElement>{return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;});}

// Cubic flight corridors in the miniature's local coordinates. Interior
// endpoints fade into cover rather than visibly popping into existence.
export const DRAGON_ROUTES = [
  [[-100,105],[200,35],[680,220],[1000,90]],
  [[1000,175],[720,45],[230,60],[-100,220]],
  [[525,105],[650,30],[780,110],[1000,160]],
  [[-100,160],[100,70],[150,140],[190,210]],
  [[1000,100],[850,55],[690,180],[865,220]],
  [[210,210],[300,45],[620,15],[1000,70]],
  [[1000,230],[760,330],[320,45],[-100,75]],
  [[-100,65],[250,180],[650,15],[525,105]],
] as const;
type DragonFlight = { start:number; duration:number; route:number; visited:readonly number[]; drift:number; size:number };
export function nextDragon(now:number,previous?:DragonFlight,random:()=>number=Math.random):DragonFlight {
  const remaining=DRAGON_ROUTES.map((_,i)=>i).filter(i=>!previous?.visited.includes(i));
  const options=remaining.length?remaining:DRAGON_ROUTES.map((_,i)=>i).filter(i=>i!==previous?.route);
  const route=options[Math.min(options.length-1,Math.floor(random()*options.length))]!;
  return {start:now+(now===0?3:18+random()*20),duration:8+random()*6,route,visited:remaining.length?[...(previous?.visited??[]),route]:[route],drift:(random()-.5)*36,size:.8+random()*.25};
}
export function dragonPose(flight:DragonFlight,t:number){
  const [a,b,c,d]=DRAGON_ROUTES[flight.route]!;
  const u=1-t;
  const x=u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0];
  const y=u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]+Math.sin(t*Math.PI)*flight.drift;
  const dx=3*u*u*(b[0]-a[0])+6*u*t*(c[0]-b[0])+3*t*t*(d[0]-c[0]);
  const dy=3*u*u*(b[1]-a[1])+6*u*t*(c[1]-b[1])+3*t*t*(d[1]-c[1])+Math.cos(t*Math.PI)*Math.PI*flight.drift;
  const fade=Math.min(1,t*9,(1-t)*9);
  return {x,y,facing:dx>=0?1:-1,bank:Math.max(-.25,Math.min(.25,Math.atan2(dy,Math.max(1,Math.abs(dx)))*.35)),alpha:Math.max(0,fade),scale:flight.size*(.75+.2*Math.sin(t*Math.PI))};
}
export const DRAGON_SPRITE=ROOT+"1798322523235.png";
export function drawDragon(ctx:CanvasRenderingContext2D,flight:DragonFlight,elapsed:number,sprite:HTMLImageElement|null){
  const t=(elapsed-flight.start)/flight.duration;
  if(t<0||t>1||!sprite||!sprite.naturalWidth)return;
  const {x,y,scale,facing,bank,alpha}=dragonPose(flight,t);
  const frame=Math.floor((elapsed-flight.start)*10)%8;
  const fw=sprite.naturalWidth/4,fh=sprite.naturalHeight/2;
  ctx.save();
  ctx.globalAlpha=alpha;
  ctx.fillStyle="rgba(12,10,8,.13)";
  ctx.beginPath();ctx.ellipse(x+20,y+125,39*scale,9*scale,0,0,Math.PI*2);ctx.fill();
  ctx.translate(x,y);ctx.scale(scale*facing,scale);
  ctx.rotate(bank*facing);
  ctx.drawImage(sprite,(frame%4)*fw,Math.floor(frame/4)*fh,fw,fh,-72,-72,144,144);
  ctx.restore();
}
export async function createLiveDiorama(canvas:HTMLCanvasElement,onReady:()=>void){
  const ctx=canvas.getContext("2d",{alpha:false});if(!ctx)throw Error("Canvas unavailable");
  const [background,dragonSprite,...sprites]=await Promise.all([image(DIORAMA_BACKGROUND),image(DRAGON_SPRITE).catch(()=>null),...DIORAMA_SPRITES.map(image)]);
  if(!background)throw Error("Background unavailable");
  canvas.width=W;canvas.height=H;
  let state=initialDioramaState(),elapsed=0,frame=0,last=0,disposed=false;
  let dragon=nextDragon(0);
  const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
  function draw(){
    if(!ctx)return;ctx.drawImage(background!,0,0,W,H);
    // Directional surface highlights over a stationary riverbed.
    water.forEach((shape,i)=>{
      ctx.save();polygon(ctx,shape);ctx.clip();
      const xs=shape.map(p=>p[0]),ys=shape.map(p=>p[1]);
      const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
      // Keep original pixels stationary; advect only translucent surface highlights.
      for(let j=0;j<12;j++){
        const phase=((elapsed*(.11+i*.012)+j/12)%1);
        const x=right-(right-left)*phase;
        const y=top+(bottom-top)*(.25+.5*((j*.618)%1))+(phase-.5)*8;
        const fade=Math.sin(phase*Math.PI);
        ctx.strokeStyle="rgba(210,233,225,"+(.12*fade)+")";
        ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(x,y);
        ctx.quadraticCurveTo(x-5,y+2,x-12,y+3);ctx.stroke();
      }
      ctx.restore();
    });
    // Tiny, localized swaying foliage preserves the original composition.
    canopies.forEach(([x,y,rx,ry],i)=>{
      const gust=.65+.35*Math.sin(elapsed*.31+i*1.7);
      const sway=gust*(Math.sin(elapsed*.85+i*2.1)*1.6+Math.sin(elapsed*1.9+i)*.45);
      ctx.save();ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.clip();
      ctx.globalAlpha=.32;ctx.translate(x,y+ry);ctx.transform(1,0,-sway/(2*ry),1,0,0);
      ctx.drawImage(background!,-x,-y-ry,W,H);ctx.restore();
    });
    const members=dioramaMembers(state).sort((a,b)=>a.y-b.y);
    for(const member of members){
      const i=PARTY_IDS.indexOf(member.id),sprite=sprites[i];if(!sprite)continue;
      const s=42*member.scale;
      ctx.save();ctx.fillStyle="rgba(21,17,13,.44)";ctx.beginPath();ctx.ellipse(member.x,member.y+1,s*.19,s*.065,0,0,Math.PI*2);ctx.fill();
      const walking=state.behavior.activity==="walking",index=walking?Math.floor(state.stride/2.5+i*1.4)%8:0;
      const sw=sprite.width/4,sh=sprite.height/2;
      ctx.translate(member.x,member.y);ctx.scale(member.facing,1);ctx.drawImage(sprite,(index%4)*sw,Math.floor(index/4)*sh,sw,sh,-s/2,-s*.91,s,s);ctx.restore();
      if(member.id==="wizard"&&state.behavior.activity==="exploring"){
        const x=member.x+member.facing*s*.28,y=member.y-s*.8;
        ctx.save();const glow=ctx.createRadialGradient(x,y,0,x,y,s*.2);glow.addColorStop(0,"rgba(175,213,255,.6)");glow.addColorStop(1,"rgba(175,213,255,0)");ctx.fillStyle=glow;ctx.fillRect(x-s*.2,y-s*.2,s*.4,s*.4);ctx.restore();
      }
    }
    occluders.forEach(shape=>{ctx.save();polygon(ctx,shape);ctx.clip();ctx.drawImage(background!,0,0,W,H);ctx.restore();});
    drawDragon(ctx,dragon,elapsed,dragonSprite);
  }
  function tick(now:number){frame=0;if(disposed||motion.matches||document.hidden)return;
    if(!last||now-last>=33){const dt=last?Math.min(.2,(now-last)/1000):0;last=now;elapsed+=dt;if(elapsed>dragon.start+dragon.duration)dragon=nextDragon(elapsed,dragon);state=stepDiorama(state,dt);draw();}
    frame=requestAnimationFrame(tick);
  }
  function sync(){cancelAnimationFrame(frame);frame=0;last=0;if(!disposed&&!motion.matches&&!document.hidden)frame=requestAnimationFrame(tick);}
  draw();onReady();sync();motion.addEventListener("change",sync);document.addEventListener("visibilitychange",sync);
  return {dispose(){disposed=true;cancelAnimationFrame(frame);motion.removeEventListener("change",sync);document.removeEventListener("visibilitychange",sync);}};
}
