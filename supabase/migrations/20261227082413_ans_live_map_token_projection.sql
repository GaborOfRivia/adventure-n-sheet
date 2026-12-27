-- One bounded, explicitly public token projection per active published map.
create function public.campaign_live_tokens_valid(value jsonb) returns boolean
language plpgsql immutable security invoker set search_path = '' as $$
declare item jsonb; seen text[] := array[]::text[]; token_id text;
begin
  if value is null or jsonb_typeof(value) <> 'array' or octet_length(value::text)>65536 then return false; end if;
  if jsonb_array_length(value)>150 then return false; end if;
  for item in select * from jsonb_array_elements(value) loop
    if jsonb_typeof(item)<>'object' then return false; end if;
    if not (item ?& array['id','label','x','y','diameter']) or (item - array['id','label','x','y','diameter']) <> '{}'::jsonb then return false; end if;
    if jsonb_typeof(item->'id')<>'string' or jsonb_typeof(item->'label')<>'string' or jsonb_typeof(item->'x')<>'number' or jsonb_typeof(item->'y')<>'number' or jsonb_typeof(item->'diameter')<>'number' then return false; end if;
    token_id:=item->>'id';
    if char_length(token_id) not between 1 and 128 or token_id=any(seen) or char_length(item->>'label') not between 1 and 80 then return false; end if;
    if (item->>'x')::numeric not between 0 and 1 or (item->>'y')::numeric not between 0 and 1 or (item->>'diameter')::numeric not between 0.0001 and 1 then return false; end if;
    seen:=array_append(seen,token_id);
  end loop;
  return true;
end $$;
revoke all on function public.campaign_live_tokens_valid(jsonb) from public,anon;
grant execute on function public.campaign_live_tokens_valid(jsonb) to authenticated;
alter table public.campaign_live_map add column tokens jsonb not null default '[]'::jsonb
  check (public.campaign_live_tokens_valid(tokens) and (object_path is not null or tokens='[]'::jsonb));
-- Also protect older clients: replacing or hiding a map always clears its token projection.
create function ans_private.reset_live_map_tokens() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if new.object_path is distinct from old.object_path then new.tokens:='[]'::jsonb; end if;
  return new;
end $$;
revoke all on function ans_private.reset_live_map_tokens() from public,anon,authenticated;
create trigger reset_live_map_tokens before update on public.campaign_live_map
for each row execute function ans_private.reset_live_map_tokens();
