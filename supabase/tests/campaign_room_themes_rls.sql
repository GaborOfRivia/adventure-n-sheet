-- Execute only on an isolated test database after applying the real foundation and theme proposal.
begin;
insert into auth.users(id) values ('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002'),('00000000-0000-4000-8000-000000000003');
insert into public.campaigns(id,owner_id,name) values
 ('10000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000001','Fixture one'),
 ('10000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000003','Fixture two'),
 ('10000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000001','Fixture three');
insert into public.campaign_members(campaign_id,user_id,role) values
 ('10000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000001','dm'),
 ('10000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002','player'),
 ('10000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000003','dm'),
 ('10000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000001','dm'),
 ('10000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000002','player');

set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
insert into public.campaign_room_themes(campaign_id) values ('10000000-0000-4000-8000-000000000001');
do $$
begin
  if (select theme_id from public.campaign_room_themes where campaign_id='10000000-0000-4000-8000-000000000001') is distinct from 'hearth' then raise exception 'default theme missing'; end if;
  update public.campaign_room_themes set theme_id='druid-grove' where campaign_id='10000000-0000-4000-8000-000000000001';
  if not found then raise exception 'DM update blocked'; end if;
  begin
    update public.campaign_room_themes set theme_id='invalid' where campaign_id='10000000-0000-4000-8000-000000000001';
    raise exception 'invalid theme accepted';
  exception when check_violation then null; end;
  begin
    insert into public.campaign_room_themes(campaign_id,theme_id) values ('10000000-0000-4000-8000-000000000002','cell');
    raise exception 'cross-campaign insertion permitted';
  exception when insufficient_privilege then null; end;
  begin
    update public.campaign_room_themes set campaign_id='10000000-0000-4000-8000-000000000003' where campaign_id='10000000-0000-4000-8000-000000000001';
    raise exception 'campaign key update permitted';
  exception when insufficient_privilege then null; end;
end $$;

select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000003',true);
insert into public.campaign_room_themes(campaign_id,theme_id) values ('10000000-0000-4000-8000-000000000002','cell');
do $$ begin
  if (select count(*) from public.campaign_room_themes) <> 1 then raise exception 'non-member campaign leak'; end if;
  update public.campaign_room_themes set theme_id='hearth' where campaign_id='10000000-0000-4000-8000-000000000001';
  if found then raise exception 'cross-campaign update permitted'; end if;
end $$;

select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',true);
do $$ begin
  if (select count(*) from public.campaign_room_themes) <> 1 or
     (select theme_id from public.campaign_room_themes where campaign_id='10000000-0000-4000-8000-000000000001') is distinct from 'druid-grove' then
      raise exception 'player theme read or campaign isolation failed';
  end if;
  update public.campaign_room_themes set theme_id='cell' where campaign_id='10000000-0000-4000-8000-000000000001';
  if found then raise exception 'player update permitted'; end if;
  begin
    insert into public.campaign_room_themes(campaign_id,theme_id) values ('10000000-0000-4000-8000-000000000003','cell');
    raise exception 'player insertion permitted';
  exception when insufficient_privilege then null; end;
  begin
    delete from public.campaign_room_themes where campaign_id='10000000-0000-4000-8000-000000000001';
    raise exception 'player deletion permitted';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
-- Simulate removal from campaign; a subsequent read must lose access.
delete from public.campaign_members where campaign_id='10000000-0000-4000-8000-000000000001' and user_id='00000000-0000-4000-8000-000000000002';
set local role authenticated;
do $$ begin
  if exists(select 1 from public.campaign_room_themes) then raise exception 'removed player retained access'; end if;
end $$;
reset role;
set local role anon;
do $$ begin
  begin
    perform theme_id from public.campaign_room_themes;
    raise exception 'anon read permitted';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
do $$ begin
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='campaign_room_themes') then
    raise exception 'realtime publication missing';
  end if;
  if (select count(*) from information_schema.columns where table_schema='public' and table_name='campaign_room_themes') <> 2 then
    raise exception 'unexpected shared payload columns';
  end if;
end $$;
rollback;
