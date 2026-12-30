import {forms} from "./bonds";
export type Strike={name:string;bonus:number;dice:string;type:string;extra?:string;energy?:string};
const bite=(bonus:number,dice="1",extra?:string,name="Harapás",type="szúró",energy="méreg"):Strike=>({name,bonus,dice,type,extra,energy});
type Profile={ac:number;hp:number;speed:string;scores:number[];notes:string;attacks:Strike[]};
function stat(ac:number,hp:number,speed:string,scores:number[],notes:string,...attacks:Strike[]):Profile{
 return {ac,hp,speed,scores,notes,attacks};
}
const profiles:Profile[]=[
 stat(13,21,"20 · repülés 40",[6,17,13,11,12,14],"Sötétlátás 120 mágikus sötétben is. Hidegellenállás, tűz- és méregimmunitás. Mágiaellenállás, láthatatlanság, alakváltás. Megtévesztés +4, emberismeret +3, lopakodás +5.",bite(5,"1d6+3","2d6","Fullánk")),
 stat(14,10,"15 · repülés 60",[6,15,13,10,12,10],"Vaklátás 10, sötétlátás 60, mágiaellenállás. Észlelés +5, lopakodás +4. Többszörös támadáskor két harapás. Fullánk 5 láb, ÁLL NF 12, kudarcra 2d4+2 méreg és 1 óráig mérgezett. Legalább 5-tel elvétve eszméletlen is sebzésig vagy felrázásig.",bite(4,"1d4+2")),
 stat(13,25,"40",[5,17,10,7,10,10],"Sötétlátás 120. Hideg-, tűz-, villám- és mágiaellenállás, méregimmunitás. Lopakodás +5. Láthatatlanság, alakváltás. Rémítés naponta egyszer 20 láb, BÖL NF 10. Találatra mérgezett a kvázit következő körének kezdetéig.",bite(5,"1d4+3",undefined,"Tépés","vágó")),
 stat(13,13,"30",[10,16,15,6,8,5],"Sötétlátás 60. Zúzó sebzésre sebezhető. Méregre és kimerülésre immunis.",bite(5,"1d6+3",undefined,"Rövidkard"),bite(5,"1d6+3",undefined,"Rövidíj 80/320")),
 stat(12,7,"30 · ásás 10",[7,15,10,3,5,3],"Sötétlátás 60, lopakodás +4. Ellenállás savnak, hidegnek, tűznek, villámnak, mennydörgésnek és mágiának.",bite(4,"1d6+2")),
 stat(13,24,"20 · repülés 40",[6,17,13,15,12,11],"Sötétlátás 60. Arkána +4, vallás +4, lopakodás +5. Mágiaellenállás, nekrotikus, pszichikai és sugárzó ellenállás. Napi két reakcióval 30 lábon belül próbához vagy mentőhöz +2.",bite(5,"1d4+3","2d6","Tépés","vágó","sugárzó")),
 stat(15,10,"10 · repülés 40",[3,18,10,14,13,11],"Észlelés +3, lopakodás +8. Láthatatlanság. Szívlátás 5 láb, KAR NF 10. Az íj találatra elbűvöl a manó következő körének kezdetéig.",bite(6,"1d4+4",undefined,"Tűkard"),bite(6,"1",undefined,"Bűvölő íj 40/160")),
 stat(12,5,"30 · úszás 30",[2,15,11,1,10,3],"Vaklátás 10.",bite(4,"1d4+2","1d6")),
 stat(12,1,"5 · repülés 30",[2,15,8,2,12,4],"Vaklátás 60.",bite(4)),
 stat(12,2,"40 · mászás 40",[3,15,10,3,12,7],"Sötétlátás 60. ÜGY mentő +4, észlelés +3, lopakodás +4. Ügyességből ugrik.",bite(4,"1",undefined,"Karmolás","vágó")),
 stat(11,1,"20 · úszás 20",[1,13,8,1,8,3],"Kétéltű. Sötétlátás 30. Észlelés +1, lopakodás +3.",bite(3)),
 stat(12,2,"10 · repülés 50",[2,14,10,5,13,6],"Észlelés +3. Hangutánzás.",bite(4,"1",undefined,"Csőr")),
 stat(11,1,"5 · repülés 60",[3,13,8,2,12,7],"Sötétlátás 120, észlelés +5, lopakodás +5. Elrepüléskor nincs alkalmi támadás.",bite(3,"1",undefined,"Karmok","vágó")),
 stat(10,1,"20 · mászás 20",[2,11,9,2,10,4],"Sötétlátás 30. Észlelés +2. Szűk réseken is átfér.",bite(2)),
 stat(12,1,"20 · mászás 20",[2,14,8,1,10,2],"Sötétlátás 30. Lopakodás +4. Pókmászás, hálójárás.",bite(4,"1","1d4")),
 stat(12,3,"5 · úszás 30",[4,15,11,3,10,4],"Sötétlátás 30. Észlelés +2, lopakodás +6. Vízlégzés, napi egy tintafelhő.",bite(4,"1",undefined,"Csápok","zúzó")),
 stat(11,3,"20 · úszás 20",[6,11,12,1,8,2],"Kétéltű. Vaklátás 30. Lopakodás +2.",bite(2,"1",undefined,"Olló","zúzó")),
 stat(10,2,"20 · mászás 20",[2,11,10,1,8,3],"Sötétlátás 30. Pókmászás.",bite(2)),
 stat(13,1,"10 · repülés 60",[5,16,8,2,14,6],"Észlelés +6.",bite(5,"1",undefined,"Karmok","vágó")),
 stat(12,1,"5 · úszás 20",[1,12,8,1,10,2],"Észlelés +2, lopakodás +5. Csak vízben lélegzik. Víz alatt alkalmi támadás nélkül úszhat. Nincs támadása."),
 stat(13,1,"30 · mászás 30",[3,16,8,2,12,5],"Sötétlátás 60. Akrobatika +5, észlelés +3, lopakodás +5.",bite(5))
];
export const familiarStat=(name:string):Profile|undefined=>profiles[forms.indexOf(name)];
