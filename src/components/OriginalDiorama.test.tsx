import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { OriginalDiorama, usesOriginalRoom } from "./OriginalDiorama";
import { DIORAMA_BACKGROUND } from "./liveDioramaRenderer";
import { defaultRoomAppearance } from "./roomAppearanceModel";
import { DMRoomScenery } from "./DMRoomAppearance";
afterEach(cleanup);
describe("original live miniature",()=>{
  it("retains the live canvas and original still across appearance changes",()=>{
    const {container,rerender}=render(<OriginalDiorama appearance={defaultRoomAppearance}/>);
    const canvas=container.querySelector("canvas")!;
    expect(container.querySelector("img")?.getAttribute("src")).toBe(DIORAMA_BACKGROUND);
    expect(container.querySelector("video")).toBeNull();
    expect(container.firstElementChild?.getAttribute("data-original-room")).toBe("true");
    rerender(<OriginalDiorama appearance={{environment:"astral",background:"stars",table:"stone"}}/>);
    expect(container.querySelector("canvas")).toBe(canvas);
    expect(container.firstElementChild?.getAttribute("data-original-room")).toBe("false");
    expect(usesOriginalRoom({...defaultRoomAppearance,table:"stone"})).toBe(false);
  });
  it("keeps the decorative canvas independent of the actual map workspace",()=>{
    const {container,rerender}=render(<DMRoomScenery appearance={defaultRoomAppearance} preview/>);
    const canvas=container.querySelector(".ans-original-diorama canvas");expect(canvas).not.toBeNull();
    rerender(<DMRoomScenery appearance={{...defaultRoomAppearance,table:"stone"}} preview/>);
    expect(container.querySelector(".ans-original-diorama canvas")).toBe(canvas);
    rerender(<DMRoomScenery appearance={defaultRoomAppearance}/>);
    expect(container.querySelector(".ans-original-diorama")).toBeNull();
    expect(container.querySelector(".ans-room-webgl")).not.toBeNull();
  });
});
