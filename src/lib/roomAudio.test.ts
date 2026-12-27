import { describe, expect, it, vi } from "vitest";
import { clampRoomVolume, createRoomAudio } from "./roomAudio";

function setup() {
  const audio = { src: "", loop: false, volume: 1, play: vi.fn(async () => {}), pause: vi.fn(), removeAttribute: vi.fn(), load: vi.fn() };
  return { audio, controller: createRoomAudio(audio) };
}
describe("room audio", () => {
  it("clamps invalid volume", () => {
    expect(clampRoomVolume(NaN)).toBe(0);
    expect(clampRoomVolume(2)).toBe(1);
    expect(clampRoomVolume(-1)).toBe(0);
  });
  it("requires opt-in and scales theme volume", async () => {
    const { audio, controller } = setup();
    await controller.setSound({ asset: "/fire.ogg", volume: 0.4 });
    expect(audio.play).not.toHaveBeenCalled();
    expect(audio.loop).toBe(true);
    expect(await controller.setEnabled(true)).toBe(true);
    expect(audio.volume).toBeCloseTo(0.2);
    await controller.setVolume(0);
    expect(audio.pause).toHaveBeenCalled();
  });
  it("pauses when hidden and releases assets on disposal", async () => {
    const { audio, controller } = setup();
    await controller.setSound({ asset: "/fire.ogg", volume: 1 });
    await controller.setEnabled(true);
    expect(await controller.setVisible(false)).toBe(false);
    expect(await controller.setVisible(true)).toBe(true);
    controller.dispose();
    expect(audio.removeAttribute).toHaveBeenCalledWith("src");
    expect(await controller.setEnabled(true)).toBe(false);
  });
  it("handles blocked playback", async () => {
    const { audio, controller } = setup();
    audio.play.mockRejectedValueOnce(new Error("blocked"));
    await controller.setSound({ asset: "/fire.ogg", volume: 1 });
    expect(await controller.setEnabled(true)).toBe(false);
  });
});
