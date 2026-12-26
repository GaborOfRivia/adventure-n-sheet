import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { roomRandom, roomSurface } from "./dmRoomMaterials";
import { type RoomAppearance } from "./roomAppearanceModel";

type Mat = THREE.Material;
type XYZ = [number, number, number];
const standard = (color: number, roughness = .8, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });
function mesh(group: THREE.Group, geometry: THREE.BufferGeometry, mat: Mat, position: XYZ, cast = true) {
  const object = new THREE.Mesh(geometry, mat);
  object.position.set(...position);
  object.castShadow = cast; object.receiveShadow = true;
  group.add(object); return object;
}
function box(group: THREE.Group, size: XYZ, position: XYZ, mat: Mat, radius = .035, cast = true) {
  return mesh(group, radius > 0 ? new RoundedBoxGeometry(...size, 2, Math.min(radius, ...size.map(v => v / 3))) :
    new THREE.BoxGeometry(...size), mat, position, cast);
}
function cylinder(group: THREE.Group, top: number, bottom: number, height: number, position: XYZ, mat: Mat, segments = 48) {
  return mesh(group, new THREE.CylinderGeometry(top, bottom, height, segments), mat, position);
}
function ring(group: THREE.Group, radius: number, tube: number, position: XYZ, mat: Mat, horizontal = true) {
  const result = mesh(group, new THREE.TorusGeometry(radius, tube, 8, 80), mat, position);
  if (horizontal) result.rotation.x = Math.PI / 2;
  return result;
}
function candle(group: THREE.Group, position: XYZ, height: number, base: Mat, wax: Mat, flame: Mat) {
  const [x,y,z] = position;
  cylinder(group,.16,.23,.09,[x,y+.045,z],base,24);
  cylinder(group,.07,.08,height,[x,y+.09+height/2,z],wax,24);
  const light=mesh(group,new THREE.SphereGeometry(.065,12,16),flame,[x,y+.15+height,z],false);
  light.scale.set(.65,1.65,.65);
  const glow=new THREE.PointLight(0xff9f4b,1.15,3.8,2);glow.position.set(x,y+.22+height,z+.14);group.add(glow);
}
function arch(group: THREE.Group, x: number, z: number, y: number, radius: number, mat: Mat) {
  const curve = new THREE.CatmullRomCurve3(Array.from({length:25},(_,i) => {
    const angle=Math.PI*i/24;
    return new THREE.Vector3(x+Math.cos(angle)*radius,y+Math.sin(angle)*radius,z);
  }));
  mesh(group,new THREE.TubeGeometry(curve,48,.19,8,false),mat,[0,0,0]);
}
function pillar(group: THREE.Group, x: number, z: number, stone: Mat, trim: Mat, height = 4.8) {
  box(group,[.9,.2,.9],[x,.1,z],trim);
  cylinder(group,.32,.38,height-.65,[x,height/2,z],stone,32);
  for (const y of [.35,.58,height-.4,height-.18]) cylinder(group,.46,.46,.13,[x,y,z],trim,32);
  box(group,[.86,.22,.86],[x,height,z],trim);
}

function study() {
  const g = new THREE.Group();
  const dark = roomSurface("wood",0x3e2418), wood=roomSurface("wood",0x855536,2,2);
  const stone=roomSurface("stone",0x8c8275), floor=roomSurface("wood",0x695343,3,2);
  const brass=standard(0xb89454,.35,.72), wax=standard(0xe4c99d,.75);
  const flame=new THREE.MeshBasicMaterial({color:0xffbb60});
  const rand=roomRandom(77);
  // Broad planked floor; individual joints and bevels catch the side lighting.
  for(let i=0;i<15;i++) box(g,[.79,.16,10.2],[-5.54+i*.79,-.08,.1],floor,.012,false);
  // Rear wall has a real opening so the independent sky remains visible.
  for(const x of [-4.25,4.25]) box(g,[3.5,5.7,.35],[x,2.85,-4.75],stone,.04);
  box(g,[5,1.4,.35],[0,.7,-4.75],stone);
  box(g,[5,.72,.35],[0,5.34,-4.75],stone);
  for(const x of [-2.5,0,2.5]) box(g,[.18,4.3,.24],[x,3.55,-4.46],dark);
  for(const y of [1.4,3.1,4.97]) box(g,[5.2,.18,.28],[0,y,-4.42],dark);
  for(const x of [-5.8,-2.62,2.62,5.8]) box(g,[.26,5.7,.38],[x,2.85,-4.36],dark);
  box(g,[12,.28,.45],[0,5.63,-4.4],dark);
  for(const x of [-5.4,5.4]) {
    const z=-3.6;
    box(g,[.28,5.5,2.3],[x,2.75,z],stone);
    box(g,[.38,.22,2.4],[x,4.95,z],dark);
  }
  const bookColors=[0x69403b,0x354e53,0x68603c,0x4d3852,0x88674c,0x303b55].map(c=>standard(c,.83));
  const paper=standard(0xcbb995,1);
  for(const x of [-4.05,4.05]){
    box(g,[2.45,3.65,.22],[x,2.06,-4.25],dark);
    for(const side of [-1,1]) box(g,[.17,3.75,.72],[x+side*1.12,2.05,-3.94],wood);
    for(let i=0;i<5;i++){
      const y=.28+i*.86;
      box(g,[2.3,.12,.76],[x,y,-3.91],wood);
      if(i===4)continue;
      let offset=-.98;
      while(offset<.87){
        const w=.13+rand()*.16,h=.33+rand()*.31;
        const color=bookColors[Math.floor(rand()*bookColors.length)]!;
        box(g,[w,h,.43],[x+offset+w/2,y+.06+h/2,-3.82],color,.012);
        box(g,[w*.64,h*.86,.015],[x+offset+w/2,y+.06+h/2,-3.598],paper,.005);
        for(const strip of [.16,.8]) box(g,[w*.89,.022,.02],[x+offset+w/2,y+.06+h*strip,-3.58],brass,.004);
        offset+=w+.035;
      }
    }
    candle(g,[x,3.79,-3.8],.34,brass,wax,flame);
  }
  const rug=roomSurface("cloth",0x593638,3,2), edging=roomSurface("cloth",0xa88554);
  box(g,[6.7,.035,5.6],[0,.025,.5],rug,.01,false);
  for(const x of [-3.23,3.23]) box(g,[.12,.025,5.45],[x,.05,.5],edging,.003,false);
  for(const z of [-2.17,3.17]) box(g,[6.5,.025,.13],[0,.05,z],edging,.003,false);
  return g;
}

function stoneHall() {
  const g=new THREE.Group(), rand=roomRandom(47);
  const stone=roomSurface("stone",0x85848a,2,2), trim=roomSurface("stone",0xada6a0);
  const masonry=[0x6a686e,0x77747a,0x8a8585,0x726f76].map(c=>roomSurface("stone",c));
  for(let x=-5;x<=5;x++) for(let z=-4;z<=5;z++){
    box(g,[.965,.16,.965],[x,-.08,z],masonry[Math.floor(rand()*masonry.length)]!, .022,false);
  }
  for(const x of [-5,-1.7,1.7,5]) pillar(g,x,-3.8,stone,trim,4.3);
  for(const x of [-3.35,0,3.35]) arch(g,x,-3.8,4.28,1.65,trim);
  for(const x of [-5,5]) {
    pillar(g,x,1.7,stone,trim,4.3);
    const beam=box(g,[.46,.37,5.5],[x,4.5,-1.05],trim);beam.castShadow=false;
    for(let row=0;row<5;row++) for(let col=0;col<4;col++){
      box(g,[.28,.53,1.12],[x+Math.sign(x)*.32,.27+row*.55,-3.6+col*1.15],masonry[(row+col)%4]!, .025);
    }
  }
  const iron=standard(0x28272e,.42,.8), wax=standard(0xe9c69e), flame=new THREE.MeshBasicMaterial({color:0xffba70});
  for(const x of [-3.4,3.4]){
    cylinder(g,.24,.34,1.1,[x,.55,-2.5],iron,24);
    candle(g,[x,1.1,-2.5],.47,iron,wax,flame);
  }
  return g;
}
function astral() {
  const g=new THREE.Group(), rock=roomSurface("obsidian",0x424056,3,3);
  const metal=standard(0x927cbe,.36,.66);
  const glow=new THREE.MeshStandardMaterial({color:0xa599e4,emissive:0x8570dc,emissiveIntensity:1.0,roughness:.5});
  cylinder(g,5.2,4.7,.32,[0,-.17,0],rock,96);
  cylinder(g,4.7,3.6,.68,[0,-.66,0],rock,12);
  for(const r of [3.8,4.1,4.95]) ring(g,r,.026,[0,.02,0],glow);
  const rand=roomRandom(99);
  for(let i=0;i<14;i++){
    const angle=i*Math.PI*2/14, radius=5.1+rand()*.6;
    if(Math.sin(angle)>.52)continue; // open foreground
    const x=Math.cos(angle)*radius,z=Math.sin(angle)*radius;
    const gem=mesh(g,new THREE.OctahedronGeometry(.35+rand()*.28),glow,[x,.8+rand()*2.9,z]);
    gem.scale.y=1.8;gem.rotation.z=rand()-.5;
  }
  for(const side of [-1,1]){
    const object=ring(g,1.6,.023,[side*3.1,3.05,-3.1],metal,false);
    object.rotation.y=side*.45;
    ring(g,1.42,.022,[side*3.1,3.05,-3.1],glow,false).rotation.y=side*.45;
  }
  return g;
}

function makeTable(kind: RoomAppearance["table"]) {
  const g=new THREE.Group();
  const oak=kind==="oak", stone=kind==="stone";
  const top=roomSurface(oak?"wood":stone?"stone":"obsidian",oak?0x815338:stone?0x777985:0x3c354f,3,2);
  const edge=roomSurface(oak?"wood":stone?"stone":"obsidian",oak?0x59361f:stone?0x555966:0x292438);
  const trim=standard(oak?0xc2a06b:stone?0xa6a7b2:0xb1a1db,.35,.55);
  const height=1.32;
  if(stone){
    cylinder(g,2.65,2.55,.27,[0,height,0],top,96);
    cylinder(g,2.7,2.6,.1,[0,height-.13,0],edge,96);
    cylinder(g,.74,1.05,1.05,[0,.57,0],edge,48);
    cylinder(g,1.18,1.32,.16,[0,.12,0],top,64);
    for(const r of [2.4,2.52])ring(g,r,.016,[0,height+.14,0],trim);
    ring(g,.76,.045,[0,.7,0],trim);
  }else{
    const w=5.85,d=3.45;
    box(g,[w,.25,d],[0,height,0],top,.078);
    box(g,[w+.07,.11,d+.07],[0,height-.12,0],edge,.06);
    for(const z of [-d/2+.11,d/2-.11])box(g,[w-.21,.018,.036],[0,height+.13,z],trim,.006);
    for(const x of [-w/2+.11,w/2-.11])box(g,[.036,.018,d-.21],[x,height+.13,0],trim,.006);
    if(oak){
      for(const x of [-2.35,2.35]) for(const z of [-1.25,1.25]){
        box(g,[.35,1.18,.35],[x,.59,z],edge,.055);
        for(const y of [.14,1.0])box(g,[.46,.11,.46],[x,y,z],top,.025);
      }
      for(const z of [-1.25,1.25])box(g,[4.7,.25,.16],[0,1.03,z],edge,.025);
      for(const x of [-2.35,2.35])box(g,[.18,.25,2.5],[x,1.03,0],edge,.025);
      box(g,[4.8,.14,.25],[0,.37,0],edge,.04);
      for(const x of [-2.35,2.35])box(g,[.24,.14,2.5],[x,.37,0],edge,.04);
      for(let i=-2;i<=2;i++)box(g,[.013,.003,d-.34],[i*.94,height+.126,0],edge,.001,false);
    }else{
      for(const x of [-1.85,1.85]){
        box(g,[.64,1.12,1.8],[x,.57,0],edge,.12);
        box(g,[1.1,.14,2.2],[x,.13,0],top,.08);
        for(const z of [-.78,.78])box(g,[.036,.74,.036],[x,.62,z],trim,.008);
      }
    }
  }
  // Decorations remain off the playing surface.
  return g;
}

const palette={
  amber:{sky:0x17182b, horizon:0x9a6b46, key:0xffcf9a, fill:0x7d8fbc, stars:false},
  moon:{sky:0x0a1428,horizon:0x344c6c,key:0xb6d5ff,fill:0x6c779c,stars:false},
  stars:{sky:0x090c20,horizon:0x40325e,key:0xc6b7ff,fill:0x718ad1,stars:true},
};
function makeBackground(kind:RoomAppearance["background"], mobile:boolean) {
  const g=new THREE.Group(), p=palette[kind];
  const sky=new THREE.Mesh(new THREE.SphereGeometry(45,24,16),new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,
    uniforms:{upper:{value:new THREE.Color(p.sky)},horizon:{value:new THREE.Color(p.horizon)},space:{value:p.stars?1:0}},
    vertexShader:`varying vec3 vPos; void main(){vPos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`varying vec3 vPos;
    uniform vec3 upper;uniform vec3 horizon;uniform int space;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
    void main(){
      vec3 d=normalize(vPos);float angle=atan(d.z,d.x);
      float h=abs(d.y);
      vec3 color=mix(horizon,upper,smoothstep(0.,.42,h));
      float cloud=noise(vec2(angle*3.,d.y*12.))+noise(vec2(angle*8.,d.y*27.))*.45;
      color=mix(color,upper,smoothstep(.52,.98,cloud)*.48);
      if(space==0){
        float ridge=-.10+noise(vec2(angle*4.,1.))*0.16+noise(vec2(angle*11.,7.))*.045;
        float nearRidge=-.19+noise(vec2(angle*5.,15.))*.17;
        color=mix(color,upper*.74,1.-smoothstep(ridge-.008,ridge+.006,d.y));
        color=mix(color,upper*.32,1.-smoothstep(nearRidge-.006,nearRidge+.006,d.y));
      }else{
        float nebula=exp(-pow((d.y-.17*sin(angle*2.))/.21,2.))*cloud;
        color+=horizon*nebula*.28;
      }
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));sky.renderOrder=-10;g.add(sky);
  if(p.stars){
    const rand=roomRandom(1934), count=mobile?320:950, coords=new Float32Array(count*3);
    for(let i=0;i<count;i++){
      const theta=rand()*Math.PI*2,y=rand()*2-1,r=Math.sqrt(1-y*y);
      coords[i*3]=r*Math.cos(theta)*40;coords[i*3+1]=y*40;coords[i*3+2]=r*Math.sin(theta)*40;
    }
    const geometry=new THREE.BufferGeometry();geometry.setAttribute("position",new THREE.BufferAttribute(coords,3));
    g.add(new THREE.Points(geometry,new THREE.PointsMaterial({color:0xd9d8fa,size:.11,transparent:true,opacity:.85,depthWrite:false})));
  }
  g.add(new THREE.HemisphereLight(p.fill,0x68503b,1.45));
  const key=new THREE.DirectionalLight(p.key,2.35);key.position.set(-4,7,3);key.castShadow=true;
  key.shadow.mapSize.set(mobile?512:1024,mobile?512:1024);
  Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.1,far:22});
  key.shadow.bias=-.0003;key.shadow.normalBias=.035;key.shadow.radius=3;g.add(key,key.target);
  const rim=new THREE.DirectionalLight(p.horizon,1.3);rim.position.set(1,4,-5);g.add(rim);
  return g;
}

export function disposeRoomGroup(group:THREE.Object3D) {
  const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>(),textures=new Set<THREE.Texture>();
  group.traverse(object=>{
    if(object instanceof THREE.Mesh||object instanceof THREE.Points){
      geometries.add(object.geometry);
      for(const material of Array.isArray(object.material)?object.material:[object.material])materials.add(material);
    }
    if(object instanceof THREE.Light&&"shadow" in object){
      (object as THREE.DirectionalLight).shadow.dispose();
    }
  });
  for(const material of materials){
    for(const value of Object.values(material))if(value instanceof THREE.Texture)textures.add(value);
    material.dispose();
  }
  for(const geometry of geometries)geometry.dispose();
  for(const texture of textures)texture.dispose();
  group.removeFromParent();
}

export function createDMRoomWorld(initial: RoomAppearance, mobile=false) {
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0x111222);
  let current:RoomAppearance|undefined;
  const layers=new Map<keyof RoomAppearance,THREE.Group>();
  function replace(key:keyof RoomAppearance,group:THREE.Group){
    const previous=layers.get(key);if(previous)disposeRoomGroup(previous);
    group.name="dm-room-"+key;layers.set(key,group);scene.add(group);
  }
  function update(next:RoomAppearance){
    if(current?.environment!==next.environment)replace("environment",next.environment==="study"?study():next.environment==="stone"?stoneHall():astral());
    if(current?.background!==next.background)replace("background",makeBackground(next.background,mobile));
    if(current?.table!==next.table)replace("table",makeTable(next.table));
    current={...next};
  }
  update(initial);
  return {scene,update,dispose(){for(const layer of layers.values())disposeRoomGroup(layer);layers.clear();}};
}
