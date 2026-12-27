import { useEffect, useRef, useState, type CSSProperties } from "react";
import { canChangeRoomTheme, DEFAULT_ROOM_THEME, roomTheme } from "../components/roomThemes";
import { getRoomThemeClient } from "./roomThemeClient";

type ThemeState = { key: string; id: string; ready: boolean; busy: boolean; notice: string };
const initial = (key: string, local: boolean): ThemeState => ({
  key, id: DEFAULT_ROOM_THEME.id, ready: local, busy: false, notice: local ? "" : "Szobatéma betöltése…",
});
const readError = "A szobatéma szinkronizálása nem érhető el. Újrapróbálkozás…";

/** Theme IDs only. No map, camera, fog or token data is read or written here. */
export function useRoomTheme(campaignId: string | undefined, role: "dm" | "player") {
  const key = JSON.stringify([campaignId ?? null, role]);
  const [state, setState] = useState(() => initial(key, !campaignId));
  const selectRef = useRef<(id: string) => void>(() => {});
  useEffect(() => {
    let current = initial(key, !campaignId), alive = true, version = 0, saving = false;
    const publish = (patch: Partial<ThemeState>) => {
      if (!alive) return;
      current = { ...current, ...patch };
      setState(current);
    };
    setState(current);
    if (!campaignId) {
      selectRef.current = id => { if (canChangeRoomTheme(role, id)) publish({ id }); };
      return () => { alive = false; selectRef.current = () => {}; };
    }
    const api = getRoomThemeClient();
    const refresh = async () => {
      if (!alive || saving) return;
      const request = ++version;
      try {
        const id = await api.read(campaignId);
        if (alive && request === version) publish({ id: roomTheme(id).id, ready: true, notice: "" });
      } catch {
        if (alive && request === version) publish({ ready: false, notice: readError });
      }
    };
    selectRef.current = id => {
      if (!alive || saving || !current.ready || current.id === id || !canChangeRoomTheme(role, id)) return;
      const previous = current.id;
      saving = true;
      ++version;
      publish({ id, busy: true, notice: "" });
      void (async () => {
        try {
          await api.save(campaignId, role, id);
          if (!alive) return;
          saving = false;
          publish({ busy: false });
          void refresh();
        } catch {
          if (!alive) return;
          saving = false;
          publish({ id: previous, busy: false, notice: "A témaváltás nem menthető. Próbáld újra." });
        }
      })();
    };
    const unsubscribe = api.subscribe(campaignId, () => { void refresh(); });
    void refresh();
    // Recover from missed realtime notifications and reconnects.
    const interval = window.setInterval(() => { void refresh(); }, 15000);
    window.addEventListener("online", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      alive = false;
      selectRef.current = () => {};
      unsubscribe();
      window.clearInterval(interval);
      window.removeEventListener("online", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [campaignId, role, key]);
  const active = state.key === key ? state : initial(key, !campaignId);
  return { theme: roomTheme(active.id), ready: active.ready, busy: active.busy, notice: active.notice,
    select: (id: string) => { if (state.key === key && canChangeRoomTheme(role, id)) selectRef.current(id); } };
}

export function roomAccentStyle(accent: string): CSSProperties {
  return { "--room-accent": accent } as CSSProperties;
}
