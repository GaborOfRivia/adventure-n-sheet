import type {Dimensions,Grid,Point} from "./battlemapMath";
import {createTerrain,MAX_TERRAIN,snapTerrain,type TerrainObject} from "./battlemapTerrain";

const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
function closest(p:Point,a:Point,b:Point){
  const x=b.x-a.x,y=b.y-a.y;
  const t=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1)));
  return {x:a.x+x*t,y:a.y+y*t};
}

// Iterative Ramer-Douglas-Peucker keeps corners without storing every pointer event.
function simplify(points:Point[],epsilon:number){
  const end=points.length-1, keep=new Set([0,end]), stack=[[0,end]];
  while(stack.length){
    const [a,b]=stack.pop()!;
    let far=epsilon,split=-1;
    for(let i=a+1;i<b;i++){
      const d=dist(points[i],closest(points[i],points[a],points[b]));
      if(d>far){far=d;split=i;}
    }
    if(split!==-1){
      keep.add(split);
      stack.push([a,split],[split,b]);
    }
  }
  return points.filter((_,i)=>keep.has(i));
}

export function wallPath(samples:Point[],grid:Grid,size:Dimensions,snap:boolean,objects:TerrainObject[]){
  if(samples.length<2)return [];
  const u=grid.size;
  const path=simplify(samples,u*.14).map(p=>snapTerrain(p,grid,size,snap));
  function join(p:Point){
    let best=p,limit=u*.23;
    for(const o of objects){
      if(o.kind!=="wall")continue;
      const angle=o.rotation*Math.PI/180,half=o.length*o.scale/2;
      const end=(t:number)=>({x:o.x+t*Math.cos(angle),y:o.y+t*Math.sin(angle)});
      const a=end(-half),b=end(half);
      const q=dist(a,p)<limit?a:dist(b,p)<limit?b:closest(p,a,b);
      if(dist(p,q)<limit){best=q;limit=dist(p,q);}
    }
    return snapTerrain(best,grid,size,false);
  }
  const last=path.length-1;
  path[0]=join(path[0]);
  path[last]=join(path[last]);
  if(last>=3&&dist(path[0],path[last])<u*.36)path[last]=path[0];
  const clean:Point[]=[];
  for(const p of path){
    if(clean.length&&dist(p,clean[clean.length-1])<u*.15)continue;
    clean.push(p);
  }
  return clean.length>1?simplify(clean,u*.06):[];
}

export function buildStroke(path:Point[],unit:number,count:number){
  if(path.length<2)throw Error("Húzz hosszabb vonalat a térképen.");
  if(count+path.length-1>MAX_TERRAIN)throw Error("A vonal túllépné a 200 tereptárgyas korlátot. Rajzolj rövidebb szakaszt.");
  return path.slice(1).map((p,i)=>{
    const wall=createTerrain("wall",path[i],p,unit,crypto.randomUUID());
    if(!wall)throw Error("Túl rövid falszakasz.");
    return wall;
  });
}
