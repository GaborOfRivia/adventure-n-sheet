import {it,expect,vi} from "vitest";
import {fireEvent,render,waitFor} from "@testing-library/react";
import {miniKeys,miniArt,miniUrl} from "./miniaturePack";
import {TokenPanel,type useMapTokens} from "./BattlemapTokens";
import {DEFAULT_GRID,DEFAULT_CAMERA} from "./battlemapMath";
import {displayedMedia,type MapToken} from "./battlemapTokens";

it.each(miniKeys)("ships paired self-contained art for %s",kind=>{
  const parse=(top:boolean)=>new DOMParser().parseFromString(miniArt(kind,top),"image/svg+xml");
  for(const top of [true,false]){
    const doc=parse(top);
    expect(doc.querySelector("parsererror,script,image,foreignObject")).toBeNull();
    expect(doc.querySelectorAll("path").length).toBeGreaterThan(2);
    expect(decodeURIComponent(miniUrl(kind,top))).toContain(miniArt(kind,top));
  }
  expect(parse(true).documentElement.getAttribute("height")).toBe("324");
  expect(parse(false).documentElement.getAttribute("height")).toBe("492");
});

it("adds paired PNG tokens in free positions with distinct names",async()=>{
  const canvas=HTMLCanvasElement.prototype;
  vi.stubGlobal("Image",class {naturalWidth=324;naturalHeight=492;decode=async()=>{};});
  vi.spyOn(canvas,"getContext").mockReturnValue({drawImage:vi.fn()} as unknown as CanvasRenderingContext2D);
  vi.spyOn(canvas,"toBlob").mockImplementation(cb=>cb(new Blob(["token"],{type:"image/png"})));
  try{
    let tokens:MapToken[]=[];
    const control={ready:true,selection:"",tokens,select:vi.fn(),setMessage:vi.fn(),
      change:(update:(t:MapToken[])=>MapToken[])=>{tokens=update(tokens);}
    } as unknown as ReturnType<typeof useMapTokens>;
    const panel=render(<TokenPanel control={control} size={{width:700,height:700}} grid={DEFAULT_GRID}/>);
    fireEvent.click(panel.getByText("Minik"));
    const button=panel.getByLabelText("Íjász hozzáadása");
    fireEvent.click(button);await waitFor(()=>expect(tokens.length).toBe(1));
    fireEvent.click(button);await waitFor(()=>expect(tokens.length).toBe(2));
    expect(tokens.map(t=>t.name)).toEqual(["Íjász","Íjász 2"]);
    expect(tokens[0].x).not.toBe(tokens[1].x);
    expect(displayedMedia(tokens[0],DEFAULT_CAMERA)?.name).toBe("Íjász-2D.png");
    expect(displayedMedia(tokens[0],{...DEFAULT_CAMERA,mode:"tilted"})?.name).toBe("Íjász-mini.png");
  }finally{vi.restoreAllMocks();vi.unstubAllGlobals();}
});
