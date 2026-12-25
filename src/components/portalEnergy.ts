import * as THREE from "three";

/** Mount inside the stone arch, in its local XY plane. */
export function createPortalEnergy(width: number, height: number) {
  const group = new THREE.Group();
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { time: { value: 0 }, activation: { value: 0 } },
    vertexShader: `varying vec2 vUv;
      void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 vUv;
      uniform float time; uniform float activation;
      void main(){
        vec2 p=vUv*2.-1.; float r=length(p);
        float a=atan(p.y,p.x);
        float twist=a*5.-r*19.+time*1.6;
        float wave=sin(twist+sin(r*9.-time)*1.3);
        float filament=pow(.5+.5*sin(twist+sin(a*3.+time*.4)),9.);
        float ring=exp(-pow((r-.86)/.045,2.));
        float ripple=sin(r*25.-time*2.5+wave);
        float energy=smoothstep(-.7,.9,wave*.65+ripple*.35);
        vec3 col=mix(vec3(.12,.22,.95),vec3(.69,.17,1.),energy);
        col+=vec3(.25,.45,.65)*pow(energy,5.);
        col+=vec3(.35,.65,1.4)*filament+vec3(.65,.25,1.2)*ring;
        col*=.6+.4*smoothstep(0.,.65,r);
        float edge=1.-smoothstep(.82,1.,r);
        gl_FragColor=vec4(col,edge*activation*(.65+.35*energy));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const geometry = new THREE.PlaneGeometry(width,height);
  const surface = new THREE.Mesh(geometry,material);
  group.add(surface);
  const blue = new THREE.PointLight(0x526dff,0,9,2);
  const violet = new THREE.PointLight(0xb34fff,0,9,2);
  blue.position.set(-width*.22,0,.65);
  violet.position.set(width*.22,0,.65);
  group.add(blue,violet);
  group.visible=false;
  return {
    group,
    update(seconds: number, progress: number, reducedMotion=false) {
      const amount=THREE.MathUtils.smoothstep(progress,0,1);
      const t=reducedMotion?0:seconds;
      group.visible=amount>0;
      material.uniforms.time.value=t;
      material.uniforms.activation.value=amount;
      blue.intensity=amount*(20+3*Math.sin(t*1.4));
      violet.intensity=amount*(17+3*Math.cos(t*1.1));
    },
    dispose(){group.removeFromParent();geometry.dispose();material.dispose();}
  };
}
