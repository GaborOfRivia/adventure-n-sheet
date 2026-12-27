import type { Dimensions, MapCamera, View } from "./battlemapMath";

/** A viewport-sized framebuffer, never a native-size composited map surface. */
export function rasterBufferSize(viewport: Dimensions, pixelRatio: number): Dimensions {
  const ratio = Math.min(2, pixelRatio || 1, 4096 / Math.max(1, viewport.width, viewport.height));
  return { width: Math.max(1, Math.round(viewport.width * ratio)), height: Math.max(1, Math.round(viewport.height * ratio)) };
}

// The homogeneous coordinates are exactly those in projectMapPoint. Keeping
// the perspective denominator in clip.w also corrects the texture interpolation.
const vertexSource = `
attribute vec2 a_uv;
uniform vec2 u_size, u_center, u_viewport;
uniform float u_scale, u_yaw, u_tilt;
varying vec2 v_uv;
void main() {
  vec2 p = (a_uv - .5) * u_size;
  float c = cos(u_yaw), s = sin(u_yaw);
  vec2 r = vec2(c*p.x-s*p.y, s*p.x+c*p.y);
  float w = 1.0 - r.y * sin(u_tilt) / (2.0 * max(u_size.x,u_size.y));
  vec2 centered = u_center * w + vec2(r.x, r.y*cos(u_tilt))*u_scale;
  gl_Position = vec4(2.0*centered.x/u_viewport.x-w, w-2.0*centered.y/u_viewport.y, 0.0, w);
  v_uv = a_uv;
}`;
const fragmentSource = `
precision mediump float;
uniform sampler2D u_map;
varying vec2 v_uv;
void main() { gl_FragColor = texture2D(u_map, v_uv); }
`;

export function createMapRaster(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", {alpha:true, antialias:true, premultipliedAlpha:false, powerPreference:"low-power"});
  if (!gl) return null;
  const shader=(type:number, source:string)=>{
    const sh=gl.createShader(type);
    if(!sh)throw new Error("Map shader allocation failed");
    gl.shaderSource(sh,source);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){gl.deleteShader(sh);throw new Error("Map shader compilation failed");}
    return sh;
  };
  const vertex=shader(gl.VERTEX_SHADER,vertexSource),fragment=shader(gl.FRAGMENT_SHADER,fragmentSource);
  const program=gl.createProgram(),buffer=gl.createBuffer(),texture=gl.createTexture();
  if(!program||!buffer||!texture)throw new Error("Map renderer allocation failed");
  gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);
  gl.deleteShader(vertex);gl.deleteShader(fragment);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error("Map program link failed");
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
  const uv=gl.getAttribLocation(program,"a_uv");
  gl.enableVertexAttribArray(uv);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  const uniform=(key:string)=>gl.getUniformLocation(program,"u_"+key);
  const uniforms={size:uniform("size"),center:uniform("center"),viewport:uniform("viewport"),scale:uniform("scale"),yaw:uniform("yaw"),tilt:uniform("tilt")};
  const limit=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),window.matchMedia("(pointer: coarse)").matches?4096:8192);
  let resized: HTMLCanvasElement | null=null, uploaded=false,textureWidth=0,textureHeight=0;
  return {
    upload(source: HTMLImageElement | HTMLVideoElement, size: Dimensions) {
      let pixels: TexImageSource=source;
      if(Math.max(size.width,size.height)>limit){
        resized??=document.createElement("canvas");
        const scale=limit/Math.max(size.width,size.height);
        const width=Math.max(1,Math.round(size.width*scale)),height=Math.max(1,Math.round(size.height*scale));
        if(resized.width!==width||resized.height!==height){resized.width=width;resized.height=height;}
        const ctx=resized.getContext("2d");if(!ctx)throw new Error("Map resize failed");
        ctx.drawImage(source,0,0,resized.width,resized.height);pixels=resized;
      }
      const width=pixels===source?size.width:resized!.width,height=pixels===source?size.height:resized!.height;
      if(uploaded&&width===textureWidth&&height===textureHeight)gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
      else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
      textureWidth=width;textureHeight=height;
      if(gl.getError()!==gl.NO_ERROR)throw new Error("Map texture upload failed");
      uploaded=true;
    },
    draw(size: Dimensions, viewport: Dimensions, view: View, camera: MapCamera) {
      if(!uploaded||viewport.width<=0||viewport.height<=0)return false;
      const bufferSize=rasterBufferSize(viewport,window.devicePixelRatio);
      if(canvas.width!==bufferSize.width||canvas.height!==bufferSize.height){canvas.width=bufferSize.width;canvas.height=bufferSize.height;}
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uniforms.size,size.width,size.height);
      gl.uniform2f(uniforms.center,view.x+size.width*view.scale/2,view.y+size.height*view.scale/2);
      gl.uniform2f(uniforms.viewport,viewport.width,viewport.height);
      gl.uniform1f(uniforms.scale,view.scale);
      gl.uniform1f(uniforms.yaw,camera.mode==="tilted"?camera.yaw*Math.PI/180:0);
      gl.uniform1f(uniforms.tilt,camera.mode==="tilted"?camera.tilt*Math.PI/180:0);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      return !gl.isContextLost()&&gl.getError()===gl.NO_ERROR;
    },
    dispose(){gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.getExtension("WEBGL_lose_context")?.loseContext();},
  };
}
