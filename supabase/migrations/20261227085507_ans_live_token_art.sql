-- Add optional, narrowly scoped graphical references to the public projection.
create or replace function public.campaign_live_tokens_valid(value jsonb) returns boolean
language plpgsql immutable security invoker set search_path = '' as $$
declare item jsonb; art jsonb; seen text[] := array[]::text[]; token_id text;
begin
  if value is null or jsonb_typeof(value) <> 'array' or octet_length(value::text)>131072 then return false; end if;
  if jsonb_array_length(value)>150 then return false; end if;
  for item in select * from jsonb_array_elements(value) loop
    if jsonb_typeof(item)<>'object' then return false; end if;
    if not (item ?& array['id','label','x','y','diameter']) or (item - array['id','label','x','y','diameter','art']) <> '{}'::jsonb then return false; end if;
    if jsonb_typeof(item->'id')<>'string' or jsonb_typeof(item->'label')<>'string' or jsonb_typeof(item->'x')<>'number' or jsonb_typeof(item->'y')<>'number' or jsonb_typeof(item->'diameter')<>'number' then return false; end if;
    token_id:=item->>'id';
    if char_length(token_id) not between 1 and 128 or token_id=any(seen) or char_length(item->>'label') not between 1 and 80 then return false; end if;
    if (item->>'x')::numeric not between 0 and 1 or (item->>'y')::numeric not between 0 and 1 or (item->>'diameter')::numeric not between 0.0001 and 1 then return false; end if;
    if item ? 'art' then
      art:=item->'art';
      if jsonb_typeof(art)<>'object' then return false; end if;
      if not (art ?& array['path','kind','style','rotation']) or (art - array['path','kind','style','rotation']) <> '{}'::jsonb then return false; end if;
      if jsonb_typeof(art->'path')<>'string' or jsonb_typeof(art->'kind')<>'string' or jsonb_typeof(art->'style')<>'string' or jsonb_typeof(art->'rotation')<>'number' then return false; end if;
      if art->>'path' !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' or art->>'kind' not in ('image','video') or art->>'style' not in ('portrait','topdown') or (art->>'rotation')::numeric not between -360 and 360 then return false; end if;
    end if;
    seen:=array_append(seen,token_id);
  end loop;
  return true;
end $$;
create function public.campaign_live_art_matches_map(value jsonb,map_path text) returns boolean
language plpgsql immutable security invoker set search_path='' as $$
declare item jsonb;
begin
  if value is null or jsonb_typeof(value)<>'array' then return false; end if;
  for item in select * from jsonb_array_elements(value) loop
    if item ? 'art' and (map_path is null or split_part(item->'art'->>'path','/',1)||'/'||split_part(item->'art'->>'path','/',2) is distinct from map_path) then return false; end if;
  end loop;
  return true;
end $$;
revoke all on function public.campaign_live_art_matches_map(jsonb,text) from public,anon;
grant execute on function public.campaign_live_art_matches_map(jsonb,text) to authenticated;
alter table public.campaign_live_map add constraint live_token_art_scope check(public.campaign_live_art_matches_map(tokens,object_path));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('campaign-live-token-art','campaign-live-token-art',false,20971520,array['image/png','image/jpeg','image/webp','image/gif','video/webm','video/mp4']);
create policy live_token_art_dm_upload on storage.objects for insert to authenticated with check (
  bucket_id='campaign-live-token-art' and coalesce((select auth.jwt()->>'is_anonymous'),'false')<>'true'
  and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}$'
  and exists(select 1 from public.campaign_members m where m.campaign_id::text=split_part(name,'/',1) and m.user_id=(select auth.uid()) and m.role='dm')
  and exists(select 1 from public.campaign_live_map s where s.object_path=split_part(name,'/',1)||'/'||split_part(name,'/',2))
);
create policy live_token_art_read on storage.objects for select to authenticated using (
  bucket_id='campaign-live-token-art' and coalesce((select auth.jwt()->>'is_anonymous'),'false')<>'true'
  and (exists(select 1 from public.campaign_members m where m.campaign_id::text=split_part(name,'/',1) and m.user_id=(select auth.uid()) and m.role='dm')
    or exists(select 1 from public.campaign_live_map s where s.object_path=split_part(storage.objects.name,'/',1)||'/'||split_part(storage.objects.name,'/',2)
      and s.tokens @> jsonb_build_array(jsonb_build_object('art',jsonb_build_object('path',storage.objects.name)))))
);
create policy live_token_art_dm_cleanup on storage.objects for delete to authenticated using (
  bucket_id='campaign-live-token-art' and coalesce((select auth.jwt()->>'is_anonymous'),'false')<>'true'
  and exists(select 1 from public.campaign_members m where m.campaign_id::text=split_part(name,'/',1) and m.user_id=(select auth.uid()) and m.role='dm')
  and not exists(select 1 from public.campaign_live_map s where s.tokens @> jsonb_build_array(jsonb_build_object('art',jsonb_build_object('path',storage.objects.name))))
);
