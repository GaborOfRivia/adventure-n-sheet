import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {pathToFileURL} from "node:url";
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_DIR+"/node_modules/playwright/index.mjs").href);
await mkdir("room-theme-screenshots",{recursive:true});
const browser=await chromium.launch();
const url="http://127.0.0.1:4178/tests/room-theme-browser/index.html";
try{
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
    await page.goto(url+"?player");
    await page.locator(".ans-shared-map").waitFor();
    assert.equal(await page.getByRole("button",{name:"Szobatéma",exact:true}).count(),0);
    await context.close();
    console.log("Passed "+width+"x"+height+": picker, accent, scenery, local camera and player control isolation");
  }
}finally{await browser.close();}
