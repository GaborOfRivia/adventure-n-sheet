import {createClient} from "@supabase/supabase-js";

// Test-only Vite alias. The production URL/key validator is not changed.
const url=String(import.meta.env.VITE_ROOM_TEST_URL??"");
const key=String(import.meta.env.VITE_ROOM_TEST_KEY??"");
const parsed=new URL(url);
if(parsed.protocol!=="http:"||!["127.0.0.1","localhost"].includes(parsed.hostname)||parsed.port!=="54321"||!key)
  throw new Error("The authenticated fixture requires the disposable local Supabase API.");
if(!key.startsWith("sb_publishable_")){
  const payload=JSON.parse(atob(key.split(".")[1].replaceAll("-","+").replaceAll("_","/")));
  if(payload.role!=="anon")throw new Error("Only the local public key is allowed in the browser fixture.");
}
const client=createClient(url,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
export function getOnlineAuthClient(){return client;}
