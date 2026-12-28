import type {Mesh, Object3D, MeshStandardMaterial, Texture} from "three";
import type {Face} from "./battlemapTerrain";

// Static, low-poly assets bundled with the app. No runtime model URLs from map saves.
export async function loadMiniature(path:string) {
  if(!/^\/models\/[a-z0-9_-]+\.(glb|gltf)$/i.test(path)) throw Error("Invalid model path");
  const {GLTFLoader}=await import("three/examples/jsm/loaders/GLTFLoader.js");
  const model=await new GLTFLoader().loadAsync(path);
  try{return await miniatureFaces(model.scene);}
  finally{
    model.scene.traverse(node=>{
      const mesh=node as Mesh;
      if(!mesh.isMesh)return;
      mesh.geometry.dispose();
      for(const m of [mesh.material].flat()){
        for(const value of Object.values(m))if((value as Texture | null)?.isTexture)(value as Texture).dispose();
        m.dispose();
      }
    });
  }
}

// Convert Three's Y-up mesh into a ground-centred, one-cell Z-up footprint.
export async function miniatureFaces(root:Object3D,limit=1200):Promise<Face[]>{
  const {Vector3,Box3}=await import("three");
  const bounds=new Box3(),faces:Face[]=[];
  root.updateMatrixWorld(true);
  root.traverseVisible(node=>{
    const mesh=node as Mesh;
    if(!mesh.isMesh)return;
    const g=mesh.geometry,position=g.getAttribute("position");
    const count=g.index?.count??position?.count??0;
    if(!position||count%3||faces.length+count/3>limit)throw Error("Invalid mesh or triangle budget exceeded");
    const vertex=(i:number)=>{
      const index=g.index?g.index.getX(i):i;
      const p=new Vector3().fromBufferAttribute(position,index).applyMatrix4(mesh.matrixWorld);
      if(![p.x,p.y,p.z].every(Number.isFinite))throw Error("Invalid vertex");
      bounds.expandByPoint(p);
      return {x:p.x,y:p.z,z:p.y};
    };
    for(let i=0;i<count;i+=3){
      const material=(Array.isArray(mesh.material)?
        mesh.material[g.groups.find(group=>i>=group.start&&i<group.start+group.count)?.materialIndex??0]:
        mesh.material) as MeshStandardMaterial;
      faces.push({vertices:[vertex(i),vertex(i+1),vertex(i+2)],color:"#"+(material?.color?.getHexString()??"a89d83")});
    }
  });
  const center=bounds.getCenter(new Vector3()),size=bounds.getSize(new Vector3());
  const span=Math.max(size.x,size.z);
  if(!span||!Number.isFinite(span))throw Error("Missing model footprint");
  for(const face of faces)for(const p of face.vertices){
    p.x=(p.x-center.x)/span;p.y=(p.y-center.z)/span;p.z=(p.z-bounds.min.y)/span;
  }
  return faces;
}
