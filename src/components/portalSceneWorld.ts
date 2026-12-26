import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { createPortalEnergy } from "./portalEnergy";
import { createRuinedPortal } from "./ruinedPortal";
import { createWizardCastingVfx } from "./wizardCastingVfx";
import { portalWizardMotion, wizardFacingPortal, WIZARD_ATTEMPT_SECONDS, WIZARD_ATTEMPT_VARIANTS } from "@/lib/portalWizardMotion";

export type PortalAssetStatus = "loading" | "ready" | "fallback";

export function createPortalSceneWorld(onStatus?: (status: PortalAssetStatus) => void) {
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
  const fallbackFloor=mesh(new THREE.BoxGeometry(16,.25,14),floor,0,-.15,0);
  const portal=createRuinedPortal();group.add(portal.group);
  const energy=createPortalEnergy(2.7,3.8);
  energy.group.position.set(0,1.95,0);
  group.add(energy.group);
  const wizard=new THREE.Group();
  wizard.position.set(-2.62,0,1.2);
  const wizardYaw=wizardFacingPortal(wizard.position.x,wizard.position.z);
  wizard.rotation.y=wizardYaw;group.add(wizard);
  mesh(new THREE.ConeGeometry(.48,1.45,24),cloth,0,.73,0,wizard);
  mesh(new THREE.SphereGeometry(.24,24,16),skin,0,1.55,0,wizard);
  mesh(new THREE.CylinderGeometry(.48,.48,.07,32),cloth,0,1.79,0,wizard);
  mesh(new THREE.ConeGeometry(.34,.7,24),cloth,0,2.12,0,wizard);
  const ambient=new THREE.HemisphereLight(0xc3d4f0,0x8c755e,2.38);group.add(ambient);
  const key=new THREE.DirectionalLight(0xffe1b8,2.85);key.position.set(-4,7,5);group.add(key);
  const fill=new THREE.DirectionalLight(0xa6c8ff,1.85);fill.position.set(5,3,-2);group.add(fill);
  // A soft frontal fill reveals robe folds and embroidery without flattening the forest.
  const characterFill=new THREE.PointLight(0xffe4c8,11,8,2);
  characterFill.position.set(-2.1,2.75,3.2);group.add(characterFill);
  const staffGlow=new THREE.PointLight(0xb18aff,1.65,3.8,2);
  staffGlow.position.set(-2.13,2.42,.9);group.add(staffGlow);
  let disposed=false;
  const models:THREE.Object3D[]=[];
  let mixer:THREE.AnimationMixer|undefined;
  let wizardVariants=1;
  let loadedWizard:THREE.Object3D|undefined;
  let spellFocus:THREE.Object3D|undefined;
  let speechAnchor:THREE.Object3D|undefined;
  const focusPosition=new THREE.Vector3();
  const casting=createWizardCastingVfx();group.add(casting.group);
  function release(model:THREE.Object3D){
    const materials=new Set<THREE.Material>(),textures=new Set<THREE.Texture>(),geometries=new Set<THREE.BufferGeometry>();
    model.traverse(o=>{if(o instanceof THREE.Mesh){geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}});
    materials.forEach(m=>{for(const value of Object.values(m))if(value instanceof THREE.Texture)textures.add(value);m.dispose();});
    textures.forEach(t=>t.dispose());geometries.forEach(g=>g.dispose());model.removeFromParent();
  }
  const loader=new GLTFLoader();
  let pending=3, failed=false;
  function settle(success:boolean) {
    if(disposed)return;
    failed ||= !success;
    pending--;
    if(pending===0)onStatus?.(failed?"fallback":"ready");
  }
  function load(url:string,fallback:THREE.Object3D,animate=false){
    loader.load(url,gltf=>{
      const model=gltf.scene;
      if(disposed){release(model);return;}
      if(fallback!==fallbackFloor)model.position.copy(fallback.position);
      model.traverse(o=>{if(o instanceof THREE.Mesh){o.castShadow=true;o.receiveShadow=true;}});
      group.add(model);models.push(model);fallback.visible=false;
      if(animate){
        loadedWizard=model;loadedWizard.rotation.y=wizardYaw;
        spellFocus=model.getObjectByName("SpellFocus");
        speechAnchor=model.getObjectByName("SpeechAnchor");
        if(gltf.animations.length){
          mixer=new THREE.AnimationMixer(model);
          // All exported joint clips have one shared timeline; older/custom one-cycle assets still work.
          const duration=Math.min(...gltf.animations.map(clip=>clip.duration));
          wizardVariants=Math.max(1,Math.min(WIZARD_ATTEMPT_VARIANTS,Math.floor((duration+.04)/WIZARD_ATTEMPT_SECONDS)));
          // Blender exports separate synchronized joint clips. All must play, not just the first.
          for(const clip of gltf.animations)mixer.clipAction(clip).play();
        }
      }
      settle(true);
    },undefined,()=>settle(false));
  }
  load(import.meta.env.VITE_PORTAL_MODEL_URL || '/assets/portal/portal.glb',portal.group);
  load(import.meta.env.VITE_WIZARD_MODEL_URL || '/assets/portal/wizard.glb',wizard,true);
  load(import.meta.env.VITE_PORTAL_ENVIRONMENT_URL || '/assets/portal/forest.glb',fallbackFloor);
  key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-7;key.shadow.camera.right=7;key.shadow.camera.top=7;key.shadow.camera.bottom=-7;key.shadow.bias=-.00025;key.shadow.normalBias=.04;key.shadow.radius=3;
  return {
    group,
    getSpeechPosition(target:THREE.Vector3) {
      if(speechAnchor)return speechAnchor.getWorldPosition(target);
      // Older custom GLBs and procedural fallback still have a head-relative anchor.
      target.set(0,loadedWizard?2.48:2.55,0);
      return (loadedWizard??wizard).localToWorld(target);
    },
    update(seconds:number,progress:number,reducedMotion=false) {
      const amount=THREE.MathUtils.clamp(progress,0,1);
      energy.update(seconds,amount,reducedMotion);
      const motion=portalWizardMotion(seconds,amount,reducedMotion,wizardVariants);
      portal.update(amount);
      wizard.rotation.y=wizardYaw;
      if(loadedWizard)loadedWizard.rotation.y=wizardYaw;
      mixer?.setTime(motion.poseSeconds);
      if(spellFocus){
        spellFocus.getWorldPosition(focusPosition);
        staffGlow.position.copy(focusPosition);
        casting.update(focusPosition,seconds,motion);
      }else casting.group.visible=false;
      staffGlow.intensity=1.4+motion.charge*3.5+motion.beam*1.4+amount*1.5;
    },
    dispose(){
      disposed=true;mixer?.stopAllAction();models.forEach(release);casting.dispose();energy.dispose();portal.dispose();group.removeFromParent();
      geometries.forEach(g=>g.dispose());
      [stone,floor,rune,cloth,skin].forEach(m=>m.dispose());
    }
  };
}
