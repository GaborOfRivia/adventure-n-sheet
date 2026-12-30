import type {Finish} from "./carvedMini";
import {tint,type Triangle,type Vec} from "./portraitSculpt";

// Depth-buffered projection also works in a browser without a WebGL context.
export function raster(faces:Triangle[],width:number,height:number,yaw:number,top=false,tableTilt?:number,finish?:Finish){
  const pixels=new Uint8ClampedArray(width*height*4);
  const depth=new Float32Array(width*height).fill(-Infinity);
  const scale=tableTilt!==undefined?width/2.5:top?width/2.09:Math.min(height/3.91,width/2.52);
  const a=Math.cos(yaw),b=Math.sin(yaw),tilt=tableTilt??(top?Math.PI/2:.2);
  const c=Math.cos(tilt),s=Math.sin(tilt);
  const project=([x,y,z]:Vec):Vec=>{
    const f=z*a-x*b;
    return [width/2+(x*a+z*b)*scale,tableTilt===undefined?height/2-((y-1.6)*c-f*s)*scale:height*.71-(y*c-f*s)*scale,f*c+y*s];
  };
  const [lx,ly,lz]=finish?.light.direction??[0,1,0];
  const len=Math.hypot(lx,ly,lz)||1;
  for(const [v0,v1,v2,color] of faces){
    const [x,y,z]=project(v0),[x1,y1,z1]=project(v1),[x2,y2,z2]=project(v2);
    const dx=x1-x,dy=y1-y,ex=x2-x,ey=y2-y,det=dx*ey-dy*ex;
    if(Math.abs(det)<1e-7)continue;
    const nx=(dy*(z2-z)-ey*(z1-z))*scale/det,ny=(ex*(z1-z)-dx*(z2-z))*scale/det;
    const light=.68+.48*Math.max(0,(.72-.43*nx-.55*ny)/Math.hypot(nx,ny,1));
    const norm=Math.hypot(nx,ny,1);
    const key=Math.max(0,(lx*nx-ly*ny+lz)/(len*norm));
    const rim=finish?.low?0:Math.max(0,(3*nx-3*ny-4)/(6*norm));
    const lip=v0[1]+v1[1]+v2[1]<.3 ? .54 : 1;
    const col=tint(color,finish?(.63+.55*key+.18*rim)*lip:light);
    const x0=Math.max(0,Math.floor(Math.min(x,x1,x2))),endX=Math.min(width-1,Math.ceil(Math.max(x,x1,x2)));
    const y0=Math.max(0,Math.floor(Math.min(y,y1,y2))),endY=Math.min(height-1,Math.ceil(Math.max(y,y1,y2)));
    for(let j=y0;j<=endY;j++)for(let i=x0;i<=endX;i++){
      const u=((i+.5-x)*ey-(j+.5-y)*ex)/det,v=(dx*(j+.5-y)-dy*(i+.5-x))/det;
      if(u< -1e-6||v< -1e-6||u+v>1.000001)continue;
      const d=z+u*(z1-z)+v*(z2-z),k=j*width+i;
      if(d<=depth[k])continue;
      depth[k]=d;pixels[k*4]=col>>16;pixels[k*4+1]=(col>>8)&255;pixels[k*4+2]=col&255;pixels[k*4+3]=255;
    }
  }
  return pixels;
}

export function paint(canvas:HTMLCanvasElement,faces:Triangle[],yaw:number,top=false,tableTilt?:number,finish?:Finish){
  const ctx=canvas.getContext("2d");
  if(!ctx)throw Error("Canvas unavailable");
  const frame=ctx.createImageData(canvas.width,canvas.height);
  frame.data.set(raster(faces,canvas.width,canvas.height,yaw,top,tableTilt,finish));
  ctx.putImageData(frame,0,0);
  return frame.data.some((value,index)=>index%4===3&&value!==0);
}

export async function exportModel(faces:Triangle[]){
  const [three,{GLTFExporter}]=await Promise.all([import("three"),import("three/examples/jsm/exporters/GLTFExporter.js")]);
  const geometry=new three.BufferGeometry();
  const positions:number[]=[],colors:number[]=[];
  for(const [a,b,c,color] of faces){
    const rgb=new three.Color(color).toArray();
    positions.push(...a,...b,...c);colors.push(...rgb,...rgb,...rgb);
  }
  geometry.setAttribute("position",new three.Float32BufferAttribute(positions,3));
  geometry.setAttribute("color",new three.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const material=new three.MeshStandardMaterial({vertexColors:true,side:three.DoubleSide,roughness:.82});
  try{
    const bytes=await new GLTFExporter().parseAsync(new three.Mesh(geometry,material),{binary:true});
    if(!(bytes instanceof ArrayBuffer))throw Error("GLB export failed");
    return new Blob([bytes],{type:"model/gltf-binary"});
  }finally{geometry.dispose();material.dispose();}
}
