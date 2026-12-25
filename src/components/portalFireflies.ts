import * as THREE from "three";

export function createPortalFireflies(count: number) {
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i=0;i<count;i++) {
    positions[i*3]=(Math.random()-.5)*14;
    positions[i*3+1]=.3+Math.random()*3;
    positions[i*3+2]=(Math.random()-.5)*9;
    seeds[i]=Math.random()*6.283;
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute("position",new THREE.BufferAttribute(positions,3));
  geometry.setAttribute("seed",new THREE.BufferAttribute(seeds,1));
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{time:{value:0},activation:{value:0}},
    vertexShader:`attribute float seed; uniform float time; varying float glow;
      void main(){vec3 p=position;
      p+=vec3(sin(time*.4+seed)*.35,sin(time*.7+seed)*.18,cos(time*.5+seed)*.3);
      glow=.2+.8*pow(.5+.5*sin(time*1.5+seed),3.);
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mv;
      gl_PointSize=clamp(35./max(1.,-mv.z),2.,12.);}`,
    fragmentShader:`uniform float activation; varying float glow;
      void main(){float r=length(gl_PointCoord-.5)*2.;
      float a=exp(-5.*r*r)*(1.-smoothstep(.65,1.,r));
      vec3 c=mix(vec3(1.,.85,.3),vec3(.55,.35,1.),activation);
      gl_FragColor=vec4(c*1.8,a*glow);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`
  });
  const points=new THREE.Points(geometry,material);
  points.frustumCulled=false;
  return {points,update(seconds:number,progress:number,reduced:boolean){
    material.uniforms.time.value=reduced?0:seconds;
    material.uniforms.activation.value=THREE.MathUtils.clamp(progress,0,1);
  },dispose(){points.removeFromParent();geometry.dispose();material.dispose();}};
}
