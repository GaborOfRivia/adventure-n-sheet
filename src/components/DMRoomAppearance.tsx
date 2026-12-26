import { useState } from "react";
import { DMRoomCanvas } from "./DMRoomCanvas";
import { SlidersHorizontal } from "lucide-react";
import { backgrounds, defaultRoomAppearance, environments, normalizeRoomAppearance, tables, type RoomAppearance } from "./roomAppearanceModel";
import "./DMRoomAppearance.css";

export function DMRoomScenery({ appearance, preview = false }: { appearance: RoomAppearance; preview?: boolean }) {
  return <div className="ans-room-scenery" aria-hidden="true" data-preview={preview}
      data-environment={appearance.environment} data-background={appearance.background} data-table={appearance.table}>
    <div className="ans-room-background" />
    <div className="ans-room-architecture"><i /><i /><i /></div>
    <div className="ans-room-table"><div /></div>
    <DMRoomCanvas appearance={appearance} preview={preview}/>
  </div>;
}

export function DMRoomControls({ appearance, onChange, notice }: {
  appearance: RoomAppearance; onChange: (value: RoomAppearance) => void; notice?: string;
}) {
  const [open, setOpen] = useState(false);
  return <div className="ans-room-controls">
    <button className="ans-room-toggle" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
      <SlidersHorizontal size={17} aria-hidden="true" /> Szoba testreszabása
    </button>
    {open && <div className="ans-room-fields" aria-label="Szoba megjelenése">
      {([
        ["environment", "Környezet", environments],
        ["background", "Háttér", backgrounds],
        ["table", "Asztal", tables],
      ] as const).map(([field, label, options]) =>
        <label key={field}>{label}
          <select aria-label={label} value={appearance[field]} onChange={event => onChange(normalizeRoomAppearance({ ...appearance, [field]: event.target.value }))}>
            {options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
      )}
      <button className="ans-room-toggle" type="button" onClick={() => onChange(defaultRoomAppearance)}>Alaphelyzet</button>
    </div>}
    {notice && <p className="ans-room-notice" role="status">{notice}</p>}
  </div>;
}
