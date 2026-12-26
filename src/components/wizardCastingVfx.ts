import * as THREE from "three";
import { portalWizardMotion } from "@/lib/portalWizardMotion";

type Motion = ReturnType<typeof portalWizardMotion>;

/** A lightweight magical pulse from the animated staff tip; a failed cast never opens the portal. */
export function createWizardCastingVfx() {
  const group = new THREE.Group();
  const segments = 18, count = 36;
  const lineGeometry = new THREE.BufferGeometry();
  const linePosition = new THREE.BufferAttribute(new Float32Array(segments*3),3);
  lineGeometry.setAttribute("position",linePosition);
  const lineMaterial = new THREE.LineBasicMaterial({
    color:0xd9b7ff,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,
  });
  const line = new THREE.Line(lineGeometry,lineMaterial);
  line.frustumCulled=false;group.add(line);
  const dotGeometry = new THREE.BufferGeometry();
  const dotPosition = new THREE.BufferAttribute(new Float32Array(count*3),3);
  dotGeometry.setAttribute("position",dotPosition);
  const dotMaterial = new THREE.PointsMaterial({
    color:0xc9a6ff,size:.068,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,
  });
  const dots = new THREE.Points(dotGeometry,dotMaterial);dots.frustumCulled=false;group.add(dots);
  const rippleGeometry = new THREE.RingGeometry(.14,.155,40);
  const rippleMaterial = new THREE.MeshBasicMaterial({
    color:0xb6a3ff,side:THREE.DoubleSide,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,
  });
  const ripple = new THREE.Mesh(rippleGeometry,rippleMaterial);group.add(ripple);
  const point = new THREE.Vector3();
  const control = new THREE.Vector3();
  const target = new THREE.Vector3(0,1.98,.16);
  function path(start: THREE.Vector3,t: number,jitter: number,seconds: number) {
    const u=1-t;
    point.copy(start).multiplyScalar(u*u).addScaledVector(control,2*u*t).addScaledVector(target,t*t);
    const spread=Math.sin(Math.PI*t)*jitter;
    point.y+=Math.sin(t*21+seconds*15)*spread;
    point.z+=Math.cos(t*28+seconds*11)*spread;
    return point;
  }
  return {
    group,
    update(start: THREE.Vector3,seconds:number,motion:Motion) {
      group.visible=motion.beam>0||motion.impact>0;
      if(!group.visible)return;
      line.visible=motion.beam>0;
      dots.visible=group.visible;
      ripple.visible=motion.impact>0;
      control.copy(start).lerp(target,.5);control.y+=.36;control.z+=.48;
      const front=motion.flight;
      for(let i=0;i<segments;i++){
        const t=Math.max(0,front-.32+(i/(segments-1))*.32);
        const p=path(start,t,.055,seconds);
        linePosition.setXYZ(i,p.x,p.y,p.z);
      }
      linePosition.needsUpdate=true;
      lineMaterial.opacity=motion.beam*.78;
      for(let i=0;i<count;i++){
        if(motion.impact>motion.beam&&i>=count/3){
          const angle=i*2.399963;
          const radius=.12+(1-motion.impact)*.55+(i%5)*.032;
          dotPosition.setXYZ(i,target.x+Math.cos(angle)*radius,target.y+Math.sin(angle)*radius,target.z+.05*Math.sin(i));
        }else{
          const t=Math.max(0,front-(i/count)*.42);
          const p=path(start,t,.085,seconds+i*.13);
          dotPosition.setXYZ(i,p.x+.035*Math.sin(i*2.2),p.y+.035*Math.cos(i*1.7),p.z);
        }
      }
      dotPosition.needsUpdate=true;
      dotMaterial.opacity=Math.max(motion.beam,motion.impact)*.84;
      ripple.position.copy(target);
      ripple.scale.setScalar(1+(1-motion.impact)*2.1);
      rippleMaterial.opacity=motion.impact*.55;
    },
    dispose(){
      group.removeFromParent();lineGeometry.dispose();lineMaterial.dispose();
      dotGeometry.dispose();dotMaterial.dispose();rippleGeometry.dispose();rippleMaterial.dispose();
    },
  };
}
