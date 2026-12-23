
import { resolveSpellEffectStyle } from "../lib/spell-visual-effects";
import type { CustomVfxAsset,CustomVfxPlacement } from "./battlemapCustomVfx";
import type { Dimensions, MapCamera, Point } from "./battlemapMath";

export type VfxShape = "burst" | "projectile" | "lightning" | "beam" | "cloud" | "aura" | "shield" | "wave" | "vines" | "ice" | "portal" | "cone" | "rain";
export type VfxPreset = {id:string;name:string;group:string;shape:VfxShape;color:string;glow:string;radius:number;duration:number;aim:"point"|"line"};
const fire=resolveSpellEffectStyle("fire"), lightning=resolveSpellEffectStyle("lightning"), heal=resolveSpellEffectStyle("healing"), shield=resolveSpellEffectStyle("shield"), darkness=resolveSpellEffectStyle("darkness"), shadow=resolveSpellEffectStyle("shadow-step");
const preset=(id:string,name:string,group:string,shape:VfxShape,color:string,glow:string,radius:number,duration:number,aim:"point"|"line"="point"):VfxPreset=>({id,name,group,shape,color,glow,radius,duration,aim});
// Radius and duration are visual defaults only, never D&D mechanics.
export const VFX_PRESETS:VfxPreset[]=[
  preset("fireball","Tűzgolyó","Tűz","projectile",fire.color,fire.glowColor,3,2400,"line"),
  preset("fire-bolt","Tűzsugár","Tűz","projectile","#f65a21","#fff2b0",.7,1400,"line"),
  preset("burning-hands","Égő kezek","Tűz","cone","#e84a20","#ffc25c",2.5,1800,"line"),
  preset("wall-of-fire","Tűzfal","Tűz","beam","#ec511c","#ffda6d",1.3,4200,"line"),
  preset("flaming-sphere","Lángoló gömb","Tűz","aura","#ff4c14","#ffd571",1,5000),
  preset("meteor-swarm","Meteorraj","Tűz","rain","#cc351b","#ffcb61",4,3800),
  preset("lightning-bolt","Villámsugár","Villám","lightning",lightning.color,lightning.glowColor,.9,1500,"line"),
  preset("shocking-grasp","Sokkoló érintés","Villám","burst","#3caaff","#e0fcff",.7,1100),
  preset("chain-lightning","Láncvillám","Villám","lightning","#6b65ff","#ecfaff",1.5,2000,"line"),
  preset("call-lightning","Villám idézése","Villám","rain","#278bff","#e1fbff",2.2,3000),
  preset("ray-of-frost","Fagysugár","Jég","beam","#64c4ed","#e7fcff",.7,1400,"line"),
  preset("ice-storm","Jégvihar","Jég","ice","#65a9e3","#e6fbff",3,3500),
  preset("cone-of-cold","Fagykúp","Jég","cone","#75baf4","#f1ffff",4,2400,"line"),
  preset("sleet-storm","Ónos eső","Jég","rain","#a9d8e9","#ffffff",3.5,5000),
  preset("cure-wounds","Sebek gyógyítása","Gyógyítás","aura",heal.color,heal.glowColor,1,2300),
  preset("healing-word","Gyógyító szó","Gyógyítás","projectile","#5ad99c","#ffeaa1",.9,1900,"line"),
  preset("mass-heal","Tömeges gyógyítás","Gyógyítás","wave","#69d69b","#fff2a3",4,3000),
  preset("shield","Pajzs","Védelem","shield",shield.color,shield.glowColor,1,2500),
  preset("shield-of-faith","Hit pajzsa","Védelem","shield","#c6a14e","#fff1ac",1,3500),
  preset("sanctuary","Menedék","Védelem","aura","#e2b64c","#fff9d5",1.2,3500),
  preset("spirit-guardians","Szellemi őrzők","Isteni","aura","#e7b54a","#fff8d7",3,5000),
  preset("sacred-flame","Szent láng","Isteni","rain","#f6d478","#fffce3",.9,1600),
  preset("guiding-bolt","Jelölőcsóva","Isteni","projectile","#f9db70","#ffffff",1,1600,"line"),
  preset("darkness","Sötétség","Árnyék","cloud",darkness.color,darkness.glowColor,3,5000),
  preset("shadow-step","Árnyéklépés","Árnyék","portal",shadow.color,"#ad8df4",1.1,1900,"line"),
  preset("misty-step","Ködös lépés","Árnyék","portal","#888ea9","#d4e5fd",1,1900,"line"),
  preset("blight","Sorvasztás","Árnyék","vines","#43364e","#c281d3",1.2,2200),
  preset("chill-touch","Dermesztő érintés","Árnyék","projectile","#6942a1","#d7abff",.9,1700,"line"),
  preset("cloudkill","Mérgező felhő","Természet","cloud","#4d822e","#c5e95a",3.3,5000),
  preset("entangle","Indafonat","Természet","vines","#43803a","#b8ea72",2.5,3500),
  preset("spike-growth","Tüskés növényzet","Természet","vines","#736231","#bed37a",3,5000),
  preset("fog-cloud","Ködfelhő","Természet","cloud","#9aa6b2","#e9f4f6",3,5000),
  preset("thunderwave","Mennydörgés","Erő és szél","wave","#96b5dc","#e6f4ff",2.5,1800),
  preset("gust-of-wind","Széllökés","Erő és szél","cone","#8ca8b7","#e4faff",3,3000,"line"),
  preset("magic-missile","Mágikus lövedék","Erő és szél","projectile","#9469eb","#f5e4ff",.7,1400,"line"),
  preset("eldritch-blast","Boszorkánycsapás","Erő és szél","beam","#45b9a2","#bdffe2",.9,1600,"line"),
  preset("shatter","Szétzúzás","Erő és szél","burst","#ad9acb","#fff4ff",2.1,1900),
  preset("cloud-of-daggers","Tőrfelhő","Erő és szél","ice","#b1b8c5","#f3f4ff",1,4000),
  preset("teleport","Teleportálás","Arkán","portal","#7852ec","#eacaff",1.7,3000,"line"),
  preset("faerie-fire","Tündérfény","Arkán","aura","#dc8bff","#fce2ff",2.5,4000),
  preset("hypnotic-pattern","Hipnotikus minta","Arkán","aura","#b142e6","#79e7ff",3,4000),
  preset("acid-arrow","Savnyíl","Sav és méreg","projectile","#7fd32b","#e4ff87",1,2000,"line"),
  preset("acid-splash","Savfröccsenés","Sav és méreg","burst","#7aaa22","#c8ec70",1.6,1800),
  preset("poison-spray","Méregpermet","Sav és méreg","cone","#639340","#c6e56a",1.7,1800,"line"),
];
export const VFX_BY_ID=Object.fromEntries(VFX_PRESETS.map(p=>[p.id,p]));
export type VfxInstance={id:string;presetId:string;source:Point;target:Point;radius:number;duration:number;createdAt:number;persistent:boolean;seed:number;custom?:{asset:CustomVfxAsset;options:CustomVfxPlacement}};
export const MAX_ACTIVE_VFX=8;
export function isVfxActive(instance:VfxInstance,now:number){return instance.persistent||now-instance.createdAt<instance.duration;}
export function effectProgress(instance:VfxInstance,now:number){const elapsed=Math.max(0,now-instance.createdAt);return instance.persistent?(elapsed%instance.duration)/instance.duration:Math.min(1,elapsed/instance.duration);}
export function createVfx(preset:VfxPreset,source:Point,target:Point,gridSize:number,multiplier:number,persistent:boolean,now:number,id:string,seed:number):VfxInstance{
  return {id,presetId:preset.id,source:{...source},target:{...target},radius:gridSize*preset.radius*Math.max(.25,Math.min(4,multiplier)),duration:preset.duration,createdAt:now,persistent,seed};
}
// Camera-space projection of a point with height above the map, matching the map plane at z=0.
export function projectVfxPoint(point:Point,z:number,size:Dimensions,camera:MapCamera):Point{
  if(camera.mode==="top")return point;
  const a=camera.yaw*Math.PI/180,t=camera.tilt*Math.PI/180;
  const x=point.x-size.width/2,y=point.y-size.height/2,d=Math.max(size.width,size.height)*2;
  const rx=x*Math.cos(a)-y*Math.sin(a),ry=x*Math.sin(a)+y*Math.cos(a);
  const factor=d/Math.max(d*.2,d-ry*Math.sin(t)-z*Math.cos(t));
  return {x:size.width/2+rx*factor,y:size.height/2+(ry*Math.cos(t)-z*Math.sin(t))*factor};
}
export function randomVfx(seed:number,index:number){const n=Math.sin(seed*17.31+index*91.7)*43758.5453;return n-Math.floor(n);}
