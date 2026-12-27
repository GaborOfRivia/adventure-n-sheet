import {useState,type CSSProperties} from "react";
import {Palette} from "lucide-react";
import {ROOM_THEMES,roomTheme,canChangeRoomTheme} from "./roomThemes";
import "./RoomThemePicker.css";
export function RoomThemePicker({role,value,onChange,busy=false,notice=""}:{role:string;value:string;onChange:(id:string)=>void;busy?:boolean;notice?:string}){
  const [open,setOpen]=useState(false);
  if(role!=="dm")return null;
  return <div className="ans-theme-picker">
    <button type="button" className="ans-theme-toggle" aria-label="Szobatéma" title="Szobatéma" aria-expanded={open} onClick={()=>setOpen(v=>!v)}><Palette size={20}/></button>
    {open&&<section className="ans-theme-panel" aria-label="Szobatémák" onKeyDown={e=>{if(e.key==="Escape"){e.stopPropagation();setOpen(false);}}}>
      <header><strong>Szobatémák</strong><button type="button" aria-label="Bezárás" onClick={()=>setOpen(false)}>×</button></header>
      <div className="ans-theme-grid">{ROOM_THEMES.map(t=><button type="button" key={t.id} disabled={busy} aria-pressed={roomTheme(value).id===t.id} style={{"--theme-swatch":t.accent,"--theme-light":t.light.main.color} as CSSProperties} onClick={()=>{if(canChangeRoomTheme(role,t.id))onChange(t.id);}}>
        <span className="ans-theme-preview" aria-hidden="true"/><strong>{t.name}</strong><small>{t.description}</small>
      </button>)}</div>
      {notice&&<p className="ans-theme-notice" role="status">{notice}</p>}
    </section>}
  </div>;
}
