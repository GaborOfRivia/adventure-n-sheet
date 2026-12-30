import type {Character} from "./character";
import type {RollResult} from "./roller";
import {applySurge,boons,canTame,changes,randomSpells,rangeFor,rowFor,surgeTable,visitors,wildLevel} from "./wildMagic";

export function wildDie(qty:number,sides:number,label:string,log:(result:RollResult)=>void){
  const values:number[]=[];
  const byte=new Uint8Array(1);
  while(values.length<qty){
    crypto.getRandomValues(byte);
    if(byte[0]<256-256%sides)values.push(1+byte[0]%sides);
  }
  const total=values.reduce((a,b)=>a+b,0);
  log({kind:"check",mode:"normal",label,formula:qty+"d"+sides,dice:[{qty,sides,values}],
    critical:false,modifier:0,total,time:Date.now()});
  return total;
}

type Options={
  c:Character;repeat:boolean;forced:boolean;choice:number;max:number;
  slots:{id:string;max:number;level:number}[];
  update:(fn:(prev:Character)=>Character)=>void;
  log:(r:RollResult)=>void;
  ask:(message:string)=>boolean;
  roller?:typeof wildDie;
};
export function resolveWild({c,repeat,forced,choice,max,slots,update,log,ask,roller=wildDie}:Options){
  const level=wildLevel(c);
  if(!level)return;
  const draw=(sides:number,qty=1,label="Vad mágia")=>roller(qty,sides,label,log);
  const tame=!repeat&&canTame(c,choice)&&ask("Megszelídített kitörés · "+rangeFor(choice)+"\n"+surgeTable[choice]+"\nFelhasználod a napi választást?");
  if(!repeat){
    if(forced)update(prev=>({...prev,tidesSpent:false,tidesReady:false}));
    if(!forced&&!tame){
      if(c.wildChecked||!ask("Vad mágiakitörés · Dobsz 1d20-at? Húszasnál kitörés következik."))return;
      update(prev=>({...prev,wildChecked:true}));
      if(draw(20,1,"Vad mágiakitörés · próba")!==20)return;
    }
  }
  let row=choice,selected=0;
  if(tame)update(prev=>({...prev,tamedSpent:true}));
  else {
    selected=draw(100,1,"Vad mágiakitörés");row=rowFor(selected);
    if(level>=14&&ask("Irányított káosz · "+rangeFor(row)+"\n"+surgeTable[row]+"\nDobsz még egyszer a választáshoz?")){
      const second=draw(100,1,"Irányított káosz"),other=rowFor(second);
      if(ask("OK · "+rangeFor(other)+" · "+surgeTable[other]+"\nMégse · "+rangeFor(row)+" · "+surgeTable[row])){row=other;selected=second;}
    }
  }
  if(repeat&&row===0)return;
  let detail="",heal=0,boon=0;
  if(row===1)detail=visitors[draw(4)-1];
  if(row===4)detail=changes[draw(8)-1];
  if(row===14)detail=randomSpells[draw(10)-1];
  if(row===19)detail=draw(4)+" óra";
  if(row===21||row===22)detail=draw(10,row===21?1:4)+" sebzés célpontonként";
  if(row===24){
    boon=draw(6);
    detail=boons[boon-1];
    if(boon<=2){
      const amount=draw(10,2,"Vad mágia · gyógyítás");
      detail+=" · "+amount+" ÉP";
      if(boon===1)heal=amount;
    }
  }
  const note=rangeFor(row)+" · "+surgeTable[row]+" "+detail;
  log({kind:"check",mode:"normal",label:"Vad mágia · "+note,formula:tame?"Választás · "+rangeFor(row):"D100 · "+selected,dice:[],
    critical:false,modifier:0,total:selected||row*4+1,time:Date.now()});
  update(prev=>applySurge(prev,row,note,max,heal,boon,slots));
  return note;
}
