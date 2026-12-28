import {isMaterial,type Material} from "./roomMaterials";

import type {Dimensions,Grid,MapCamera,Point} from "./battlemapMath";
import {projectVfxPoint} from "./battlemapVfx";

export type TerrainKind="stand"|"shelf"|"books"|"bars"|"chain"|"throne"|"rug"|"chest"|"gold"|"lamp"|"floor"|"tree"|"pine"|"bush"|"rock"|"crate"|"barrel"|"table"|"chair"|"bed"|"pillar"|"wall"|"window"|"door"|"fence"|"well";
export const TERRAIN_PRESETS: {kind:TerrainKind;name:string;group:string;height:number;line?:boolean}[]=[
  {kind:"stand",name:"Éjjeliszekrény",group:"Berendezés",height:0.6},
  {kind:"shelf",name:"Polc",group:"Berendezés",height:1.8},
  {kind:"books",name:"Könyvespolc",group:"Berendezés",height:2},
  {kind:"bars",name:"Rács",group:"Berendezés",height:2},
  {kind:"chain",name:"Lánc",group:"Berendezés",height:0.19},
  {kind:"throne",name:"Trón",group:"Berendezés",height:1.7},
  {kind:"rug",name:"Szőnyeg",group:"Berendezés",height:0.03},
  {kind:"chest",name:"Kincsesláda",group:"Berendezés",height:0.7},
  {kind:"gold",name:"Aranyhalom",group:"Berendezés",height:0.35},
  {kind:"lamp",name:"Lámpás",group:"Berendezés",height:1.2},
  {kind:"tree",name:"Lombos fa",group:"Természet",height:2.6},{kind:"pine",name:"Fenyő",group:"Természet",height:3},
  {kind:"bush",name:"Bokor",group:"Természet",height:.7},{kind:"rock",name:"Szikla",group:"Természet",height:.8},
  {kind:"crate",name:"Láda",group:"Berendezés",height:.8},{kind:"barrel",name:"Hordó",group:"Berendezés",height:.9},
  {kind:"table",name:"Asztal",group:"Berendezés",height:.75},{kind:"chair",name:"Szék",group:"Berendezés",height:.9},
  {kind:"bed",name:"Ágy",group:"Berendezés",height:.55},{kind:"well",name:"Kút",group:"Építmények",height:.9},
  {kind:"pillar",name:"Oszlop",group:"Építmények",height:2.4},{kind:"wall",name:"Kőfal",group:"Építmények",height:2.4,line:true},
  {kind:"window",name:"Ablakkeret",group:"Építmények",height:2.4,line:true},
  {kind:"door",name:"Faajtó",group:"Építmények",height:2,line:true},{kind:"fence",name:"Kerítés",group:"Építmények",height:1.1,line:true},
];
export const TERRAIN_BY_KIND=Object.fromEntries([...TERRAIN_PRESETS.map(p=>[p.kind,p]),["floor",{kind:"floor",name:"Padló",group:"Építmények",height:.15}]]) as Record<TerrainKind,(typeof TERRAIN_PRESETS)[number]>;
export const MAX_TERRAIN=200;
export type TerrainObject=Point&{furnishedBy?:string;depth?:number;material?:Material;id:string;kind:TerrainKind;unit:number;scale:number;height:number;rotation:number;length:number;open:boolean};
export type Vertex=Point&{z:number};
export type Face={vertices:Vertex[];color:string;edge?:string};
export function snapTerrain(point:Point,grid:Grid,size:Dimensions,snap:boolean):Point{
  const x=snap&&grid.kind==="square"?Math.round((point.x-grid.x)/grid.size)*grid.size+grid.x:point.x;
  const y=snap&&grid.kind==="square"?Math.round((point.y-grid.y)/grid.size)*grid.size+grid.y:point.y;
  return {x:Math.min(size.width,Math.max(0,x)),y:Math.min(size.height,Math.max(0,y))};
}
export function createTerrain(kind:TerrainKind,point:Point,end:Point|null,unit:number,id:string):TerrainObject|null{
  const preset=TERRAIN_BY_KIND[kind];
  if(preset.line&&!end)return null;
  const length=end?Math.hypot(end.x-point.x,end.y-point.y):unit;
  if(length<unit*.15)return null;
  return {id,kind,unit,scale:1,height:preset.height,open:false,length,
    x:end?(point.x+end.x)/2:point.x,y:end?(point.y+end.y)/2:point.y,
    rotation:end?Math.atan2(end.y-point.y,end.x-point.x)*180/Math.PI:0};
}
export function sanitizeTerrain(input:unknown):TerrainObject[]{
  if(!Array.isArray(input))return [];
  const finite=(v:unknown)=>typeof v==="number"&&Number.isFinite(v);
  return input.filter((o):o is TerrainObject=>!!o&&typeof o.id==="string"&&typeof o.kind==="string"&&Object.prototype.hasOwnProperty.call(TERRAIN_BY_KIND,o.kind)&&[o.x,o.y,o.unit,o.scale,o.height,o.rotation,o.length].every(finite)&&(o.kind!=="floor"||(isMaterial(o.material)&&finite(o.depth)&&o.depth>0&&o.depth<=100000))&&o.unit>0&&o.length>0&&o.height>0&&o.scale>0)
    .slice(0,MAX_TERRAIN).map(o=>({...o,unit:Math.max(1,Math.min(300,o.unit)),scale:Math.max(.25,Math.min(4,o.scale)),height:Math.max(.15,Math.min(6,o.height)),length:Math.min(100000,o.length),open:!!o.open}));
}
const shade=(hex:string,factor:number)=>{
  const n=Number.parseInt(hex.slice(1),16);
  const c=(v:number)=>Math.round(Math.max(0,Math.min(255,v*factor))).toString(16).padStart(2,"0");
  return "#"+c((n>>16)&255)+c((n>>8)&255)+c(n&255);
};
// Original low-poly meshes, in local map coordinates. Each object has one shared world transform.
export function terrainFaces(o:TerrainObject):Face[]{
  const faces:Face[]=[];const u=o.unit*o.scale,h=o.height*o.unit;const angle=o.rotation*Math.PI/180;
  const v=(x:number,y:number,z:number):Vertex=>({x:o.x+x*Math.cos(angle)-y*Math.sin(angle),y:o.y+x*Math.sin(angle)+y*Math.cos(angle),z});
  const poly=(verts:Vertex[],color:string,edge?:string)=>faces.push({vertices:verts,color,edge});
  const box=(cx:number,cy:number,z:number,w:number,d:number,height:number,color:string,edge?:string,rot=0)=>{
    const at=(x:number,y:number,z:number)=>v(cx+x*Math.cos(rot)-y*Math.sin(rot),cy+x*Math.sin(rot)+y*Math.cos(rot),z);
    const bottom=[at(-w/2,-d/2,z),at(w/2,-d/2,z),at(w/2,d/2,z),at(-w/2,d/2,z)];
    const top=bottom.map(b=>({...b,z:z+height}));
    for(let i=0;i<4;i++){const j=(i+1)%4;poly([bottom[i],bottom[j],top[j],top[i]],shade(color,[.72,.87,.94,.65][i]),edge);}
    poly(top,shade(color,1.15),edge);
  };
  const cylinder=(cx:number,cy:number,z:number,r1:number,r2:number,height:number,color:string,n=10,edge?:string)=>{
    const ring=(r:number,z:number)=>Array.from({length:n},(_,i)=>v(cx+Math.cos(i*Math.PI*2/n)*r,cy+Math.sin(i*Math.PI*2/n)*r,z));
    const a=ring(r1,z),b=ring(r2,z+height);
    for(let i=0;i<n;i++){const j=(i+1)%n;poly([a[i],a[j],b[j],b[i]],shade(color,.74+.3*(.5+.5*Math.sin(i*6.28/n))),edge);}
    if(r2>0)poly(b,shade(color,1.12),edge);
  };
  switch(o.kind){
    case "stand":case "chest":{
      box(0,0,0,u*.86,u*.66,h,"#744323","#482a19");
      box(0,0,h*.85,u*.92,u*.71,h*.15,"#a16b3f");
      box(0,u*.35,h*.48,u*.14,u*.06,h*.25,"#eab753");
      if(o.kind==="chest")for(const x of [-.3,.3])box(x*u,0,0,.07*u,.72*u,h*1.03,"#d4a044");
      break;
    }
    case "shelf":case "books":{
      for(const x of [-.45,.45])box(x*u,0,0,.07*u,.45*u,h,"#724527");
      for(let i=0;i<5;i++){
        box(0,0,i*h*.24,.94*u,.46*u,.04*h,"#a16b3f");
        if(i<4&&o.kind==="books")for(let j=0;j<7;j++)
          box((j-3)*u*.115,0,(i*.24+.04)*h,.102*u,.35*u,(.14+.025*((i+j)%3))*h,["#763c38","#36615d","#c38d44","#4b465f"][(i+j)%4]);
      }
      break;
    }
    case "bars":
      for(let i=-2;i<=2;i++)box(i*.2*u,0,0,.06*u,.07*u,h,"#50535a");
      for(const z of [.1,.88])box(0,0,z*h,.96*u,.1*u,.05*h,"#82868e");break;
    case "chain":
      for(let i=-3;i<=3;i++)cylinder(i*.11*u,Math.sin(i)*u*.1,0,.075*u,.06*u,h*.5,i%2?"#595861":"#a1a1a1",6);break;
    case "throne":
      box(0,0,0,.9*u,.86*u,h*.34,"#a87931");box(0,0,h*.34,.76*u,.76*u,h*.08,"#9f2341");
      box(0,-.38*u,0,.9*u,.15*u,h,"#b48639");box(0,-.29*u,h*.42,.68*u,.05*u,h*.51,"#87233b");
      for(const x of [-.42,.42])box(x*u,0,h*.34,.1*u,.8*u,h*.22,"#ddb55b");break;
    case "rug":
      box(0,0,0,.96*u,1.94*u,.02*u,"#b98436");box(0,0,.02*u,.83*u,1.8*u,.01*u,"#982f42");break;
    case "gold":
      for(let i=0;i<9;i++)cylinder((i%3-1)*.23*u,(Math.floor(i/3)-1)*.23*u,0,.15*u,.12*u,h*(.4+(i*7%5)*.15),"#edb738",8,"#a16b22");break;
    case "lamp":
      cylinder(0,0,0,.23*u,.05*u,h*.68,"#543d29");
      box(0,0,h*.68,.32*u,.32*u,h*.25,"#ffe18a");cylinder(0,0,h*.93,.31*u,.08*u,h*.12,"#946437",6);break;
    case "tree":case "pine":{
      cylinder(0,0,0,u*.10,u*.065,h*.72,"#80613e",8);
      if(o.kind==="pine"){
        for(let i=0;i<3;i++)cylinder(0,0,h*(.18+i*.22),u*(.65-i*.13),0,h*.48,["#3f6848","#4e8052","#638d57"][i],10);
      }else{
        cylinder(0,0,h*.38,u*.25,u*.66,h*.25,"#3d6034",10);
        cylinder(0,0,h*.63,u*.66,u*.48,h*.24,"#547b3b",10);
        cylinder(0,0,h*.87,u*.48,0,h*.13,"#75964b",10);
      }break;
    }
    case "bush":cylinder(0,0,0,u*.35,u*.58,h*.55,"#476f35",9);cylinder(0,0,h*.55,u*.58,0,h*.45,"#688b42",9);break;
    case "rock":cylinder(0,0,0,u*.48,u*.52,h*.5,"#777c7d",7);cylinder(0,0,h*.5,u*.52,u*.23,h*.5,"#9ba1a0",7);break;
    case "crate":box(0,0,0,u*.9,u*.9,h,"#9a7247","#634427");box(0,0,h,u*.75,u*.1,u*.025,"#c49b65");box(0,0,h,u*.1,u*.75,u*.025,"#c49b65");break;
    case "barrel":cylinder(0,0,0,u*.32,u*.41,h*.48,"#92633b",12,"#5b402c");cylinder(0,0,h*.48,u*.41,u*.32,h*.52,"#92633b",12,"#5b402c");cylinder(0,0,h*.13,u*.365,u*.37,h*.07,"#4f5353",12);cylinder(0,0,h*.78,u*.37,u*.36,h*.075,"#4f5353",12);break;
    case "table":for(const x of [-.65,.65])for(const y of [-.34,.34])box(x*u,y*u,0,u*.14,u*.14,h*.9,"#69492e");box(0,0,h*.86,u*1.65,u*.95,h*.14,"#a77b51","#60442c");break;
    case "chair":for(const x of [-.28,.28])for(const y of [-.28,.28])box(x*u,y*u,0,u*.11,u*.11,h*.55,"#6f4a2d");box(0,0,h*.5,u*.75,u*.75,h*.1,"#ae865b");box(0,-u*.33,h*.55,u*.75,u*.10,h*.45,"#88603c");break;
    case "bed":box(0,0,0,u*.95,u*1.8,h*.7,"#725137");box(0,0,h*.7,u*.86,u*1.65,h*.22,"#aa5353");box(0,-u*.57,h*.92,u*.70,u*.42,h*.08,"#d1c6b0");break;
    case "pillar":cylinder(0,0,0,u*.43,u*.36,h*.10,"#888b88",10);cylinder(0,0,h*.10,u*.29,u*.26,h*.80,"#999d98",12);cylinder(0,0,h*.90,u*.36,u*.43,h*.10,"#a9ada6",10);break;
    case "well":{const n=12;for(let i=0;i<n;i++){const a=i*2*Math.PI/n;box(Math.cos(a)*u*.42,Math.sin(a)*u*.42,0,u*.25,u*.19,h,"#959087","#57534b",a+Math.PI/2);}cylinder(0,0,0,u*.33,u*.33,h*.12,"#315963",12);break;}
    case "wall":{const length=o.length*o.scale,cols=Math.min(10,Math.max(1,Math.ceil(length/(u*.65)))),rows=Math.min(4,Math.max(1,Math.ceil(h/(o.unit*.55))));
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const w=length/cols;box(-length/2+w*(i+.5),0,j*h/rows,w*.985,u*.22,h/rows*.985,["#85857d","#92928a","#777b77"][(i+j)%3],"#50534d");}break;}
    case "window":{
      const len=o.length*o.scale;
      box(0,0,0,len,u*.22,h*.3,"#71695e");
      for(const x of [-len*.47,0,len*.47])box(x,0,h*.3,u*.055,u*.12,h*.7,"#61402f");
      box(0,0,h*.3,len,u*.28,u*.06,"#cfbda3");
      poly([v(-len/2,0,h*.32),v(len/2,0,h*.32),v(len/2,0,h*.95),v(-len/2,0,h*.95)],"rgba(111,208,235,0.28)");
      box(0,0,h*.95,len,u*.15,h*.05,"#68bccc");
      break;
    }
    case "door":{const len=o.length*o.scale;box(-len*.5,0,0,u*.14,u*.26,h*1.06,"#77786e");box(len*.5,0,0,u*.14,u*.26,h*1.06,"#77786e");box(0,0,h,u*.15+len,u*.26,h*.07,"#888a83");
      const leaf=len*.9,hinge=-len*.45,rot=o.open?Math.PI/2:0;box(hinge+Math.cos(rot)*leaf/2,Math.sin(rot)*leaf/2,0,leaf,u*.09,h*.97,"#94633c","#5b402b",rot);break;}
    case "fence":{const len=o.length*o.scale,n=Math.min(20,Math.max(2,Math.ceil(len/u)+1));for(let i=0;i<n;i++)box(-len/2+len*i/(n-1),0,0,u*.13,u*.13,h,"#89613a");for(const z of [.28,.68])box(0,0,h*z,len,u*.10,h*.10,"#a37b4c");break;}
  }
  return faces;
}
export function terrainDepth(v:Vertex,size:Dimensions,camera:MapCamera){
  if(camera.mode==="top")return v.z;
  const a=camera.yaw*Math.PI/180,t=camera.tilt*Math.PI/180;
  return ((v.x-size.width/2)*Math.sin(a)+(v.y-size.height/2)*Math.cos(a))*Math.sin(t)+v.z*Math.cos(t);
}
export function terrainBounds(o:TerrainObject,size:Dimensions,camera:MapCamera){
  const vertices=terrainFaces(o).flatMap(f=>f.vertices).map(v=>projectVfxPoint(v,v.z,size,camera));
  const xs=vertices.map(v=>v.x),ys=vertices.map(v=>v.y);
  return {left:Math.min(...xs),top:Math.min(...ys),width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)};
}
