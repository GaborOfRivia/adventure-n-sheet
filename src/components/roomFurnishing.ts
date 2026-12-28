import {cellFits} from "./roomOutline";
import {createTerrain, MAX_TERRAIN, TERRAIN_BY_KIND, type TerrainKind, type TerrainObject} from "./battlemapTerrain";

export const roomTypes={bedroom:"Hálószoba", dining:"Étkező", storage:"Raktár", library:"Könyvtár", cell:"Börtöncella", hall:"Trónterem", vault:"Kincstár"};
export type RoomType=keyof typeof roomTypes;
const sets:Record<RoomType,TerrainKind[]>={
  bedroom:["bed","stand","chair"],
  dining:["table","chair","chair","lamp","chair","chair"],
  storage:["shelf","crate","barrel","shelf","crate","barrel","crate","barrel"],
  library:["table","chair","books","books","books","books"],
  cell:["bed","bars","chain","bars"],
  hall:["throne","rug","pillar","pillar","pillar","pillar"],
  vault:["chest","gold","chest","gold","gold","stand"]
};

export function furnish(origin:{x:number;y:number;outline?:{x:number;y:number}[];paint?:TerrainObject["paint"]},cols:number,rows:number,u:number,type:RoomType,seed:number,existing:TerrainObject[]){
  const result:TerrainObject[]=[];
  if(cols<2||rows<2||cols*rows>40000)return result;
  const occupied=new Set<number>(), aisle=Math.floor(cols/2);
  const mark=(x:number,y:number)=>{if(x>=0&&x<cols&&y>=0&&y<rows)occupied.add(y*cols+x);};
  for(let y=0;y<rows;y++)mark(aisle,y);
  if(origin.outline||origin.paint){
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      if(origin.paint?.[x+","+y]==="erase"||origin.outline&&!cellFits(origin.outline,origin.x+x*u,origin.y+y*u,u))mark(x,y);
    }
  }
  for(const o of existing){
    if(o.kind==="floor")continue;
    const x=(o.x-origin.x)/u,y=(o.y-origin.y)/u;
    if(TERRAIN_BY_KIND[o.kind].line){
      const theta=o.rotation*Math.PI/180, span=o.length*o.scale/u;
      const dx=Math.cos(theta),dy=Math.sin(theta);
      if(x+span/2<0||y+span/2<0||x-span/2>cols||y-span/2>rows)continue;
      const opening=o.kind==="door"||o.kind==="window";
      if(!opening&&((Math.abs(dx)<1e-6&&(x===0||x===cols))||(Math.abs(dy)<1e-6&&(y===0||y===rows))))continue;
      const n=Math.min(4096,Math.ceil(span*3));
      for(let i=0;i<=n;i++){
        const t=span*(i/n-.5),px=x+dx*t,py=y+dy*t;
        for(const side of [-.35,.35]){
          const a=Math.floor(px-dy*side),b=Math.floor(py+dx*side);
          if(a<0||b<0||a>=cols||b>=rows)continue;
          mark(a,b);
          if(o.kind==="door"){
            for(let j=Math.min(a,aisle);j<=Math.max(a,aisle);j++)mark(j,b);
            for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)mark(a+j,b+k);
          }
        }
      }
    }else{
      const r=o.scale*o.unit/u*(["bed","table","rug"].includes(o.kind)?1.1:.63);
      for(let j=Math.max(0,Math.floor(y-r));j<Math.min(rows,y+r);j++)
        for(let i=Math.max(0,Math.floor(x-r));i<Math.min(cols,x+r);i++)mark(i,j);
    }
  }
  let state=(seed+1)*4729;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  for(const kind of sets[type]){
    if(existing.length+result.length>=MAX_TERRAIN)break;
    const w=kind==="table"?2:1,h=kind==="bed"||kind==="rug"?2:1;
    let best=-Infinity, chosen:{x:number;y:number;rotation:number}|undefined;
    const anchor=result[0];
    for(let y=0;y<=rows-h;y++)for(let x=0;x<=cols-w;x++){
      const index=y*cols+x;
      if(occupied.has(index)||occupied.has(index+w-1)||occupied.has(index+(h-1)*cols))continue;
      const edge=Math.min(x,y,cols-w-x,rows-h-y);
      let score=random()*2-edge,rotation=y===rows-h?180:0;
      if(kind==="table")score+=edge*1.6;
      if(anchor&&(kind==="chair"||kind==="stand"&&type==="bedroom"||kind==="rug")){
        const dx=(anchor.x-origin.x)/u-x-w/2,dy=(anchor.y-origin.y)/u-y-h/2;
        score=random()*.5-Math.hypot(dx,dy);
        rotation=kind==="chair"?Math.round(Math.atan2(-dx,dy)*2/Math.PI)*90:0;
      }
      if(score>best){best=score;chosen={x,y,rotation};}
    }
    if(!chosen)continue;
    const {x,y,rotation}=chosen;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++)mark(x+i,y+j);
    const item=createTerrain(kind,{x:origin.x+(x+w/2)*u,y:origin.y+(y+h/2)*u},null,u,crypto.randomUUID());
    if(item)result.push({...item,rotation,scale:.84});
  }
  return result;
}
