import assert from "node:assert/strict";
import {randomBytes,randomUUID} from "node:crypto";
import {pathToFileURL} from "node:url";
import {readFile,mkdir} from "node:fs/promises";
import {createClient,type SupabaseClient} from "@supabase/supabase-js";
import {createRoomThemeClient} from "../../src/lib/roomThemeClient";

const status=JSON.parse(await readFile(process.env.ROOM_TEST_STATUS!,"utf8"));
const url=status.API_URL??status.api_url;
const publicKey=status.ANON_KEY??status.PUBLISHABLE_KEY??status.anon_key??status.publishable_key;
const adminKey=status.SERVICE_ROLE_KEY??status.SECRET_KEY??status.service_role_key??status.secret_key;
const parsed=new URL(url);
assert.ok(parsed.protocol==="http:"&&["127.0.0.1","localhost"].includes(parsed.hostname)&&parsed.port==="54321","Never use a hosted project in this test");
assert.ok(publicKey&&adminKey,"Local API keys required");
const make=(key:string)=>createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
const admin=make(adminKey);
const clients:SupabaseClient[]=[admin];
async function account(){
  const email="room-"+randomUUID()+"@example.test";
  const password=randomBytes(24).toString("base64url")+"aA1!";
  const created=await admin.auth.admin.createUser({email,password,email_confirm:true});
  assert.equal(created.error,null,"Local fixture user creation");
  const client=make(publicKey);
  clients.push(client);
  const signed=await client.auth.signInWithPassword({email,password});
  assert.equal(signed.error,null,"Local fixture sign in");
  // Postgres Changes Realtime authorization is evaluated against the channel JWT.
  // Explicitly attach the freshly issued session token before subscribing: in an
  // isolated script there is no browser auth lifecycle to synchronize it for us.
  assert.ok(signed.data.session?.access_token,"Local fixture access token");
  await client.realtime.setAuth(signed.data.session.access_token);
  return {email,password,client};
}
function ok<T>(result:{data:T;error:unknown}):T{
  assert.equal(result.error,null);return result.data;
}
function sleep(ms:number){return new Promise(resolve=>setTimeout(resolve,ms));}
async function until(test:()=>boolean,description:string,timeout=10000){
  const deadline=Date.now()+timeout;
  while(Date.now()<deadline){if(test())return;await sleep(50);}
  throw new Error("Timed out: "+description);
}
async function watch(client:SupabaseClient,topic:string,filter?:string){
  const events:Array<{eventType:string;new:Record<string,unknown>}>=[];let ready=false,subscribeError:string|undefined;
  // A Phoenix channel join alone is not proof the replication slot is streaming.
  // Request the Realtime server's postgres_changes readiness acknowledgement.
  const channel=client.channel(topic,{config:{postgres_changes_options:{wait:true,timeout:18000}}}).on("postgres_changes",{event:"*",schema:"public",table:"campaign_room_themes",...(filter?{filter}:{})},payload=>{
    if(payload.eventType!=="DELETE")events.push({eventType:payload.eventType,new:payload.new});
  }).subscribe((status,error)=>{
    if(status==="SUBSCRIBED")ready=true;
    else if(status==="CHANNEL_ERROR"||status==="TIMED_OUT")subscribeError=error?.message??status;
  });
  await until(()=>ready||!!subscribeError,"Realtime subscription "+topic,25000);
  assert.equal(subscribeError,undefined,"Realtime subscription "+topic);
  return {channel,events};
}
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_DIR+"/node_modules/playwright/index.mjs").href);
await mkdir("room-theme-online-screenshots",{recursive:true});
const browser=await chromium.launch({args:["--enable-unsafe-swiftshader"]});
try{
  const dm=await account(), player=await account(), outsider=await account();
  const campaign=ok(await dm.client.rpc("create_campaign",{p_name:"CI shared room"}));
  const invite=ok(await dm.client.rpc("issue_invite",{p_campaign:campaign,p_hours:1}));
  assert.equal(ok(await player.client.rpc("redeem_invite",{p_token:invite[0].token})),campaign);
  const other=ok(await outsider.client.rpc("create_campaign",{p_name:"CI separate room"}));
  const playerApi=createRoomThemeClient(player.client),otherApi=createRoomThemeClient(outsider.client);
  const dmApi=createRoomThemeClient(dm.client);
  const playerWatch=await watch(player.client,"test-player","campaign_id=eq."+campaign);
  // An unfiltered malicious subscription must still receive only rows the caller may SELECT.
  const outsiderWatch=await watch(outsider.client,"test-outsider");
  await otherApi.save(other,"dm","dark-fantasy");
  await until(()=>outsiderWatch.events.some(e=>e.new.campaign_id===other),"outsider own-campaign control event");
  const dmContext=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
  const playerContext=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:"reduce"});
  async function enter(context:any,account:{email:string;password:string},id:string){
    const page=await context.newPage();
    await page.goto("http://127.0.0.1:4178/tests/room-theme-online/index.html?campaign="+id);
    await page.getByLabel("Email").fill(account.email);
    await page.getByLabel("Password").fill(account.password);
    await page.getByRole("button",{name:"Sign in"}).click();
    await page.locator(".ans-battlemap").waitFor();
    return page;
  }
  const dmPage=await enter(dmContext,dm,campaign);
  let playerPage=await enter(playerContext,player,campaign);
  const playerRoot=()=>playerPage.locator(".ans-battlemap");
  assert.equal(await playerPage.getByRole("button",{name:"Szobatéma",exact:true}).count(),0);
  await dmPage.getByRole("button",{name:"Szobatéma",exact:true}).click();
  const panel=dmPage.getByRole("region",{name:"Szobatémák"});
  async function choose(label:string,theme:string){
    const button=panel.getByRole("button",{name:new RegExp(label)});
    // This is a local state mutation, not navigation; verify the UI and actual database write below.
    await button.click({noWaitAfter:true});
    await dmPage.waitForFunction((id:string)=>document.querySelector(".ans-battlemap")?.getAttribute("data-room-theme")===id,theme);
    const deadline=Date.now()+10000;
    while(Date.now()<deadline){if(await dmApi.read(campaign)===theme)return;await sleep(100);}
    throw new Error("Theme was not persisted: "+theme);
  }
  await choose("Druida liget","druid-grove");
  await until(()=>playerWatch.events.some(e=>e.eventType==="INSERT"&&e.new.theme_id==="druid-grove"),"player receives committed INSERT");
  await playerPage.waitForFunction(()=>document.querySelector(".ans-battlemap")?.getAttribute("data-room-theme")==="druid-grove",{},{timeout:10000});
  assert.equal(await playerRoot().evaluate((el:HTMLElement)=>el.style.getPropertyValue("--room-accent")),"#3E5C48");
  assert.equal(await playerPage.locator(".ans-room-scenery").getAttribute("data-theme"),"druid-grove");
  await dmPage.screenshot({path:"room-theme-online-screenshots/dm-desktop.png"});
  await playerPage.screenshot({path:"room-theme-online-screenshots/player-mobile.png"});

  // Bypass the UI and lie about the role: PostgREST/RLS must deny the request.
  await assert.rejects(playerApi.save(campaign,"dm","cell"));
  const direct=ok(await player.client.from("campaign_room_themes").update({theme_id:"cell"}).eq("campaign_id",campaign).select("theme_id"));
  assert.deepEqual(direct,[]);
  assert.equal(await dmApi.read(campaign),"druid-grove");
  assert.deepEqual(ok(await outsider.client.from("campaign_room_themes").select("*").eq("campaign_id",campaign)),[]);

  // Close the player's session while a new theme is committed, then sign in again.
  await playerContext.close();
  await choose("Sötét cella","cell");
  await until(()=>playerWatch.events.some(e=>e.eventType==="UPDATE"&&e.new.theme_id==="cell"),"player receives committed UPDATE");
  const returning=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:"reduce"});
  playerPage=await enter(returning,player,campaign);
  await playerPage.waitForFunction(()=>document.querySelector(".ans-battlemap")?.getAttribute("data-room-theme")==="cell");
  assert.equal(await playerRoot().evaluate((el:HTMLElement)=>el.style.getPropertyValue("--room-accent")),"#E88932");

  // Wait for a later authorized control event, so an absence isn't merely a disconnected observer.
  await otherApi.save(other,"dm","high-fantasy");
  await until(()=>outsiderWatch.events.some(e=>e.new.campaign_id===other&&e.new.theme_id==="high-fantasy"),"outsider receives own update");
  assert.ok(outsiderWatch.events.every(e=>e.new.campaign_id===other),"Cross-campaign Realtime leak");
  assert.ok(playerWatch.events.every(e=>e.new.campaign_id===campaign),"Player received another campaign");
  for(const event of [...playerWatch.events,...outsiderWatch.events])assert.deepEqual(Object.keys(event.new).sort(),["campaign_id","theme_id"]);
  assert.equal(await otherApi.read(other),"high-fantasy");
  console.log("Passed: real authentication, DM writes, player UI and live INSERT/UPDATE, reconnect, malicious role and cross-campaign Realtime denial, theme-only payload");
}finally{
  await browser.close();
  await Promise.all(clients.map(client=>client.removeAllChannels()));
}
