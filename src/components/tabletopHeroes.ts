import {tint,type Triangle,type Vec} from "./portraitSculpt";

export const heroes={bull:"Minótaurosz őrző",raven:"Hollólovag"};
export type Hero={type:keyof typeof heroes;cloth:number;rim:number};
export function defaultHero(type:Hero["type"]):Hero{
  return {type,cloth:type==="bull"?0xab2435:0x344263,rim:type==="bull"?0xc18636:0x9caabf};
}
const {sin,cos,PI}=Math;
const plus=(a:Vec,b:Vec,t=1):Vec=>[a[0]+t*b[0],a[1]+t*b[1],a[2]+t*b[2]];
const cross=(a:Vec,b:Vec):Vec=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=(a:Vec):Vec=>{const n=Math.hypot(...a)||1;return [a[0]/n,a[1]/n,a[2]/n];};

export function heroMesh({type,cloth,rim}:Hero){
  const bull=type==="bull",out:Triangle[]=[];
  const gold=bull?0xe7aa50:0xd9c8a4,bronze=bull?0x996028:0x928067,iron=0x46516a;
  const dark=0x201e2b,hair=0x242233,skin=bull?0x464353:0xe6ae92,red=0xc32036;
  function tri(a:Vec,b:Vec,c:Vec,col:number){
    if(Math.hypot(...cross(plus(b,a,-1),plus(c,a,-1)))>1e-8)out.push([a,b,c,col]);
  }
  function quad(a:Vec,b:Vec,c:Vec,d:Vec,col:number){tri(a,b,c,col);tri(a,c,d,col);}
  function connect(a:Vec[],b:Vec[],col:number){
    for(let i=0;i<a.length;i++){const j=(i+1)%a.length;quad(a[i],a[j],b[j],b[i],col);}
  }
  // Horizontal oval sections, bottom to top. Each has a separate centre for poses.
  function loft(rows:number[][],color:number,n=12){
    let prev:Vec[]=[];
    for(const [x,y,z,w,d=w] of rows){
      const ring=Array.from({length:n},(_,i):Vec=>[x+w*sin(2*PI*i/n),y,z+d*cos(2*PI*i/n)]);
      if(prev.length)connect(prev,ring,color);
      prev=ring;
    }
  }
  function oval(x:number,y:number,z:number,w:number,h:number,d:number,col:number,n=10){
    loft([-1,-.77,-.32,.32,.77,1].map(t=>[x,y+t*h,z,w*Math.sqrt(1-t*t),d*Math.sqrt(1-t*t)]),col,n);
  }
  function sweep(path:Vec[],r:number[],col:number,n=7){
    let prev:Vec[]=[],side:Vec=[0,0,1];
    for(let i=0;i<path.length;i++){
      const tangent=norm(plus(path[Math.min(i+1,path.length-1)],path[Math.max(0,i-1)],-1));
      if(Math.hypot(...cross(tangent,side))<.01)side=[1,0,0];
      const up=norm(cross(tangent,side));side=norm(cross(up,tangent));
      const ring=Array.from({length:n},(_,j)=>plus(plus(path[i],side,r[i]*cos(j*2*PI/n)),up,r[i]*sin(j*2*PI/n)));
      if(i)connect(prev,ring,col);
      prev=ring;
    }
  }
  function rod(a:Vec,b:Vec,w:number,c:number,n=8){
    sweep([a,a,b,b],[0,w,w,0],c,n);
  }
  function line(points:Vec[],w:number,col:number){sweep(points,points.map(()=>w),col,6);}
  function jewel(x:number,y:number,z:number,r:number,c:number){
    loft([[x,y-r*1.35,z,0],[x,y,z,r,r*.65],[x,y+r*1.35,z,0]],c,6);
  }
  // Bevelled plinth with a recessed metal stripe and individual wedge stones.
  loft([[0,0,0,0],[0,0,0,2.1],[0,.055,0,2.18],[0,.25,0,2.13],[0,.32,0,2],[0,.32,0,0]],0x262633,48);
  loft([[0,.105,0,2.175],[0,.16,0,2.16]],rim,48);
  for(let k=0;k<3;k++){
    const count=[5,11,17][k],r=k*.665+.016,R=r+.639;
    for(let j=0;j<count;j++){
      const a=2*PI*(j+.026)/count+k*.32,b=2*PI*(j+.974)/count+k*.32,h=.387+.012*sin(7*j+k);
      const stone=[0x797374,0x645f65,0x827c78,0x555662][(j+2*k)%4];
      const row=(t:number):Vec[]=>[[r*sin(t),h,r*cos(t)],[(R-.038)*sin(t),h,(R-.038)*cos(t)],[R*sin(t),.32,R*cos(t)]];
      for(let m=0;m<3;m++){
        const l=row(a+(b-a)*m/3),q=row(a+(b-a)*(m+1)/3);
        quad(l[0],q[0],q[1],l[1],stone);quad(l[1],q[1],q[2],l[2],tint(stone,.8));
      }
    }
  }
  // Folded, wind-swept cloak.
  function cape(t:number,v:number):Vec{
    const ripple=.095*cos(t*PI*7+v*1.8);
    return [t*(.82+v*.84)-v*v*.68,5.21-4.47*v+v*v*(.16*cos(t*12)+.54*t*t),-.27-v*.97+t*t*(.37+v*.52)+ripple];
  }
  for(let j=0;j<10;j++)for(let i=0;i<40;i++){
    const t=i/20-1,v=j/10;
    quad(cape(t,v),cape(t+.05,v),cape(t+.05,v+.1),cape(t,v+.1),tint(cloth,.72+.18*cos(t*PI*7+v*1.8)));
  }
  for(const s of [-1,1])line(Array.from({length:11},(_,i)=>cape(s,i/10)),.035,bronze);
  line(Array.from({length:41},(_,i)=>cape(i/20-1,1)),.034,gold);
  // Stepped stance, articulated greaves, boots or split hooves.
  for(const s of [-1,1]){
    const x=s*(bull?.58:.51),z=s*(bull?.31:.49);
    sweep([[s*.33,3.54,0],[s*.43,2.95,z*.68],[x,2.15,z+.14],[x,1.9,z+.13]],[.33,.345,.245,.22],bull?skin:dark,10);
    loft([[x,.5,z,.22],[x,.9,z,.19],[x,1.55,z+.07,.275],[x,1.96,z+.11,.235]],bull?bronze:iron);
    for(const y of [.83,1.72,1.88])rod([x,y,z+.08],[x,y+.068,z+.08],y<1?.234:.27,gold,10);
    oval(x,2,z+.32,.264,.31,.16,bronze);
    jewel(x,2,z+.46,.17,gold);
    line([[x,.83,z+.225],[x,1.55,z+.34],[x,1.83,z+.36]],.039,gold);
    if(bull)for(const d of [-1,1])loft([[x+.13*d,.383,z+.11,.128,.34],[x+.123*d,.54,z+.1,.134,.31],[x+.08*d,.74,z,.11,.21]],0x39323a,8);
    else loft([[x,.38,z+.12,.235,.43],[x,.51,z+.12,.24,.43],[x,.72,z,.205,.23]],dark);
  }
  // Tabard, cuirass, belt and gorget.
  const skirt=(a:number,v:number):Vec=>{
    const f=1+.06*sin(12*a+v);
    return [sin(a)*(.65+.47*v)*f,3.56-2.99*v+v*(.1*cos(9*a)+.08*sin(a)),cos(a)*(.5+.51*v)*f];
  };
  for(const [a,b] of [[-.25,.25],[.86,5.42]]){
    const n=Math.ceil((b-a)*9);
    for(let j=0;j<7;j++)for(let i=0;i<n;i++){
      const l=a+(b-a)*i/n,r=a+(b-a)*(i+1)/n;
      quad(skirt(l,j/7),skirt(l,(j+1)/7),skirt(r,(j+1)/7),skirt(r,j/7),tint(cloth,.87+.13*sin(l*12)));
    }
    for(const t of [a,b])line(Array.from({length:8},(_,j)=>skirt(t,j/7)),.044,gold);
  }
  loft([[0,3.24,0,.68,.5],[0,3.68,0,.59,.42],[0,4.04,0,.51,.38],[0,4.65,.02,.71,.49],[0,4.98,0,.79,.43],[0,5.16,0,.4,.32]],bull?cloth:iron,16);
  loft([[0,3.43,0,.684,.51],[0,3.64,0,.65,.477]],bronze,16);
  for(const s of [-1,1]){
    line([[0,3.29,.544],[s*.41,3.54,.424],[s*.63,3.67,.17]],.055,gold);
    line([[0,4.32,.51],[s*.35,4.63,.456],[s*.65,4.79,.29]],.047,gold);
    line([[0,4.87,.5],[s*.41,5.025,.4],[s*.64,5.1,.26]],.062,gold);
    line([[s*.43,3.68,.335],[s*.32,4,.32],[s*.42,4.65,.43]],.024,bronze);
  }
  for(const y of [3.53,4.38,4.94]){jewel(0,y,.525,.14,gold);jewel(0,y,.596,.08,red);}
  loft([[0,5,0,.3],[0,5.55,.05,.255]],skin);
  // Arms and plate pauldrons.
  for(const s of [-1,1]){
    const hand:Vec=s<0?[-1.16,3.18,.49]:[1.11,3.59,.78];
    const elbow:Vec=[s*1.07,4.03,.03];
    sweep([[s*.8,4.96,0],[s*.94,4.54,.02],elbow,hand],[.28,.25,.185,.135],bull?skin:dark,10);
    oval(s*.82,4.98,0,.4,.32,.425,bull?cloth:iron);
    loft([[s*.84,4.81,0,.43,.446],[s*.84,4.89,0,.416,.438]],gold);
    oval(s*.68,5.02,.37,.15,.15,.09,gold);
    jewel(s*.68,5.02,.46,.075,red);
    const along=(t:number)=>plus(elbow,plus(hand,elbow,-1),t);
    sweep([along(.17),along(.29),along(.84)],[.245,.24,.167],bull?bronze:iron,10);
    rod(along(.17),along(.24),.255,gold);
    rod(along(.79),along(.87),.18,gold);
    oval(...hand,.175,.21,.177,dark);
    if(s<0)for(let i=0;i<4;i++)oval(-1.235+i*.057,3.12+i*.048,.61,.087,.055,.067,0x514657,6);
  }
  // Flowing locks behind and in front of the shoulders.
  for(let i=0;i<17;i++){
    const a=1.09+i*.258,s=sin(a),z=cos(a),length=1.22+.43*(1+sin(i*4.76));
    const path:Vec[]=Array.from({length:10},(_,j)=>{
      const t=j/9;
      return [s*(.22+.68*Math.sqrt(t))+.099*sin(t*12+i)-.68*t*t,6.35-t*length,z*(.26+.54*Math.sqrt(t))-.12-.25*t];
    });
    sweep(path,[.07,.145,.16,.17,.164,.145,.12,.099,.063,0],i%3===0?0x373446:hair);
  }
  // Sculpted head and expressive eyes.
  if(bull){
    loft([[0,5.42,.24,.24,.23],[0,5.67,.17,.39,.36],[0,5.97,.1,.54,.445],[0,6.22,.04,.57,.45],[0,6.45,0,.39,.36],[0,6.53,0,0]],skin,16);
    oval(0,5.77,.5,.31,.375,.264,skin);
    oval(0,5.527,.681,.345,.216,.224,0x675058);
    line([[-.23,5.458,.819],[0,5.425,.886],[.23,5.458,.819]],.019,dark);
    for(const s of [-1,1]){
      oval(.168*s,5.57,.866,.068,.054,.03,0x221b24);
      sweep([[s*.4,6.05,0],[s*.694,5.98,.034],[s*.96,6.09,.02]],[.05,.137,0],skin);
      const horn:Vec[]=[[s*.41,6.23,.02],[s*.72,6.23,.045],[s*.99,6.28,.11],[s*1.17,6.45,.17],[s*1.18,6.66,.19],[s*1.04,7.035,.13]];
      sweep(horn,[.205,.18,.148,.118,.074,0],0xe9c384,10);
      for(let j=0;j<3;j++)rod(horn[j],plus(horn[j],plus(horn[j+1],horn[j],-1),.16),[.21,.187,.153][j],bronze,10);
      oval(s*.288,5.973,.477,.155,.103,.071,dark);
      oval(s*.286,5.969,.539,.095,.064,.043,0xf43127);
      oval(s*.27,5.989,.58,.032,.029,.012,0xffcf6d,6);
      sweep([[s*.121,5.986,.55],[s*.325,6.095,.473],[s*.548,6.105,.255]],[.065,.104,.04],0x38313d);
    }
  }else{
    oval(0,5.998,-.072,.609,.657,.493,hair,16);
    loft([[0,5.368,.31,.1,.131],[0,5.53,.195,.305,.315],[0,5.845,.113,.469,.431],[0,6.183,.074,.48,.437],[0,6.38,0,.37,.34],[0,6.48,0,0]],skin,18);
    for(const s of [-1,1]){
      oval(s*.195,5.88,.518,.127,.065,.028,0x251e30);
      oval(s*.19,5.872,.545,.084,.043,.018,0xf5e7d8);
      oval(s*.172,5.877,.561,.044,.047,.015,0x347576);
      oval(s*.17,5.883,.575,.019,.032,.009,0x1d1521,6);
      line([[s*.081,5.994,.55],[s*.248,6.056,.483],[s*.373,6.015,.344]],.027,hair);
      line([[0,6.049,.577],[s*.194,6.176,.53],[s*.43,6.207,.342]],.034,gold);
      sweep([[s*.01,6.46,.21],[s*.293,6.44,.38],[s*.477,6.22,.34],[s*.51,5.83,.29],[s*.474,5.495,.342],[s*.635,5.186,.453],[s*.49,4.86,.505]],[.111,.16,.133,.127,.106,.094,0],hair,9);
    }
    sweep([[0,5.958,.534],[0,5.731,.595],[0,5.709,.536]],[.022,.061,.05],0xd6997a);
    line([[-.108,5.589,.486],[0,5.57,.523],[.108,5.589,.486]],.026,0x8f3749);
    for(const s of [-1,1]){
      oval(s*.157,5.896,.587,.012,.014,.006,0xfff6d5,6);
      jewel(s*.46,5.637,.326,.065,gold);
    }
    jewel(0,6.195,.556,.128,gold);jewel(0,6.195,.63,.079,red);
  }
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const y=4.88+i*.066;
      line([[s*.665,y,.39],[s*.89,y-.033,.42],[s*1.193,y-.072,.201]],.015,bronze);
    }
    for(let i=0;i<4;i++)oval(s*(.154+i*.079),3.49+i*.036,.514-i*.029,.028,.03,.021,gold,6);
  }
  // Weapon axis passes through the left fist.
  const grip:Vec=[-1.16,3.18,.49],axis=norm([-.34,-1,.094]);
  const arm=(t:number)=>plus(grip,axis,t);
  rod(arm(-.56),arm(.59),.075,0x663829);
  for(const t of [-.54,-.27,.25,.5])rod(arm(t),arm(t+.06),.099,gold);
  if(bull){
    rod(arm(.49),arm(1.84),.094,bronze);
    for(let i=0;i<7;i++){
      const n:Vec=[cos(i*PI*2/7),-.34*cos(i*PI*2/7),sin(i*PI*2/7)];
      const a=arm(1.29),b=arm(2.22),p=plus(arm(1.51),n,.361),q=plus(arm(2),n,.29);
      const mid=plus(arm(1.8),cross(n,axis),.16);
      quad(a,p,q,b,gold);tri(p,mid,q,bronze);tri(a,mid,p,bronze);tri(q,mid,b,bronze);
    }
    rod(arm(1.21),arm(1.34),.18,gold);rod(arm(2.075),arm(2.19),.17,gold);
  }else{
    const guard:Vec=[.94,-.32,0];
    const side=(t:number,v:number)=>plus(arm(t),guard,v);
    rod(side(.36,-.39),side(.36,.39),.072,gold);
    for(const s of [-1,1]){
      const root=side(.43,s*.154),tip=side(2.65,s*.07),end=arm(2.936);
      quad(arm(.38),root,tip,end,s<0?0x939fae:0xd9e4eb);
      line([root,tip,end],.016,0xf5dec0);
    }
    jewel(-1.28,2.834,.59,.109,red);
  }
  // A convex kite shield with a raised border and faction-specific heraldry.
  const shield=(x:number,y:number,d=0):Vec=>[1.16+x,y,1.05-.33*x+.14*(1-Math.abs(x))+d];
  const edge=[[0,4.27],[.41,3.98],[.835,3.84],[.79,2.77],[.61,2.13],[0,1.14],[-.61,2.13],[-.79,2.77],[-.835,3.84],[-.41,3.98]];
  const p=(i:number,k:number,z:number)=>shield(edge[i][0]*k,2.93+(edge[i][1]-2.93)*k,z);
  for(let i=0;i<edge.length;i++){
    const j=(i+1)%edge.length;
    tri(shield(0,2.93,.12),p(j,.879,0),p(i,.879,0),bull?0x825026:0x242838);
    quad(p(i,.879,0),p(i,1,.04),p(j,1,.04),p(j,.879,0),gold);
    quad(p(i,1,.04),p(i,1,-.162),p(j,1,-.162),p(j,1,.04),bronze);
    tri(shield(0,2.93,-.175),p(i,1,-.162),p(j,1,-.162),dark);
    oval(...p(i,.946,.05),.042,.042,.04,0xffdb85,6);
  }
  rod([1.11,3.59,.78],shield(0,3.59,-.12),.098,bronze);
  if(bull){
    oval(...shield(0,2.91,.182),.31,.362,.137,gold);
    oval(...shield(0,2.61,.251),.201,.167,.112,bronze);
    for(const s of [-1,1]){
      sweep([shield(.18*s,3.075,.23),shield(.48*s,3.19,.25),shield(.56*s,3.48,.24),shield(.47*s,3.64,.18)],[.108,.087,.037,0],gold);
      jewel(...shield(s*.144,2.953,.327),.058,red);
    }
  }else{
    for(const s of [-1,1])for(let i=0;i<5;i++){
      const y=3.13-i*.177;
      const a=shield(.085*s,y,.191),b=shield((.45-i*.047)*s,y+.205,.199);
      quad(a,b,shield((.623-i*.057)*s,y+.53,.154),shield(.24*s,y-.088,.191),i%2?0xc1ac8e:0xf0dbac);
    }
  }
  for(const s of [-1,1]){
    line([shield(.57*s,3.7,.037),shield(.66*s,3.41,.054),shield(.57*s,2.52,.083),shield(.19*s,1.94,.149)],.018,bronze);
    for(let i=0;i<5;i++)oval(...shield(.72*s,3.72-i*.16,.05),.026,.03,.024,gold,6);
  }
  for(const y of [2.067,3.788])jewel(...shield(0,y,.154),.122,gold);
  jewel(...shield(0,bull?2.08:2.86,.241),.105,red);
  // One base diameter equals one map cell. Studio render coordinates use a 1.84 diameter.
  return out.map(([a,b,c,color])=>{
    const model=(v:Vec):Vec=>[v[0]*.422,v[1]*.422,v[2]*.422];
    return [model(a),model(b),model(c),color];
  });
}
