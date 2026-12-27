import {describe,expect,it} from "vitest";
import {mediaMime,mediaPath,mediaAccept} from "./mediaLibraryClient";
import {normalizeBook} from "../components/battlemapFloors";
describe("private media formats and references",()=>{
  it("uses category-specific allowlists and safely resolves missing MIME",()=>{
    expect(mediaMime("map","forest.PNG","")).toBe("image/png");
    expect(mediaMime("map","forest.png","text/html")).toBeUndefined();
    expect(mediaMime("token","portrait.gif","image/gif")).toBe("image/gif");
    expect(mediaMime("model","tree.glb","application/octet-stream")).toBe("model/gltf-binary");
    expect(mediaMime("audio","ambience.wav","audio/x-wav")).toBe("audio/wav");
    expect(mediaMime("effect","magic.svg","image/svg+xml")).toBeUndefined();
    expect(mediaAccept("model")).toBe(".glb");
  });
  it("rejects foreign path segments and preserves existing floor media references",()=>{
    const user="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",id="bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
    expect(mediaPath(user,id)).toBe(user+"/"+id);
    expect(()=>mediaPath(user,"../test")).toThrow();
    const map={blob:new Blob(["x"],{type:"image/png"}),name:"x.png",kind:"image" as const,mediaId:id};
    expect(normalizeBook(undefined,map).floors[0].mediaId).toBe(id);
  });
});
