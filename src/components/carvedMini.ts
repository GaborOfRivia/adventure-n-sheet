import * as THREE from "three";
import type {RoomTheme} from "./roomThemes";

export type Finish={light:RoomTheme["light"]["main"];low:boolean};

// Keep the loader's geometry, material and textures available for normal views and export.
export function carvedSurface(root:THREE.Object3D){
  const geometries=new Set<THREE.BufferGeometry>();
  const switches:Array<(on:boolean)=>void>=[];
  const materials=new Map<THREE.Material,THREE.MeshStandardMaterial>();
  const originals=new Set<THREE.Material>();
  root.traverse(obj=>{
    if(obj instanceof THREE.Mesh)for(const m of [obj.material].flat())originals.add(m);
  });
  const separate=originals.size>1;
  function paint(src:THREE.Material){
    const cached=materials.get(src);
    if(cached)return cached;
    const m=src instanceof THREE.MeshStandardMaterial?src.clone():new THREE.MeshStandardMaterial({
      color:(src as THREE.MeshBasicMaterial).color,map:(src as THREE.MeshBasicMaterial).map,
      side:src.side,alphaTest:src.alphaTest,transparent:src.transparent,opacity:src.opacity,vertexColors:src.vertexColors
    });
    m.flatShading=true;
    m.normalMap=m.bumpMap=m.metalnessMap=m.roughnessMap=null;
    const metal=separate&&/(sword|blade|weapon|shield|ornament|trim|kard|pajzs|dísz)/i.test(src.name);
    m.metalness=metal ? .42 : 0;
    m.roughness=metal ? .58 : .94;
    if(m instanceof THREE.MeshPhysicalMaterial){m.clearcoat=0;m.transmission=0;m.sheen=0;}
    m.color.multiply(new THREE.Color(1,.964,.91));
    // The pivot normalizes all models to y=0 at the foot. Tint only the bottom lip.
    m.onBeforeCompile=shader=>{
      shader.vertexShader="varying float footY;\n"+shader.vertexShader.replace("#include <project_vertex>",
        "#include <project_vertex>\nfootY=(modelMatrix*vec4(transformed,1.)).y;");
      shader.fragmentShader="varying float footY;\n"+shader.fragmentShader.replace("#include <opaque_fragment>",
        "outgoingLight*=mix(.48,1.,smoothstep(.015,.12,footY));\n#include <opaque_fragment>");
    };
    materials.set(src,m);
    return m;
  }
  root.traverse(obj=>{
    if(!(obj instanceof THREE.Mesh))return;
    const old=obj.material, next=Array.isArray(old)?old.map(paint):paint(old);
    // Sample one paint colour per triangle. Only the display copy is expanded.
    const original:THREE.BufferGeometry=obj.geometry;
    const faces=original.index?original.toNonIndexed():original.clone();
    for(const attr of ["uv","color"]){
      const a=faces.getAttribute(attr);if(!a)continue;
      for(let i=0;i<a.count;i+=3)for(let k=0;k<a.itemSize;k++){
        const avg=(a.getComponent(i,k)+a.getComponent(i+1,k)+a.getComponent(i+2,k))/3;
        for(let j=0;j<3;j++)a.setComponent(i+j,k,avg);
      }
    }
    geometries.add(faces);
    switches.push(on=>{obj.material=on?next:old;obj.geometry=on?faces:original;});
  });
  return {apply(on:boolean){for(const swap of switches)swap(on);},
    dispose(){for(const g of geometries)g.dispose();for(const m of materials.values())m.dispose();}};
}

export function lightRig(key:THREE.DirectionalLight,rim:THREE.DirectionalLight,finish?:Finish){
  key.color.set(finish?.light.color??0xfff5e5);
  const [x,y,z]=finish?.light.direction??[-3,6,5];
  key.position.set(x,y,z);
  key.intensity=finish?2.45*finish.light.intensity:2.4;
  rim.color.set(finish?0xaccfff:0xdce9ff);
  rim.intensity=finish?.low?0:finish ? .86 : 1.6;
  rim.visible=!finish?.low;
}
