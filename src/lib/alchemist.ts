import type {ClassRule} from "@/types/rules";

type Feature=ClassRule["features"][number];
const source="Valda 2024",classId="alchemist";
function feature(level:number,id:string,name:string,description:string,activation:Feature["activation"]="passive",uses?:Feature["uses"]):Feature{
 return {level,id,name,description,activation,uses,effects:[]};
}
const daily={max:"1",recharge:"long"} as const;
const intellect={...daily,max:"@int.mod",minimum:1};
const rest={max:"1",recharge:"short"} as const;
function progression(levels:number[],values:number[]){
 return {classId,values:levels.map((level,i)=>({level,value:String(values[i])}))};
}
export const alchemist:ClassRule={
 id:classId,name:"Alkimista",source,hitDie:8,primaryAbilities:["dex","int"],savingThrows:["dex","int"],
 skillChoices:3,skillOptions:["arcana","history","insight","medicine","nature","perception","sleight-of-hand","survival"],
 features:[
 feature(1,"bombs","Alkimista bombák","Dobás 30/90 lábra, 1d10 + Erő vagy Ügyesség módosító tűzsebzés. Körönként egyszer támadás helyett 5 láb sugarú robbanás 30 lábon belül. Ekkor csak negatív fizikai módosító számít, és hozzáadhatod az Intelligencia módosítódat (legalább +1). Sikeres Ügyesség-mentő felez.","action"),
 feature(2,"prime","Bombafeltöltés","Körönként egyszer találatkor vagy robbanáskor reagensenként +1d10 sebzés és legfeljebb 5 láb többletsugár. A korlát 1, az 5., 9., 13. és 17. szinttől 2, 3, 4 és 5 reagens.","free"),
 feature(5,"improved-bombs","Fejlesztett bombák","Körönként egyszer két alapkockát dobhatsz, a 11. szinttől hármat, a 17. szinttől négyet. A formula a feltöltés d10 kockáit nem módosítja.","free"),
 feature(1,"reagents","Reagensek","Rövid pihenővel egy, hosszúval minden reagens visszatér.","free",{max:"2",recharge:"short",shortRestRecovery:1,scaling:progression(Array.from({length:20},(_,i)=>i+1),Array.from({length:20},(_,i)=>2*i+2))}),
 feature(1,"brewing","Bájitalfőzés","10 perc alatt, akár rövid pihenő közben is főzhetsz. Egyszerre az Intelligencia módosítóddal egyező számú, legalább egy italod lehet. Főzéskor korábbi italaidat a reagenskeretedig visszaválthatod. A saját italaid hatásainak átfedése nem okoz váratlan mellékhatást. Hosszú pihenő végén az italok hatástalanná válnak."),
 ...[4,8,12,16].map((n,i)=>feature(n,"brewing-"+n,"Új bájitalok",["Erősebb gyógyital, láthatatlanság, örök ragasztó és univerzális oldószer.","Hősiesség, dombóriás ereje és kiváló gyógyital.","Repülés, jég- vagy kőóriás ereje és sebezhetetlenség.","Tűzóriás ereje és gyorsaság."][i])),
 {...feature(2,"formulae","Bombaformulák","Körönként egyszer alkalmazhatsz egy formulát támadáskor vagy robbanáskor. Hosszú pihenő után egyet lecserélhetsz. A külön kapott formulák a kereten felül járnak."),scaling:progression([2,4,8,12,16,19],[3,4,5,6,7,8])},
 feature(2,"synthesis","Reagensszintézis","Rövid pihenő végén az alap egyen felül legfeljebb az Intelligencia módosítódnak megfelelő számú további reagenst nyerhetsz vissza (minimum egyet).","free",daily),
 feature(3,"specialty","Alkimista szakterület","A választott szakterület a 3., 6., 10. és 14. szinten ad képességeket."),
 ...[4,8,12,16].map(n=>feature(n,"asi-"+n,"Tulajdonságnövelés","Válassz tulajdonságnövelést vagy egy elérhető adottságot.")),
 {...feature(5,"discoveries","Felfedezések","Alkimistaszint lépésekor egy felfedezésedet lecserélheted. Ugyanazt csak egyszer választhatod."),scaling:progression([5,9,13,17],[1,2,3,4])},
 feature(7,"evasion","Elkerülés","Ha Ügyesség mentő felezné a sebzést, siker esetén semmit, kudarc esetén felet szenvedsz el. Cselekvőképtelenül nem működik."),
 feature(11,"blast-coating","Robbanásálló bevonat","Saját bombáid ellen minden mentőd sikeres, és nem sebződsz tőlük."),
 feature(15,"mixologist","Italmester","Két bájitalt összekeverve egyetlen bónuszakcióval ihatsz meg. Mindkét hatást megkapod mellékhatások nélkül.","bonus"),
 feature(18,"experimentalist","Kísérletező","Hosszú pihenő után tetszőleges számú formulát és egy felfedezést cserélhetsz le."),
 feature(19,"epic-boon","Epikus áldás","Válassz epikus áldást vagy más elérhető adottságot."),
 feature(20,"stone","A bölcsek köve","A kővel kezdeményezéskor hatra növeled a reagenseid számát, ha legfeljebb öt maradt, használat akcióval főzhetsz, és tizedsebességgel öregszel. A megsemmisült kő pótlása alkimistafelszereléssel 7 nap és legalább 1000 arany, egyszerre egy köved lehet."),
 feature(20,"nuclear","Nukleáris bomba","A bölcsek köve megsemmisül. A robbanás sugara 1 mérföld, sebzése 10d10 + 100 erősebzés.","action"),
 ].sort((a,b)=>a.level-b.level),
};
function sub(id:string,name:string,...features:Feature[]){
 return {id,name,classId,source,selectionLevel:3,features};
}
export const alchemistSubclasses=[
 sub("amorist","Szerelembűvölő",
 feature(3,"charmer","Szívtipró","Jártasságot kapsz Megtévesztésben és Meggyőzésben. Mindkét próbához hozzáadod az Intelligencia módosítódat is (legalább +1). Egy reagensért szerelmi bájitalt főzhetsz."),
 feature(3,"pheromone","Feromonbomba","Sebzés helyett találat vagy sikertelen Bölcsesség mentő esetén elbájol a következő köröd kezdetéig vagy sebződésig."),
 feature(6,"magnetic","Magával ragadó egyéniség","A Befolyásolást bónuszakcióként is használhatod. Az ellenséges lényt közömbösként, a közömböset barátságosként kezelheted.","bonus"),
 feature(10,"perfume","Bűvölő parfüm","Az 5 lábon belüli ellenség sikertelen Bölcsesség mentőnél más célpontot választ vagy elveszíti a támadást. Akit megsebzel, egy órára immunis."),
 feature(14,"romance","Alkímiai románc","1–4 reagensért ugyanennyi erősítést választhatsz a feromonbombához. Mindenkit bűvölőnek látó célpont, egyperces bűvölés, immunitás megkerülése vagy 4d8 + Intelligencia módosító méregsebzés, amelyet a sikeres mentő felez és amely nem töri meg a bűvölést.")),
 sub("apothecary","Patikus",
 feature(3,"physician","Orvosi tanulmányok","Bónuszakcióval használhatsz gyógyítókészletet. Jártasságot kapsz Orvoslásban, próbáihoz az Intelligencia módosítódat is hozzáadod (legalább +1)."),
 feature(3,"painkiller","Fájdalomcsillapító bomba","Sebzés helyett az érintetteknek alkimistaszinteddel egyező ideiglenes életerőt ad, reagensenként további 1d10-et.","free",intellect),
 feature(6,"concentrated","Tömény gyógyital","Italaid gyógyítókockáinak legfeljebb felét az ivó maximális értékűre állíthatja."),
 feature(10,"resurrection","Alkímiai feltámasztás","Ha egy legfeljebb 24 órája halott lénynek kiváló vagy legfelsőbb gyógyitalt adsz be, 1 ÉP-vel életre kel.","bonus"),
 feature(14,"miracle-serum","Csodaszérum","Ha valaki az általad főzött bájitalból iszik és visszanyer életerőt, a következő köre kezdetéig előnnyel dob d20-próbákat.")),
 sub("dynamo-engineer","Dinamómérnök",
 feature(3,"spectrum","Spektrumelemző","A Mágia érzékelését varázshely és komponensek nélkül használhatod.","action",rest),
 feature(3,"dynamos","Varázsdinamók","Hosszú pihenő végén minden dinamóba egy előkészített varázslóvarázslatot állítasz be. Rövid pihenő végén a még el nem használt dinamókat átállíthatod más előkészített varázslatra. A varázslási tulajdonságod Intelligencia. A helyek szintje a 3., 7., 13. és 19. szinttől rendre 1, 2, 3 és 4.","free",{...daily,max:"2",scaling:progression([3,4,7,10,16,19],[2,3,4,5,6,7])}),
 feature(6,"arcano","Arkán bomba","Egy feltöltött dinamó elköltésével a sebzés erősebzéssé válik, minden kocka d12, és egy további kockát kapsz."),
 feature(10,"counter","Ellenkisülés","Ha egy látható lény 60 lábon belül rád ható varázslatot mond, egy dinamóért előnyt kapsz a mentőire és ellenállást a sebzésére.","reaction"),
 feature(14,"recycler","Arkán újrahasznosítás","Egy rád ható varázslatot az eredeti szintjén elfoghatsz egy üres dinamóban. Ha kell, ehhez kiüríthetsz egyet.","reaction",rest)),
 sub("mad-bomber","Őrült bombamester",
 feature(3,"blasting","Rombolás","Bombáid dupla sebzést okoznak tárgyaknak és építményeknek."),
 feature(3,"powder","Feketelőporos bomba","A kockák d12-re változnak. A tűzellenállást figyelmen kívül hagyod, az immunitást ellenállásként kezeled.","free",intellect),
 feature(6,"timed","Időzítés","Használat akcióval legfeljebb tíz percnyi késleltetést adhatsz meg körökben. A köröd kezdetén egyszerre robbanó bombák közül lényenként egyet érvényesíthetsz."),
 feature(10,"shield","Robbanáspajzs","Pihenő után válassz ellenállást sav, hideg, tűz, villám vagy mennydörgés ellen. A következő választásig tart."),
 feature(14,"overload","Túltöltés","Ha az alkimistaszinteden megengedett legtöbb reagenst költesz erősítésre, további kettőt azonnal felhasználhatsz ugyanarra a bombára.")),
 sub("mutagenist","Mutagénmester",
 feature(3,"training","Testedzés","Jártasságot kapsz Akrobatikában és Atlétikában."),
 feature(3,"mutagens","Mutagének","Egy percig vagy új mutagénig az Erő, Ügyesség vagy Állóképesség +3-at kap, legfeljebb 23-ig. Erőhöz d8-as természetes fegyver, Ügyességhez +10 láb sebesség, Állóképességhez a módosító növekedése szorozva a szinteddel ideiglenes életerőként jár.","bonus"),
 feature(6,"shared","Megosztott mutagén","Egy reagensért 5 lábon belüli szövetségesnek adhatsz mutagént. Újat az előző hatás lejárta után adhatsz.","bonus"),
 feature(10,"advanced","Fejlett mutáció","Saját mutagéned mellé válassz rugalmasságot (+5 láb elérés, előny a megragadás és a helyhez kötöttség elkerülésére vagy megszüntetésére tett próbákra és mentőkre), falmászást vagy két további kart. A karok nem adnak extra akciót."),
 feature(14,"blood","Mutáns vér","Erő, Ügyesség vagy Állóképesség +2, maximuma 22, mutagénnel 25. Hosszú pihenő után másik tulajdonságot választhatsz.")),
 sub("ooze-rancher","Nyálkatenyésztő",
 feature(3,"slime","Nyálkabomba","A Sav formulát a kereteden felül ismered. Ha már ismerted, válassz helyette másikat. Találatra vagy elrontott mentőre a savbomba a sebességet is felezi, és tiltja a rohanást, visszavonulást és kitérést a következő köröd kezdetéig."),
 feature(3,"resilience","Nyálkák barátja","Savellenállást kapsz. A téged támadó nyálka sikertelen Bölcsesség mentőnél elvét, sikernél 24 órára immunis e hatásra."),
 feature(6,"bottled","Palackozott nyálkák","Egy italhelyet foglal. Két reagensből szürke nyálkát palackozhatsz a következő hosszú pihenőig. Támadása az Intelligencia módosítódat és jártassági bónuszodat, mentői az alkimista NF-edet használják."),
 feature(10,"sacrifice","Önfeláldozó nyálka","Az ellened irányuló támadást egy 5 lábon belüli szövetséges nyálkára irányíthatod. Két reagensért akció nélkül visszanyersz egy használatot.","reaction",intellect),
 feature(14,"elemental","Elemi nyálkák","Palackozáskor válassz savat, hideget, tüzet, villámot, mérget vagy mennydörgést. A nyálka erre immunis és a sebzés felét visszagyógyulja.")),
 sub("venomsmith","Méregkovács",
 feature(3,"poisoner","Mérgek alkímiája","Ingyen megkapod a mérgek alkímiája felfedezést az 5. szint feltétele nélkül. Nem cserélhető le."),
 feature(3,"laughing","Kacagógázbomba","Extra formulaként jár, ha már ismered, válassz másikat. Kockái d10-esek. Természetes 1-es mentőnél a célpont elesik, sebessége a következő köröd kezdetéig nulla."),
 feature(6,"assassin","Alkimista orgyilkos","Bónuszakcióval egy érintésre vagy sérülésre ható mérget kenhetsz a gyűrűdre. Egy későbbi körben bónuszakcióval 5 lábon belül 1 szúrósebzést okozhatsz és alkalmazhatod a mérget. Elrejtéséhez és használatához előnyt kapsz a Kézügyesség és Lopakodás próbákra.","bonus"),
 feature(10,"mithridatism","Méregvédettség","Immunis vagy méregsebzésre és a mérgezett állapotra. Aki iszik a bájitalodból, a méregellenállás italának hatását is megkapja."),
 feature(14,"recompense","Mérgező megtorlás","Ha 5 lábon belülről támadással eltalálnak, a támadó sikertelen Állóképesség mentő esetén egy percig mérgezett. Körei elején 2d10 méregsebzést szenved, a végén új mentőt dobhat.","reaction")),
 sub("xenoalchemist","Xenoalkimista",
 feature(3,"xenobiology","Xenobiológia","Válassz jártasságot Mágiaismeretben, Természetismeretben vagy Orvoslásban. Szörnyek kutatására és azonosítására előnyt kapsz."),
 feature(3,"scientist","Őrült tudós","Két közönséges vagy nem közönséges szörnybeültetést kapsz. Nem kell felépülési idő vagy Életerőkocka. A módosított pusztakezes támadásokhoz és sebzéshez Intelligenciát, a mentőkhöz az alkimista NF-et használhatod."),
 feature(3,"sleep","Altatóbomba","Sebzés helyett találat vagy sikertelen Bölcsesség mentő után a célpont a következő köre végéig cselekvőképtelen. Akkor újabb sikertelen mentővel egy percre eszméletlen lesz. Sikeres mentő után 24 órára immunis.","free",intellect),
 feature(6,"surgical","Példány vizsgálata","Tanulmányozáskor megtudod a lény típusát. NF 15 Intelligencia próbával megismerheted a páncélosztályát, immunitásait, ellenállásait vagy sebesültségét. Azonos fajtán pihenésenként egyszer próbálhatod.","bonus"),
 feature(10,"organs","Nekromantikus szervek","Ha 0 életerőre csökkennél, de nem halsz meg azonnal, életerőd helyette az alkimistaszinted kétszerese lehet.","free",daily),
 feature(14,"alive","Életre kelt!","Nyolc óra munkával, akár hosszú pihenő alatt alkímiai gólemet hozhatsz létre három humanoid holttestből. Új gólem készítésekor az előző elpusztul.")),
];
