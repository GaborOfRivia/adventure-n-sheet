import { useEffect, useRef, useState } from "react";
import { PARTY_IDS } from "@/lib/ambientParty";
import { ROOM_IMAGE_WIDTH, ROOM_IMAGE_HEIGHT, initialRoomParty, roomPartyMembers, stepRoomParty, terrainPoint, type RoomPoint } from "@/lib/integratedRoomParty";
import { ROOM_WATER_MASKS, initialGoblin, stepGoblin, goblinPose } from "@/lib/roomLife";
import { DIORAMA_SPRITES } from "./liveDioramaRenderer";

export const GOBLIN_SPRITE="/assets/dm-room/diorama/goblin.webp";
export const INTEGRATED_ROOM_ART="/assets/dm-room/integrated-study.jpg";
// The foreground bridge rail and posts are restored from the same exact photograph,
// so sprites walk behind them instead of floating over the railing.
const RAILS:readonly (readonly RoomPoint[])[]=[
  ([[553,324],[559,322],[559,346],[567,349],[600,352],[602,333],[608,332],[608,354],[625,356],[630,339],[636,338],[636,357],[660,360],[664,340],[669,340],[669,360],[690,362],[695,341],[701,340],[701,364],[714,356],[718,356],[722,360],[708,368],[552,350]] as const).map(terrainPoint),
];
function loadImage(src:string):Promise<HTMLImageElement>{return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;});}
export function IntegratedRoomParty(){
  const ref=useRef<HTMLCanvasElement>(null),[live,setLive]=useState(false);
  useEffect(()=>{
    const canvas=ref.current;if(!canvas||typeof CanvasRenderingContext2D==="undefined"||typeof window.matchMedia!=="function")return;
    const ctx=canvas.getContext("2d");if(!ctx)return;
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    let disposed=false,frame=0,last=0,elapsed=0,state=initialRoomParty(),goblin=initialGoblin();
    const images=Promise.all([loadImage(INTEGRATED_ROOM_ART),loadImage(GOBLIN_SPRITE).catch(()=>null),...DIORAMA_SPRITES.map(loadImage)]);
    let draw=()=>{};
    function tick(now:number){
      frame=0;if(disposed||motion.matches||document.hidden)return;
      if(!last||now-last>=33){const dt=last?Math.min(.2,(now-last)/1000):0;last=now;state=stepRoomParty(state,dt);goblin=stepGoblin(goblin,dt);elapsed+=dt;draw();}
      frame=requestAnimationFrame(tick);
    }
    function sync(){cancelAnimationFrame(frame);frame=0;last=0;if(!disposed&&!motion.matches&&!document.hidden)frame=requestAnimationFrame(tick);}
    void images.then(([background,goblinSprite,...sprites])=>{
      if(disposed||!background)return;
      const clip=(shape:readonly RoomPoint[])=>{ctx.beginPath();shape.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();};
      const restore=(shape:readonly RoomPoint[])=>{ctx.save();clip(shape);ctx.drawImage(background,0,0,ROOM_IMAGE_WIDTH,ROOM_IMAGE_HEIGHT);ctx.restore();};
      draw=()=>{
        ctx.clearRect(0,0,ROOM_IMAGE_WIDTH,ROOM_IMAGE_HEIGHT);
        // Local displacement of the actual water pixels: neither the landscape
        // nor the shore, trees, props or bridge move.
        if(elapsed>0)ROOM_WATER_MASKS.forEach((shape,i)=>{
          ctx.save();clip(shape);
          const phase=elapsed*1.7+i*1.5;
          ctx.globalAlpha=.48;
          ctx.drawImage(background,Math.sin(phase)*2.1,Math.cos(phase*.83)*1.25,ROOM_IMAGE_WIDTH,ROOM_IMAGE_HEIGHT);
          ctx.globalAlpha=.17;
          ctx.drawImage(background,Math.sin(phase*1.4+1)*1.45,Math.sin(phase*.72)*1.6,ROOM_IMAGE_WIDTH,ROOM_IMAGE_HEIGHT);
          ctx.restore();
        });
        // Subtle, fleeting rune in the ruin: an actual ambient easter egg.
        const pulse=Math.max(0,Math.sin((elapsed%19)/19*Math.PI*2))**16;
        if(pulse>.03){
          const [x,y]=terrainPoint([626,108]);ctx.save();ctx.globalAlpha=pulse*.64;ctx.strokeStyle="#dfbd79";ctx.shadowColor="#e9b964";ctx.shadowBlur=3;ctx.lineWidth=1;
          ctx.beginPath();ctx.moveTo(x,y-3);ctx.lineTo(x+2,y);ctx.lineTo(x,y+3);ctx.lineTo(x-2,y);ctx.closePath();ctx.stroke();ctx.restore();
        }
        // One goblin at a time; it peeks out, watches, and hides. Cover pixels
        // are drawn back over it before the adventurers are rendered.
        const pose=goblinPose(goblin);
        if(pose&&goblinSprite){
          const height=21.5, width=height*goblinSprite.width/goblinSprite.height;
          const bob=goblin.phase==="watching"?Math.sin(elapsed*3)*.65:Math.sin(elapsed*12)*.55;
          ctx.save();ctx.globalAlpha=pose.visibility;ctx.fillStyle="rgba(20,14,9,.38)";ctx.beginPath();ctx.ellipse(pose.x,pose.y+.7,width*.21,height*.065,0,0,Math.PI*2);ctx.fill();
          ctx.translate(pose.x,pose.y+bob);ctx.scale(pose.facing,1);ctx.drawImage(goblinSprite,-width/2,-height,width,height);ctx.restore();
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
      };
      draw();setLive(true);sync();motion.addEventListener("change",sync);document.addEventListener("visibilitychange",sync);
    }).catch(()=>{/* The supplied static room remains visible if sprites cannot load. */});
    return ()=>{disposed=true;cancelAnimationFrame(frame);motion.removeEventListener("change",sync);document.removeEventListener("visibilitychange",sync);};
  },[]);
  return <canvas className="ans-integrated-party" ref={ref} width={ROOM_IMAGE_WIDTH} height={ROOM_IMAGE_HEIGHT} data-live={live} aria-hidden="true"/>;
}
