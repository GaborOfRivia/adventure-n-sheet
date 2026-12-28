import type {Mini} from "./miniaturePack";
export type Vec=[number,number,number];
export type Triangle=[Vec,Vec,Vec,number];
export const faceSize=64;
const clamp=(v:number)=>Math.max(0,Math.min(255,Math.round(v)));
const rgb=(r:number,g:number,b:number)=>(clamp(r)<<16)|(clamp(g)<<8)|clamp(b);
export function tint(color:number,k:number){
  return rgb((color>>16)*k,((color>>8)&255)*k,(color&255)*k);
}
export function palette(data:Uint8ClampedArray){
  let r=0,g=0,b=0,total=0;
  for(let i=0;i<data.length;i+=4){
    const hi=Math.max(data[i],data[i+1],data[i+2]),lo=Math.min(data[i],data[i+1],data[i+2]);
    const weight=(hi-lo)**2*data[i+3]/255;
    r+=weight*data[i];g+=weight*data[i+1];b+=weight*data[i+2];total+=weight;
  }
  const scale=Math.max(r,g,b)/164;
  return scale?rgb(r/scale,g/scale,b/scale):0x42768a;
}

// Y up, front faces +Z. One vertex-coloured mesh shared by preview, PNGs and GLB.
export function sculpt(pixels:Uint8ClampedArray,kind:Mini,cloth:number,base:number){
  if(pixels.length!==faceSize*faceSize*4)throw Error("Invalid portrait");
  const faces:Triangle[]=[];
  const gold=0xe6b65c,leather=0x613b29,steel=0x94acb6,dark=0x292333;
  const quad=(a:Vec,b:Vec,c:Vec,d:Vec,color:number)=>{faces.push([a,b,c,color],[a,c,d,color]);};
  function lathe(x:number,y:number,z:number,rings:number[][],color:number,n=12){
    const row=([h,w,d=w]:number[])=>Array.from({length:n},(_,i):Vec=>{
      const t=(i+.5)*Math.PI*2/n;return [x+w*Math.sin(t),y+h,z+d*Math.cos(t)];
    });
    let bottom=row(rings[0]);
    for(const ring of rings.slice(1)){
      const top=row(ring);
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        // A collapsed ring is one pole, so a fan needs only one triangle per side.
        if(bottom[i][0]!==bottom[j][0]||bottom[i][2]!==bottom[j][2])
          faces.push([bottom[i],bottom[j],top[j],color]);
        if(top[i][0]!==top[j][0]||top[i][2]!==top[j][2])
          faces.push([bottom[i],top[j],top[i],color]);
      }
      bottom=top;
    }
  }
  const band=(x:number,y:number,z:number,w:number,h:number,d:number,color:number,n=12)=>
    lathe(x,y,z,[[0,0],[0,w,d],[h,w,d],[h,0]],color,n);
  const gem=(x:number,y:number,z:number,w:number,h:number,c:number)=>
    lathe(x,y,z,[[0,0],[h*.52,w],[h,0]],c,6);
  lathe(0,0,0,[[0,0],[0,.86],[.055,.91],[.17,.87],[.2,0]],dark,32);
  band(0,.085,0,.91,.06,.91,base,32);
  band(0,.17,0,.85,.042,.85,gold,32);
  band(0,.21,0,.79,.032,.79,0x524e4b,32);
  for(const x of [-.23,.23]){
    band(x,.24,.085,.19,.2,.3,leather);
    band(x,.38,0,.17,.57,.17,0x382d34);
    band(x,.55,0,.19,.07,.19,gold);
  }
  const hem=kind==="mage"?.32:.74;
  lathe(0,0,-.08,[[hem,0],[hem,.62,.44],[1.19,.39,.33],[1.69,.55,.37],[1.84,.29,.26],[1.86,0]],cloth);
  band(0,hem+.04,-.08,.615,.055,.44,gold);
  band(0,1.14,-.07,.445,.13,.37,leather);
  gem(0,1.095,.32,.115,.22,gold);
  for(const sign of [-1,1]){
    const x=sign*.55;
    band(x,1.19,0,.158,.45,.185,tint(cloth,.72));
    lathe(x,1.48,0,[[0,0],[0,.24],[.14,.245],[.29,.135],[.32,0]],kind==="guard"?steel:cloth);
    band(x,1.49,0,.25,.055,.25,gold);
    band(x,1.19,.17,.15,.22,.33,leather);
    band(x,1.17,.34,.16,.25,.055,gold);
    band(x,1.19,.47,.147,.21,.14,0x82533b);
  }
  // Hood overlaps the rim of the curved painted face.
  lathe(0,1.7,-.06,[[0,0],[.09,.46,.39],[.37,.615,.54],[.73,.63,.54],[.99,.49,.43],[1.1,.26],[1.12,0]],kind==="guard"?steel:cloth,18);
  const point=(x:number,y:number):Vec=>[x*.493,2.273-y*.515,.66-.374*(x*x+y*y)];
  for(let j=0;j<faceSize;j++)for(let i=0;i<faceSize;i++){
    const step=2/faceSize,x=i*step-1,y=j*step-1;
    if((x+step/2)**2+(y+step/2)**2>1)continue;
    const k=(j*faceSize+i)*4;
    const tone=(v:number)=>Math.round(v/24)*24;
    const color=pixels[k+3]<100?dark:rgb(tone(pixels[k]),tone(pixels[k+1]),tone(pixels[k+2]));
    quad(point(x,y),point(x,y+step),point(x+step,y+step),point(x+step,y),color);
  }
  for(let i=0;i<32;i++){
    const edge=(j:number,s:number):Vec=>[.5*s*Math.cos(j*Math.PI/16),2.273+.52*s*Math.sin(j*Math.PI/16),.32-(s-1)*.86];
    quad(edge(i,.97),edge(i,1.14),edge(i+1,1.14),edge(i+1,.97),i%4===0?gold:tint(cloth,1.2));
  }
  if(kind==="guard"){
    band(0,2.73,0,.43,.09,.38,gold);
    lathe(0,2.79,0,[[0,.12],[.2,.15],[.35,0]],cloth);
    band(-.66,1.12,.52,.056,.55,.055,leather);
    band(-.66,1.54,.52,.22,.064,.06,gold);
    lathe(-.66,1.6,.52,[[0,.112,.05],[1.03,.095,.044],[1.29,0]],0xd7e3ed,4);
    band(.51,1.105,.62,.08,.17,.12,leather);
    for(let i=0;i<12;i++){
      const rim=(j:number,r:number,z:number):Vec=>[.467+r*Math.cos(j*Math.PI/6),1.18+r*Math.sin(j*Math.PI/6),z];
      quad(rim(i,.39,.73),rim(i,.46,.66),rim(i+1,.46,.66),rim(i+1,.39,.73),gold);
      faces.push([[.467,1.18,.64],rim(i+1,.46,.66),rim(i,.46,.66),leather]);
      faces.push([[.467,1.18,.87],rim(i,.39,.73),rim(i+1,.39,.73),cloth]);
    }
    gem(.467,1.05,.86,.12,.26,gold);
  }else if(kind==="mage"){
    band(0,2.68,-.05,.758,.095,.64,tint(cloth,.77),18);
    lathe(0,2.74,-.05,[[0,.54],[.3,.32],[.65,0]],cloth);
    band(0,2.78,-.05,.52,.065,.51,gold);
    band(-.68,.22,.49,.045,2.1,.045,leather);
    band(-.68,2.18,.49,.09,.17,.09,gold);
    gem(-.68,2.31,.49,.19,.5,0x59dbe6);
  }else{
    for(let i=0;i<16;i++){
      const arc=(j:number,d:number):Vec=>[.54+.33*Math.sin(j*Math.PI/16)+d,.4+j*.117,.56];
      quad(arc(i,-.04),arc(i,.04),arc(i+1,.04),arc(i+1,-.04),gold);
    }
    band(.706,1.2,.56,.18,.12,.06,leather);
    band(.54,.4,.56,.012,1.87,.012,0xf6dfba);
    band(-.54,.45,.49,.048,1.21,.048,leather);
    gem(-.54,1.63,.49,.115,.24,steel);
  }
  return faces;
}
