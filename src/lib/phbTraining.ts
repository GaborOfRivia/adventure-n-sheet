const martial="Martial weapons",light="Light armor",medium="Medium armor",heavy="Heavy armor",shield="Shields";
const armored=[martial,light,medium,shield];
const additional:Record<string,string[]>={
 alchemist:[light,"Alkimistafelszerelés","Alkimista bombák"],
 barbarian:[martial,shield],bard:[light],cleric:[light,medium,shield],druid:[light,shield],
 captain:armored,fighter:armored,monk:[],paladin:armored,ranger:armored,rogue:[light,"Thieves' Tools"],
 sorcerer:[],warlock:[light],wizard:[],
};
const initial:Record<string,string[]>={
 barbarian:[light,medium],captain:[heavy],fighter:[heavy],paladin:[heavy],
 monk:["Könnyű hadi fegyverek"],rogue:["Könnyű vagy finom hadi fegyverek"],
};
export function classTraining(id:string,first:boolean){
 if(!Object.hasOwn(additional,id))return [];
 return [...additional[id],...(first?["Simple weapons",...(initial[id]??[])]:[])];
}
const labels:Record<string,string>={
 "Simple weapons":"Egyszerű fegyverek","Martial weapons":"Hadi fegyverek",
 "Light armor":"Könnyű páncél","Medium armor":"Közepes páncél","Heavy armor":"Nehéz páncél",
 Shields:"Pajzsok","Thieves' Tools":"Tolvajszerszámok",
};
export const trainingLabel=(id:string)=>labels[id]??id;
