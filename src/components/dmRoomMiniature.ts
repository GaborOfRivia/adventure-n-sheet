import * as THREE from "three";
import { findAmbientPath, type Cell } from "@/lib/ambientAdventurerPath";
import { createPartyMotion, partyMembers } from "@/lib/ambientParty";
import { startSimulation, stepSimulation } from "@/lib/ambientSimulation";
import { sceneWalkability, type Terrain } from "@/lib/ambientWalkability";
import { roomRandom, roomSurface } from "./dmRoomMaterials";

// A self-contained decorative board: nothing here is a campaign token or map cell.
const columns=19, rows=11, cell=.205;
function position(c:Cell){return {x:(c.x-(columns-1)/2)*cell,z:(c.y-(rows-1)/2)*cell};}
const routes:Terrain[][]=Array.from({length:rows},(_,y)=>Array.from({length:columns},(_,x)=>{
  if(x===9)return y===2||y===8?"bridge":"water";
  if(x===0||x===columns-1||y===0||y===rows-1)return "tree";
  return y===2||y===8||x===2||x===6||x===12||x===16||((y===5)&&(x<9||x>9))?"ground":"tree";
}));
const grid=sceneWalkability(routes);
const goals=[{x:2,y:2},{x:16,y:2},{x:2,y:8},{x:16,y:8},{x:6,y:5},{x:12,y:5}];
const initialRoute=findAmbientPath(grid,{x:2,y:8},{x:16,y:8})!;
const surface=.23;

export function createDMRoomMiniature(){
  const group=new THREE.Group();group.name="table-preview-props";group.position.y=1.46;
  const random=roomRandom(402);
  const mat=(color:number,roughness=.91)=>new THREE.MeshStandardMaterial({color,roughness});
  const wood=roomSurface("wood",0x61402a,2,1), soil=mat(0x66583e), grass=mat(0x536632),path=mat(0xb9a17b),water=mat(0x39747b,.22),rock=mat(0x827e70),trunk=mat(0x645039);
  function mesh(parent:THREE.Object3D,geometry:THREE.BufferGeometry,material:THREE.Material,x:number,y:number,z:number){
    const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
  }
  function box(parent:THREE.Object3D,w:number,h:number,d:number,material:THREE.Material,x:number,y:number,z:number){return mesh(parent,new THREE.BoxGeometry(w,h,d),material,x,y,z);}
  box(group,4.14,.11,2.52,wood,0,.055,0);
  box(group,4.03,.12,2.41,soil,0,.17,0);
  // Place visible paths exactly on walkable cells; foliage stays off the routes.
  const tileGeo=new THREE.BoxGeometry(cell+.001,.026,cell+.001);
  const treeGeo=new THREE.IcosahedronGeometry(1,1),stoneGeo=new THREE.IcosahedronGeometry(1,0);
  const trunkGeo=new THREE.CylinderGeometry(.027,.04,.30,7);
  const leafMaterials=[mat(0x345226),mat(0x62743b),mat(0x85924a)];
  const dummy=new THREE.Object3D();
  const foliage:THREE.Matrix4[][]=[[],[],[]],stones:THREE.Matrix4[]=[],trunks:THREE.Matrix4[]=[];
  const tiles:THREE.Matrix4[][]=[[],[],[]];
  function instance(list:THREE.Matrix4[],x:number,y:number,z:number,sx:number,sy:number,sz:number){dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(0,random()*Math.PI,0);dummy.updateMatrix();list.push(dummy.matrix.clone());}
  function batch(geometry:THREE.BufferGeometry,material:THREE.Material,matrices:THREE.Matrix4[]){const result=new THREE.InstancedMesh(geometry,material,matrices.length);matrices.forEach((m,i)=>result.setMatrixAt(i,m));result.instanceMatrix.needsUpdate=true;result.castShadow=true;result.receiveShadow=true;group.add(result);}
  for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){
    const {x:px,z}=position({x,y});const terrain=routes[y]![x];
    dummy.position.set(px,surface,z);dummy.scale.set(1,1,1);dummy.rotation.set(0,0,0);dummy.updateMatrix();
    tiles[terrain==="water"||terrain==="bridge"?0:terrain==="ground"?1:2]!.push(dummy.matrix.clone());
    if(terrain==="bridge"){
      for(let i=0;i<5;i++)box(group,.041,.045,.30,wood,px+(i-2)*.041,surface+.027,z);
    }else if(terrain==="tree"&&!(y===3&&(x===4||x===5))){
      if(y<rows-1&&random()<.43){
        const h=.8+random()*.5,ox=px+(random()-.5)*.045,oz=z+(random()-.5)*.045;
        instance(trunks,ox,surface+.15*h,oz,1,h,1);
        for(let i=0;i<5;i++)instance(foliage[i%3]!,ox+(random()-.5)*.12,surface+.29*h+random()*.11,oz+(random()-.5)*.12,.09*h,.12*h,.09*h);
      }else{
        instance(stones,px,surface+.04,z,.05+random()*.045,.045+random()*.04,.07);
        for(let i=0;i<3;i++)instance(foliage[2]!,px+(random()-.5)*.12,surface+.025,z+(random()-.5)*.12,.036,.035,.04);
      }
    }
  }
  tiles.forEach((list,i)=>batch(tileGeo,[water,path,grass][i]!,list));
  batch(trunkGeo,trunk,trunks);foliage.forEach((list,i)=>batch(treeGeo,leafMaterials[i]!,list));batch(stoneGeo,rock,stones);
  // Small weathered ruin in the clearing; the route remains unobstructed.
  for(const x of [-1.025,-.82])for(let i=0;i<4;i++)box(group,.18,.095,.15,rock,x,surface+.05+i*.095,-.41);
  const arch=mesh(group,new THREE.TorusGeometry(.11,.045,7,12,Math.PI),rock,-.9225,surface+.38,-.41);arch.rotation.z=0;
  const skin=mat(0xc9a17d),boots=mat(0x42362d),metal=mat(0x9da6ac,.55),gold=mat(0xb5a16b,.5);
  const sphere=new THREE.SphereGeometry(1,12,8),limb=new THREE.CapsuleGeometry(.024,.06,3,7);
  const footShadow=new THREE.MeshBasicMaterial({color:0x28251c,transparent:true,opacity:.27,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  const clothes=[mat(0x923f32),mat(0x385d46),mat(0x61518e),mat(0xdbcc9a)];
  const figures=clothes.map((cloth,i)=>{
    const root=new THREE.Group();root.name=["miniature-fighter","miniature-rogue","miniature-wizard","miniature-cleric"][i]!;group.add(root);
    const body=new THREE.Group();root.add(body);
    const torso=mesh(body,new THREE.CapsuleGeometry(.052,.073,4,10),i===0?metal:cloth,0,.19,0);torso.scale.z=.72;
    const head=mesh(body,sphere,skin,0,.316,.003);head.scale.set(.038,.048,.036);
    const hair=mesh(body,sphere,i===0?metal:boots,0,.337,-.008);hair.scale.set(.041,.032,.04);
    if(i===2){mesh(body,new THREE.CylinderGeometry(.073,.073,.009,14),cloth,0,.348,0);mesh(body,new THREE.ConeGeometry(.055,.105,14),cloth,0,.40,0);}
    if(i===1||i===2||i===3){const cape=mesh(body,new THREE.CylinderGeometry(.035,.075,.17,9,1,true,Math.PI*.52,Math.PI),cloth,0,.16,-.025);cape.rotation.x=-.13;}
    box(body,.10,.018,.08,boots,0,.13,0);
    const legs=[-1,1].map(side=>{const p=new THREE.Group();p.position.set(side*.032,.13,0);body.add(p);mesh(p,limb,boots,0,-.045,0);const shoe=mesh(p,sphere,boots,0,-.115,.012);shoe.scale.set(.026,.023,.04);return p;});
    const arms=[-1,1].map(side=>{const p=new THREE.Group();p.position.set(side*.066,.24,0);body.add(p);p.rotation.z=side*.16;mesh(p,limb,cloth,0,-.042,0);const hand=mesh(p,sphere,skin,0,-.098,0);hand.scale.setScalar(.024);return p;});
    if(i===0){const shield=mesh(arms[0]!,new THREE.CylinderGeometry(.065,.065,.016,9),metal,0,-.065,.047);shield.rotation.x=Math.PI/2;}
    if(i===2||i===3){const staff=mesh(arms[1]!,new THREE.CylinderGeometry(.009,.013,.26,7),trunk,0,-.02,.024);staff.rotation.x=.1;mesh(arms[1]!,new THREE.SphereGeometry(.023,10,8),gold,0,.11,.04);}
    // A small moving contact shadow avoids recalculating the entire room shadow map.
    root.traverse(node=>{if(node instanceof THREE.Mesh)node.castShadow=false;});
    const shadow=mesh(root,new THREE.CircleGeometry(.075,16),footShadow,0,-.006,0);shadow.rotation.x=-Math.PI/2;shadow.castShadow=false;
    return {root,body,legs,arms};
  });
  let state=startSimulation(createPartyMotion(initialRoute,1.1)!);let elapsed=0;
  function sync(seconds:number){
    const previous=partyMembers(state.party);
    if(seconds>0){elapsed+=seconds;state=stepSimulation(state,grid,goals,seconds,1.1,random);}
    const next=partyMembers(state.party);
    next.forEach((member,i)=>{
      const figure=figures[i]!,p=position(member.position),old=position(previous[i]!.position);
      const moving=Math.hypot(p.x-old.x,p.z-old.z)>1e-5;
      figure.root.position.set(p.x,surface+.025+(Math.abs(member.position.x-9)<.55?.035:0),p.z);
      if(moving)figure.root.rotation.y=Math.atan2(p.x-old.x,p.z-old.z);
      else if(seconds===0)figure.root.rotation.y=Math.PI/2;
      const swing=moving?Math.sin(elapsed*10+i*.65)*.46:0;
      figure.legs.forEach((leg,j)=>leg.rotation.x=(j?1:-1)*swing);
      figure.arms.forEach((arm,j)=>arm.rotation.x=(j?-1:1)*swing*.65);
      figure.body.position.y=moving?Math.abs(swing)*.017:0;
    });
  }
  sync(0);
  return {group,update(seconds:number){if(group.visible&&Number.isFinite(seconds)&&seconds>0)sync(Math.min(seconds,.25));}};
}
