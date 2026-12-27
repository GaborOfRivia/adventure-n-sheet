-- Private signed-in DM map workspaces, entirely separate from published campaign maps.
create table public.user_map_workspaces (
  user_id uuid not null references auth.users(id) on delete cascade,
  workspace_key text not null check (workspace_key = 'personal' or workspace_key ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'),
  revision uuid not null,
  manifest jsonb not null check (
    jsonb_typeof(manifest) = 'object'
    and octet_length(manifest::text) <= 262144
    and jsonb_typeof(manifest->'activeId') is not distinct from 'string'
    and case when jsonb_typeof(manifest->'floors') = 'array'
      then jsonb_array_length(manifest->'floors') between 1 and 12 else false end
  ),
  primary key(user_id,workspace_key)
);
alter table public.user_map_workspaces enable row level security;
revoke all on public.user_map_workspaces from public, anon, authenticated;
grant select,insert on public.user_map_workspaces to authenticated;
grant update(revision,manifest) on public.user_map_workspaces to authenticated;
create policy workspace_owner_read on public.user_map_workspaces for select to authenticated using (
  user_id = (select auth.uid()) and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
);
create policy workspace_owner_insert on public.user_map_workspaces for insert to authenticated with check (
  user_id = (select auth.uid()) and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
);
create policy workspace_owner_update on public.user_map_workspaces for update to authenticated using (
  user_id = (select auth.uid()) and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
) with check (
  user_id = (select auth.uid()) and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('user-workspace-maps','user-workspace-maps',false,52428800,array['image/png','image/jpeg','image/webp','image/gif','video/webm','video/mp4']);
-- Immutable, user-owned paths: user UUID / personal or campaign UUID / asset UUID.
create policy workspace_asset_insert on storage.objects for insert to authenticated with check (
  bucket_id = 'user-workspace-maps'
  and split_part(name,'/',1) = (select auth.uid())::text
  and name ~ '^[0-9a-f-]{36}/(personal|[0-9a-f-]{36})/[0-9a-f-]{36}$'
  and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
);
create policy workspace_asset_read on storage.objects for select to authenticated using (
  bucket_id = 'user-workspace-maps'
  and split_part(name,'/',1) = (select auth.uid())::text
  and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
);
-- Failed uploads and replaced assets may be removed, but never the current map.
create policy workspace_asset_cleanup on storage.objects for delete to authenticated using (
  bucket_id = 'user-workspace-maps'
  and split_part(name,'/',1) = (select auth.uid())::text
  and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
  and not exists (
    select 1 from public.user_map_workspaces w
    where w.user_id=(select auth.uid()) and w.workspace_key=split_part(storage.objects.name,'/',2)
    and w.manifest @> jsonb_build_object('floors',jsonb_build_array(jsonb_build_object('path',storage.objects.name)))
  )
);
alter publication supabase_realtime add table public.user_map_workspaces;
