
import type {Dimensions,Point} from "./battlemapMath";
import type {TerrainObject} from "./battlemapTerrain";
export type Barrier={a:Point;b:Point;radius:number;opaque:boolean;id:string;height?:number};
const add=(a:Point,b:Point):Point=>({x:a.x+b.x,y:a.y+b.y});
const sub=(a:Point,b:Point):Point=>({x:a.x-b.x,y:a.y-b.y});
const mul=(a:Point,s:number):Point=>({x:a.x*s,y:a.y*s});
const dot=(a:Point,b:Point)=>a.x*b.x+a.y*b.y;
const length=(p:Point)=>Math.hypot(p.x,p.y);
const clamp=(v:number,min:number,max:number)=>Math.min(max,Math.max(min,v));
const EPS=1e-7;
export function terrainBarriers(objects:readonly TerrainObject[]):Barrier[]{
  const result:Barrier[]=[];
  for(const o of objects){
    if(o.kind!=="wall"&&o.kind!=="door"&&o.kind!=="window"&&o.kind!=="fence")continue;
    const angle=o.rotation*Math.PI/180,u=o.unit*o.scale,len=o.length*o.scale;
    const axis={x:Math.cos(angle),y:Math.sin(angle)},normal={x:-axis.y,y:axis.x};
    const at=(x:number)=>add(o,mul(axis,x));
    if(o.kind==="door"){
      const hinge=at(-len*.45);
      result.push({a:hinge,b:add(hinge,mul(o.open?normal:axis,len*.9)),radius:u*.045,opaque:true,id:o.id,height:o.height*o.unit*.97});
      for(const end of [-len*.5,len*.5]){
        result.push({a:at(end-u*.07),b:at(end+u*.07),radius:u*.06,opaque:true,id:o.id,height:o.height*o.unit*1.06});
      }
    }else{
      result.push({a:at(-len/2),b:at(len/2),radius:u*(o.kind==="wall"?.11:.065),opaque:o.kind==="wall",id:o.id,height:o.height*o.unit});
    }
  }
  return result;
}
export function footprintRadius(grid:number,scale:number){return Math.max(1,grid*scale*.32);}
function nearest(p:Point,b:Barrier):Point{
  const s=sub(b.b,b.a),n=dot(s,s);
  return n<EPS?b.a:add(b.a,mul(s,clamp(dot(sub(p,b.a),s)/n,0,1)));
}
export function overlapsBarrier(p:Point,radius:number,b:Barrier){return length(sub(p,nearest(p,b)))<radius+b.radius-EPS;}
type Hit={time:number;normal:Point};
function sweep(p:Point,d:Point,radius:number,b:Barrier):Hit|null{
  const r=radius+b.radius,offset=sub(p,nearest(p,b)),dist=length(offset),motion=dot(d,d);
  if(motion<EPS)return null;
  // A token deliberately placed inside a barrier may move out, but not deeper into it.
  if(dist<r-EPS){if(dist<EPS||dot(offset,d)>=-EPS)return null;return {time:0,normal:mul(offset,1/dist)};}
  let hit:Hit|null=null;
  function candidate(time:number,normal:Point){
    if(time>=-EPS&&time<=1&&dot(d,normal)<-EPS&&(!hit||time<hit.time))hit={time:Math.max(0,time),normal};
  }
  const span=sub(b.b,b.a),l=length(span);
  if(l>EPS){
    const u=mul(span,1/l),n={x:-u.y,y:u.x},base=sub(p,b.a),vd=dot(d,n),pd=dot(base,n);
    if(Math.abs(vd)>EPS)for(const sign of [-1,1]){
      const t=(sign*r-pd)/vd,s=dot(add(base,mul(d,t)),u);
      if(s>=0&&s<=l)candidate(t,mul(n,sign));
    }
  }
  for(const end of [b.a,b.b]){
    const q=sub(p,end),bq=dot(q,d),discriminant=bq*bq-motion*(dot(q,q)-r*r);
    if(discriminant<0)continue;
    const t=(-bq-Math.sqrt(discriminant))/motion;
    if(t>=-EPS&&t<=1)candidate(t,mul(sub(add(p,mul(d,t)),end),1/r));
  }
  return hit;
}
export function moveWithCollision(from:Point,target:Point,radius:number,barriers:readonly Barrier[],size:Dimensions,elevation=0):{point:Point;blocked:boolean}{
  const bound=(p:Point)=>({x:clamp(p.x,0,size.width),y:clamp(p.y,0,size.height)});
  let p=from,d=sub(bound(target),from),blocked=false;
  // Swept capsule intersection prevents tunneling during fast pointer movements;
  // the remaining tangential movement lets a token slide along a wall.
  for(let i=0;i<4&&length(d)>EPS;i++){
    let first:Hit|null=null;
    for(const b of barriersAtElevation(barriers,elevation)){const hit=sweep(p,d,radius,b);if(hit&&(!first||hit.time<first.time))first=hit;}
    if(!first){p=add(p,d);break;}
    blocked=true;
    const time=Math.max(0,first.time-.001/Math.max(.001,length(d)));
    p=add(p,mul(d,time));
    const remaining=mul(d,1-time),inward=Math.min(0,dot(remaining,first.normal));
    d=sub(remaining,mul(first.normal,inward));
  }
  return {point:bound(p),blocked};
}

export function barriersAtElevation(barriers:readonly Barrier[],elevation:number){return barriers.filter(b=>b.height===undefined||elevation<b.height);}
