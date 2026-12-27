-- Assignments are readable by the assigned player and the DM, not other players.
-- Requests are absolute normalized destinations, never direct changes to the scene.
alter table public.campaign_members add constraint campaign_members_role_key unique(campaign_id,user_id,role);
create table public.campaign_live_token_owners (
  campaign_id uuid not null references public.campaign_live_map(campaign_id) on delete cascade,
  map_path text not null,
  token_id text not null check (char_length(token_id) between 1 and 128),
  player_id uuid not null,
  player_role text not null default 'player' check(player_role='player'),
  primary key(campaign_id,map_path,token_id),
  unique(campaign_id,map_path,token_id,player_id),
  foreign key(campaign_id,player_id,player_role) references public.campaign_members(campaign_id,user_id,role) on delete cascade,
  check(map_path ~ ('^'||campaign_id::text||'/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'))
);
create index live_token_owners_member_idx on public.campaign_live_token_owners(campaign_id,player_id,player_role);
create table public.campaign_live_token_moves (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null,
  map_path text not null,
  token_id text not null,
  player_id uuid not null,
  x numeric not null check(x between 0 and 1),
  y numeric not null check(y between 0 and 1),
  created_at timestamptz not null default now(),
  unique(campaign_id,map_path,token_id),
  foreign key(campaign_id,map_path,token_id,player_id) references public.campaign_live_token_owners(campaign_id,map_path,token_id,player_id) on delete cascade
);
alter table public.campaign_live_token_owners enable row level security;
alter table public.campaign_live_token_moves enable row level security;
revoke all on public.campaign_live_token_owners,public.campaign_live_token_moves from public,anon,authenticated;
grant select,delete on public.campaign_live_token_owners,public.campaign_live_token_moves to authenticated;
grant insert(campaign_id,map_path,token_id,player_id) on public.campaign_live_token_owners to authenticated;
grant insert(campaign_id,map_path,token_id,player_id,x,y) on public.campaign_live_token_moves to authenticated;
create policy token_owner_read on public.campaign_live_token_owners for select to authenticated using (
 coalesce((select auth.jwt()->>'is_anonymous'),'false')<>'true'
 and exists(select 1 from public.campaign_members m where m.campaign_id=campaign_live_token_owners.campaign_id and m.user_id=(select auth.uid()) and (m.role='dm' or (m.role='player' and m.user_id=campaign_live_token_owners.player_id)))
);
create policy token_owner_dm_insert on public.campaign_live_token_owners for insert to authenticated with check (
 coalesce((select auth.jwt()->>'is_anonymous'),'false')<>'true'
 and exists(select 1 from public.campaign_members m where m.campaign_id=campaign_live_token_owners.campaign_id and m.user_id=(select auth.uid()) and m.role='dm')
 and exists(select 1 from public.campaign_live_map s where s.campaign_id=campaign_live_token_owners.campaign_id and s.object_path=campaign_live_token_owners.map_path and s.tokens @> jsonb_build_array(jsonb_build_object('id',campaign_live_token_owners.token_id)))
);
create policy token_owner_dm_delete on public.campaign_live_token_owners for delete to authenticated using (
 coalesce((select auth.jwt()->>'is_anonymous'),'false')<>'true'
 and exists(select 1 from public.campaign_members m where m.campaign_id=campaign_live_token_owners.campaign_id and m.user_id=(select auth.uid()) and m.role='dm')
);
create policy token_move_read on public.campaign_live_token_moves for select to authenticated using (
 coalesce((select auth.jwt()->>'is_anonymous'),'false')<>'true'
 and exists(select 1 from public.campaign_members m where m.campaign_id=campaign_live_token_moves.campaign_id and m.user_id=(select auth.uid()) and (m.role='dm' or (m.role='player' and m.user_id=campaign_live_token_moves.player_id)))
);
create policy token_move_player_insert on public.campaign_live_token_moves for insert to authenticated with check (
 coalesce((select auth.jwt()->>'is_anonymous'),'false')<>'true' and player_id=(select auth.uid())
 and exists(select 1 from public.campaign_members m where m.campaign_id=campaign_live_token_moves.campaign_id and m.user_id=(select auth.uid()) and m.role='player')
 and exists(select 1 from public.campaign_live_token_owners o where o.campaign_id=campaign_live_token_moves.campaign_id and o.map_path=campaign_live_token_moves.map_path and o.token_id=campaign_live_token_moves.token_id and o.player_id=(select auth.uid()))
 and exists(select 1 from public.campaign_live_map s where s.campaign_id=campaign_live_token_moves.campaign_id and s.object_path=campaign_live_token_moves.map_path and s.tokens @> jsonb_build_array(jsonb_build_object('id',campaign_live_token_moves.token_id)))
);
create policy token_move_delete on public.campaign_live_token_moves for delete to authenticated using (
 coalesce((select auth.jwt()->>'is_anonymous'),'false')<>'true'
 and exists(select 1 from public.campaign_members m where m.campaign_id=campaign_live_token_moves.campaign_id and m.user_id=(select auth.uid()) and (m.role='dm' or (m.role='player' and m.user_id=campaign_live_token_moves.player_id)))
);
-- A hidden/replaced token loses its ownership and pending commands atomically.
create or replace function ans_private.reset_live_map_tokens() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if new.object_path is distinct from old.object_path then new.tokens:='[]'::jsonb; end if;
  if new.object_path is distinct from old.object_path or new.tokens is distinct from old.tokens then
    delete from public.campaign_live_token_owners o where o.campaign_id=old.campaign_id
      and (o.map_path is distinct from new.object_path or not (new.tokens @> jsonb_build_array(jsonb_build_object('id',o.token_id))));
  end if;
  return new;
end $$;
alter publication supabase_realtime add table public.campaign_live_token_moves;
