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
export async function renderFogRaster(source:HTMLImageElement|HTMLVideoElement,size:Dimensions,regions:readonly Region[],observer?:Point):Promise<Blob>{
  const canvas=document.createElement("canvas"),out=fogRasterSize(size);
  canvas.width=out.width;canvas.height=out.height;
  const ctx=canvas.getContext("2d",{alpha:false});if(!ctx)throw new Error("canvas unavailable");
  ctx.fillStyle="#000";ctx.fillRect(0,0,out.width,out.height);
  ctx.scale(out.width/size.width,out.height/size.height);
  function clip(points:Point[]){
    ctx!.beginPath();ctx!.moveTo(points[0].x,points[0].y);
    for(const p of points.slice(1))ctx!.lineTo(p.x,p.y);
    ctx!.closePath();ctx!.clip();
  }
  for(const region of opticalRegions(regions)){
    ctx.save();clip(region.points);if(region.clip)clip(region.clip);
    ctx.drawImage(source,0,0,size.width,size.height);ctx.restore();
  }
  if(observer&&Number.isFinite(observer.x)&&Number.isFinite(observer.y)&&observer.x>=0&&observer.y>=0&&observer.x<=size.width&&observer.y<=size.height){
    // A synthetic own-position marker, not a token image or secret metadata.
    ctx.setTransform(1,0,0,1,0,0);
    ctx.beginPath();ctx.arc(observer.x*out.width/size.width,observer.y*out.height/size.height,6,0,Math.PI*2);
    ctx.fillStyle="#43301d";ctx.fill();ctx.strokeStyle="#f1d59c";ctx.lineWidth=2;ctx.stroke();
  }
  // Serialize only the opaque flattened result, never the source file or a mask.
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("PNG unavailable")),"image/png"));
}
