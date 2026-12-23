import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { PointLight } from "@babylonjs/core/Lights/pointLight";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import type { AbstractMesh } from "@babylonjs/core/Meshes/abstractMesh";

export type TavernView = "guard" | "bar";
const position = (x: number, y: number, z: number) => new Vector3(x, y, z);
const ease = (n: number) => n * n * (3 - 2 * n);

export function createTavernWorld(canvas: HTMLCanvasElement, firstView: TavernView, reducedMotion: boolean, arrived: () => void) {
  const engine = new Engine(canvas, true, { preserveDrawingBuffer: false, stencil: false });
  // Keep the number of pixels modest on high-DPI phones.
  engine.setHardwareScalingLevel(Math.max(1, (window.devicePixelRatio || 1) / 1.4));
  const scene = new Scene(engine);
  scene.clearColor = new Color4(.065, .035, .02, 1);
  scene.ambientColor = new Color3(.36, .27, .19);
  const camera = new FreeCamera("camera", position(0, 1.7, -0.5), scene);
  camera.fov = .98;
  camera.minZ = .08;
  camera.maxZ = 32;
  scene.activeCamera = camera;
  const ambient = new HemisphericLight("ambient", position(0, 1, 0), scene);
  ambient.intensity = .82;
  ambient.diffuse = new Color3(1, .83, .60);
  ambient.groundColor = new Color3(.26, .18, .13);
  function light(name: string, x: number, y: number, z: number, intensity: number) {
    const lamp = new PointLight(name, position(x, y, z), scene);
    lamp.diffuse = new Color3(1, .64, .30);
    lamp.intensity = intensity;
    lamp.range = 12;
    return lamp;
  }
  light("entrance-light", 0, 3.1, 1.5, 1.25);
  light("hall-light", -3.2, 2.8, 7.3, 1.8);
  light("bar-light", 2.2, 3.3, 12.4, 2.1);
  const fireplaceLight = light("fireplace-light", -4, 1.6, 10.1, 2.4);
  function mat(name: string, hex: string, glow?: string) {
    const m = new StandardMaterial(name, scene);
    m.diffuseColor = Color3.FromHexString(hex);
    m.specularColor = new Color3(.14, .11, .08);
    if (glow) m.emissiveColor = Color3.FromHexString(glow);
    return m;
  }
  let seed = 92;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  function textured(name: string, base: string, stone = false) {
    const material = mat(name, "#ffffff");
    const texture = new DynamicTexture(name + "-texture", { width: 512, height: 512 }, scene, true);
    const ctx = texture.getContext();
    ctx.fillStyle = base; ctx.fillRect(0, 0, 512, 512);
    if (stone) {
      for (let row = 0; row < 8; row++) {
        const offset = row % 2 ? -64 : 0;
        for (let x = offset; x < 512; x += 128) {
          ctx.fillStyle = ["#6e6557", "#807364", "#8e7d69", "#756b5a", "#9a8770"][Math.floor(random() * 5)];
          ctx.fillRect(x + 2, row * 64 + 2, 124, 60);
          ctx.fillStyle = "#b9a68a33"; ctx.fillRect(x + 3, row * 64 + 3, 122, 3);
        }
      }
    } else {
      for (let i = 0; i < 160; i++) {
        ctx.strokeStyle = i % 4 === 0 ? "#e8b47d28" : "#1a0d0640";
        ctx.lineWidth = .5 + random() * 2;
        const y = random() * 512;
        ctx.beginPath(); ctx.moveTo(0, y);
        ctx.bezierCurveTo(180, y + random() * 12 - 6, 340, y + random() * 10 - 5, 512, y + random() * 6);
        ctx.stroke();
      }
    }
    for (let i = 0; i < 2500; i++) {
      ctx.fillStyle = i % 2 ? "#ffffff0b" : "#00000015";
      ctx.fillRect(random() * 512, random() * 512, 1 + random() * 3, 1 + random() * 3);
    }
    texture.update();
    material.diffuseTexture = texture;
    return material;
  }
  const wood = textured("oak", "#65412b");
  const darkWood = textured("dark oak", "#3a2318");
  const woodLight = textured("polished oak", "#94653c");
  const stone = textured("masonry", "#453b32", true);
  const floorMats = ["#4c3525", "#593d29", "#64432b", "#6a4930", "#735139"].map((c, i) => textured("floor" + i, c));
  const iron = mat("aged iron", "#383634");
  const leather = mat("leather", "#513628");
  const green = mat("orc skin", "#678044");
  const greenDark = mat("orc brows", "#485d35");
  const ivory = mat("tusk", "#e7d9b2");
  const gold = mat("brass", "#b28a48");
  const flame = mat("flame", "#ffaa35", "#ff8c17");
  const cloth = mat("cloth", "#503830");
  const glass = mat("bottle", "#34614e");
  function place(mesh: AbstractMesh, x: number, y: number, z: number, material: StandardMaterial, parent?: TransformNode) {
    if (parent) mesh.parent = parent;
    mesh.position.set(x, y, z); mesh.material = material;
    return mesh;
  }
  const box = (name: string, x: number, y: number, z: number, w: number, h: number, d: number, material: StandardMaterial, parent?: TransformNode) =>
    place(MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene), x, y, z, material, parent);
  const cylinder = (name: string, x: number, y: number, z: number, h: number, top: number, bottom: number, material: StandardMaterial, parent?: TransformNode) =>
    place(MeshBuilder.CreateCylinder(name, { height: h, diameterTop: top, diameterBottom: bottom, tessellation: 12 }, scene), x, y, z, material, parent);
  const ball = (name: string, x: number, y: number, z: number, sx: number, sy: number, sz: number, material: StandardMaterial, parent?: TransformNode) => {
    const mesh = place(MeshBuilder.CreateSphere(name, { diameter: 1, segments: 12 }, scene), x, y, z, material, parent);
    mesh.scaling.set(sx, sy, sz); return mesh;
  };
  // One connected room: entry lane, tables, timber frame, hearth and serving bar.
  for (let i = 0; i < 17; i++) box("floor plank", -4.8 + i * .6, -.08, 7.2, .585, .15, 15, floorMats[i % floorMats.length]);
  box("ceiling", 0, 4.65, 7.3, 10.6, .28, 15.5, darkWood);
  for (const x of [-5.15, 5.15]) {
    for (let z = .9; z < 15; z += 1.8) {
      box("stone wall", x, 2.5, z, .28, 4.3, 1.82, stone);
      box("wainscot", x * .967, .66, z, .22, 1.25, 1.75, wood);
    }
    for (const z of [.3, 3.9, 7.5, 11.1, 14.7]) box("post", x * .945, 2.3, z, .37, 4.6, .4, darkWood);
    box("rail", x * .94, 1.38, 7.4, .26, .19, 15, woodLight);
  }
  box("rear masonry", 0, 2.3, 15, 10.5, 4.7, .35, stone);
  for (const z of [.6, 3.8, 7, 10.2, 13.4]) {
    box("crossbeam", 0, 4.25, z, 10.3, .36, .45, darkWood);
    box("left brace", -3.9, 3.85, z, 1.7, .23, .28, wood).rotation.z = -.48;
    box("right brace", 3.9, 3.85, z, 1.7, .23, .28, wood).rotation.z = .48;
  }
  for (const x of [-3.6, 0, 3.6]) box("long beam", x, 4.42, 7.5, .28, .34, 15, darkWood);
  function lantern(x: number, y: number, z: number) {
    box("lantern cap", x, y + .24, z, .34, .1, .34, iron);
    box("lantern glass", x, y, z, .25, .38, .25, flame);
    box("lantern base", x, y - .24, z, .37, .1, .37, iron);
    for (const dx of [-.14, .14]) for (const dz of [-.14, .14]) box("lantern frame", x + dx, y, z + dz, .025, .48, .025, iron);
  }
  for (const z of [2.4, 6.9, 11.4]) { lantern(-4.65, 3.1, z); lantern(4.65, 3.1, z); }
  function barrel(x: number, z: number) {
    cylinder("barrel", x, .48, z, .94, .64, .70, wood);
    for (const y of [.22, .72]) cylinder("barrel hoop", x, y, z, .10, .72, .72, iron);
    cylinder("barrel lid", x, .98, z, .07, .67, .67, woodLight);
  }
  barrel(-4.15, 1.2); barrel(4.1, 1.15); barrel(4.05, 2.1);
  function table(x: number, z: number) {
    box("table top", x, .94, z, 1.55, .13, 1.8, woodLight);
    for (const dx of [-.6, .6]) for (const dz of [-.67,.67]) box("table leg", x + dx, .43, z + dz, .13, .86, .13, darkWood);
    for (const dz of [-.85,.85]) {
      box("bench", x, .45, z + dz, 1.75, .12, .36, wood);
      for (const dx of [-.7,.7]) box("bench leg", x + dx, .22, z + dz, .13,.44,.2,darkWood);
    }
    cylinder("candle holder", x,.12+.95,z,.13,.23,.25,gold);
    cylinder("wax",x,1.15,z,.18,.13,.13,ivory);
    ball("candle flame",x,1.29,z,.06,.12,.06,flame);
  }
  table(-3.35, 5.8); table(3.35, 6.1); table(3.35, 9.0);
  // Hearth and counter.
  box("fireplace base", -4.55,.18,10.05,.9,.36,2.4,stone);
  for(const z of [9.08,11.02]) box("fireplace side",-4.58,1.08,z,1.05,1.8,.4,stone);
  box("mantel",-4.45,2.04,10.05,1.25,.25,2.48,woodLight);
  box("fireplace back",-4.93,1.05,10.05,.25,1.6,1.75,iron);
  for(let i=0;i<5;i++) ball("fire",-4.12,.42+random()*.2,9.43+i*.31,.22,.78+random()*.4,.26,flame);
  box("counter front",0,.66,12.31,7.3,1.32,.93,darkWood);
  for(let x=-3.3;x<3.6;x+=.6) box("counter panel",x,.68,11.80,.49,1.05,.09,wood);
  box("oak counter",0,1.38,12.22,7.7,.20,1.24,woodLight);
  for(const y of [1.35,2.25,3.15]){
    box("back shelf",0,y,14.55,7.9,.15,.65,darkWood);
    for(let i=0;i<12;i++){
      const x=-3.55+i*.63; const h=.24+random()*.25;
      cylinder("bottle",x,y+.12+h/2,14.39,h,.18,.21,i%3===0?leather:glass);
      cylinder("bottle neck",x,y+.14+h+.08,14.39,.16,.075,.09,i%3===0?leather:glass);
    }
  }
  // Original stylized orc, built from meshes; replaceable with a rigged GLB later.
  const orc = new TransformNode("orc-bouncer", scene);
  orc.position.set(0,0,4.0);
  for(const x of [-.31,.31]){
    cylinder("leg",x,.51,0,.7,.40,.37,cloth,orc);
    box("boot",x,.13,-.10,.47,.28,.65,leather,orc);
  }
  ball("torso",0,1.30,0,1.38,1.17,.64,leather,orc);
  box("belt",0,.96,-.13,1.18,.18,.60,darkWood,orc);
  box("buckle",0,.96,-.46,.24,.21,.08,gold,orc);
  for(const sign of [-1,1]){
    ball("shoulder",sign*.73,1.66,0,.52,.52,.58,iron,orc);
    const arm=cylinder("upper arm",sign*.77,1.29,0,.63,.40,.34,green,orc);
    arm.rotation.z=sign*.14;
    ball("fist",sign*.92,.96,-.10,.38,.43,.38,green,orc);
    cylinder("bracer",sign*.83,1.12,-.03,.22,.43,.4,leather,orc);
  }
  cylinder("neck",0,1.86,0,.24,.38,.45,green,orc);
  const head = new TransformNode("orc-head",scene); head.parent=orc; head.position.set(0,2.12,-.02);
  ball("head",0,0,0,.68,.72,.60,green,head);
  ball("jaw",0,-.17,-.10,.64,.34,.56,greenDark,head);
  ball("nose",0,-.035,-.31,.23,.17,.19,green,head);
  box("mouth",0,-.19,-.344,.36,.045,.045,cloth,head);
  for(const sign of [-1,1]){
    const ear=cylinder("pointed ear",sign*.395,.015,0,.43,.015,.25,green,head);
    ear.rotation.z=-sign*1.1;
    ball("eye",sign*.153,.065,-.284,.125,.075,.065,ivory,head);
    ball("pupil",sign*.153,.061,-.316,.043,.053,.025,iron,head);
    const brow=box("heavy brow",sign*.151,.138,-.27,.23,.1,.15,greenDark,head); brow.rotation.z=sign*.18;
    const tusk=cylinder("tusk",sign*.167,-.184,-.334,.22,.018,.09,ivory,head); tusk.rotation.z=sign*.15;
  }
  ball("hair",0,.28,.015,.57,.23,.54,darkWood,head);
  let currentView = firstView;
  let startTime = performance.now();
  let startPos = firstView==="bar" ? position(0,1.72,10.15) : position(0,1.7,-.5);
  let startOrc = firstView==="bar" ? 2.25 : 0;
  let moving = true;
  const guardPosition = position(0,1.72,1.25);
  const barPosition = position(0,1.72,10.15);
  const guardLook = position(0,1.88,4);
  const barLook = position(0,1.48,12.5);
  let look = firstView==="bar" ? barLook.clone() : guardLook.clone();
  let startLook=look.clone();
  camera.position.copyFrom(startPos);camera.setTarget(look);
  function moveTo(view:TavernView){
    if(view===currentView)return;
    currentView=view;startTime=performance.now();startPos=camera.position.clone();startLook=look.clone();startOrc=orc.position.x;moving=true;
  }
  function render(){
    const now=performance.now();
    if(moving){
      const duration= currentView==="guard"?1500:2400;
      const t=reducedMotion?1:Math.min(1,(now-startTime)/duration); const f=ease(t);
      const dest=currentView==="guard"?guardPosition:barPosition;
      const target=currentView==="guard"?guardLook:barLook;
      camera.position.copyFrom(Vector3.Lerp(startPos,dest,f));
      if(currentView==="bar" && startPos.z<4.2) camera.position.x -= Math.sin(t*Math.PI)*1.8;
      look=Vector3.Lerp(startLook,target,f);camera.setTarget(look);
      orc.position.x=startOrc+((currentView==="bar"?2.25:0)-startOrc)*ease(Math.min(1,t*1.7));
      if(t>=1){moving=false;arrived();}
    }
    if(!reducedMotion){head.rotation.x=Math.sin(now*.0018)*.015;orc.scaling.y=1+Math.sin(now*.002)*.005;fireplaceLight.intensity=2.3+Math.sin(now*.006)*.15;}
    scene.render();
  }
  const resize=()=>engine.resize();
  window.addEventListener("resize",resize);
  engine.runRenderLoop(render);
  return { moveTo, dispose(){window.removeEventListener("resize",resize);engine.stopRenderLoop();scene.dispose();engine.dispose();} };
}
