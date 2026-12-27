-- Only the explicitly published scene is accessible to campaign members.
create table public.campaign_live_map (
  campaign_id uuid primary key references public.campaigns(id) on delete cascade,
  object_path text,
  media_kind text,
  map_name text,
  updated_at timestamptz not null default now(),
  constraint campaign_live_map_shape check (
    (object_path is null and media_kind is null and map_name is null)
    or (object_path is not null and media_kind is not null and map_name is not null
      and media_kind in ('image','video') and char_length(map_name) between 1 and 200
      and object_path ~ ('^' || campaign_id::text || '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'))
  )
);
alter table public.campaign_live_map enable row level security;
revoke all on public.campaign_live_map from public,anon,authenticated;
grant select,insert,update on public.campaign_live_map to authenticated;
create policy live_map_member_read on public.campaign_live_map for select to authenticated using (
  coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
  and exists(select 1 from public.campaign_members m where m.campaign_id=campaign_live_map.campaign_id and m.user_id=(select auth.uid()))
);
create policy live_map_dm_insert on public.campaign_live_map for insert to authenticated with check (
  coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
  and exists(select 1 from public.campaign_members m where m.campaign_id=campaign_live_map.campaign_id and m.user_id=(select auth.uid()) and m.role='dm')
  and (object_path is null or exists(select 1 from storage.objects o where o.bucket_id='campaign-live-maps' and o.name=object_path))
);
create policy live_map_dm_update on public.campaign_live_map for update to authenticated using (
  coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
  and exists(select 1 from public.campaign_members m where m.campaign_id=campaign_live_map.campaign_id and m.user_id=(select auth.uid()) and m.role='dm')
) with check (
  coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
  and exists(select 1 from public.campaign_members m where m.campaign_id=campaign_live_map.campaign_id and m.user_id=(select auth.uid()) and m.role='dm')
  and (object_path is null or exists(select 1 from storage.objects o where o.bucket_id='campaign-live-maps' and o.name=object_path))
);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('campaign-live-maps','campaign-live-maps',false,52428800,array['image/png','image/jpeg','image/webp','image/gif','video/webm','video/mp4']);
create policy live_map_asset_dm_upload on storage.objects for insert to authenticated with check (
  bucket_id='campaign-live-maps'
  and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
  and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}$'
  and exists(select 1 from public.campaign_members m where m.campaign_id::text=split_part(name,'/',1) and m.user_id=(select auth.uid()) and m.role='dm')
);
create policy live_map_asset_read on storage.objects for select to authenticated using (
  bucket_id='campaign-live-maps'
  and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
  and (
    exists(select 1 from public.campaign_members m where m.campaign_id::text=split_part(name,'/',1) and m.user_id=(select auth.uid()) and m.role='dm')
    or exists(select 1 from public.campaign_live_map s where s.object_path=storage.objects.name)
  )
);
-- Only unpublished files may be removed; a published file remains available.
create policy live_map_asset_dm_cleanup on storage.objects for delete to authenticated using (
  bucket_id='campaign-live-maps'
  and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
  and exists(select 1 from public.campaign_members m where m.campaign_id::text=split_part(name,'/',1) and m.user_id=(select auth.uid()) and m.role='dm')
  and not exists(select 1 from public.campaign_live_map s where s.object_path=storage.objects.name)
);
alter publication supabase_realtime add table public.campaign_live_map;
