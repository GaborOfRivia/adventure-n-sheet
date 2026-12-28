import {paintLandscape} from "./LandscapeLayer";
import type { TerrainObject } from "./battlemapTerrain";

export const materials = {stone:"Kőlap", wood:"Fa deszka", marble:"Márvány", dirt:"Döngölt föld", cobble:"Macskakő", grass:"Füves talaj"};
export type Material = keyof typeof materials;
export function isMaterial(value: unknown): value is Material {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(materials,value);
}
export function floorObject(x:number,y:number,width:number,depth:number,unit:number,material:Material):TerrainObject {
  return {id:crypto.randomUUID(),kind:"floor",x,y,length:width,depth,material,unit,scale:1,rotation:0,height:.15,open:false};
}

const cache = new Map<Material,{canvas:HTMLCanvasElement;url:string}>();
// A four-cell tile, seeded identically on every device.
export function texture(material:Material) {
  const saved=cache.get(material);
  if(saved)return saved;
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=256;
  const c=canvas.getContext("2d");
  if(!c)return;
  let seed=8463;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const wood=material==="wood", stone=material==="stone", cobble=material==="cobble";
  c.fillStyle={stone:"#3e3b37",wood:"#452d20",marble:"#d8d1c2",dirt:"#886244",cobble:"#373734",grass:"#526639"}[material];
  c.fillRect(0,0,256,256);
  if(wood||stone||cobble){
    const w=wood?128:stone?64:32,h=wood?16:stone?64:16;
    for(let y=0;y<256;y+=h)for(let x=0;x<256;x+=w){
      const offset=x+(y/h%2)*w/2;
      const color=wood?"hsl(27 43% "+(32+rand()*12)+"%)":"hsl(38 7% "+(38+rand()*13)+"%)";
      for(const left of [offset,offset-256]){
        c.fillStyle=color;c.beginPath();c.roundRect(left+1,y+1,w-2,h-2,cobble?6:wood?1:3);c.fill();
        c.fillStyle="#ffffff28";c.fillRect(left+4,y+1,w-8,1);
        c.fillStyle="#00000032";c.fillRect(left+4,y+h-3,w-8,2);
        if(wood)for(let i=0;i<8;i++)c.fillRect(left+rand()*70,y+2+rand()*12,12+rand()*42,.5);
      }
    }
  }
  if(material==="marble"){
    for(let i=0;i<14;i++){
      c.beginPath();c.moveTo(rand()*256,rand()*256);
      for(let j=0;j<12;j++)c.lineTo(i*21+j*5+rand()*7,j*22);
      c.strokeStyle="#786e621c";c.lineWidth=rand()*2;c.stroke();
    }
    c.strokeStyle="#806e5b66";
    for(let y=0;y<256;y+=64)for(let x=0;x<256;x+=64)c.strokeRect(x,y,64,64);
  }
  for(let i=0;i<12500;i++){
    const x=rand()*256,y=rand()*256;
    c.fillStyle=rand()<.5?"#fff1c525":"#20180527";
    if(material==="grass"&&i%3===0){
      c.beginPath();c.moveTo(x,y);c.lineTo(x+2,y);c.lineTo(x+rand()*7-3,y-rand()*8);c.fill();
    }else if(material==="dirt"&&i%25===0){
      c.beginPath();c.ellipse(x,y,rand()*4,rand()*2,rand()*3,0,Math.PI*2);c.fill();
    }else c.fillRect(x,y,1,1);
  }
  const tile={canvas,url:canvas.toDataURL()};
  cache.set(material,tile);
  return tile;
}

export function paintFloors(ctx:CanvasRenderingContext2D, floors:readonly TerrainObject[]){
  for(const f of floors){
    if(f.kind!=="floor"||!f.depth||!isMaterial(f.material))continue;
    ctx.save();
    ctx.beginPath();ctx.rect(f.x,f.y,f.length,f.depth);ctx.clip();
    if(f.outline){
      ctx.beginPath();
      f.outline.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
      ctx.closePath();ctx.clip();
    }
    const scale=f.unit/64;
    ctx.translate(f.x,f.y);ctx.scale(scale,scale);
    const cells=Object.entries(f.paint??{}).map(([key,finish])=>{
      const [x,y]=key.split(",").map(Number);
      return {x:x*64,y:y*64,finish};
    });
    const pattern=(m:Material)=>{
      const tile=texture(m);
      return tile?ctx.createPattern(tile.canvas,"repeat"):null;
    };
    ctx.save();
    if(cells.length){
      ctx.beginPath();ctx.rect(0,0,f.length/scale,f.depth/scale);
      for(const cell of cells)ctx.rect(cell.x,cell.y,64,64);
      ctx.clip("evenodd");
    }
    const base=pattern(f.material);
    if(base){ctx.fillStyle=base;ctx.fillRect(0,0,f.length/scale,f.depth/scale);}
    ctx.restore();
    for(const m of new Set(cells.map(cell=>cell.finish))){
      if(!isMaterial(m))continue;
      const style=pattern(m);
      if(!style)continue;
      ctx.fillStyle=style;
      for(const cell of cells)if(cell.finish===m)ctx.fillRect(cell.x,cell.y,64,64);
    }
    ctx.restore();
  }
  if(floors.some(o=>o.kind==="landscape"))paintLandscape(ctx,floors);
}
