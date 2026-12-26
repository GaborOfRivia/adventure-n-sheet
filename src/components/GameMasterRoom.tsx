import { useEffect, useRef, useState, type RefObject } from "react";
import { ArrowLeft, BookOpen, Map, LibraryBig, Gem, ScrollText, Sparkles, SlidersHorizontal, X, HelpCircle } from "lucide-react";
import { BattlemapWorkspace } from "./BattlemapWorkspace";
import { DMRoomControls } from "./DMRoomAppearance";
import { InteractiveRoomScene } from "./InteractiveRoomScene";
import type { RoomAction } from "./roomInteractionModel";
import "./InteractiveRoom.css";
import { DM_ROOM_KEY, DM_ROOM_PRESETS_KEY, defaultRoomAppearance, normalizeRoomAppearance, normalizeRoomPresets, type RoomAppearance, type RoomPreset } from "./roomAppearanceModel";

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
  const [showMap,setShowMap] = useState<"map"|"effects"|null>(null);
  const [panel,setPanel]=useState<"dm"|"appearance"|"help"|null>(null);
  const panelHeading=useRef<HTMLHeadingElement>(null);
  const [active, setActive] = useState<Tool>("campaign");
  const [notes, setNotes] = useState<Record<Tool,string>>({ campaign: "",rules:"",loot:"",journal:"",encounter: "" });
  const [notice, setNotice] = useState("");
  const [appearance, setAppearance] = useState(defaultRoomAppearance);
  const [appearanceNotice, setAppearanceNotice] = useState("");
  const [presets, setPresets] = useState<RoomPreset[]>([]);
  const [presetNotice, setPresetNotice] = useState("");
  useEffect(() => {
    try { setAppearance(normalizeRoomAppearance(JSON.parse(localStorage.getItem(DM_ROOM_KEY) ?? "null"))); }
    catch { setAppearanceNotice("A mentett szobabeállítások nem olvashatók."); }
    try { setPresets(normalizeRoomPresets(JSON.parse(localStorage.getItem(DM_ROOM_PRESETS_KEY) ?? "null"))); }
    catch { setPresetNotice("A mentett összeállítások nem olvashatók."); }
  }, []);
  function changeAppearance(value: RoomAppearance) {
    setAppearance(value);
    try { localStorage.setItem(DM_ROOM_KEY, JSON.stringify(value)); setAppearanceNotice(""); }
    catch { setAppearanceNotice("A szobabeállítás csak ebben a munkamenetben marad meg."); }
  }
  function changePresets(value: RoomPreset[]) {
    const next = normalizeRoomPresets(value);
    setPresets(next);
    try { localStorage.setItem(DM_ROOM_PRESETS_KEY, JSON.stringify(next)); setPresetNotice(""); }
    catch { setPresetNotice("Az összeállítások csak ebben a munkamenetben maradnak meg."); }
  }
  const roomControls = (alwaysOpen=false)=><DMRoomControls appearance={appearance} onChange={changeAppearance} notice={appearanceNotice}
    presets={presets} onPresetsChange={changePresets} presetNotice={presetNotice} alwaysOpen={alwaysOpen} />;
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
  if (showMap) return <BattlemapWorkspace {...(showMap==="effects"?{initialTool:"effects" as const}:{})} onBack={()=>setShowMap(null)} roomAppearance={appearance} roomControls={roomControls()} />;
  return <section className="ans-dm-hall ans-immersive-room" aria-label="Játékmester szobája">
    <div className="ans-room-atmosphere" aria-hidden="true"/>
    <div className="ans-room-frame"><InteractiveRoomScene appearance={appearance} onAction={actOnRoom}/></div>
    <header className="ans-room-topbar">
      <button className="ans-room-edge ans-role-return" type="button" title="Szerepválasztás" aria-label="Szerepválasztás" onClick={onBack}><ArrowLeft size={21} aria-hidden="true"/></button>
      <h1 ref={heading} tabIndex={-1}>Játékmester szobája</h1>
      <button className="ans-room-edge ans-room-settings" type="button" title="VTT megjelenése" aria-label="VTT megjelenése" aria-expanded={panel==="appearance"} onClick={()=>setPanel(p=>p==="appearance"?null:"appearance")}><SlidersHorizontal size={21} aria-hidden="true"/></button>
    </header>
    <button className="ans-room-edge ans-room-help" type="button" title="A szoba használata" aria-label="A szoba használata" aria-expanded={panel==="help"} onClick={()=>setPanel(p=>p==="help"?null:"help")}><HelpCircle size={21} aria-hidden="true"/></button>
    {panel&&<aside className="ans-room-drawer" role="dialog" aria-labelledby="ans-room-panel-title">
      <header><h2 id="ans-room-panel-title" ref={panelHeading} tabIndex={-1}>{panel==="dm"?"Játékmesteri eszközök":panel==="appearance"?"VTT megjelenése":"A szoba használata"}</h2><button className="ans-room-edge" type="button" aria-label="Panel bezárása" onClick={()=>{setPanel(null);heading.current?.focus();}}><X size={20} aria-hidden="true"/></button></header>
      {panel==="dm"&&<>
        <nav className="ans-room-drawer-tools" aria-label="Játékmester eszközei">
          {tools.map(({id,label,icon:Icon})=><button key={id} type="button" aria-pressed={id===active} onClick={()=>{setActive(id);setNotice("");}}><Icon size={20} aria-hidden="true"/><span>{label}</span></button>)}
          <button type="button" onClick={()=>{setPanel(null);setShowMap("effects");}}><Sparkles size={20} aria-hidden="true"/><span>Effektek</span></button>
        </nav>
        <label htmlFor="ans-dm-notes">{selected.label}</label>
        <textarea id="ans-dm-notes" value={notes[active]} onChange={event=>edit(event.target.value)} placeholder={selected.hint} rows={7}/>
        <p className="ans-dm-status" role="status">{notice||"A jegyzetek ezen az eszközön tárolódnak."}</p>
      </>}
      {panel==="appearance"&&<><p className="ans-room-panel-description">A játéktér környezete, háttere és asztala.</p>{roomControls(true)}</>}
      {panel==="help"&&<div className="ans-room-help-list"><p><strong>Székek</strong> – karakterlap és játékosfunkciók.</p><p><strong>Játékmesteri paraván</strong> – DM eszközök.</p><p><strong>Élő makett</strong> – a VTT megnyitása.</p><p>Az egérrel vagy érintéssel válaszd ki a tárgyat; az arany kontúr jelzi az aktiválást.</p></div>}
    </aside>}
  </section>;
}
