import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {pathToFileURL} from "node:url";
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_DIR+"/node_modules/playwright/index.mjs").href);
await mkdir("room-theme-screenshots",{recursive:true});
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:["--enable-unsafe-swiftshader"]});
const url="http://127.0.0.1:4178/tests/room-theme-browser/index.html";
try{
  await checkCraftsman(browser);
  for(const [width,height] of [[390,844],[320,568],[1440,900]]){
    const context=await browser.newContext({viewport:{width,height},isMobile:width<500,hasTouch:width<500,deviceScaleFactor:1,reducedMotion:"reduce"});
    const page=await context.newPage();
    await page.goto(url);
    const workspace=page.locator(".ans-battlemap");
    await workspace.waitFor();
    assert.equal(await workspace.getAttribute("data-room-theme"),"hearth");
    const camera=page.getByRole("button",{name:"2.5D"});
    await camera.click();
    assert.equal(await camera.getAttribute("aria-pressed"),"true");
    const toggle=page.getByRole("button",{name:"Szobatéma",exact:true});
    await toggle.click();
    const panel=page.getByRole("region",{name:"Szobatémák"});
    await panel.waitFor();
    const bounds=await panel.boundingBox();
    assert.ok(bounds&&bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=width+1&&bounds.y+bounds.height<=height+1,JSON.stringify(bounds));
    assert.equal(await panel.locator(".ans-theme-grid button").count(),5);
    await page.screenshot({path:"room-theme-screenshots/"+width+"-picker.png"});
    for(const [label,id,accent] of [["Sötét cella","cell","#E88932"],["Druida liget","druid-grove","#3E5C48"],["Kandallós szoba","hearth","#C9A227"]]){
      const choice=panel.getByRole("button",{name:new RegExp(label)});
      await choice.click();
      assert.equal(await workspace.getAttribute("data-room-theme"),id);
      assert.equal(await choice.getAttribute("aria-pressed"),"true");
      assert.equal(await workspace.evaluate(el=>el.style.getPropertyValue("--room-accent")),accent);
      assert.equal(await page.locator(".ans-room-scenery").getAttribute("data-theme"),id);
      assert.equal(await camera.getAttribute("aria-pressed"),"true");
    }
    await panel.getByRole("button",{name:"Bezárás"}).click();
    assert.equal(await panel.count(),0);
    await checkMap(page,context,width,height);
    if(width!==320){
    const viewToggle=page.getByRole("button",{name:"2.5D"});
    if(await viewToggle.getAttribute("aria-pressed")!=="true")await viewToggle.click();
    const tokens=page.locator('button[title="Tokenek"]');
    if(!await tokens.isVisible())await page.locator(".ans-map-more").click();
    await tokens.click();
    await page.getByRole("button",{name:"3D minik",exact:true}).click();
    const studio=page.getByRole("dialog",{name:"3D minik"});
    const models=studio.getByLabel("Modell",{exact:true});
    assert.deepEqual(await models.locator("option").allTextContents(),["Myna","Mivera","Portrés mini"]);
    assert.equal(await models.inputValue(),"Myna");
    await studio.getByRole("button",{name:"Bezárás"}).click();
    const name=width===390?"Mivera":"Myna";
    const card=page.locator(".mini-card").filter({hasText:name});
    await card.waitFor();
    await page.screenshot({path:"room-theme-screenshots/"+width+"-gallery.png"});
    await page.locator(".mini-find input[type=search]").fill(name);
    assert.equal(await page.locator(".mini-card").count(),1);
    await card.click();
    await page.locator('[aria-label="Mini lerakása"]').click();
    const figure=page.locator('.ans-token img[data-hero="model"][data-original="true"]').first();
    await figure.waitFor();
    await figure.evaluate(img=>img.decode());
    const raw=await figure.evaluate(img=>img.src.split(",")[1]);
    await (await import("node:fs/promises")).writeFile("room-theme-screenshots/"+width+"-original.png",Buffer.from(raw,"base64"));
    const visiblePixels=await figure.evaluate(async img=>{
      await img.decode();
      const c=document.createElement("canvas");
      c.width=img.naturalWidth;c.height=img.naturalHeight;
      const ctx=c.getContext("2d");ctx.drawImage(img,0,0);
      return ctx.getImageData(0,0,c.width,c.height).data.filter((v,i)=>i%4===3&&v>0).length;
    });
    assert.ok(visiblePixels>100,name+" has no visible mesh");
    await page.screenshot({path:"room-theme-screenshots/"+width+"-mini.png"});
    await viewToggle.click();
    await viewToggle.click();
    await figure.waitFor();
  }
    if(width!==320)await checkCarving(page,width);
    await page.goto(url+"?player");
    await page.locator(".ans-shared-map").waitFor();
    assert.equal(await page.getByRole("button",{name:"Szobatéma",exact:true}).count(),0);
    await context.close();
  console.log("Passed "+width+"x"+height+": picker, accent, scenery, local camera and player control isolation");
  }
}finally{await browser.close();}


// Use an actual 8K image with four identifiable regions. Screenshot pixels
// (not CSS bounding boxes alone) prove the map is painted in all four corners.
async function checkMap(page,context,width,height){
  await page.getByRole("button",{name:"2.5D"}).click();
  const data=await page.evaluate(()=>{
    const canvas=document.createElement("canvas");canvas.width=8192;canvas.height=4096;
    const c=canvas.getContext("2d");
    for(const [color,x,y] of [["#ed2121",0,0],["#21ed21",4096,0],["#2121ed",0,2048],["#eded21",4096,2048]]){
      c.fillStyle=color;c.fillRect(x,y,4096,2048);
    }
    return canvas.toDataURL("image/png").split(",")[1];
  });
  await page.locator('input[aria-label="Térképfájl"]').setInputFiles({name:"large-map.png",mimeType:"image/png",buffer:Buffer.from(data,"base64")});
  const viewport=page.locator(".ans-map-viewport"),plane=page.locator(".ans-map-plane");
  await viewport.filter({has:page.locator("canvas.ans-map-raster")}).waitFor();
  await page.waitForFunction(()=>document.querySelector(".ans-map-plane")?.getAttribute("data-raster-ready")==="true");
  const more=page.getByRole("button",{name:"További térképeszközök"});
  if(await more.isVisible())await more.click();
  await page.getByRole("button",{name:"Rács",exact:true}).click();
  await page.locator(".ans-map-grid-controls select").selectOption("none");
  await page.getByRole("button",{name:"Eszközpanel bezárása"}).click();

  const primary=page.locator(".ans-map-primary button");
  async function checkControls(){
    for(const button of await primary.all()){
      if(!await button.isVisible()||await button.isDisabled())continue;
      const hit=await button.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));});
      assert.ok(hit,"Primary control is clipped or covered: "+await button.getAttribute("aria-label"));
    }
  }
  async function fittedPixels(label){
    await page.getByRole("button",{name:"Illesztés"}).click();
    // Allow the on-demand framebuffer to draw the new camera and size.
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const points=await page.evaluate(()=>{
      const view=document.querySelector(".ans-map-viewport").getBoundingClientRect();
      const layer=document.querySelector(".ans-map-layer");
      const matrix=new DOMMatrix(getComputedStyle(layer).transform);
      const plane=document.querySelector(".ans-map-plane");
      const perspective=new DOMMatrix(getComputedStyle(plane).transform);
      const w=plane.clientWidth,h=plane.clientHeight;
      return [[.15,.15],[.85,.15],[.15,.85],[.85,.85]].map(([x,y])=>{
        const local=perspective.transformPoint(new DOMPoint((x-.5)*w,(y-.5)*h));
        const p=matrix.transformPoint(new DOMPoint(local.x/local.w+w/2,local.y/local.w+h/2));
        if(p.x<0||p.y<0||p.x>=view.width||p.y>=view.height)throw Error("Fitted map corner lies outside the viewport");
        return {x:Math.round(view.x+p.x),y:Math.round(view.y+p.y)};
      });
    });
    const png=await page.screenshot({path:"room-theme-screenshots/"+width+"-"+label+".png"});
    const samples=await page.evaluate(async({data,points})=>{
      const img=new Image();img.src="data:image/png;base64,"+data;await img.decode();
      const c=document.createElement("canvas");c.width=img.width;c.height=img.height;
      const ctx=c.getContext("2d");ctx.drawImage(img,0,0);
      return points.map(p=>Array.from(ctx.getImageData(p.x,p.y,1,1).data).slice(0,3));
    },{data:png.toString("base64"),points});
    const expected=[[237,33,33],[33,237,33],[33,33,237],[237,237,33]];
    for(let i=0;i<4;i++)assert.ok(samples[i].every((v,j)=>Math.abs(v-expected[i][j])<25),label+": missing/wrong map quadrant "+i+" "+JSON.stringify(samples));
    await checkControls();
  }
  await fittedPixels("top");
  for(let i=0;i<4;i++){await page.getByRole("button",{name:"Nagyítás"}).click();await page.getByRole("button",{name:"Kicsinyítés"}).click();}
  await fittedPixels("top-after-zoom");
  await page.getByRole("button",{name:"2.5D"}).click();
  await fittedPixels("tilted");
  const mapLayer=page.locator(".ans-map-layer");
  const initialZoom=await mapLayer.getAttribute("style");
  const rect=await viewport.boundingBox(),mx=Math.round(rect.x+rect.width/2),my=Math.round(rect.y+rect.height/2);
  if(width<500){
    const cdp=await context.newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:mx-35,y:my,id:1},{x:mx+35,y:my,id:2}]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:mx-70,y:my,id:1},{x:mx+70,y:my,id:2}]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await cdp.detach();
  }else{
    await page.mouse.move(mx,my);await page.mouse.wheel(0,-120);
  }
  await page.waitForFunction(old=>document.querySelector(".ans-map-layer")?.getAttribute("style")!==old,initialZoom);
  await fittedPixels("gesture-zoom-refit");
  const before=await plane.getAttribute("style");
  const bounds=await viewport.boundingBox(),x=Math.round(bounds.x+bounds.width/2),y=Math.round(bounds.y+bounds.height/2);
  if(width<500){
    const cdp=await context.newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y,id:1}]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x+65,y:y+30,id:1}]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await cdp.detach();
  }else{
    await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+65,y+30,{steps:5});await page.mouse.up();
  }
  assert.notEqual(await plane.getAttribute("style"),before,"A one-finger/left-button drag must orbit, not just pan");
  const afterOrbit=await plane.getAttribute("style");
  await fittedPixels("orbit");
  await page.getByRole("button",{name:"Térkép mozgatása"}).click();
  const layer=page.locator(".ans-map-layer");
  const position=await layer.getAttribute("style");
  if(width<500){
    const cdp=await context.newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y,id:1}]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x+30,y:y-20,id:1}]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();
  }else{await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+30,y-20);await page.mouse.up();}
  assert.notEqual(await layer.getAttribute("style"),position);
  assert.equal(await plane.getAttribute("style"),afterOrbit,"Pan must not change camera angles");
  await fittedPixels("pan-refit");
  if(width<500){
    await page.setViewportSize({width:height,height:width});
    await fittedPixels("landscape");
  }
  if(width===1440){
    // Reproduce the reported floating-table bug: at a distant zoom, the
    // scenery outside the small tabletop must move with the actual orbit.
    await page.locator(".ans-room-webgl[data-renderer=ready]").waitFor();
    await page.getByRole("button",{name:"Kamera forgatása"}).click();
    for(let i=0;i<6;i++)await page.getByRole("button",{name:"Kicsinyítés"}).click();
    const snapshot=async(label)=>{
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      return (await viewport.screenshot({path:"room-theme-screenshots/1440-"+label+".png"})).toString("base64");
    };
    const before=await snapshot("world-before-orbit");
    const box=await viewport.boundingBox(),cx=box.x+box.width/2,cy=box.y+box.height/2;
    await page.mouse.move(cx,cy);await page.mouse.down();await page.mouse.move(cx+240,cy+35,{steps:4});await page.mouse.up();
    const after=await snapshot("world-after-orbit");
    const changed=async(first,second)=>page.evaluate(async({first,second})=>{
      const pixels=async encoded=>{
        const img=new Image();img.src="data:image/png;base64,"+encoded;await img.decode();
        const canvas=document.createElement("canvas");canvas.width=32;canvas.height=24;
        const ctx=canvas.getContext("2d");ctx.drawImage(img,0,0,32,24);return ctx.getImageData(0,0,32,24).data;
      };
      const a=await pixels(first),b=await pixels(second);let different=0,total=0;
      // Only the two peripheral strips: the table and map are in the middle.
      for(let y=0;y<24;y++)for(let x=0;x<32;x++)if(x<6||x>=26){
        const i=(y*32+x)*4;
        if(Math.max(...[0,1,2].map(c=>Math.abs(a[i+c]-b[i+c])))>24)different++;
        total++;
      }
      return different/total;
    },{first,second});
    assert.ok(await changed(before,after)>.12,"Room outside the tabletop must orbit, not remain a static photograph");
    await page.getByRole("button",{name:"Nagyítás"}).click();
    await page.getByRole("button",{name:"Nagyítás"}).click();
    const closer=await snapshot("world-after-zoom");
    assert.ok(await changed(after,closer)>.08,"Room outside the tabletop must zoom along with the map");
    await fittedPixels("world-refit");
  }
  if(width===390){
    // A lost GPU context must restore the native map instead of leaving it invisible.
    await page.locator("canvas.ans-map-raster").evaluate(el=>el.getContext("webgl").getExtension("WEBGL_lose_context").loseContext());
    await page.waitForFunction(()=>document.querySelector(".ans-map-plane")?.getAttribute("data-raster-ready")==="false");
    await fittedPixels("gpu-fallback");
  }
  console.log("Passed "+width+"x"+height+": 8K map pixels, zoom gestures, camera orbit, pan, fit and control hit tests");
}

async function checkCarving(page,width){
  // Small stone-tile fixture keeps the two real bundled models legible at fit zoom.
  const data=await page.evaluate(()=>{
    const canvas=document.createElement("canvas");canvas.width=490;canvas.height=350;
    const c=canvas.getContext("2d");c.fillStyle="#42382d";c.fillRect(0,0,490,350);
    for(let i=0;i<35;i++){
      const x=i%7*70,y=Math.floor(i/7)*70;
      const stone=c.createLinearGradient(x,y,x+60,y+70);
      stone.addColorStop(0,"#b5a48a");stone.addColorStop(1,"#82735f");
      c.fillStyle=stone;c.beginPath();c.roundRect(x+1,y+1,68,68,5);c.fill();
      c.strokeStyle="#dcc9aa";c.stroke();
    }
    return canvas.toDataURL().split(",")[1];
  });
  await page.locator('input[aria-label="Térképfájl"]').setInputFiles({name:"Udvar.png",mimeType:"image/png",buffer:Buffer.from(data,"base64")});
  await page.locator('.ans-map-file[title="Udvar.png"]').waitFor({state:"attached"});
  const view=page.locator(".ans-map-viewport");
  await page.locator(".ans-map-plane").waitFor();
  const toggle=page.getByRole("button",{name:"2.5D"});
  if(await toggle.getAttribute("aria-pressed")!=="true")await toggle.click();
  const fit=page.getByRole("button",{name:"Illesztés"});
  await page.locator('button[title="Kamera"]').click();
  await page.getByRole("button",{name:"Kamera alaphelyzet"}).click();
  await page.getByRole("button",{name:"Eszközpanel bezárása"}).click();
  await fit.click();
  for(const name of ["Myna","Mivera"]){
    const tokens=page.locator('button[title="Tokenek"]');
    if(!await tokens.isVisible())await page.locator(".ans-map-more").click();
    await tokens.click();
    await page.getByRole("button",{name:"Figuratár",exact:true}).click();
    await page.locator(".mini-card").filter({hasText:name}).click();
    const box=await view.boundingBox();
    const dx=width===1440?56:Math.min(box.width,box.height*1.7)*.135;
    await page.locator('[aria-label="Mini lerakása"]').click({position:{x:box.width/2+(name==="Myna"?-dx:dx),y:box.height*.55}});
    await page.locator('.ans-token[aria-label="'+name+'"] img[data-original=true]').waitFor();

  }
  const check=async mode=>{
    await page.waitForFunction(m=>document.querySelectorAll('.ans-token img[data-original=true][data-finish="'+m+'"]').length===2,mode);
    await page.waitForFunction(()=>[...document.querySelectorAll(".ans-token img")].every(i=>i.complete&&i.naturalWidth>0));
  };
  await check("carved");
  const myna=page.locator('.ans-token[aria-label="Myna"]');
  await myna.click();
  const snap=page.getByRole("button",{name:"Rácshoz igazítás"});
  assert.equal(await snap.getAttribute("aria-pressed"),"true");
  await snap.click();
  assert.equal(await snap.getAttribute("aria-pressed"),"false");
  await page.getByRole("button",{name:"Gyorsmenü bezárása"}).click();
  await myna.click();
  assert.equal(await snap.getAttribute("aria-pressed"),"false");
  await snap.click();
  await page.screenshot({path:"room-theme-screenshots/quick-"+width+".png"});
  await page.getByRole("button",{name:"Gyorsmenü bezárása"}).click();
  await page.locator('button[title="Kamera"]').click();
  const carve=page.getByRole("button",{name:"Faragott minik"});
  await carve.click();await check("normal");
  await carve.click();
  const low=page.getByRole("button",{name:"Takarékos mód"});
  await low.click();await check("low");
  await low.click();await check("carved");
  await page.getByRole("button",{name:"Eszközpanel bezárása"}).click();
  for(const size of width===390?[[844,390],[390,844]]:[[1440,900]]){
    await page.setViewportSize({width:size[0],height:size[1]});
    await fit.click();await check("carved");
    await page.waitForTimeout(500);
    // The 8K lower floor must stay inside the projected 490 × 350 map.
    const below=page.locator(".ans-map-below-plane");
    assert.ok(await below.locator(".ans-floor-backdrop").count()>0);
    assert.ok(await below.evaluate(el=>{
      const css=getComputedStyle(el);
      return css.overflowX==="hidden"&&css.overflowY==="hidden"&&el.scrollWidth>el.clientWidth;
    }),"Oversized lower floor spills onto the room");
    await page.screenshot({path:"room-theme-screenshots/carved-"+size[0]+".png"});
  }
  if(width===1440){
    for(let i=0;i<8;i++)await page.getByRole("button",{name:"Nagyítás",exact:true}).click();
    await page.waitForFunction(()=>[...document.querySelectorAll(".ans-token img")].every(i=>i.naturalWidth>=512));
    for(const mode of ["carved","normal"]){
      if(mode==="normal"){
        await page.locator('button[title="Kamera"]').click();
        await carve.click();
        await page.getByRole("button",{name:"Eszközpanel bezárása"}).click();
      }
      await check(mode);
      await page.waitForTimeout(500);
      await view.screenshot({path:"room-theme-screenshots/carved-"+mode+"-detail.png"});
    }
  }
}

async function checkCraftsman(browser){
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:900}});
  page.setDefaultTimeout(10000);
  page.on("pageerror",error=>console.error(error));
  page.on("dialog",dialog=>dialog.accept());
  await page.goto(new URL("craftsman.html",url).href);
  const guild=id=>page.getByLabel("Céh",{exact:true}).selectOption(id);
  const click=name=>page.getByRole("button",{name,exact:true}).click();
  const open=name=>page.locator("summary").filter({hasText:name}).first().click();
  const state=async i=>JSON.parse(await page.locator("#state").textContent())[i];
  for(const id of ["armiger","forgeknight"]){
   await guild(id);
   await click("Próbatámadás");
   assert.equal(await page.locator("#remaining").textContent(),"1");
   await open(id==="armiger"?"Páncélroham":"Robbanó fegyvertár");
   await click(id==="armiger"?"Sikertelen mentő":"Robbanás · Tőr");
   await page.waitForFunction(()=>document.querySelector("#remaining")?.textContent==="0");
  }
  await guild("bladeworker");
  await open("Vesztőrúna");
  await click("Bevésés · +1d6 erősebzés");
  assert.equal(await state(1),true);
  await open("Mesterségek ·");
  await click("Hárítás használata");
  assert.deepEqual(await state(0),["parry"]);
  await guild("calibaron");
  await open("Fegyverműves");
  await page.getByRole("button",{name:/^Hozzáadás/}).click();
  await click("Készlet elkészítése");
  assert.equal(await state(2),true);
  await guild("mechanaut");
  await page.getByLabel("Gépezet irányítása").selectOption("pilot");
  assert.equal(await state(3),"pilot");
  await guild("thunderlord");
  await page.getByRole("button",{name:/^Gömbvillám/}).click();
  assert.equal(await state(4),3);
  await guild("trapper");
  await open("Csapdamester");
  await click("Elkészült");
  assert.equal(await state(5),1);
  await guild("arcane-maester");
  await open("Mesterember ·");
  await open("Arkán tanoncság");
  await page.getByLabel("Varázslói trükk 1").selectOption({index:1});
  assert.ok((await state(6))[0]);
  await open("Kezdőfelszerelés és szerszámok");
  await page.getByRole("button",{name:/^B · Szegecselt/}).click();
  assert.equal(await state(7),"B");
  assert.equal(await state(8),2);
  console.log("Craftsman: eight guild panels passed at "+width+"px");
  await page.close();
 }
}
