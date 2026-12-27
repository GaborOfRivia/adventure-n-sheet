import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { roomRandom, roomSurface, roomBookSpine } from "./dmRoomMaterials";
import { type RoomAppearance } from "./roomAppearanceModel";
import type { RoomTheme } from "./roomThemes";
import { FIREPLACE_ASSET } from "./fireplaceAsset";
import {fireFrame,sparkPosition,FIREPLACE_SPARK_COUNT} from "./fireplaceAnimation";

type Mat = THREE.Material;
type XYZ = [number, number, number];
type FireRig={outer:THREE.Mesh[];inner:THREE.Mesh[];embers:THREE.Mesh[];sparks:THREE.Points;sparkCoords:Float32Array;light:THREE.PointLight;baseIntensity:number};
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
  const glow=new THREE.PointLight(0xffb56e,2.1,4.5,2);glow.position.set(x,y+.22+height,z+.14);group.add(glow);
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

/** Only architecture between the orbiting eye and its target is cut away.
 * Floor, carpet and tabletop always keep their world positions. */
function cutawayGroup(parent:THREE.Group,name:string,axis:"x"|"z",sign:number,threshold:number){
  const group=new THREE.Group();
  group.name=name;group.userData["roomCutaway"]={axis,sign,threshold};
  parent.add(group);
  return group;
}

/** An interior study rather than a miniature room floating in space. */
function study(mobile:boolean) {
  const g = new THREE.Group();
  const dark=roomSurface("wood",0x39271d), wood=roomSurface("wood",0x826b52);
  const stone=roomSurface("stone",0xada293), trimStone=roomSurface("stone",0xb4a594,1,1,false);
  const floor=roomSurface("stone",0xafa99e,5,6);
  const ceiling=roomSurface("wood",0x5d4938,4,4);
  const brass=standard(0xb69b64,.36,.63), iron=standard(0x302a25,.42,.6), wax=standard(0xe4c99d,.75);
  const flame=new THREE.MeshBasicMaterial({color:0xffbb60});
  const rand=roomRandom(77);
  // Surround the camera with walls, continuous flooring and a timber ceiling.
  box(g,[12.2,.18,15.2],[0,-.09,2.4],floor,.015,false).name="study-floor";
  const overhead=new THREE.Group();overhead.name="study-overhead";g.add(overhead);
  box(overhead,[12.2,.22,14.2],[0,5.75,2.2],ceiling,.015,false).name="study-ceiling";
  for(const x of [-5.98,5.98]) {
    const wall=roomSurface("stone",0xaaa093,4,2);
    const side=cutawayGroup(g,"study-side-"+Math.sign(x),"x",Math.sign(x),5.65);
    box(side,[.37,5.65,14.2],[x,2.825,2.15],wall,.035,false).name="study-side-wall";
    for(const y of [.24,5.46]) box(side,[.43,.22,14],[x-Math.sign(x)*.15,y,2.1],dark,.025,false);
    for(const z of [-4.25,.1,4.2,8.2])box(side,[.45,5.45,.42],[x-Math.sign(x)*.19,2.72,z],dark,.032,false);
  }
  // The original preview was open in the foreground. Give the playable room
  // a fourth wall for reverse camera angles; it is hidden for the old preview
  // and whenever the camera approaches from its side.
  const front=cutawayGroup(g,"study-front","z",1,7.8);
  front.userData["hideWithoutOrbit"]=true;
  const frontStone=roomSurface("stone",0xada293,4,2);
  box(front,[12,5.65,.37],[0,2.825,9.12],frontStone,.035,false);
  for(const y of [.24,5.46])box(front,[12,.22,.43],[0,y,8.92],dark,.025,false);
  for(const x of [-4.1,-2.1,2.1,4.1])box(front,[.30,5.45,.42],[x,2.72,8.88],dark,.032,false);
  // A timber door and frame viewed from inside the room.
  box(front,[2.35,3.55,.18],[0,1.77,8.86],dark,.04);
  box(front,[1.95,3.25,.13],[0,1.63,8.70],wood,.04);
  for(const x of [-.65,-.32,0,.32,.65])box(front,[.025,3.1,.035],[x,1.63,8.61],dark,.003);
  for(const y of [.65,2.55])box(front,[1.98,.16,.12],[0,y,8.58],iron,.015);
  ring(front,.115,.025,[.68,1.62,8.49],brass,false);
  for(const z of [-4.55,-2.25,.05,2.35,4.65,6.95,9.25])
    box(overhead,[12.1,.38,.28],[0,5.44,z],dark,.05,false);
  for(const x of [-3.35,3.35])box(overhead,[.31,.26,14.2],[x,5.22,2.15],wood,.04,false);

  const rear=cutawayGroup(g,"study-rear","z",-1,3.8);
  // The actual arch is a hole in masonry. Sky and illumination remain a separate layer.
  const wx=-3.45, wy=3.25, radius=1.28, sill=1.05, z=-4.8;
  const wallShape=new THREE.Shape();
  wallShape.moveTo(-6,0);wallShape.lineTo(6,0);wallShape.lineTo(6,5.65);wallShape.lineTo(-6,5.65);wallShape.closePath();
  const opening=new THREE.Path();
  opening.moveTo(wx-radius,sill);opening.lineTo(wx-radius,wy);
  opening.absarc(wx,wy,radius,Math.PI,0,true);
  opening.lineTo(wx+radius,sill);opening.closePath();wallShape.holes.push(opening);
  const wallGeom=new THREE.ExtrudeGeometry(wallShape,{depth:.38,bevelEnabled:false,curveSegments:32});
  const uv=wallGeom.getAttribute("uv");
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.45,uv.getY(i)*.45);
  mesh(rear,wallGeom,stone,[0,0,z-.2],false).name="study-rear-wall";
  arch(rear,wx,z+.28,wy,radius,trimStone);
  for(const x of [wx-radius,wx+radius])box(rear,[.38,wy-sill,.52],[x,(wy+sill)/2,z+.24],trimStone,.05);
  box(rear,[3.0,.22,.85],[wx,sill,z+.45],trimStone,.045);
  box(rear,[2.82,.33,.68],[wx,.17,z+.35],trimStone,.035);
  // Leaded window lattice, kept open to the chosen sky.
  for(const dx of [-.85,-.43,0,.43,.85]){
    const top=wy+Math.sqrt(radius*radius-dx*dx)-.15;
    box(rear,[dx===0?.105:.045,top-sill,.09],[wx+dx,(top+sill)/2,z+.04],iron,.004,false);
  }
  for(const y of [1.57,2.15,2.73,3.31,3.83]){
    const half=y>wy?Math.sqrt(radius*radius-(y-wy)**2):radius;
    box(rear,[half*2-.18,.05,.09],[wx,y,z+.04],iron,.004,false);
  }
  // Temporary masonry fallback; swap only after the licensed GLB is ready.
  const fireplaceShell=new THREE.Group();fireplaceShell.name="study-fireplace-placeholder";rear.add(fireplaceShell);
  const fx=1.55, fz=-4.30, soot=standard(0x211810,.93), hearth=roomSurface("stone",0xaaa092,1,1,false);
  box(fireplaceShell,[2.8,.18,1.3],[fx,.09,fz+.56],hearth,.04,false);
  box(fireplaceShell,[1.76,1.83,.08],[fx,1.0,fz-.22],soot,.01,false).name="study-firebox";
  for(const x of [fx-1.10,fx+1.10]){
    box(fireplaceShell,[.45,1.95,.85],[x,1.05,fz+.02],trimStone,.05);
    box(fireplaceShell,[.59,.22,.95],[x,.22,fz+.04],trimStone,.045);
    box(fireplaceShell,[.58,.22,.95],[x,1.87,fz+.04],trimStone,.045);
  }
  box(fireplaceShell,[2.65,.42,.89],[fx,2.12,fz+.02],trimStone,.065);
  box(fireplaceShell,[2.95,.18,1.08],[fx,2.40,fz+.1],trimStone,.06).name="study-fireplace-mantle";
  box(rear,[2.34,2.87,.42],[fx,3.89,fz-.19],stone,.04,false);
  const firewood=roomSurface("wood",0x483020), ember=new THREE.MeshStandardMaterial({color:0xb74408,emissive:0xff5809,emissiveIntensity:2.5});
  const embers:THREE.Mesh[]=[],outer:THREE.Mesh[]=[],inner:THREE.Mesh[]=[];
  for(let i=0;i<5;i++){
    const log=cylinder(rear,.10,.13,.90,[fx+(rand()-.5)*.8,.22+i*.035,fz+.21+rand()*.32],firewood,16);
    log.rotation.z=Math.PI*.5+(rand()-.5)*.9;log.rotation.y=(rand()-.5)*.65;
  }
  for(let i=0;i<12;i++){
    const e=mesh(rear,new THREE.SphereGeometry(.055+rand()*.035,10,8),ember,[fx+(rand()-.5)*1.12,.18+rand()*.22,fz+.36+rand()*.33],false);
    e.scale.set(1.6,.6,1);embers.push(e);
  }
  const fireOuter=new THREE.MeshBasicMaterial({color:0xf87523,transparent:true,opacity:.83,depthWrite:false});
  const fireInner=new THREE.MeshBasicMaterial({color:0xffdb79,transparent:true,opacity:.94,depthWrite:false});
  for(let i=0;i<5;i++){
    const x=fx+(i-2)*.17, h=.85+rand()*.46;
    const fire=mesh(rear,new THREE.SphereGeometry(.12,12,16),fireOuter,[x,.42+h*.36,fz+.46],false);
    fire.scale.set(.85,h*4.3,.55);fire.rotation.z=(rand()-.5)*.65;
    fire.userData.baseX=fire.position.x;fire.userData.baseY=fire.scale.y;outer.push(fire);
    const core=mesh(rear,new THREE.SphereGeometry(.075,12,12),fireInner,[x,.38+h*.20,fz+.52],false);
    core.scale.set(.75,h*4,.5);
    core.userData.baseY=core.scale.y;inner.push(core);
  }
  const fireLight=new THREE.PointLight(0xffa05a,9,5,2);fireLight.name="study-fire-light";fireLight.position.set(fx,.80,fz+.8);rear.add(fireLight);
  const sparkCoords=new Float32Array(FIREPLACE_SPARK_COUNT[mobile?"mobile":"desktop"]*3);
  const sparkGeometry=new THREE.BufferGeometry();
  sparkGeometry.setAttribute("position",new THREE.BufferAttribute(sparkCoords,3));
  const sparks=new THREE.Points(sparkGeometry,new THREE.PointsMaterial({
    color:0xffb05e,size:.052,transparent:true,opacity:.82,depthWrite:false,blending:THREE.AdditiveBlending
  }));
  sparks.name="study-sparks";sparks.frustumCulled=false;rear.add(sparks);
  g.userData.fireRig={outer,inner,embers,sparks,sparkCoords,light:fireLight,baseIntensity:9} satisfies FireRig;
  candle(rear,[fx-.95,2.50,fz+.34],.36,brass,wax,flame);
  candle(rear,[fx+.95,2.50,fz+.34],.29,brass,wax,flame);

  // Full-height shelves with visible leather spines, brass ribs and parchment rolls.
  const bookColors=[0x6a4130,0x443423,0x5c4832,0x423e31,0x6a5941,0x555044].map(c=>standard(c,.75));
  const paper=standard(0xcbb995,1), leather=standard(0x5a3825,.83);
  for(const cx of [-.85,4.70]){
    const w=1.65, back=-4.46, height=4.43;
    box(rear,[w,height,.20],[cx,height/2,back],dark);
    for(const side of [-1,1])box(rear,[.17,height,.66],[cx+side*(w/2-.06),height/2,back+.29],wood,.035);
    for(const yy of [.17,4.30,4.47])box(rear,[w+.18,.17,.80],[cx,yy,back+.29],wood,.045);
    for(let i=0;i<5;i++){
      const y=.38+i*.77;
      box(rear,[w-.15,.095,.64],[cx,y,back+.29],wood,.025);
      if(i===2){
        for(let j=0;j<7;j++){
          const roll=cylinder(rear,.095,.095,.45,[cx-.58+j*.18,y+.15,back+.28],paper,18);
          roll.rotation.x=Math.PI/2;
          const binding=ring(rear,.096,.014,[cx-.58+j*.18,y+.15,back+.38],leather,false);
          binding.rotation.x=0;
        }
        continue;
      }
      let offset=-.64;
      while(offset<.54){
        const bw=.105+rand()*.14, h=.36+rand()*.27;
        const color=bookColors[Math.floor(rand()*bookColors.length)]!;
        box(rear,[bw,h,.39],[cx+offset+bw/2,y+.05+h/2,back+.34],color,.012);
        const spine=roomBookSpine(Math.floor(rand()*1000));
        if(spine){
          mesh(rear,new THREE.PlaneGeometry(bw*.96,h*.97),spine,[cx+offset+bw/2,y+.05+h/2,back+.555],false);
        }else{
          box(rear,[bw*.88,h*.94,.032],[cx+offset+bw/2,y+.05+h/2,back+.56],color,.01);
          for(const strip of [.13,.23,.78,.88])box(rear,[bw*.76,.015,.022],[cx+offset+bw/2,y+.05+h*strip,back+.585],brass,.003);
        }
        offset+=bw+.018;
      }
    }
  }
  // A hanging wrought-iron chandelier and candle sconces create interior pools of light.
  const chandelier=ring(overhead,.76,.045,[0,4.55,-.75],iron);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3, x=Math.cos(a)*.70, zz=-.75+Math.sin(a)*.70;
    candle(overhead,[x,4.56,zz],.24,iron,wax,flame);
    const chain=mesh(overhead,new THREE.CylinderGeometry(.017,.017,1.15,8),iron,[x*.50,5.00,-.75+(zz+.75)*.5],false);
    chain.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(-x,.94,-(zz+.75)).normalize());
  }
  chandelier.castShadow=false;
  for(const x of [-5.1,3.25])candle(rear,[x,3.10,-4.06],.34,iron,wax,flame);
  // Cutaway meshes must not switch off the room lighting.
  for(const light of rear.children.filter(o=>o instanceof THREE.Light))g.add(light);
  const fill=new THREE.PointLight(0xffe6c6,13,10,2);fill.position.set(-2.7,3.9,1.4);g.add(fill);
  // Furnishings stay outside the interchangeable playing table's footprint.
  const rug=roomSurface("cloth",0x968b7d,2,2), edging=standard(0x745139,.9);
  box(g,[7.8,.032,5.8],[0,.026,.55],rug,.01,false);
  for(const x of [-3.84,3.84])box(g,[.065,.024,5.7],[x,.052,.55],edging,.003,false);
  for(const zz of [-2.30,3.40])box(g,[7.7,.024,.065],[0,.052,zz],edging,.003,false);
  // A tall study chair behind the table, with a padded back and turned posts.
  const chair=cutawayGroup(g,"study-chair","z",-1,2.7);
  const upholstery=standard(0x66503b,.98);
  const chairZ=-3.10;
  box(chair,[1.0,.15,.78],[0,.83,chairZ],wood,.05);
  box(chair,[.86,.13,.65],[0,.95,chairZ],upholstery,.09);
  for(const x of [-.42,.42]){
    for(const zz of [chairZ-.29,chairZ+.29])cylinder(chair,.075,.09,.78,[x,.39,zz],dark,20);
    cylinder(chair,.075,.09,1.50,[x,1.46,chairZ-.34],wood,24);
    mesh(chair,new THREE.SphereGeometry(.105,16,12),wood,[x,2.25,chairZ-.34]);
  }
  box(chair,[.95,.99,.14],[0,1.72,chairZ-.34],wood,.055);
  box(chair,[.74,.81,.07],[0,1.72,chairZ-.24],upholstery,.07);
  return g;
}

function stoneHall() {
  const g=new THREE.Group(), rand=roomRandom(47);
  const stone=roomSurface("stone",0x85848a,2,2), trim=roomSurface("stone",0xada6a0);
  const masonry=[0x6a686e,0x77747a,0x8a8585,0x726f76].map(c=>roomSurface("stone",c));
  for(let x=-5;x<=5;x++) for(let z=-4;z<=5;z++){
    box(g,[.965,.16,.965],[x,-.08,z],masonry[Math.floor(rand()*masonry.length)]!, .022,false);
  }
  const rear=cutawayGroup(g,"hall-rear","z",-1,3.3);
  for(const x of [-5,-1.7,1.7,5]) pillar(rear,x,-3.8,stone,trim,4.3);
  for(const x of [-3.35,0,3.35]) arch(rear,x,-3.8,4.28,1.65,trim);
  for(const x of [-5,5]) {
    const side=cutawayGroup(g,"hall-side-"+Math.sign(x),"x",Math.sign(x),4.6);
    pillar(side,x,1.7,stone,trim,4.3);
    const beam=box(side,[.46,.37,5.5],[x,4.5,-1.05],trim);beam.castShadow=false;
    for(let row=0;row<5;row++) for(let col=0;col<4;col++){
      box(side,[.28,.53,1.12],[x+Math.sign(x)*.32,.27+row*.55,-3.6+col*1.15],masonry[(row+col)%4]!, .025);
    }
  }
  const iron=standard(0x28272e,.42,.8), wax=standard(0xe9c69e), flame=new THREE.MeshBasicMaterial({color:0xffba70});
  for(const x of [-3.4,3.4]){
    cylinder(rear,.24,.34,1.1,[x,.55,-2.5],iron,24);
    candle(rear,[x,1.1,-2.5],.47,iron,wax,flame);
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
  const top=roomSurface(oak?"wood":stone?"stone":"obsidian",oak?0x936b46:stone?0x777985:0x3c354f,oak?1:2,oak?1:2);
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
    box(g,[w,.23,d],[0,height,0],top,.065);
    box(g,[w+.07,.11,d+.07],[0,height-.12,0],edge,.06);
    box(g,[w-.10,.075,d-.10],[0,height-.20,0],top,.025);
    for(const z of [-d/2+.11,d/2-.11])box(g,[w-.21,.018,.036],[0,height+.13,z],trim,.006);
    for(const x of [-w/2+.11,w/2-.11])box(g,[.036,.018,d-.21],[x,height+.13,0],trim,.006);
    if(oak){
      for(const x of [-2.35,2.35]) for(const z of [-1.25,1.25]){
        box(g,[.35,1.18,.35],[x,.59,z],edge,.055);
        for(const y of [.14,1.0])box(g,[.46,.11,.46],[x,y,z],top,.025);
        for(const y of [.37,.74])cylinder(g,.20,.18,.07,[x,y,z],top,28);
      }
      for(const z of [-1.25,1.25]){
        box(g,[4.7,.29,.16],[0,1.02,z],edge,.025);
        for(const x of [-1.72,-.58,.58,1.72]){
          box(g,[1.02,.16,.045],[x,1.02,z+Math.sign(z)*.10],top,.023);
          box(g,[.91,.095,.024],[x,1.02,z+Math.sign(z)*.13],edge,.018);
        }
      }
      for(const x of [-2.35,2.35])box(g,[.18,.25,2.5],[x,1.03,0],edge,.025);
      box(g,[4.8,.14,.25],[0,.37,0],edge,.04);
      for(const x of [-2.35,2.35])box(g,[.24,.14,2.5],[x,.37,0],edge,.04);
      // Subtle metal corner fittings, not a row of floating seam meshes on the surface.
      const fittings=standard(0x3e3228,.47,.68);
      for(const x of [-w/2+.24,w/2-.24]) for(const z of [-d/2+.24,d/2-.24]){
        box(g,[.22,.11,.038],[x,height-.02,z+Math.sign(z)*.24],fittings,.01,false);
        for(const dx of [-.06,.06])mesh(g,new THREE.SphereGeometry(.027,10,8),trim,[x+dx,height-.02,z+Math.sign(z)*.267],false);
      }
    }else{
      for(const x of [-1.85,1.85]){
        box(g,[.64,1.12,1.8],[x,.57,0],edge,.12);
        box(g,[1.1,.14,2.2],[x,.13,0],top,.08);
        for(const z of [-.78,.78])box(g,[.036,.74,.036],[x,.62,z],trim,.008);
      }
    }
  }
  return g;
}

const palette={
  daylight:{sky:0x8cabc6,horizon:0xd9cdb2,key:0xfff0d7,fill:0xe0e4e6,stars:false},
  amber:{sky:0x17182b, horizon:0x9a6b46, key:0xffcf9a, fill:0x7d8fbc, stars:false},
  moon:{sky:0x0a1428,horizon:0x344c6c,key:0xb6d5ff,fill:0x6c779c,stars:false},
  stars:{sky:0x090c20,horizon:0x40325e,key:0xc6b7ff,fill:0x718ad1,stars:true},
};
function makeBackground(kind:RoomAppearance["background"], mobile:boolean) {
  const g=new THREE.Group(), p=palette[kind];
  const sky=new THREE.Mesh(new THREE.SphereGeometry(45,24,16),new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,
    uniforms:{upper:{value:new THREE.Color(p.sky)},horizon:{value:new THREE.Color(p.horizon)},space:{value:p.stars?1:0},day:{value:kind==="daylight"?1:0}},
    vertexShader:`varying vec3 vPos; void main(){vPos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`varying vec3 vPos;
    uniform vec3 upper;uniform vec3 horizon;uniform int space;uniform int day;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
    void main(){
      vec3 d=normalize(vPos);float angle=atan(d.z,d.x);
      float h=abs(d.y);
      vec3 color=mix(horizon,upper,smoothstep(0.,.42,h));
      float cloud=noise(vec2(angle*3.,d.y*12.))+noise(vec2(angle*8.,d.y*27.))*.45;
      color=mix(color,day==1?vec3(.85,.89,.92):upper,smoothstep(.52,.98,cloud)*.48);
      if(space==0){
        float ridge=-.10+noise(vec2(angle*4.,1.))*0.16+noise(vec2(angle*11.,7.))*.045;
        float nearRidge=-.19+noise(vec2(angle*5.,15.))*.17;
        color=mix(color,mix(upper,horizon,day==1?.55:0.)*.83,1.-smoothstep(ridge-.008,ridge+.006,d.y));
        color=mix(color,mix(upper,horizon,day==1?.34:0.)*(day==1?.74:.32),1.-smoothstep(nearRidge-.006,nearRidge+.006,d.y));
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
  const ambient = new THREE.HemisphereLight(p.fill,0x8e7962,kind==="daylight"?1.8:1.15);ambient.name="room-ambient";g.add(ambient);
  const key=new THREE.DirectionalLight(p.key,kind==="daylight"?3.0:1.8);key.name="room-main";key.position.set(-4,5,3);key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.1,far:22});
  key.shadow.bias=-.0005;key.shadow.normalBias=.045;key.shadow.radius=3;g.add(key,key.target);
  const rim=new THREE.DirectionalLight(p.horizon,1.3);rim.name="room-rim";rim.position.set(1,4,-5);g.add(rim);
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

export function setRoomPreviewVisibility(scene:THREE.Scene,preview:boolean) {
  for(const name of ["study-overhead"]){
    const object=scene.getObjectByName(name);
    if(object)object.visible=preview;
  }
}

export function setRoomCameraCutaway(scene:THREE.Scene,eye:THREE.Vector3|null){
  scene.getObjectByName("dm-room-environment")?.traverse(object=>{
    const cutaway=object.userData["roomCutaway"] as {axis:"x"|"z";sign:number;threshold:number}|undefined;
    if(cutaway)object.visible=eye?eye[cutaway.axis]*cutaway.sign<=cutaway.threshold:!object.userData["hideWithoutOrbit"];
  });
}

export function createDMRoomWorld(initial: RoomAppearance, mobile=false, initialLight?:RoomTheme["light"], onDecorReady?:()=>void) {
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0x111222);
  let current:RoomAppearance|undefined;
  const layers=new Map<keyof RoomAppearance,THREE.Group>();
  let disposed=false;
  async function upgradeFireplace(group:THREE.Group) {
    // Decorative geometry only: never touches map, tokens, vision or fog.
    // Tests and unsupported devices keep the built-in masonry fallback.
    if(typeof window==="undefined" || typeof WebGL2RenderingContext==="undefined")return;
    try {
      const {GLTFLoader}=await import("three/addons/loaders/GLTFLoader.js");
      if(disposed||layers.get("environment")!==group)return;
      new GLTFLoader().load(FIREPLACE_ASSET.path,({scene:object})=>{
        if(disposed||layers.get("environment")!==group){disposeRoomGroup(object);return;}
        const fallback=group.getObjectByName("study-fireplace-placeholder");
        if(!fallback){disposeRoomGroup(object);return;}
        object.name="study-fireplace-model";
        // Converted asset is Y-up, approximately 2.69 m wide and 2.23 m high.
        object.position.set(1.55,0,-3.62);
        object.traverse(node=>{if(node instanceof THREE.Mesh){node.castShadow=true;node.receiveShadow=true;}});
        (fallback.parent??group).add(object);fallback.visible=false;
        onDecorReady?.();
      },undefined,()=>{/* Offline/404: preserve the existing fireplace. */});
    }catch{/* No loader/graphics support: preserve the existing fireplace. */}
  }
  function replace(key:keyof RoomAppearance,group:THREE.Group){
    const previous=layers.get(key);if(previous)disposeRoomGroup(previous);
    group.name="dm-room-"+key;layers.set(key,group);scene.add(group);
    if(key==="environment" && group.getObjectByName("study-fireplace-placeholder"))void upgradeFireplace(group);
  }
  const originalPoints = new WeakMap<THREE.PointLight,{color:THREE.Color;intensity:number}>();
  function update(next:RoomAppearance, light?:RoomTheme["light"]){
    if(current?.environment!==next.environment)replace("environment",next.environment==="study"?study(mobile):next.environment==="stone"?stoneHall():astral());
    if(current?.background!==next.background)replace("background",makeBackground(next.background,mobile));
    if(current?.table!==next.table)replace("table",makeTable(next.table));
    // Mutate existing lights only. Theme changes never reconstruct room geometry.
    const background=layers.get("background")!, base=palette[next.background];
    const main=background.getObjectByName("room-main") as THREE.DirectionalLight;
    const ambient=background.getObjectByName("room-ambient") as THREE.HemisphereLight;
    const rim=background.getObjectByName("room-rim") as THREE.DirectionalLight;
    main.color.set(light?.main.color??base.key);
    const [x,y,z]=light?.main.direction??[-4,5,3];main.position.set(x,y,z);
    main.intensity=light?.main.intensity??(next.background==="daylight"?3:1.8);
    main.castShadow=light?.shadows??true;
    ambient.color.set(light?.ambient.color??base.fill);
    ambient.groundColor.set(light?.ambient.color??0x8e7962);
    ambient.intensity=light?.ambient.intensity??(next.background==="daylight"?1.8:1.15);
    rim.intensity=light?light.ambient.intensity*.5:1.3;
    // Existing fireplace/candle geometry remains; tone their decorative local lights to match the package.
    layers.get("environment")?.traverse(object=>{
      if(!(object instanceof THREE.PointLight))return;
      if(!originalPoints.has(object))originalPoints.set(object,{color:object.color.clone(),intensity:object.intensity});
      const original=originalPoints.get(object)!;
      object.color.copy(original.color);
      object.intensity=original.intensity;
      if(light){
        object.color.lerp(new THREE.Color(light.main.color),.65);
        object.intensity*=Math.min(1.2,light.ambient.intensity/.8);
      }
    });
    const rig=layers.get("environment")?.userData.fireRig as FireRig|undefined;
    if(rig)rig.baseIntensity=rig.light.intensity;
    current={...next};
  }
  function hasFire(){return !!(layers.get("environment")?.userData.fireRig as FireRig|undefined);}
  function animateFire(seconds:number){
    const rig=layers.get("environment")?.userData.fireRig as FireRig|undefined;
    if(!rig)return false;
    for(let i=0;i<rig.outer.length;i++){
      const motion=fireFrame(seconds,i),flame=rig.outer[i],core=rig.inner[i];
      flame.scale.y=flame.userData.baseY*motion.flameHeight;
      flame.position.x=flame.userData.baseX+motion.sway;
      core.scale.y=core.userData.baseY*motion.coreHeight;
    }
    for(let i=0;i<rig.embers.length;i++){
      const glow=fireFrame(seconds,i%5).ember;
      rig.embers[i].scale.y=.6*glow;
    }
    rig.light.intensity=rig.baseIntensity*fireFrame(seconds,0).light;
    for(let i=0;i<rig.sparkCoords.length/3;i++){
      const [x,y,z]=sparkPosition(seconds,i);
      rig.sparkCoords[i*3]=x;rig.sparkCoords[i*3+1]=y;rig.sparkCoords[i*3+2]=z;
    }
    (rig.sparks.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate=true;
    return true;
  }
  update(initial,initialLight);
  return {scene,update,hasFire,animateFire,dispose(){disposed=true;for(const layer of layers.values())disposeRoomGroup(layer);layers.clear();}};
}
