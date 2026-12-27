import type {Dimensions,Point} from "./battlemapMath";
import type {Region} from "./battlemapVision";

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
export async function renderFogFrame(source:HTMLImageElement|HTMLVideoElement,size:Dimensions,regions:readonly Region[],observer?:Point,previous:Promise<Blob|undefined>=Promise.resolve(undefined)):Promise<FogFrame>{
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
    ctx.drawImage(source,0,0,size.width,size.height);ctx.restore();
  }
  const memory=canvasAt(out,false);
  memory.ctx.fillStyle="#000";memory.ctx.fillRect(0,0,out.width,out.height);
  await restoreMemory(memory.ctx,await previous,out);
  memory.ctx.drawImage(current.canvas,0,0);
  // History is opaque, contains no observer marker, and never samples unseen live media.
  const frame=canvasAt(out,false);
  frame.ctx.drawImage(memory.canvas,0,0);
  frame.ctx.fillStyle="rgba(0,0,0,0.58)";frame.ctx.fillRect(0,0,out.width,out.height);
  frame.ctx.drawImage(current.canvas,0,0);
  if(observer&&Number.isFinite(observer.x)&&Number.isFinite(observer.y)&&observer.x>=0&&observer.y>=0&&observer.x<=size.width&&observer.y<=size.height){
    const c=frame.ctx;
    c.beginPath();c.arc(observer.x*out.width/size.width,observer.y*out.height/size.height,6,0,Math.PI*2);
    c.fillStyle="#43301d";c.fill();c.strokeStyle="#f1d59c";c.lineWidth=2;c.stroke();
  }
  const [frameBlob,memoryBlob]=await Promise.all([png(frame.canvas),png(memory.canvas)]);
  return {frame:frameBlob,memory:memoryBlob};
}
