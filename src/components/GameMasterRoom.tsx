import { useEffect, useState, type RefObject } from "react";
import { ArrowLeft, BookOpen, Map, LibraryBig, Gem, ScrollText, Sparkles } from "lucide-react";
import { BattlemapWorkspace } from "./BattlemapWorkspace";
import { DMRoomControls, DMRoomScenery } from "./DMRoomAppearance";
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

export function GameMasterRoom({ heading, onBack }: { heading: RefObject<HTMLHeadingElement | null>; onBack: () => void }) {
  const [showMap,setShowMap] = useState<"map"|"effects"|null>(null);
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
  const roomControls = <DMRoomControls appearance={appearance} onChange={changeAppearance} notice={appearanceNotice}
    presets={presets} onPresetsChange={changePresets} presetNotice={presetNotice} />;
  useEffect(() => {
    try { setNotes(Object.fromEntries(tools.map(t=>[t.id,localStorage.getItem(storageKey(t.id))??""])) as Record<Tool,string>); }
    catch { setNotice("A helyi mentés nem érhető el ezen az eszközön."); }
  }, []);
  useEffect(() => { if (!showMap) heading.current?.focus(); }, [showMap, heading]);
  const selected = tools.find(t => t.id === active)!;
  function edit(value: string) {
    setNotes(previous => ({ ...previous, [active]: value }));
    try { localStorage.setItem(storageKey(active), value); setNotice("Mentve ezen az eszközön."); }
    catch { setNotice("A jegyzet nem menthető ezen az eszközön."); }
  }
  if (showMap) return <BattlemapWorkspace {...(showMap==="effects"?{initialTool:"effects" as const}:{})} onBack={()=>setShowMap(null)} roomAppearance={appearance} roomControls={roomControls} />;
  return <section className="ans-hall ans-role-hall ans-dm-hall ans-modular-room" aria-label="Játékmester főmenü">
    <button className="ans-role-return" type="button" onClick={onBack}><ArrowLeft size={17} aria-hidden="true" /> Szerepválasztás</button>
    <header className="ans-hall-header"><h1 ref={heading} tabIndex={-1}>A játékmester szobája</h1></header>
    <div className="ans-room-preview"><DMRoomScenery appearance={appearance} preview /></div>
    {roomControls}
    <div className="ans-dm-actions"><button type="button" className="ans-terrain-entry" onClick={()=>setShowMap("map")}><Map size={23} aria-hidden="true" /> Terepasztal megnyitása</button><button type="button" className="ans-terrain-entry" onClick={()=>setShowMap("effects")}><Sparkles size={23} aria-hidden="true" /> Kristálygömb – effektek</button></div>
    <div className="ans-dm-workspace">
      <nav className="ans-dm-tools" aria-label="Játékmester eszközei">
        {tools.map(({id,label,icon:Icon}) => <button key={id} type="button" aria-pressed={id === active} onClick={() => {setActive(id);setNotice("");}}><Icon size={20} aria-hidden="true" />{label}</button>)}
      </nav>
      <label htmlFor="ans-dm-notes">{selected.label}</label>
      <textarea id="ans-dm-notes" value={notes[active]} onChange={event => edit(event.target.value)} placeholder={selected.hint} rows={4} />
      <p className="ans-dm-status" role="status">{notice || "A jegyzetek ezen az eszközön tárolódnak, fiókszinkronizálás nélkül."}</p>
    </div>
  </section>;
}
