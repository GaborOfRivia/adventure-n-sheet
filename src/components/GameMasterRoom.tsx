import { useEffect, useRef, useState, type RefObject } from "react";
import { LogOut, BookOpen, Map, LibraryBig, Gem, ScrollText, Sparkles, X, HelpCircle, Users } from "lucide-react";
import { SharedMap } from "./SharedMap";
import type { Campaign } from "@/lib/campaignClient";
import { BattlemapWorkspace } from "./BattlemapWorkspace";
import { CampaignPanel } from "./CampaignPanel";
import { InteractiveRoomScene } from "./InteractiveRoomScene";
import type { RoomAction } from "./roomInteractionModel";
import "./InteractiveRoom.css";
import { defaultRoomAppearance } from "./roomAppearanceModel";

const tools = [
  { id: "campaign", label: "Kampányjegyzetek", icon: BookOpen, hint: "Jegyezd fel a helyszíneket, szereplőket és a történet alakulását." },
  { id: "rules", label: "Könyvespolc", icon: LibraryBig, hint: "Szörnyekkel, szabályokkal és hivatkozásokkal kapcsolatos saját jegyzetek." },
  { id: "loot", label: "Kincsesláda", icon: Gem, hint: "A felhasználható tárgyak, jutalmak és zsákmány saját listája." },
  { id: "journal", label: "Napló", icon: ScrollText, hint: "Játékmesteri emlékeztető és játékülés-jegyzetek." },
  { id: "encounter", label: "Találkozástervező", icon: Map, hint: "Tervezd meg a következő jelenet helyszínét, szereplőit és céljait." },
] as const;
type Tool = typeof tools[number]["id"];
const storageKey = (id: Tool) => "ans.dm." + id;

export function GameMasterRoom({ heading, onBack, onOpenCharacter }: { heading: RefObject<HTMLHeadingElement | null>; onBack: () => void; onOpenCharacter: () => void }) {
  const [activeCampaign,setActiveCampaign]=useState<Campaign|undefined>(undefined);
  const [showMap,setShowMap] = useState<"map"|"effects"|null>(null);
  const [panel,setPanel]=useState<"dm"|"help"|"campaigns"|null>(null);
  const panelHeading=useRef<HTMLHeadingElement>(null);
  const [active, setActive] = useState<Tool>("campaign");
  const [notes, setNotes] = useState<Record<Tool,string>>({ campaign: "",rules:"",loot:"",journal:"",encounter: "" });
  const [notice, setNotice] = useState("");
  // The approved room is the only active appearance for now. Keep legacy
  // saved presets intact so restoring customization later won't erase choices.
  useEffect(() => {
    try { setNotes(Object.fromEntries(tools.map(t=>[t.id,localStorage.getItem(storageKey(t.id))??""])) as Record<Tool,string>); }
    catch { setNotice("A helyi mentés nem érhető el ezen az eszközön."); }
  }, []);
  useEffect(() => { if (!showMap) heading.current?.focus(); }, [showMap, heading]);
  useEffect(()=>{if(!panel)return;panelHeading.current?.focus();const handle=(event:KeyboardEvent)=>{if(event.key==="Escape")setPanel(null);};document.addEventListener("keydown",handle);return ()=>document.removeEventListener("keydown",handle);},[panel]);
  const selected = tools.find(t => t.id === active)!;
  function edit(value: string) {
    setNotes(previous => ({ ...previous, [active]: value }));
    try { localStorage.setItem(storageKey(active), value); setNotice("Mentve ezen az eszközön."); }
    catch { setNotice("A jegyzet nem menthető ezen az eszközön."); }
  }
  function actOnRoom(action:RoomAction){
    if(action==="map"){setPanel(null);setShowMap("map");}
    else if(action==="dm")setPanel("dm");
    else onOpenCharacter();
  }
  if(showMap&&activeCampaign?.role==="player")return <SharedMap campaign={activeCampaign} onBack={()=>{setShowMap(null);setActiveCampaign(undefined);setPanel("campaigns");}}/>;
  if (showMap) return <BattlemapWorkspace {...(showMap==="effects"?{initialTool:"effects" as const}:{})} campaign={activeCampaign} onBack={()=>{setShowMap(null);if(activeCampaign){setActiveCampaign(undefined);setPanel("campaigns");}}} roomAppearance={defaultRoomAppearance} />;
  return <section className="ans-dm-hall ans-immersive-room" aria-label="Játékmester szobája">
    <div className="ans-room-atmosphere" aria-hidden="true"/>
    <div className="ans-room-frame"><InteractiveRoomScene appearance={defaultRoomAppearance} onAction={actOnRoom}/></div>
    <header className="ans-room-topbar">
      <button className="ans-room-edge ans-role-return" type="button" title="Kijelentkezés" aria-label="Kijelentkezés" onClick={onBack}><LogOut size={21} aria-hidden="true"/></button>
      <h1 ref={heading} tabIndex={-1}>Játékmester szobája</h1>
    </header>
    <button className="ans-room-edge ans-room-help" type="button" title="A szoba használata" aria-label="A szoba használata" aria-expanded={panel==="help"} onClick={()=>setPanel(p=>p==="help"?null:"help")}><HelpCircle size={21} aria-hidden="true"/></button>
    {panel&&<aside className="ans-room-drawer" role="dialog" aria-labelledby="ans-room-panel-title">
      <header><h2 id="ans-room-panel-title" ref={panelHeading} tabIndex={-1}>{panel==="dm"?"Játékmesteri eszközök":panel==="campaigns"?"Kampányok":"A szoba használata"}</h2><button className="ans-room-edge" type="button" aria-label="Panel bezárása" onClick={()=>{setPanel(null);heading.current?.focus();}}><X size={20} aria-hidden="true"/></button></header>
      {panel==="dm"&&<>
        <nav className="ans-room-drawer-tools" aria-label="Játékmester eszközei">
          {tools.map(({id,label,icon:Icon})=><button key={id} type="button" aria-pressed={id===active} onClick={()=>{setActive(id);setNotice("");}}><Icon size={20} aria-hidden="true"/><span>{label}</span></button>)}
          <button type="button" onClick={()=>setPanel("campaigns")}><Users size={20} aria-hidden="true"/><span>Kampányok</span></button>
          <button type="button" onClick={()=>{setPanel(null);setShowMap("effects");}}><Sparkles size={20} aria-hidden="true"/><span>Effektek</span></button>
        </nav>
        <label htmlFor="ans-dm-notes">{selected.label}</label>
        <textarea id="ans-dm-notes" value={notes[active]} onChange={event=>edit(event.target.value)} placeholder={selected.hint} rows={7}/>
        <p className="ans-dm-status" role="status">{notice||"A jegyzetek ezen az eszközön tárolódnak."}</p>
      </>}
      {panel==="campaigns"&&<CampaignPanel onBack={()=>setPanel("dm")} onOpenTable={campaign=>{setActiveCampaign(campaign);setPanel(null);setShowMap("map");}}/>}
      {panel==="help"&&<div className="ans-room-help-list"><p><strong>Székek</strong> – karakterlap és játékosfunkciók.</p><p><strong>Játékmesteri paraván</strong> – DM eszközök.</p><p><strong>Élő makett</strong> – a VTT megnyitása.</p><p>Az egérrel vagy érintéssel válaszd ki a tárgyat; az arany kontúr jelzi az aktiválást.</p></div>}
    </aside>}
  </section>;
}
