import { useEffect, useRef, useState } from "react";
import { PARTY_IDS } from "@/lib/ambientParty";
import { ROOM_IMAGE_WIDTH, ROOM_IMAGE_HEIGHT, initialRoomParty, roomPartyMembers, stepRoomParty, terrainPoint, type RoomPoint } from "@/lib/integratedRoomParty";
import { initialGoblin, stepGoblin, goblinPose } from "@/lib/roomLife";
import { initialNature, stepNature, WIND_TREES } from "@/lib/roomNature";
import { createRoomNatureRenderer } from "./roomNatureRenderer";
import { DIORAMA_SPRITES, DRAGON_SPRITE, nextDragon, drawDragon } from "./liveDioramaRenderer";

export const GOBLIN_SHEET="/assets/dm-room/diorama/goblin-spritesheet.png";
export const GOBLIN_SPRITE="/assets/dm-room/diorama/goblin.webp";
export const INTEGRATED_ROOM_ART="/assets/dm-room/integrated-study.jpg";
const ROOM_CLEAN_PLATE="/assets/dm-room/integrated-study-clean-plate.jpg";
// The foreground bridge rail and posts are restored from the same exact photograph,
// so sprites walk behind them instead of floating over the railing.
const RAILS:readonly (readonly RoomPoint[])[]=[
  ([[553,324],[559,322],[559,346],[567,349],[600,352],[602,333],[608,332],[608,354],[625,356],[630,339],[636,338],[636,357],[660,360],[664,340],[669,340],[669,360],[690,362],[695,341],[701,340],[701,364],[714,356],[718,356],[722,360],[708,368],[552,350]] as const).map(terrainPoint),
];
// Silhouette traced in full-image coordinates from integrated-study.jpg.
const TOWER:readonly RoomPoint[]=[[787,323],[794,323],[794,330],[801,330],[801,326],[808,329],[808,337],[815,337],[815,343],[824,343],[824,337],[832,337],[836,349],[836,374],[849,374],[855,380],[865,376],[876,379],[886,386],[891,399],[891,416],[878,416],[878,396],[873,389],[866,390],[862,398],[862,415],[851,415],[851,397],[846,390],[840,391],[836,400],[836,418],[822,421],[810,413],[801,420],[789,416],[789,379],[787,369]];
// Wick positions measured on the 1536 × 864 room artwork.
const CANDLES:readonly (readonly [number,number,number])[]=[
 [140,114,10],[157,117,9],[185,127,7],[209,106,12],[237,130,8],[268,117,10],[285,136,7],[302,125,10],
 [742,167,8],[758,170,7],[782,174,6],[791,166,9],[808,180,5],[825,172,8],[840,173,7],
 [1088,128,9],[1106,122,10],[1122,139,7],[1152,112,12],[1174,137,7],[1204,118,10],[1218,136,7],[1232,120,10],
 [389,232,10],[419,237,9],[604,247,6],[621,248,7],[965,249,8],[1285,235,10],
 [255,347,7],[267,339,9],[285,335,11],[299,343,8],[312,345,8],[1139,473,13]
];
// Keep the generated clean plate confined to the original flame silhouettes.
// Never replace the room photograph or the diorama's reference coordinates.
function fireplaceClip(ctx:CanvasRenderingContext2D){
  ctx.beginPath();ctx.moveTo(430,332);ctx.lineTo(568,332);ctx.lineTo(568,380);ctx.lineTo(536,380);ctx.lineTo(521,362);ctx.lineTo(511,350);ctx.lineTo(497,379);ctx.lineTo(490,402);ctx.lineTo(485,410);ctx.lineTo(478,391);ctx.lineTo(466,381);ctx.lineTo(451,381);ctx.lineTo(430,399);ctx.closePath();ctx.clip();
}
function buildFlameCleanup(plate:HTMLImageElement):HTMLCanvasElement|null{
  const layer=document.createElement("canvas"),mask=document.createElement("canvas");
  layer.width=mask.width=ROOM_IMAGE_WIDTH;layer.height=mask.height=ROOM_IMAGE_HEIGHT;
  const out=layer.getContext("2d"),m=mask.getContext("2d");if(!out||!m)return null;
  const feather=(x:number,y:number,rx:number,ry:number)=>{
    m.save();m.translate(x,y);m.scale(rx,ry);
    const gradient=m.createRadialGradient(0,0,0,0,0,1);
    gradient.addColorStop(0,"#fff");gradient.addColorStop(.64,"#fff");gradient.addColorStop(1,"rgba(255,255,255,0)");
    m.fillStyle=gradient;m.fillRect(-1,-1,2,2);m.restore();
  };
  CANDLES.forEach(([x,y,h])=>{
    m.save();m.beginPath();m.rect(x-h,y-h*1.65,h*2,h*1.65);m.clip();
    feather(x,y-h*.68,Math.max(4,h*.58),h*.92);m.restore();
  });
  // Only the visible fire behind the foreground trees is eligible for cleanup.
  m.save();fireplaceClip(m);feather(480,394,23,25);m.restore();
  out.drawImage(plate,0,0,ROOM_IMAGE_WIDTH,ROOM_IMAGE_HEIGHT);
  out.globalCompositeOperation="destination-in";out.drawImage(mask,0,0);
  out.globalCompositeOperation="source-over";return layer;
}
// Shared procedural flame: fixed origin, independent moving silhouette.
function drawFlame(ctx:CanvasRenderingContext2D,x:number,y:number,h:number,time:number,phase:number){
  const sway=h*(.16*Math.sin(time*5.1+phase)+.09*Math.sin(time*9.3+phase*2));
  const height=h*(1+.16*Math.sin(time*7.2+phase)+.08*Math.sin(time*3.1+phase));
  const tipX=x+sway,tipY=y-height;
  ctx.save();ctx.beginPath();ctx.rect(x-h*.7,y-h*1.35,h*1.4,h*1.35);ctx.clip();
  const flame=ctx.createLinearGradient(x,y,x,tipY);
  flame.addColorStop(0,"#e68b35");flame.addColorStop(.38,"#fff0bd");flame.addColorStop(1,"rgba(255,172,54,.68)");
  ctx.fillStyle=flame;ctx.beginPath();ctx.moveTo(x,y);
  ctx.bezierCurveTo(x-h*.28,y-height*.25,tipX-h*.22,tipY+height*.28,tipX,tipY);
  ctx.bezierCurveTo(tipX+h*.08,tipY+height*.38,x+h*.32,y-height*.22,x,y);ctx.fill();ctx.restore();
}
function drawCandles(ctx:CanvasRenderingContext2D,time:number){
  CANDLES.forEach(([x,y,h],i)=>{
    const phase=i*2.399;
    drawFlame(ctx,x,y,h,time,phase);
    const radius=h*3.5, glow=ctx.createRadialGradient(x,y-h*.45,0,x,y-h*.45,radius);
    glow.addColorStop(0,"rgba(255,179,73,"+(.045+.025*Math.sin(time*4.3+phase))+")");
    glow.addColorStop(1,"rgba(255,179,73,0)");
    ctx.save();ctx.globalCompositeOperation="screen";ctx.fillStyle=glow;ctx.fillRect(x-radius,y-h*.45-radius,radius*2,radius*2);ctx.restore();
  });
}
// The fireplace is partially hidden by the miniature. Preserve its foreground silhouettes.
function drawFireplace(ctx:CanvasRenderingContext2D,time:number){
  const pulse=.5+.24*Math.sin(time*5.7)+.16*Math.sin(time*9.1+.8)+.1*Math.sin(time*2.3);
  ctx.save();
  fireplaceClip(ctx);
  const glow=ctx.createRadialGradient(479,402,2,479,402,91);
  glow.addColorStop(0,"rgba(255,154,47,"+(.08+pulse*.11)+")");
  glow.addColorStop(.55,"rgba(255,121,31,"+(.025+pulse*.05)+")");
  glow.addColorStop(1,"rgba(255,121,31,0)");
  ctx.globalCompositeOperation="screen";ctx.fillStyle=glow;ctx.fillRect(388,311,182,182);
  ctx.globalCompositeOperation="source-over";
  // Restrict flame geometry to the existing fireplace opening mask.
  for(let i=0;i<5;i++)drawFlame(ctx,468+i*5,407-Math.abs(i-2)*2,9+i%3*3,time,i*2.399);
  ctx.restore();
  // Keep the underlying photograph and foreground trees stationary.
  // No background sampling is used for flame geometry.
}
function loadImage(src:string):Promise<HTMLImageElement>{return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;});}
export function IntegratedRoomParty(){
  const ref=useRef<HTMLCanvasElement>(null),[live,setLive]=useState(false);
  useEffect(()=>{
    const canvas=ref.current;if(!canvas||typeof CanvasRenderingContext2D==="undefined"||typeof window.matchMedia!=="function")return;
    const ctx=canvas.getContext("2d");if(!ctx)return;
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    let disposed=false,frame=0,last=0,elapsed=0,state=initialRoomParty(),goblin=initialGoblin(),natureState=initialNature();
    const images=Promise.all([loadImage(INTEGRATED_ROOM_ART),loadImage(GOBLIN_SPRITE).catch(()=>null),loadImage(GOBLIN_SHEET).catch(()=>null),loadImage(DRAGON_SPRITE).catch(()=>null),loadImage(ROOM_CLEAN_PLATE).catch(()=>null),...DIORAMA_SPRITES.map(loadImage)]);
    let dragon=nextDragon(0);
    let draw=()=>{};
    let drawCost=0;
    function tick(now:number){
      frame=0;if(disposed||motion.matches||document.hidden)return;
      if(!last||now-last>=(drawCost>22?50:33)){const dt=last?Math.min(.2,(now-last)/1000):0;last=now;state=stepRoomParty(state,dt);goblin=stepGoblin(goblin,dt);natureState=stepNature(natureState,dt);elapsed+=dt;if(elapsed>dragon.start+dragon.duration)dragon=nextDragon(elapsed,dragon);const beforeDraw=performance.now();draw();drawCost=drawCost*.9+(performance.now()-beforeDraw)*.1;}
      frame=requestAnimationFrame(tick);
    }
    function sync(){cancelAnimationFrame(frame);frame=0;last=0;if(!disposed&&!motion.matches&&!document.hidden)frame=requestAnimationFrame(tick);}
    void images.then(([background,goblinSprite,goblinSheet,dragonSprite,cleanPlate,...sprites])=>{
      if(disposed||!background)return;
      const nature=createRoomNatureRenderer(background);
      const flameCleanup=cleanPlate?buildFlameCleanup(cleanPlate):null;
      const clip=(shape:readonly RoomPoint[])=>{ctx.beginPath();shape.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();};
      const restore=(shape:readonly RoomPoint[])=>{ctx.save();clip(shape);ctx.drawImage(background,0,0,ROOM_IMAGE_WIDTH,ROOM_IMAGE_HEIGHT);ctx.drawImage(nature.canvas,0,0);ctx.restore();};
      draw=()=>{
        ctx.clearRect(0,0,ROOM_IMAGE_WIDTH,ROOM_IMAGE_HEIGHT);
        // A live flow field and damped elastic canopies are independent of
        // the static photograph and never modify the VTT or room state.
        if(flameCleanup)ctx.drawImage(flameCleanup,0,0);
        nature.render(natureState);ctx.drawImage(nature.canvas,0,0);
        drawCandles(ctx,elapsed);
        drawFireplace(ctx,elapsed);
        // Subtle, fleeting rune in the ruin: an actual ambient easter egg.
        const pulse=Math.max(0,Math.sin((elapsed%19)/19*Math.PI*2))**16;
        if(pulse>.03){
          const [x,y]=terrainPoint([626,108]);ctx.save();ctx.globalAlpha=pulse*.64;ctx.strokeStyle="#dfbd79";ctx.shadowColor="#e9b964";ctx.shadowBlur=3;ctx.lineWidth=1;
          ctx.beginPath();ctx.moveTo(x,y-3);ctx.lineTo(x+2,y);ctx.lineTo(x,y+3);ctx.lineTo(x-2,y);ctx.closePath();ctx.stroke();ctx.restore();
        }
        // One goblin at a time; it peeks out, watches, and hides. Cover pixels
        // are drawn back over it before the adventurers are rendered.
        const pose=goblinPose(goblin);
        if(pose&&goblinSheet){
          const fw=goblinSheet.naturalWidth/8,fh=goblinSheet.naturalHeight/4;
          const progress=Math.min(1,goblin.elapsed/goblin.duration);
          const row=goblin.phase==="emerging"?(progress<.55?0:1):goblin.phase==="watching"?2:3;
          const index=row===0?Math.floor(goblin.elapsed*10)%8:row===1?Math.min(7,Math.floor((progress-.55)/.45*8)):row===2?Math.floor(goblin.elapsed*5)%8:Math.min(7,Math.floor(progress*8));
          const h=26,w=h*fw/fh;
          ctx.save();ctx.globalAlpha=pose.visibility;ctx.fillStyle="rgba(20,14,9,.38)";ctx.beginPath();ctx.ellipse(pose.x,pose.y+.7,w*.21,1.3,0,0,Math.PI*2);ctx.fill();
          ctx.translate(pose.x,pose.y);ctx.scale(pose.facing,1);ctx.drawImage(goblinSheet,index*fw,row*fh,fw,fh,-w/2,-h*.98,w,h);ctx.restore();restore(pose.cover);
        }else if(pose&&goblinSprite){
          const height=21.5, width=height*goblinSprite.width/goblinSprite.height;
          const walking=goblin.phase!=="watching";
          const stride=goblin.elapsed*(goblin.phase==="retreating"?19:13);
          const bob=walking?-Math.abs(Math.sin(stride))*.8:0;
          const lean=walking?Math.sin(stride)*.045:Math.sin(goblin.elapsed*2)*.025;
          const facing=pose.facing*(goblin.phase==="retreating"?-1:1);
          ctx.save();ctx.globalAlpha=pose.visibility;ctx.fillStyle="rgba(20,14,9,.38)";ctx.beginPath();ctx.ellipse(pose.x,pose.y+.7,width*.21,height*.065,0,0,Math.PI*2);ctx.fill();
          ctx.translate(pose.x,pose.y+bob);ctx.scale(facing,1);ctx.rotate(lean);
          // Deform the existing illustration in narrow bands; feet stay anchored.
          for(let j=0;j<24;j++){
            const v=j/24,sh=goblinSprite.height/24;
            const sway=walking?Math.sin(stride+v*5)*Math.sin(v*Math.PI)*.65:Math.sin(goblin.elapsed*2.2)*Math.sin(v*Math.PI)*.4;
            const breath=walking?1:1+Math.sin(goblin.elapsed*3)*.018*Math.sin(v*Math.PI);
            ctx.drawImage(goblinSprite,0,j*sh,goblinSprite.width,sh,-width*breath/2+sway,-height+v*height,width*breath,height/24+.15);
          }
          ctx.restore();
          restore(pose.cover);
        }
        for(const member of roomPartyMembers(state).sort((a,b)=>a.y-b.y)){
          const i=PARTY_IDS.indexOf(member.id),sprite=sprites[i];if(!sprite)continue;
          const size=29*member.scale;
          ctx.save();ctx.fillStyle="rgba(20,14,9,.48)";ctx.beginPath();ctx.ellipse(member.x,member.y+1,size*.19,size*.065,0,0,Math.PI*2);ctx.fill();
          const index=state.activity==="walking"?Math.floor(state.stride/1.8+i*1.35)%8:0;
          const sw=sprite.width/4,sh=sprite.height/2;
          ctx.translate(member.x,member.y);ctx.scale(member.facing,1);ctx.drawImage(sprite,(index%4)*sw,Math.floor(index/4)*sh,sw,sh,-size/2,-size*.91,size,size);ctx.restore();
          if(member.id==="wizard"&&state.activity==="exploring"){
            const x=member.x+member.facing*size*.27,y=member.y-size*.75,glow=ctx.createRadialGradient(x,y,0,x,y,size*.22);glow.addColorStop(0,"#c0d8ff88");glow.addColorStop(1,"#c0d8ff00");ctx.fillStyle=glow;ctx.fillRect(x-size*.25,y-size*.25,size*.5,size*.5);
          }
        }
        // Only occlusion patches, not an opaque duplicate room or miniature.
        for(const shape of RAILS)restore(shape);
        ctx.save();const [left,top]=terrainPoint([180,115]);const [right,bottom]=terrainPoint([900,450]);ctx.translate(left,top);ctx.scale((right-left)/900,(bottom-top)/506);drawDragon(ctx,dragon,elapsed,dragonSprite);ctx.restore();
        const flightTime=(elapsed-dragon.start)/dragon.duration;
        if(flightTime>=0&&flightTime<=1){
          // Low forest corridors pass behind the existing animated canopy masks.
          if([3,4,5,6].includes(dragon.route))for(const tree of WIND_TREES)restore(tree.shape);
          if([2,7].includes(dragon.route))restore(TOWER);
        }
      };
      draw();setLive(true);sync();motion.addEventListener("change",sync);document.addEventListener("visibilitychange",sync);
    }).catch(()=>{/* The supplied static room remains visible if sprites cannot load. */});
    return ()=>{disposed=true;cancelAnimationFrame(frame);motion.removeEventListener("change",sync);document.removeEventListener("visibilitychange",sync);};
  },[]);
  return <canvas className="ans-integrated-party" ref={ref} width={ROOM_IMAGE_WIDTH} height={ROOM_IMAGE_HEIGHT} data-live={live} aria-hidden="true"/>;
}
