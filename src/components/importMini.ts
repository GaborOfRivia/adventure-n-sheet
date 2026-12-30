import type {MapToken} from "./battlemapTokens";
import type {Triangle,Vec} from "./portraitSculpt";
import {paint} from "./miniProjection";

export async function decodeMini(bytes:ArrayBuffer){
  if(bytes.byteLength>12*1024*1024||bytes.byteLength<24)throw Error();
  const header=new DataView(bytes);
  if(header.getUint32(0,true)!==0x46546c67||header.getUint32(4,true)!==2||header.getUint32(8,true)!==bytes.byteLength||header.getUint32(16,true)!==0x4e4f534a)throw Error();
  const json=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,header.getUint32(12,true))));
  if(json.buffers?.length!==1||json.buffers[0].uri!=null||json.images?.some((i:{uri?:string})=>i.uri!=null)||
    json.extensionsRequired?.length||json.nodes?.length>512||json.accessors?.some((a:{count:number})=>a.count>300000||a.count<1||a.sparse))throw Error();
  const [three,{GLTFLoader}]=await Promise.all([import("three"),import("three/examples/jsm/loaders/GLTFLoader.js")]);
  const manager=new three.LoadingManager();
  manager.setURLModifier(()=>{throw Error();});
  const loader=new GLTFLoader(manager);
  // Geometry and solid colours only. Never fetch linked resources.
  loader.register(parser=>{
    for(const material of parser.json.materials??[]){
      const baseColorFactor=material.pbrMetallicRoughness?.baseColorFactor;
      material.pbrMetallicRoughness={baseColorFactor};
      delete material.extensions;
      delete material.normalTexture;
      delete material.occlusionTexture;
      delete material.emissiveTexture;
    }
    return {name:"ans-solid"};
  });
  const {scene}=await loader.parseAsync(bytes,"");
  scene.updateMatrixWorld(true);
  const faces:Triangle[]=[];
  const box=new three.Box3();
  const point=new three.Vector3();
  scene.traverse(obj=>{
    if(!(obj instanceof three.Mesh))return;
    const g=obj.geometry,pos=g.getAttribute("position"),index=g.index,colors=g.getAttribute("color");
    const count=index?.count??pos.count;
    if(count%3||faces.length+count/3>50000)throw Error();
    const vertex=(i:number):Vec=>{
      obj.getVertexPosition(index?index.getX(i):i,point).applyMatrix4(obj.matrixWorld);
      if(!Number.isFinite(point.x+point.y+point.z))throw Error();
      box.expandByPoint(point);
      return [point.x,point.y,point.z];
    };
    for(let i=0;i<count;i+=3){
      const color=new three.Color(obj.material.color??0xaaa090);
      if(colors){const k=index?index.getX(i):i;color.multiply(new three.Color(colors.getX(k),colors.getY(k),colors.getZ(k)));}
      faces.push([vertex(i),vertex(i+1),vertex(i+2),color.getHex()]);
    }
  });
  const center=box.getCenter(point),size=box.getSize(new three.Vector3());
  const scale=Math.min(3.2/size.y,1.96/Math.hypot(size.x,size.z));
  if(!faces.length||!Number.isFinite(scale))throw Error();
  for(const [a,b,c] of faces)for(const v of [a,b,c]){
    v[0]=(v[0]-center.x)*scale;v[1]=(v[1]-box.min.y)*scale;v[2]=(v[2]-center.z)*scale;
  }
  return faces;
}
export async function importMini(file:File):Promise<MapToken>{
  if(file.size>12*1024*1024)throw Error();
  const model=await decodeMini(await file.arrayBuffer());
  const name=file.name.replace(/\.glb$/i,"").slice(0,64)||"Mini";
  async function picture(top:boolean){
    const c=document.createElement("canvas");c.width=288;c.height=top?288:456;
    paint(c,model,0,top);
    const blob=await new Promise<Blob>((ok,no)=>c.toBlob(b=>b?ok(b):no()));
    return {blob,name:name+".png",kind:"image" as const};
  }
  return {glb:file,model,name,id:crypto.randomUUID(),style:"topdown",rotation:0,scale:1,x:0,y:0,top:await picture(true),standee:await picture(false)};
}
