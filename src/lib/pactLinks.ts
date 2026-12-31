import type {Character} from "./character";

export function gaze(c:Character,name:string):Character {
 const target=name.trim().slice(0,80);
 if(!target||!c.prayers?.includes("gaze")||c.turnActionUsage?.bonusAction)return c;
 return {...c,gazeTarget:target,gazeTurns:2,
   turnActionUsage:{action:false,reaction:false,...c.turnActionUsage,bonusAction:true}};
}

export function endGazeTurn(c:Character):Partial<Character>{
 if(!c.gazeTurns)return {};
 return c.gazeTurns===2?{gazeTurns:1}:{gazeTurns:0,gazeTarget:undefined};
}

export function editPage(c:Character,name:string,cha:number,mode:"add"|"erase"|"protect"):Character{
 const names=c.pageNames??[],target=name.trim().slice(0,80);
 if(!target||!c.prayers?.includes("guard")||!c.prayers.includes("tome"))return c;
 if(mode==="add"){
   if(names.length>=Math.max(1,cha)||names.some(n=>n.toLowerCase()===target.toLowerCase()))return c;
   return {...c,pageNames:[...names,target]};
 }
 if(!names.includes(target))return c;
 if(mode==="protect")return c.pageSpent?c:{...c,pageSpent:true};
 if(c.turnActionUsage?.action)return c;
 return {...c,pageNames:names.filter(n=>n!==target),
   turnActionUsage:{bonusAction:false,reaction:false,...c.turnActionUsage,action:true}};
}

export function pactRange(c:Character,spell:{id:string;range:string}){
 const level=c.classLevels.find(row=>row.classId==="warlock")?.level??0;
 if(!level||!c.prayers?.includes("spear:"+spell.id))return spell.range;
 return spell.range.replace(/^(\d+)(?=\s*(?:láb|ft\.?|feet))/i,(raw,n)=>Number(n)>=10?String(Number(n)+30*level):raw);
}
