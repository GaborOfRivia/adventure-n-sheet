-- A scene may reference only its campaign path (table CHECK). The client uploads
-- before publishing. Avoid mutually recursive RLS between storage and scenes.
alter policy live_map_dm_insert on public.campaign_live_map with check (
  coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
  and exists(select 1 from public.campaign_members m where m.campaign_id=campaign_live_map.campaign_id and m.user_id=(select auth.uid()) and m.role='dm')
);
alter policy live_map_dm_update on public.campaign_live_map with check (
  coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
  and exists(select 1 from public.campaign_members m where m.campaign_id=campaign_live_map.campaign_id and m.user_id=(select auth.uid()) and m.role='dm')
);
