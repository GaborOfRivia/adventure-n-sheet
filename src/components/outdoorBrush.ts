import type {Dimensions,Point} from "./battlemapMath";
import {createTerrain,MAX_TERRAIN,type TerrainObject} from "./battlemapTerrain";

export const outdoorTools={forest:"Erdő",bush:"Bokrok",rock:"Sziklák",road:"Földút",river:"Folyó",lake:"Tó",bridge:"Fahíd",ford:"Gázló"};
export type Outdoor=keyof typeof outdoorTools;
export type Feature="road"|"river"|"lake"|"bridge"|"ford";
export function validFeature(o:TerrainObject){
  return ["road","river","lake","bridge","ford"].includes(o.feature??"")&&Array.isArray(o.outline)
    &&o.outline.length>=(o.feature==="lake"?3:2)&&o.outline.length<=256
    &&o.outline.every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.max(Math.abs(p.x),Math.abs(p.y))<=100000);
}
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
export function outdoorStroke(tool:Outdoor,path:Point[],unit:number,width:number,size:Dimensions,existing:TerrainObject[],random=Math.random){
  const first=path[0],last=path[path.length-1];
  if(!first)return [];
  const added:TerrainObject[]=[];
  const add=(o:TerrainObject)=>{
    if(existing.length+added.length>=MAX_TERRAIN)throw Error("A vonás túllépné a 200 tereptárgyas korlátot.");
    added.push(o);
  };
  if(tool==="forest"||tool==="rock"||tool==="bush"){
    const gap=unit*(tool==="forest"?.94:.65);
    const scatter=(p:Point)=>{
      for(let j=0;j<width*2;j++){
        const angle=random()*2*Math.PI,r=j?Math.sqrt(random())*width*unit*.65:0;
        const q={x:p.x+Math.cos(angle)*r,y:p.y+Math.sin(angle)*r};
        if(q.x<0||q.y<0||q.x>size.width||q.y>size.height)continue;
        if([...existing,...added].some(o=>o.kind!=="floor"&&o.kind!=="landscape"&&distance(o,q)<gap))continue;
        const kind=tool==="forest"?(random()<.45?"pine":"tree"):tool;
        const item=createTerrain(kind,q,null,unit,crypto.randomUUID())!;
        add({...item,rotation:random()*360-180,scale:.66+random()*.42,height:item.height*(.77+random()*.41)});
      }
    };
    scatter(first);
    let anchor=first;
    for(const p of path){
      const len=distance(anchor,p);
      if(len<gap*.8)continue;
      const n=Math.ceil(len/gap);
      for(let i=1;i<=n;i++)scatter({x:anchor.x+(p.x-anchor.x)*i/n,y:anchor.y+(p.y-anchor.y)*i/n});
      anchor=p;
    }
    if(!added.length)throw Error("Nincs elég szabad hely az ecset alatt.");
    return added;
  }
  const points=[first];
  for(const p of path.slice(1,-1))if(distance(points[points.length-1],p)>unit*.15)points.push(p);
  points.push(last);
  const outline=tool==="bridge"||tool==="ford"?[first,last]:points.filter((_,i)=>i===points.length-1||i%Math.ceil(points.length/255)===0);
  if(tool==="lake"){
    const area=outline.reduce((sum,p,i)=>{const q=outline[(i+1)%outline.length];return sum+p.x*q.y-q.x*p.y;},0);
    if(Math.abs(area)<unit*unit*.4)throw Error("Rajzold körbe a tó partját.");
  }else if(outline.length===2&&distance(first,last)<unit*.2)throw Error("Húzz hosszabb vonalat.");
  add({kind:"landscape",feature:tool,outline,id:crypto.randomUUID(),...first,unit,scale:width,rotation:0,length:unit,height:.15,open:false});
  return added;
}
