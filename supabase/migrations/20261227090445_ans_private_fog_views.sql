alter table public.campaign_live_map add column fog_session uuid;
alter table public.campaign_live_map add constraint live_map_fog_exclusive check (fog_session is null or object_path is null);
create function ans_private.clear_fog_on_full_map() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.object_path is not null then new.fog_session := null; end if;
  return new;
end; $$;
create trigger clear_fog_on_full_map before insert or update on public.campaign_live_map for each row execute function ans_private.clear_fog_on_full_map();

create table public.campaign_fog_views (
  campaign_id uuid not null references public.campaign_live_map(campaign_id) on delete cascade,
  player_id uuid not null,
  player_role text not null default 'player' check (player_role = 'player'),
  fog_session uuid not null,
  object_path text not null unique,
  updated_at timestamptz not null default now(),
  primary key (campaign_id,player_id),
  foreign key (campaign_id,player_id,player_role) references public.campaign_members(campaign_id,user_id,role) on delete cascade,
  check (object_path ~ ('^'||campaign_id::text||'/'||fog_session::text||'/'||player_id::text||'/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'))
);
alter table public.campaign_fog_views enable row level security;
revoke all on public.campaign_fog_views from anon, authenticated;
grant select,insert,update,delete on public.campaign_fog_views to authenticated;
create policy fog_view_read on public.campaign_fog_views for select to authenticated using (
  coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true' and
  exists(select 1 from public.campaign_members m where m.campaign_id=campaign_fog_views.campaign_id and m.user_id=(select auth.uid()) and
    (m.role='dm' or (m.role='player' and player_id=m.user_id and exists(select 1 from public.campaign_live_map s where s.campaign_id=campaign_fog_views.campaign_id and s.fog_session=campaign_fog_views.fog_session and s.object_path is null))))
);
create policy fog_view_insert on public.campaign_fog_views for insert to authenticated with check (
  coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true' and
  exists(select 1 from public.campaign_members m where m.campaign_id=campaign_fog_views.campaign_id and m.user_id=(select auth.uid()) and m.role='dm') and
  exists(select 1 from public.campaign_live_map s where s.campaign_id=campaign_fog_views.campaign_id and s.fog_session=campaign_fog_views.fog_session and s.object_path is null)
);
create policy fog_view_update on public.campaign_fog_views for update to authenticated using (
  coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true' and exists(select 1 from public.campaign_members m where m.campaign_id=campaign_fog_views.campaign_id and m.user_id=(select auth.uid()) and m.role='dm')
) with check (
  coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true' and exists(select 1 from public.campaign_members m where m.campaign_id=campaign_fog_views.campaign_id and m.user_id=(select auth.uid()) and m.role='dm') and
  exists(select 1 from public.campaign_live_map s where s.campaign_id=campaign_fog_views.campaign_id and s.fog_session=campaign_fog_views.fog_session and s.object_path is null)
);
create policy fog_view_delete on public.campaign_fog_views for delete to authenticated using (
  coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true' and exists(select 1 from public.campaign_members m where m.campaign_id=campaign_fog_views.campaign_id and m.user_id=(select auth.uid()) and m.role='dm')
);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('campaign-fog-views','campaign-fog-views',false,10485760,array['image/png']);
create policy fog_asset_read on storage.objects for select to authenticated using (
  bucket_id='campaign-fog-views' and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true' and
  (exists(select 1 from public.campaign_members m where m.campaign_id::text=split_part(objects.name,'/',1) and m.user_id=(select auth.uid()) and m.role='dm') or
   exists(select 1 from public.campaign_fog_views f where f.object_path=objects.name and f.player_id=(select auth.uid())))
);
create policy fog_asset_upload on storage.objects for insert to authenticated with check (
  bucket_id='campaign-fog-views' and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true' and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}$' and
  exists(select 1 from public.campaign_members m where m.campaign_id::text=split_part(objects.name,'/',1) and m.user_id=(select auth.uid()) and m.role='dm') and
  exists(select 1 from public.campaign_live_map s where s.campaign_id::text=split_part(objects.name,'/',1) and s.fog_session::text=split_part(objects.name,'/',2) and s.object_path is null)
);
create policy fog_asset_cleanup on storage.objects for delete to authenticated using (
  bucket_id='campaign-fog-views' and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true' and
  exists(select 1 from public.campaign_members m where m.campaign_id::text=split_part(objects.name,'/',1) and m.user_id=(select auth.uid()) and m.role='dm') and
  not exists(select 1 from public.campaign_fog_views f where f.object_path=objects.name)
);
alter publication supabase_realtime add table public.campaign_fog_views;
