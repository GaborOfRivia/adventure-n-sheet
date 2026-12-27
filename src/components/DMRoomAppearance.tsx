import { useState, type CSSProperties } from "react";
import type { RoomMapView } from "./dmRoomTableCamera";
import type { RoomTheme } from "./roomThemes";
import { DMRoomCanvas } from "./DMRoomCanvas";
import { OriginalDiorama, usesOriginalRoom } from "./OriginalDiorama";
import { SlidersHorizontal, Save, Trash2 } from "lucide-react";
import { backgrounds, defaultRoomAppearance, environments, normalizeRoomAppearance, tables, MAX_ROOM_PRESETS, MAX_ROOM_PRESET_NAME, roomPresetName, roomPresetNameKey, type RoomAppearance, type RoomPreset } from "./roomAppearanceModel";
import "./DMRoomAppearance.css";

export function DMRoomScenery({ appearance, preview = false, theme, mapView }: { appearance: RoomAppearance; preview?: boolean; theme?: RoomTheme; mapView?: RoomMapView }) {
  return <div className="ans-room-scenery" aria-hidden="true" data-preview={preview}
      data-map-camera={!!mapView} data-theme={theme?.id} style={theme?{"--room-main-light":theme.light.main.color,"--room-ambient-light":theme.light.ambient.color,"--room-light-opacity":Math.min(.7,.22+theme.light.main.intensity*.18)} as CSSProperties:undefined} data-environment={appearance.environment} data-background={appearance.background} data-table={appearance.table}>
    <div className="ans-room-background" />
    <div className="ans-room-architecture"><i /><i /><i /></div>
    <div className="ans-room-table"><div /></div>
    {(!preview || !usesOriginalRoom(appearance)) && <DMRoomCanvas appearance={appearance} preview={preview} light={theme?.light} mapView={mapView}/>}
    {preview && <OriginalDiorama appearance={appearance}/>}
    {theme&&<div className="ans-room-theme-light"/>}
  </div>;
}

export function DMRoomControls({ appearance, onChange, notice, presets, onPresetsChange, presetNotice, alwaysOpen=false }: {
  appearance: RoomAppearance; onChange: (value: RoomAppearance) => void; notice?: string;
  presets: RoomPreset[]; onPresetsChange: (value: RoomPreset[]) => void; presetNotice?: string; alwaysOpen?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [selected, setSelected] = useState("");
  const [feedback, setFeedback] = useState("");
  const cleanName = roomPresetName(name);
  const duplicate = presets.some(p => roomPresetNameKey(p.name) === roomPresetNameKey(cleanName));
  const selectedPreset = presets.find(p => p.name === selected);
  const canSave = !!cleanName && !duplicate && presets.length < MAX_ROOM_PRESETS;
  function save() {
    if (!canSave) return;
    onPresetsChange([...presets, { name: cleanName, appearance: { ...appearance } }]);
    setSelected(cleanName); setName(""); setFeedback("Összeállítás elmentve.");
  }
  function apply(value: string) {
    setSelected(value);
    const preset = presets.find(p => p.name === value);
    if (preset) { onChange({ ...preset.appearance }); setFeedback("Összeállítás alkalmazva."); }
    else setFeedback("");
  }
  function remove() {
    if (!selectedPreset) return;
    onPresetsChange(presets.filter(p => p.name !== selectedPreset.name));
    setSelected(""); setFeedback("Összeállítás törölve. A jelenlegi szoba nem változott.");
  }
  return <div className="ans-room-controls">
    {!alwaysOpen && <button className="ans-room-toggle" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
      <SlidersHorizontal size={17} aria-hidden="true" /> Szoba testreszabása
    </button>}
    {(alwaysOpen||open) && <div className="ans-room-fields" aria-label="Szoba megjelenése">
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
    {(alwaysOpen||open) && <div className="ans-room-presets" aria-label="Mentett szobaösszeállítások">
      <label>Mentett összeállítások
        <select aria-label="Mentett összeállítások" value={selectedPreset?.name ?? ""} onChange={event => apply(event.target.value)}>
          <option value="">Válassz összeállítást</option>
          {presets.map(preset => <option key={preset.name} value={preset.name}>{preset.name}</option>)}
        </select>
      </label>
      <button type="button" className="ans-room-toggle" disabled={!selectedPreset} onClick={remove} aria-label="Kijelölt összeállítás törlése">
        <Trash2 size={16} aria-hidden="true" /> Törlés
      </button>
      <button type="button" className="ans-room-toggle" disabled={!selectedPreset} onClick={() => apply(selected)}>Alkalmazás</button>
      <label>Új összeállítás neve
        <input aria-label="Új összeállítás neve" maxLength={MAX_ROOM_PRESET_NAME} value={name} onChange={event => {setName(event.target.value); setFeedback("");}} placeholder="Pl. Éjszakai erőd" />
      </label>
      <button type="button" className="ans-room-toggle" disabled={!canSave} onClick={save}><Save size={16} aria-hidden="true" /> Mentés</button>
      <p className="ans-room-notice" role="status">{presetNotice || (duplicate ? "Már létezik ilyen nevű összeállítás." : presets.length >= MAX_ROOM_PRESETS ? "Legfeljebb 20 összeállítás menthető." : feedback || "Az összeállítások ezen az eszközön tárolódnak.")}</p>
    </div>}
    {notice && <p className="ans-room-notice" role="status">{notice}</p>}
  </div>;
}
