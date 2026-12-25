import * as THREE from "three";

export function createRuinedPortal() {
  const group=new THREE.Group();
  let seed=4271;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const geometries:THREE.BufferGeometry[]=[];
  const materials:THREE.Material[]=[];
  const textures:THREE.Texture[]=[];
  function material(color:number,roughness=1){
    const m=new THREE.MeshStandardMaterial({color,roughness});materials.push(m);return m;
  }
  const canvas=document.createElement("canvas");canvas.width=512;canvas.height=512;
  const ctx=canvas.getContext("2d");
  let stoneMap:THREE.CanvasTexture|undefined;
  if(ctx){
    const pixels=ctx.createImageData(512,512);
    for(let i=0;i<pixels.data.length;i+=4){const v=105+random()*65;pixels.data[i]=v;pixels.data[i+1]=v*.97;pixels.data[i+2]=v*.88;pixels.data[i+3]=255;}
    ctx.putImageData(pixels,0,0);
    for(let i=0;i<1800;i++){ctx.fillStyle=random()>.5?"#22222218":"#ddd6bc20";ctx.fillRect(random()*512,random()*512,2+random()*18,1+random()*7);}
    stoneMap=new THREE.CanvasTexture(canvas);stoneMap.colorSpace=THREE.SRGBColorSpace;textures.push(stoneMap);
  }
  const stones=[0x8c8a7b,0x77786e,0x99917d,0x696d66].map(c=>{const m=material(c);if(stoneMap){m.map=stoneMap;m.bumpMap=stoneMap;m.bumpScale=.075;}return m;});
  const moss=[0x344c25,0x52632b,0x71833d].map(c=>material(c));
  const dark=material(0x282923);
  const rune=material(0x746e80);rune.emissive.setHex(0x8355ff);
  function mesh(g:THREE.BufferGeometry,m:THREE.Material,x:number,y:number,z:number){
    geometries.push(g);const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;group.add(o);return o;
  }
  function block(x:number,y:number,z:number,w:number,h:number,d:number,angle=0){
    const g=new THREE.BoxGeometry(w,h,d,3,3,3);
    const p=g.attributes.position;const offsets=new Map<string,number[]>();
    for(let i=0;i<p.count;i++){
      const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=[a,b,c].map(v=>v.toFixed(5)).join(",");
      if(!offsets.has(k))offsets.set(k,[random()-.5,random()-.5,random()-.5]);
      const q=offsets.get(k)!;p.setXYZ(i,a+q[0]*.08,b+q[1]*.08,c+q[2]*.08);
    }g.computeVertexNormals();
    const o=mesh(g,stones[Math.floor(random()*stones.length)],x,y,z);o.rotation.z=angle;
    for(let i=0;i<5;i++){
      const u=(random()-.5)*w*.85,v=(random()-.5)*h*.85;
      const patch=mesh(new THREE.IcosahedronGeometry(.07+random()*.09,1),moss[Math.floor(random()*3)],x+u*Math.cos(angle)-v*Math.sin(angle),y+u*Math.sin(angle)+v*Math.cos(angle),z+d*.5);
      patch.scale.set(1.3,.65,.25);
    }
    return o;
  }
  for(const s of [-1,1]){
    block(s*1.65,.12,0,1.05,.24,1.05);
    block(s*1.65,.37,0,.83,.26,.88);
    for(let i=0;i<4;i++)block(s*1.65,.75+i*.48,0,.65,.46,.74,(random()-.5)*.045);
    block(s*1.65,2.52,0,.85,.25,.88);
  }
  for(let i=0;i<13;i++){
    const a=Math.PI*i/12;
    const x=Math.cos(a)*1.65,y=2.5+Math.sin(a)*1.65;
    block(x,y,0,.57,.53,.76,a-Math.PI/2);
    const glyph=mesh(new THREE.BoxGeometry(.035,.18,.018),rune,x,y,.41);glyph.rotation.z=a-Math.PI/2+.4;
    const branch=mesh(new THREE.BoxGeometry(.12,.025,.018),rune,x,y+.035,.42);branch.rotation.z=a;
  }
  for(let i=0;i<24;i++){
    const x=(random()-.5)*7,z=(random()-.5)*3;
    if(Math.abs(x)<1.1&&Math.abs(z)<.7)continue;
    const size=.12+random()*.25;
    const o=mesh(new THREE.IcosahedronGeometry(size,0),stones[i%4],x,size*.4,z);o.rotation.set(random(),random()*6,random());
  }
  for(const s of [-1,1]){
    for(let i=0;i<16;i++){
      const y=.3+i*.14,x=s*(1.9+.12*Math.sin(i*.65));
      const leaf=mesh(new THREE.SphereGeometry(.09,6,4),moss[i%3],x,y,.43);leaf.scale.set(1,.55,.3);leaf.rotation.z=s*.6;
      if(i%3===0)mesh(new THREE.BoxGeometry(.025,.19,.025),dark,x,y,.39);
    }
  }
  return {group,update(progress:number){rune.emissiveIntensity=progress*2;},dispose(){group.removeFromParent();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}};
}
