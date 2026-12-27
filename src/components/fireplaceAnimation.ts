/** Deterministic decorative fire motion; never affects VTT rules or map visibility. */
export const FIREPLACE_FPS={mobile:12.5,desktop:24} as const;
export const FIREPLACE_SPARK_COUNT={mobile:6,desktop:14} as const;
export type FireFrame={flameHeight:number;coreHeight:number;sway:number;light:number;ember:number};
export function fireFrame(seconds:number,index:number):FireFrame{
  const time=Number.isFinite(seconds)?seconds:0;
  const phase=time*(8.4+index*.47)+index*1.71;
  const wobble=Math.sin(phase)*.11+Math.sin(phase*1.97+index)*.055;
  const glow=.88+Math.sin(time*7.7+index*.8)*.075+Math.sin(time*13.9+index*.17)*.045;
  return {flameHeight:1+wobble,coreHeight:.97+wobble*.72,sway:Math.sin(time*3.1+index*2.7)*.035,
    light:Math.max(.65,Math.min(1.25,glow)),ember:.8+Math.sin(time*4.2+index*2.2)*.2};
}
export function sparkPosition(seconds:number,index:number):[number,number,number]{
  const time=Number.isFinite(seconds)?Math.max(0,seconds):0;
  const age=(time*(.54+(index%4)*.06)+(index*.193))%1;
  const drift=Math.sin(index*2.87+age*7.4)*.22;
  return [1.55+drift, .30+age*1.50, -3.49+Math.sin(index*1.7+age*4)*.08];
}
