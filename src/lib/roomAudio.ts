export type RoomSound = { asset: string | null; volume: number };
export type RoomAudioPort = Pick<HTMLAudioElement, "src" | "loop" | "volume" | "play" | "pause" | "removeAttribute" | "load">;

export function clampRoomVolume(value: number): number {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}

// Construct lazily from a user gesture; no playback on construction.
export function createRoomAudio(audio: RoomAudioPort) {
  let enabled = false;
  let visible = true;
  let volume = 0.5;
  let sound: RoomSound = { asset: null, volume: 0 };
  let loaded: string | null = null;
  let revision = 0;
  let disposed = false;
  audio.loop = true;

  function sync(): Promise<boolean> {
    const current = ++revision;
    if (disposed) return Promise.resolve(false);
    audio.volume = clampRoomVolume(volume) * clampRoomVolume(sound.volume);
    if (loaded !== sound.asset) {
      audio.pause();
      loaded = sound.asset;
      if (loaded) audio.src = loaded;
      else { audio.removeAttribute("src"); audio.load(); }
    }
    if (!enabled || !visible || !loaded || audio.volume === 0) {
      audio.pause();
      return Promise.resolve(false);
    }
    try {
      return Promise.resolve(audio.play()).then(
        () => current === revision && !disposed,
        () => false,
      );
    } catch { return Promise.resolve(false); }
  }
  return {
    setSound(next: RoomSound) { sound = { ...next }; return sync(); },
    setEnabled(next: boolean) { enabled = next; return sync(); },
    setVolume(next: number) { volume = clampRoomVolume(next); return sync(); },
    setVisible(next: boolean) { visible = next; return sync(); },
    dispose() {
      if (disposed) return;
      disposed = true;
      revision++;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    },
  };
}
