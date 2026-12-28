import {paintFloors} from "./roomMaterials";
import type {TerrainObject} from "./battlemapTerrain";
import type {Dimensions,Point} from "./battlemapMath";
import type {Region} from "./battlemapVision";
import type {FogLighting,FogMarker,FogPresentation} from "./fogScene";
import {ambientColor} from "./battlemapLighting";

export function fogRasterSize(size:Dimensions):Dimensions{
  if(!Number.isFinite(size.width)||!Number.isFinite(size.height)||size.width<=0||size.height<=0)throw new Error("invalid size");
  const scale=Math.min(1,1536/Math.max(size.width,size.height));
  return {width:Math.max(1,Math.floor(size.width*scale)),height:Math.max(1,Math.floor(size.height*scale))};
}
export function opticalRegions(regions:readonly Region[]):Region[]{
  const valid=(points:readonly Point[])=>points.length>=3&&points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y));
  // Non-optical senses are not a license to send the underlying artwork.
  return regions.filter(r=>["normal","darkvision","truesight"].includes(r.sense)&&valid(r.points)&&(!r.clip||valid(r.clip)));
}
export type FogFrame={frame:Blob;memory:Blob};
function canvasAt(size:Dimensions,alpha:boolean){
  const canvas=document.createElement("canvas");
  canvas.width=size.width;canvas.height=size.height;
  const ctx=canvas.getContext("2d",{alpha});if(!ctx)throw new Error("canvas unavailable");
  return {canvas,ctx};
}
function png(canvas:HTMLCanvasElement):Promise<Blob>{
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("PNG unavailable")),"image/png"));
}
async function restoreMemory(ctx:CanvasRenderingContext2D,previous:Blob|undefined,size:Dimensions){
  if(!previous||previous.type!=="image/png"||!previous.size||previous.size>10*1024*1024)return;
  // Only restore the already-revealed flattened artwork, with the exact same raster dimensions.
  try{
    if(typeof createImageBitmap==="function"){
      const image=await createImageBitmap(previous);
      try{if(image.width===size.width&&image.height===size.height)ctx.drawImage(image,0,0);}finally{image.close();}
    }else{
      const url=URL.createObjectURL(previous);
      try{
        const image=new Image();
        await new Promise<void>((resolve,reject)=>{image.onload=()=>resolve();image.onerror=()=>reject(new Error("memory decode"));image.src=url;});
        if(image.naturalWidth===size.width&&image.naturalHeight===size.height)ctx.drawImage(image,0,0);
      }finally{URL.revokeObjectURL(url);}
    }
  }catch{/* Corrupt or mismatched history stays black. */}
}
function path(ctx:CanvasRenderingContext2D,points:readonly Point[]){
  ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);
  for(const p of points.slice(1))ctx.lineTo(p.x,p.y);
  ctx.closePath();
}
function paintLighting(current:ReturnType<typeof canvasAt>,out:Dimensions,size:Dimensions,regions:readonly Region[],lighting:FogLighting){
  if(lighting.mode==="day"&&!lighting.lights.length)return;
  const shade=canvasAt(out,true),c=shade.ctx;
  c.scale(out.width/size.width,out.height/size.height);
  if(lighting.mode!=="day"){
    c.globalAlpha=lighting.strength/100;c.fillStyle=ambientColor(lighting.mode);c.fillRect(0,0,size.width,size.height);c.globalAlpha=1;
    // Darkvision and true sight see an attenuated ambient shade, not new map pixels.
    if(lighting.mode==="night"){
      c.save();c.globalCompositeOperation="destination-out";c.fillStyle="rgba(0,0,0,.72)";
      for(const r of opticalRegions(regions).filter(r=>r.sense==="darkvision"||r.sense==="truesight")){
        c.save();path(c,r.points);c.clip();if(r.clip){path(c,r.clip);c.clip();}c.fillRect(0,0,size.width,size.height);c.restore();
      }c.restore();
    }
  }
  function paint(light:FogLighting["lights"][number],cut:boolean){
    if(light.points.length<3)return;
    c.save();path(c,light.points);c.clip();
    const g=c.createRadialGradient(light.x,light.y,0,light.x,light.y,light.radius);
    if(cut){
      c.globalCompositeOperation="destination-out";g.addColorStop(0,"rgba(0,0,0,"+light.intensity+")");g.addColorStop(.55,"rgba(0,0,0,"+light.intensity*.65+")");
    }else{
      c.globalCompositeOperation="source-over";const alpha=(n:number)=>Math.round(n*255).toString(16).padStart(2,"0");
      g.addColorStop(0,light.color+alpha(light.intensity*.30));g.addColorStop(.5,light.color+alpha(light.intensity*.14));
    }
    g.addColorStop(1,"transparent");c.fillStyle=g;c.fillRect(light.x-light.radius,light.y-light.radius,light.radius*2,light.radius*2);c.restore();
  }
  if(lighting.mode!=="day")for(const light of lighting.lights)paint(light,true);
  for(const light of lighting.lights)paint(light,false);
  // Clip the ENTIRE light layer to the current optical alpha. No light, shadow or color reaches unknown/history pixels.
  c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation="destination-in";c.drawImage(current.canvas,0,0);c.globalCompositeOperation="source-over";
  current.ctx.setTransform(1,0,0,1,0,0);current.ctx.drawImage(shade.canvas,0,0);
}
function paintMarker(ctx:CanvasRenderingContext2D,marker:FogMarker,out:Dimensions,size:Dimensions){
  const x=marker.x*out.width/size.width,y=marker.y*out.height/size.height;
  const radius=Math.max(5,Math.min(15,marker.radius*out.width/size.width));
  ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);
  if(marker.kind==="normal"){ctx.fillStyle="#332c25";ctx.fill();ctx.strokeStyle="#d2c7af";}
  else{ctx.strokeStyle=marker.kind==="truesight"?"#ffe09a":marker.kind==="blindsight"?"#9fe7fb":"#d6b3ff";}
  ctx.lineWidth=2;ctx.stroke();
  if(marker.kind!=="normal"){ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fillStyle=ctx.strokeStyle;ctx.fill();}
}
export async function renderFogFrame(source:HTMLImageElement|HTMLVideoElement,size:Dimensions,regions:readonly Region[],observer?:Point,previous:Promise<Blob|undefined>=Promise.resolve(undefined),presentation?:FogPresentation,floors:readonly TerrainObject[]=[]):Promise<FogFrame>{
  const out=fogRasterSize(size);
  const current=canvasAt(out,true);
  const ctx=current.ctx;
  ctx.scale(out.width/size.width,out.height/size.height);
  function clip(points:Point[]){
    ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);
    for(const p of points.slice(1))ctx.lineTo(p.x,p.y);
    ctx.closePath();ctx.clip();
  }
  // Snapshot current optical pixels synchronously, before any async memory loading.
  for(const region of opticalRegions(regions)){
    ctx.save();clip(region.points);if(region.clip)clip(region.clip);
    ctx.fillStyle="#000";ctx.fillRect(0,0,size.width,size.height);
    ctx.drawImage(source,0,0,size.width,size.height);paintFloors(ctx,floors);ctx.restore();
  }
  if(presentation)paintLighting(current,out,size,regions,presentation.lighting);
  const memory=canvasAt(out,false);
  memory.ctx.fillStyle="#000";memory.ctx.fillRect(0,0,out.width,out.height);
  await restoreMemory(memory.ctx,await previous,out);
  memory.ctx.drawImage(current.canvas,0,0);
  // History is opaque, contains no observer marker, and never samples unseen live media.
  const frame=canvasAt(out,false);
  frame.ctx.drawImage(memory.canvas,0,0);
  frame.ctx.fillStyle="rgba(0,0,0,0.58)";frame.ctx.fillRect(0,0,out.width,out.height);
  frame.ctx.drawImage(current.canvas,0,0);
  // Live token indicators belong only to the sent frame, never to the explored-memory raster.
  for(const marker of presentation?.markers??[])paintMarker(frame.ctx,marker,out,size);
  if(observer&&Number.isFinite(observer.x)&&Number.isFinite(observer.y)&&observer.x>=0&&observer.y>=0&&observer.x<=size.width&&observer.y<=size.height){
    const c=frame.ctx;
    c.beginPath();c.arc(observer.x*out.width/size.width,observer.y*out.height/size.height,6,0,Math.PI*2);
    c.fillStyle="#43301d";c.fill();c.strokeStyle="#f1d59c";c.lineWidth=2;c.stroke();
  }
  const [frameBlob,memoryBlob]=await Promise.all([png(frame.canvas),png(memory.canvas)]);
  return {frame:frameBlob,memory:memoryBlob};
}
