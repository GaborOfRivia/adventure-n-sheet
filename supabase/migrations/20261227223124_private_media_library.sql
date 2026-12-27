-- Account-wide private, immutable media. Campaigns reference these objects;
-- publishing campaign content remains an explicit, separate operation.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('user-media-library','user-media-library',false,52428800,array[
  'image/png','image/jpeg','image/webp','image/gif','video/webm','video/mp4',
  'model/gltf-binary','audio/mpeg','audio/ogg','audio/wav','audio/mp4','audio/webm'
]);

create table public.user_media_assets (
  user_id uuid not null references auth.users(id) on delete cascade,
  id uuid not null,
  name text not null check (length(btrim(name)) between 1 and 200),
  folder text not null default '' check (length(folder) <= 100),
  category text not null check (category in ('map','token','model','audio','effect')),
  mime text not null,
  bytes bigint not null check (bytes between 1 and 52428800),
  created_at timestamptz not null default now(),
  search_text text generated always as (name || ' ' || folder) stored,
  primary key(user_id,id),
  check (case
    when category in ('map','token','effect') then mime in ('image/png','image/jpeg','image/webp','image/gif','video/webm','video/mp4')
    when category='model' then mime='model/gltf-binary'
    when category='audio' then mime in ('audio/mpeg','audio/ogg','audio/wav','audio/mp4','audio/webm')
    else false end)
);
create index user_media_assets_recent_idx on public.user_media_assets(user_id,created_at desc,id);
create index user_media_assets_category_idx on public.user_media_assets(user_id,category,created_at desc,id);
alter table public.user_media_assets enable row level security;
revoke all on public.user_media_assets from public,anon,authenticated;
grant select on public.user_media_assets to authenticated;
grant insert(user_id,id,name,folder,category,mime,bytes) on public.user_media_assets to authenticated;
grant update(folder) on public.user_media_assets to authenticated;

create policy media_owner_read on public.user_media_assets for select to authenticated using (
  user_id=(select auth.uid()) and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
);
create policy media_owner_register on public.user_media_assets for insert to authenticated with check (
  user_id=(select auth.uid()) and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
  and exists (
    select 1 from storage.objects o where o.bucket_id='user-media-library'
      and o.name=user_media_assets.user_id::text || '/' || user_media_assets.id::text
      and o.metadata->>'size'=user_media_assets.bytes::text
      and o.metadata->>'mimetype'=user_media_assets.mime
  )
);
create policy media_owner_folder on public.user_media_assets for update to authenticated using (
  user_id=(select auth.uid()) and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
) with check (
  user_id=(select auth.uid()) and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
);

create policy media_object_insert on storage.objects for insert to authenticated with check (
  bucket_id='user-media-library' and split_part(name,'/',1)=(select auth.uid())::text
  and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
);
create policy media_object_read on storage.objects for select to authenticated using (
  bucket_id='user-media-library' and split_part(name,'/',1)=(select auth.uid())::text
  and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
);
-- Only failed/unregistered uploads may be cleaned up by clients. Registered
-- assets cannot be deleted/replaced until safe cross-campaign removal exists.
create policy media_object_cleanup on storage.objects for delete to authenticated using (
  bucket_id='user-media-library' and split_part(name,'/',1)=(select auth.uid())::text
  and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
  and not exists (select 1 from public.user_media_assets a
    where a.user_id=(select auth.uid()) and a.user_id::text || '/' || a.id::text=storage.objects.name)
);

create function public.user_media_usage() returns bigint
language sql stable security invoker set search_path='' as $$
  select coalesce(sum(bytes),0)::bigint from public.user_media_assets
  where user_id=(select auth.uid())
$$;
revoke all on function public.user_media_usage() from public,anon,authenticated;
grant execute on function public.user_media_usage() to authenticated;
