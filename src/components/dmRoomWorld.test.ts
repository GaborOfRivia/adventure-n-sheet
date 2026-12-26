import { describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { createDMRoomWorld, setRoomPreviewVisibility } from "./dmRoomWorld";
import { defaultRoomAppearance, environments, backgrounds, tables } from "./roomAppearanceModel";
import { roomRandom, roomSurface } from "./dmRoomMaterials";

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
      expect(table.getObjectByName("table-preview-props")?.visible).toBe(false);
      setRoomPreviewVisibility(world.scene,true);
      expect(table.getObjectByName("table-preview-props")?.visible).toBe(true);
      world.update({...defaultRoomAppearance,background:"amber"});
      expect(layer(world,"environment")).toBe(study);
      expect(layer(world,"table")).toBe(table);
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
  it("keeps the moving miniature on every table without touching the actual game board",()=>{
    const world=createDMRoomWorld(defaultRoomAppearance,true);
    try{
      const model=world.scene.getObjectByName("table-preview-props")!;
      const figures=model.children.filter(node=>node.name.startsWith("miniature-"));
      expect(figures).toHaveLength(4);
      const initial=figures.map(node=>node.position.clone());
      for(let i=0;i<20;i++)world.animate(.1);
      expect(figures.some((node,i)=>!node.position.equals(initial[i]!))).toBe(true);
      const moved=figures.map(node=>node.position.clone());
      for(const [table] of tables){
        world.update({...defaultRoomAppearance,table,environment:"astral",background:"stars"});
        expect(world.scene.getObjectByName("table-preview-props")).toBe(model);
        expect(model.parent).toBe(layer(world,"table"));
        expect(figures.map(node=>node.position)).toEqual(moved);
      }
      setRoomPreviewVisibility(world.scene,false);world.animate(.2);
      expect(figures.map(node=>node.position)).toEqual(moved);
      const bounds=new THREE.Box3().setFromObject(model);
      expect(bounds.min.y).toBeGreaterThanOrEqual(1.45);
      expect(bounds.max.x).toBeLessThan(2.2);expect(bounds.max.z).toBeLessThan(1.4);
    }finally{world.dispose();}
    const play=createDMRoomWorld(defaultRoomAppearance,true,false);
    try{expect(play.scene.getObjectByName("table-preview-props")).toBeUndefined();}finally{play.dispose();}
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
