import { describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { createDMRoomWorld, setRoomPreviewVisibility, setRoomCameraCutaway } from "./dmRoomWorld";
import { defaultRoomAppearance, environments, backgrounds, tables } from "./roomAppearanceModel";
import { roomRandom, roomSurface } from "./dmRoomMaterials";
import { ROOM_THEMES } from "./roomThemes";

function layer(world: ReturnType<typeof createDMRoomWorld>, name: string) {
  return world.scene.getObjectByName("dm-room-"+name)!;
}
function meshCount(object:THREE.Object3D){let count=0;object.traverse(node=>{if(node instanceof THREE.Mesh)count++;});return count;}

describe("modular 3D DM room",()=>{
  it("constructs real meshes, textured table surfaces and independent background lighting",()=>{
    const world=createDMRoomWorld(defaultRoomAppearance,true);
    try{
      expect(meshCount(layer(world,"environment"))).toBeGreaterThan(50);
      expect(meshCount(layer(world,"table"))).toBeGreaterThan(10);
      let textured=false;layer(world,"table").traverse(node=>{
        if(node instanceof THREE.Mesh&&node.material instanceof THREE.MeshStandardMaterial&&node.material.map instanceof THREE.DataTexture)textured=true;
      });
      expect(textured).toBe(true);
      expect(layer(world,"background").children.some(node=>node instanceof THREE.DirectionalLight)).toBe(true);
    }finally{world.dispose();}
  });
  it("builds an enclosed study with a real masonry window and fireplace, without baking the tabletop into scenery",()=>{
    const world=createDMRoomWorld(defaultRoomAppearance,true);
    try{
      const study=layer(world,"environment");
      expect(study.getObjectByName("study-floor")).toBeTruthy();
      expect(study.getObjectByName("study-overhead")?.getObjectByName("study-ceiling")).toBeTruthy();
      const wall=study.getObjectByName("study-rear-wall") as THREE.Mesh;
      expect(wall.geometry).toBeInstanceOf(THREE.ExtrudeGeometry);
      expect(study.getObjectByName("study-firebox")).toBeTruthy();
      expect(study.getObjectByName("study-fireplace-mantle")).toBeTruthy();
      const table=layer(world,"table");
      setRoomPreviewVisibility(world.scene,false);
      expect(study.getObjectByName("study-overhead")?.visible).toBe(false);
      expect(table.getObjectByName("table-preview-props")).toBeUndefined();
      setRoomPreviewVisibility(world.scene,true);
      expect(table.getObjectByName("table-preview-props")).toBeUndefined();
      world.update({...defaultRoomAppearance,background:"amber"});
      expect(layer(world,"environment")).toBe(study);
      expect(layer(world,"table")).toBe(table);
    }finally{world.dispose();}
  });
  it("cuts away only walls on the near side of the orbit, without moving the table or floor",()=>{
    const world=createDMRoomWorld(defaultRoomAppearance,true);
    try{
      const study=layer(world,"environment"),table=layer(world,"table");
      const floor=study.getObjectByName("study-floor")!;
      const left=study.getObjectByName("study-side--1")!,right=study.getObjectByName("study-side-1")!;
      const rear=study.getObjectByName("study-rear")!,chair=study.getObjectByName("study-chair")!;
      const startTable=table.position.clone(),startFloor=floor.position.clone();
      setRoomPreviewVisibility(world.scene,false);
      setRoomCameraCutaway(world.scene,new THREE.Vector3(8,5,0));
      expect(left.visible).toBe(true);expect(right.visible).toBe(false);expect(rear.visible).toBe(true);
      setRoomCameraCutaway(world.scene,new THREE.Vector3(-8,5,0));
      expect(left.visible).toBe(false);expect(right.visible).toBe(true);
      setRoomCameraCutaway(world.scene,new THREE.Vector3(0,5,-8));
      expect(rear.visible).toBe(false);expect(chair.visible).toBe(false);
      expect(table.visible).toBe(true);expect(floor.visible).toBe(true);
      expect(table.position).toEqual(startTable);expect(floor.position).toEqual(startFloor);
      setRoomCameraCutaway(world.scene,null);
      expect([left,right,rear,chair].every(o=>o.visible)).toBe(true);
      world.update({...defaultRoomAppearance,environment:"stone"});
      setRoomCameraCutaway(world.scene,new THREE.Vector3(7,5,-7));
      expect(layer(world,"environment").getObjectByName("hall-side-1")?.visible).toBe(false);
      expect(layer(world,"environment").getObjectByName("hall-rear")?.visible).toBe(false);
    }finally{world.dispose();}
  });
  it("replaces only the selected scene layer and disposes outgoing geometry and textures",()=>{
    const world=createDMRoomWorld(defaultRoomAppearance,true);
    try{
      const environment=layer(world,"environment"),background=layer(world,"background"),table=layer(world,"table");
      const mesh=table.children.find(node=>node instanceof THREE.Mesh) as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
      const geometryDisposed=vi.spyOn(mesh.geometry,"dispose");
      const textureDisposed=vi.spyOn(mesh.material.map!,"dispose");
      world.update({...defaultRoomAppearance,table:"stone"});
      expect(layer(world,"table")).not.toBe(table);expect(table.parent).toBeNull();
      expect(geometryDisposed).toHaveBeenCalledOnce();expect(textureDisposed).toHaveBeenCalledOnce();
      expect(layer(world,"environment")).toBe(environment);expect(layer(world,"background")).toBe(background);
      const nextTable=layer(world,"table");
      world.update({environment:"stone",background:defaultRoomAppearance.background,table:"stone"});
      expect(layer(world,"environment")).not.toBe(environment);expect(layer(world,"table")).toBe(nextTable);
      expect(layer(world,"background")).toBe(background);
      const nextEnvironment=layer(world,"environment");
      world.update({environment:"stone",background:"stars",table:"stone"});
      expect(layer(world,"background")).not.toBe(background);expect(layer(world,"environment")).toBe(nextEnvironment);
      expect(layer(world,"table")).toBe(nextTable);
      expect(world.scene.children).toHaveLength(3);
    }finally{world.dispose();}
    expect(world.scene.children).toHaveLength(0);
  });
  it("constructs all visual variants and no-ops on identical preferences",()=>{
    const world=createDMRoomWorld(defaultRoomAppearance,true);
    try{
      for(const [environment] of environments){
        world.update({...defaultRoomAppearance,environment});
        expect(meshCount(layer(world,"environment"))).toBeGreaterThan(0);
      }
      for(const [background] of backgrounds){
        world.update({...defaultRoomAppearance,background});
        expect(meshCount(layer(world,"background"))).toBeGreaterThan(0);
      }
      for(const [table] of tables){
        world.update({...defaultRoomAppearance,table});
        expect(meshCount(layer(world,"table"))).toBeGreaterThan(0);
      }
      const before=[...world.scene.children];
      world.update({...defaultRoomAppearance,table:"obsidian"});
      expect(world.scene.children).toEqual(before);
    }finally{world.dispose();}
  });
  it("uses repeatable texture detail instead of external image requests",()=>{
    const randomA=roomRandom(7),randomB=roomRandom(7);
    expect([randomA(),randomA()]).toEqual([randomB(),randomB()]);
    const a=roomSurface("wood",0x986633),b=roomSurface("wood",0x986633);
    try{
      expect(a.map?.image.data).toEqual(b.map?.image.data);
      const data=a.map?.image.data as Uint8Array;
      expect(new Set(data.subarray(0,512)).size).toBeGreaterThan(10);
    }finally{a.map?.dispose();b.map?.dispose();a.dispose();b.dispose();}
  });
});

describe("live fireplace, isolated from game state",()=>{
  it("animates real scene objects with a bounded mobile particle count",()=>{
    const world=createDMRoomWorld(defaultRoomAppearance,true);
    try{
      const study=layer(world,"environment"),rig=study.userData.fireRig;
      const sceneLayers=[...world.scene.children];
      expect(world.hasFire()).toBe(true);
      expect(rig.sparks.geometry.getAttribute("position").count).toBe(6);
      expect(world.animateFire(.1)).toBe(true);
      const first=rig.light.intensity;
      expect(world.animateFire(2.4)).toBe(true);
      expect(rig.light.intensity).not.toBe(first);
      expect(world.scene.children).toEqual(sceneLayers);
      world.update({...defaultRoomAppearance,environment:"stone"});
      expect(world.hasFire()).toBe(false);
      expect(world.animateFire(4)).toBe(false);
      world.update(defaultRoomAppearance);
      expect(world.hasFire()).toBe(true);
    }finally{world.dispose();}
  });
});

describe("room package lighting",()=>{
  it("applies every package in place without rebuilding the environment, table or background",()=>{
    const world=createDMRoomWorld(defaultRoomAppearance,true);
    try{
      const layers=[...world.scene.children];
      const main=world.scene.getObjectByName("room-main") as THREE.DirectionalLight;
      const ambient=world.scene.getObjectByName("room-ambient") as THREE.HemisphereLight;
      for(const theme of ROOM_THEMES){
        world.update(defaultRoomAppearance,theme.light);
        expect(world.scene.children).toEqual(layers);
        expect(main.color.getHexString()).toBe(theme.light.main.color.slice(1).toLowerCase());
        expect(main.position.toArray()).toEqual(theme.light.main.direction);
        expect(main.intensity).toBe(theme.light.main.intensity);
        expect(ambient.color.getHexString()).toBe(theme.light.ambient.color.slice(1).toLowerCase());
        expect(ambient.intensity).toBe(theme.light.ambient.intensity);
        expect(main.castShadow).toBe(theme.light.shadows);
      }
      world.update(defaultRoomAppearance,{...ROOM_THEMES[0].light,shadows:false});
      expect(main.castShadow).toBe(false);
      world.update(defaultRoomAppearance);
      expect(main.castShadow).toBe(true);
      expect(main.intensity).toBe(3);
    }finally{world.dispose();}
  });
});
