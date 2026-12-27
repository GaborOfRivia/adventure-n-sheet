begin;
insert into auth.users(id) values ('ac000000-0000-4000-8000-000000000001'),('ac000000-0000-4000-8000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','ac000000-0000-4000-8000-000000000001',true);
insert into storage.objects(bucket_id,name) values
('user-workspace-maps','ac000000-0000-4000-8000-000000000001/personal/ab000000-0000-4000-8000-000000000001'),
('user-workspace-maps','ac000000-0000-4000-8000-000000000001/personal/ab000000-0000-4000-8000-000000000002');
insert into public.user_map_workspaces(user_id,workspace_key,revision,manifest) values
('ac000000-0000-4000-8000-000000000001','personal','ae000000-0000-4000-8000-000000000001','{"activeId":"a","floors":[{"id":"a","path":"ac000000-0000-4000-8000-000000000001/personal/ab000000-0000-4000-8000-000000000001"}]}');
do $$ begin
  if (select count(*) from public.user_map_workspaces) <> 1 then raise exception 'owner read failed'; end if;
  update public.user_map_workspaces set revision='ae000000-0000-4000-8000-000000000002' where revision='ae000000-0000-4000-8000-000000000001';
  if not found then raise exception 'owner update failed'; end if;
  update public.user_map_workspaces set revision='ae000000-0000-4000-8000-000000000003' where revision='ae000000-0000-4000-8000-000000000001';
  if found then raise exception 'stale revision succeeded'; end if;
  delete from storage.objects where name like '%000000000001' and bucket_id='user-workspace-maps';
  if found then raise exception 'referenced map deletion permitted'; end if;
  delete from storage.objects where name like '%000000000002' and bucket_id='user-workspace-maps';
  if not found then raise exception 'orphan cleanup blocked'; end if;
  begin
    update public.user_map_workspaces set user_id='ac000000-0000-4000-8000-000000000002';
    raise exception 'owner change permitted';
  exception when insufficient_privilege then null; end;
  begin
    insert into storage.objects(bucket_id,name) values ('user-workspace-maps','ac000000-0000-4000-8000-000000000002/personal/ab000000-0000-4000-8000-000000000001');
    raise exception 'foreign folder upload permitted';
  exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','ac000000-0000-4000-8000-000000000002',true);
do $$ begin
  if exists(select 1 from public.user_map_workspaces) or exists(select 1 from storage.objects) then raise exception 'cross-account read leak'; end if;
  update public.user_map_workspaces set revision='ae000000-0000-4000-8000-000000000003';
  if found then raise exception 'cross-account write permitted'; end if;
  begin
    insert into public.user_map_workspaces(user_id,workspace_key,revision,manifest) values ('ac000000-0000-4000-8000-000000000001','personal','ae000000-0000-4000-8000-000000000003','{"activeId":"a","floors":[{}]}');
    raise exception 'foreign owner insert permitted';
  exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','ac000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"is_anonymous":true}',true);
do $$ begin
  if exists(select 1 from public.user_map_workspaces) or exists(select 1 from storage.objects) then raise exception 'anonymous signed-in read permitted'; end if;
end $$;
reset role;
do $$ begin
  if (select public from storage.buckets where id='user-workspace-maps') is distinct from false then raise exception 'bucket must be private'; end if;
end $$;
rollback;
