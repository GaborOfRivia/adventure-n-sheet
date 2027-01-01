import type {Character} from "./character";
import type {SpellRule} from "@/types/rules";
import {isWizardSpell} from "./eldritch-knight-spellbook";

type Cell={id:string;spent:boolean;captured?:number;editable:boolean};
export type DynamoState={prepared:string[];cells:Cell[];swap:boolean;counter:boolean};
export const dynamoKey="dynamo-engineer.dynamos";
const analyzer="dynamo-engineer.spectrum",recycler="dynamo-engineer.recycler";
export function engineer(c:Character){
 const n=c.classLevels.find(x=>x.classId==="alchemist")?.level??0;
 return n>=3&&c.subclasses?.alchemist==="dynamo-engineer"?n:0;
}
export function limits(n:number){
 return {prepared:[0,0,0,3,4,4,4,5,6,6,7,8,8,9,10,10,11,11,11,12,13][n]??0,
 count:[3,3,4,7,10,16,19].filter(x=>n>=x).length,rank:[3,7,13,19].filter(x=>n>=x).length};
}
export function loadDynamo(n:number,raw?:DynamoState,old?:number,spells?:SpellRule[]):DynamoState|undefined{
 if(n<3)return;
 const {prepared:cap,count,rank}=limits(n);
 const prepared=Array.isArray(raw?.prepared)?[...new Set(raw.prepared.filter(id=>typeof id==="string"&&(!spells||spells.some(s=>s.id===id&&s.level>0&&s.level<=rank&&isWizardSpell(s)))))].slice(0,cap):[];
 const cells=Array.from({length:count},(_,i):Cell=>{
  const cell=raw?.cells?.[i];
  const spent=cell?cell.spent===true:!raw&&old!==undefined&&i>=old;
  const captured=cell?.captured;
  if(n>=14&&captured!==undefined&&Number.isInteger(captured)&&captured>=0&&captured<=9&&typeof cell?.id==="string"&&(!spells||spells.some(s=>s.id===cell.id&&(s.level===0?captured===0:captured>=s.level))))
   return {id:cell.id,captured,spent,editable:cell.editable===true};
  const id=cell&&prepared.includes(cell.id)?cell.id:"";
  return {id,spent,editable:!id||cell?.editable===true};
 });
 return {prepared,cells,swap:raw?.swap===true,counter:n>=10&&raw?.counter===true};
}
export const bank=(c:Character)=>loadDynamo(engineer(c),c.dynamo,c.resources?.featureUses?.[dynamoKey]);
export function restBank(c:Character,long:boolean){
 const b=bank(c);
 if(!b)return;
 return {...b,counter:false,cells:b.cells.map(x=>long?{id:x.captured===undefined?x.id:"",spent:false,editable:true}:{...x,editable:!x.spent})};
}
function write(c:Character,b:DynamoState,extra:Record<string,number>={}):Character{
 return {...c,dynamo:b,resources:{...c.resources,featureUses:{...c.resources?.featureUses,[dynamoKey]:b.cells.filter(x=>!x.spent).length,...extra}}};
}
export function prepareDynamo(c:Character,s:SpellRule,replace?:string):Character{
 const b=bank(c),l=limits(engineer(c));
 if(!b||!isWizardSpell(s)||s.level<1||s.level>l.rank||b.prepared.includes(s.id))return c;
 if(replace){
  if(!b.swap||!b.prepared.includes(replace))return c;
  b.prepared=b.prepared.filter(id=>id!==replace);
  b.cells=b.cells.map(x=>x.id===replace&&x.captured===undefined?{...x,id:"",editable:true}:x);
  b.swap=false;
 }else if(b.prepared.length>=l.prepared)return c;
 b.prepared.push(s.id);
 return write(c,b);
}
export function configure(c:Character,i:number,id:string):Character{
 const b=bank(c),cell=b?.cells[i];
 if(!b||!cell?.editable||cell.spent||!b.prepared.includes(id))return c;
 b.cells[i]={id,spent:false,editable:false};
 return write(c,b);
}
export function expend(c:Character,i:number):Character{
 const b=bank(c),cell=b?.cells[i];
 if(!b||!cell||cell.spent)return c;
 cell.spent=true;
 return write(c,b);
}
export function castRank(c:Character,i:number,id:string){
 const b=bank(c);
 if(!b)return;
 if(i===-1)return id==="detect-magic"&&(c.resources?.featureUses?.[analyzer]??1)>0?1:undefined;
 const cell=b.cells[i];
 if(cell&&!cell.spent&&id&&cell.id===id)return cell.captured??limits(engineer(c)).rank;
}
export function castDynamo(c:Character,i:number,id:string):Character{
 if(castRank(c,i,id)===undefined)return c;
 return i===-1?write(c,bank(c)!,{[analyzer]:0}):expend(c,i);
}
function react(c:Character):Character{
 return {...c,turnActionUsage:{action:false,bonusAction:false,...c.turnActionUsage,reaction:true}};
}
export function discharge(c:Character,i:number):Character{
 if(engineer(c)<10||c.turnActionUsage?.reaction)return c;
 const next=expend(c,i);
 if(next===c)return c;
 return react({...next,dynamo:{...next.dynamo!,counter:true}});
}
export function recycle(c:Character,i:number,s:SpellRule,rank:number):Character{
 const b=bank(c);
 if(!b||engineer(c)<14||c.turnActionUsage?.reaction||!b.cells[i]||!(c.resources?.featureUses?.[recycler]??1)||
 !Number.isInteger(rank)||rank<s.level||rank>9||(!s.level&&rank!==0)||(!b.cells[i].spent&&b.cells.some(x=>x.spent)))return c;
 b.cells[i]={id:s.id,spent:false,captured:rank,editable:false};
 return react(write(c,b,{[recycler]:0}));
}
