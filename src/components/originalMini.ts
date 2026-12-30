import {carvedSurface,lightRig,type Finish} from "./carvedMini";
import * as THREE from "three";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";
import {isIncluded,type Source} from "./builtInMinis";
export async function sourceFile(source:Source){
  if(typeof source!=="string")return source;
  if(!isIncluded(source))throw Error("Unknown mini");
  const res=await fetch("/models/original/"+(source==="Myna"?"Myna-v2":"Mivera")+".glb");
  if(!res.ok)throw Error("Missing GLB");
  return res.blob();
}
let renderer:THREE.WebGLRenderer|undefined;
async function load(source:Source){
  const file=await sourceFile(source);
  if(file.size>12*1024*1024)throw Error("Oversized model");
  const bytes=await file.arrayBuffer();
  const header=new DataView(bytes);
  if(header.getUint32(0,true)!==0x46546c67||header.getUint32(8,true)!==file.size)throw Error("Invalid GLB");
  const json=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,header.getUint32(12,true))));
  if(json.buffers?.length!==1||json.buffers[0].uri!=null||json.images?.some((i:{uri?:string})=>i.uri!=null))throw Error("External GLB resources");
  const manager=new THREE.LoadingManager();
  manager.setURLModifier(url=>{if(!url.startsWith("blob:"))throw Error("External URL");return url;});
  const {scene:mesh}=await new GLTFLoader(manager).parseAsync(bytes,"");
  const box=new THREE.Box3().setFromObject(mesh,true);
  const size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
  const scale=Math.min(3.2/size.y,1.96/Math.hypot(size.x,size.z));
  const pivot=new THREE.Group(),base=new THREE.Group();
  base.add(mesh);
  base.position.set(-center.x,-box.min.y,-center.z);
  pivot.add(base);pivot.scale.setScalar(scale);
  const scene=new THREE.Scene();
  const key=new THREE.DirectionalLight(0xfff5e5,2.4);
  key.position.set(-3,6,5);
  const rim=new THREE.DirectionalLight(0xdce9ff,1.6);
  rim.position.set(3,3,-4);
  scene.add(pivot,key,rim,new THREE.HemisphereLight(0xffffff,0xdfd5c9,1.65));
  return {scene,pivot,key,rim,surface:carvedSurface(pivot)};
}
type Asset=Awaited<ReturnType<typeof load>>;
const cache=new Map<Source,Promise<Asset>>();
function dispose({scene,surface}:Asset){
  surface.apply(false);surface.dispose();
  const textures=new Set<THREE.Texture>();
  scene.traverse(obj=>{
    if(!(obj instanceof THREE.Mesh))return;
    obj.geometry.dispose();
    for(const m of [obj.material].flat()){
      for(const value of Object.values(m))if(value instanceof THREE.Texture)textures.add(value);
      m.dispose();
    }
  });
  for(const t of textures){t.dispose();t.image?.close?.();}
}
export async function renderOriginal(source:Source,width:number,yaw:number,tilt:number,finish?:Finish){
  let pending=cache.get(source);
  if(!pending){
    pending=load(source);
    cache.set(source,pending);
    if(cache.size>4){
      const oldest=cache.keys().next().value!;
      const asset=cache.get(oldest)!;
      cache.delete(oldest);
      void asset.then(dispose,()=>{});
    }
  }
  let asset:Asset;
  try{asset=await pending;}catch(e){if(cache.get(source)===pending)cache.delete(source);throw e;}
  if(cache.get(source)!==pending)throw Error("Evicted");
  renderer??=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:false});
  if(renderer.getContext().isContextLost())throw Error("Context lost");
  const height=Math.round(width*1.92);
  if(renderer.domElement.width!==width)renderer.setSize(width,height,false);
  const span=2.5*height/width;
  const camera=new THREE.OrthographicCamera(-1.25,1.25,span*.71,-span*.29,.01,40);
  camera.position.set(0,10*Math.sin(tilt),10*Math.cos(tilt));
  camera.rotation.x=-tilt;
  asset.pivot.rotation.y=yaw;
  asset.surface.apply(!!finish);
  lightRig(asset.key,asset.rim,finish);
  renderer.render(asset.scene,camera);
  const result=renderer.domElement.toDataURL("image/png");
  if(result==="data:,"||renderer.getContext().isContextLost())throw Error("Empty frame");
  return result;
}
