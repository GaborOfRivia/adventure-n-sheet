import type {SupabaseClient} from "@supabase/supabase-js";
import {DEFAULT_ROOM_THEME,isRoomThemeId,canChangeRoomTheme} from "../components/roomThemes";
import {getOnlineAuthClient} from "./onlineAuthClient";
export function createRoomThemeClient(client:SupabaseClient|null){
  return {
    async read(campaign:string):Promise<string>{
      if(!client)throw new Error("A témaszinkronizálás nem érhető el.");
      const {data,error}=await client.from("campaign_room_themes").select("theme_id").eq("campaign_id",campaign).maybeSingle();
      if(error)throw error;
      return isRoomThemeId(data?.theme_id)?data.theme_id:DEFAULT_ROOM_THEME.id;
    },
    async save(campaign:string,role:unknown,id:string):Promise<void>{
      if(!client||!canChangeRoomTheme(role,id))throw new Error("A témaváltás nem engedélyezett.");
      // Avoid updating the campaign primary key; the database grants only theme_id updates.
      const {data,error}=await client.from("campaign_room_themes").update({theme_id:id}).eq("campaign_id",campaign).select("theme_id").maybeSingle();
      if(error)throw error;
      if(data)return;
      const inserted=await client.from("campaign_room_themes").insert({campaign_id:campaign,theme_id:id});
      if(inserted.error)throw inserted.error;
    },
    subscribe(campaign:string,onRefresh:()=>void):()=>void{
      if(!client)return ()=>{};
      const filter={schema:"public",table:"campaign_room_themes",filter:"campaign_id=eq."+campaign};
      const channel=client.channel("room-theme:"+campaign)
        .on("postgres_changes",{...filter,event:"INSERT"},onRefresh)
        .on("postgres_changes",{...filter,event:"UPDATE"},onRefresh)
        .subscribe(status=>{if(status==="SUBSCRIBED")onRefresh();});
      return ()=>{void client.removeChannel(channel);};
    }
  };
}
export function getRoomThemeClient(){return createRoomThemeClient(getOnlineAuthClient());}
