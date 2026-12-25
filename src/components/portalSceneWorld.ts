import * as THREE from "three";
import { createPortalEnergy } from "./portalEnergy";
import { createRuinedPortal } from "./ruinedPortal";

export function createPortalSceneWorld() {
  const group = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({color:0x555366,roughness:.92});
  const floor = new THREE.MeshStandardMaterial({color:0x34313e,roughness:.85});
  const rune = new THREE.MeshStandardMaterial({color:0x65538e,emissive:0x8355ff,emissiveIntensity:0});
  const cloth = new THREE.MeshStandardMaterial({color:0x403060,roughness:.9});
  const skin = new THREE.MeshStandardMaterial({color:0xbba18b,roughness:.9});
  const geometries: THREE.BufferGeometry[] = [];
  function mesh(geometry: THREE.BufferGeometry, material: THREE.Material, x:number,y:number,z:number,parent:THREE.Object3D=group) {
    geometries.push(geometry);
    const object=new THREE.Mesh(geometry,material);
    object.position.set(x,y,z);object.castShadow=true;object.receiveShadow=true;parent.add(object);
    return object;
  }
  mesh(new THREE.BoxGeometry(16,.25,14),floor,0,-.15,0);
  const portal=createRuinedPortal();group.add(portal.group);
  const energy=createPortalEnergy(2.7,3.8);
  energy.group.position.set(0,1.95,0);
  group.add(energy.group);
  const wizard=new THREE.Group();
  wizard.position.set(-2.8,0,.7);group.add(wizard);
  mesh(new THREE.ConeGeometry(.48,1.45,24),cloth,0,.73,0,wizard);
  mesh(new THREE.SphereGeometry(.24,24,16),skin,0,1.55,0,wizard);
  mesh(new THREE.CylinderGeometry(.48,.48,.07,32),cloth,0,1.79,0,wizard);
  mesh(new THREE.ConeGeometry(.34,.7,24),cloth,0,2.12,0,wizard);
  const ambient=new THREE.HemisphereLight(0x9ca9cc,0x302438,1.4);group.add(ambient);
  const key=new THREE.DirectionalLight(0xffdfb5,2.8);key.position.set(-4,7,5);group.add(key);
  const fill=new THREE.DirectionalLight(0x9caaff,1.3);fill.position.set(5,3,-2);group.add(fill);
  return {
    group,
    update(seconds:number,progress:number,reducedMotion=false) {
      const amount=THREE.MathUtils.clamp(progress,0,1);
      energy.update(seconds,amount,reducedMotion);
      portal.update(amount);
      wizard.rotation.y=reducedMotion?0:Math.sin(seconds*.8)*.16;
    },
    dispose(){
      energy.dispose();portal.dispose();group.removeFromParent();
      geometries.forEach(g=>g.dispose());
      [stone,floor,rune,cloth,skin].forEach(m=>m.dispose());
    }
  };
}
