begin;
insert into auth.users(id) values ('ac000000-0000-4000-8000-000000000003'),('ac000000-0000-4000-8000-000000000004');
set local role authenticated;
select set_config('request.jwt.claim.sub','ac000000-0000-4000-8000-000000000003',true);
insert into storage.objects(bucket_id,name,metadata) values
('user-media-library','ac000000-0000-4000-8000-000000000003/ab000000-0000-4000-8000-000000000001','{"size":24,"mimetype":"image/png"}'),
('user-media-library','ac000000-0000-4000-8000-000000000003/ab000000-0000-4000-8000-000000000002','{"size":25,"mimetype":"image/png"}');
insert into public.user_media_assets(user_id,id,name,folder,category,mime,bytes)
values ('ac000000-0000-4000-8000-000000000003','ab000000-0000-4000-8000-000000000001','forest.png','Maps','map','image/png',24);
do $$ begin
  if (select count(*) from public.user_media_assets)<>1 or public.user_media_usage()<>24 then raise exception 'owner registry read or usage failed'; end if;
  update public.user_media_assets set folder='Woods';
  if not found then raise exception 'folder update denied'; end if;
  begin
    update public.user_media_assets set bytes=1;
    raise exception 'immutable bytes modified';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.user_media_assets(user_id,id,name,category,mime,bytes)
    values ('ac000000-0000-4000-8000-000000000003','ab000000-0000-4000-8000-000000000002','fraud.png','map','image/png',1);
    raise exception 'forged byte count permitted';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.user_media_assets(user_id,id,name,category,mime,bytes)
    values ('ac000000-0000-4000-8000-000000000003','ab000000-0000-4000-8000-000000000003','missing.png','map','image/png',1);
    raise exception 'registration without object permitted';
  exception when insufficient_privilege then null; end;
  delete from storage.objects where bucket_id='user-media-library' and name like '%000000000001';
  if found then raise exception 'registered asset deleted'; end if;
  delete from storage.objects where bucket_id='user-media-library' and name like '%000000000002';
  if not found then raise exception 'orphan cleanup blocked'; end if;
  begin
    insert into storage.objects(bucket_id,name) values ('user-media-library','ac000000-0000-4000-8000-000000000004/ab000000-0000-4000-8000-000000000001');
    raise exception 'foreign storage upload permitted';
  exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','ac000000-0000-4000-8000-000000000004',true);
do $$ begin
  if exists(select 1 from public.user_media_assets) or exists(select 1 from storage.objects) or public.user_media_usage()<>0 then raise exception 'cross-account leak'; end if;
  update public.user_media_assets set folder='stolen';
  if found then raise exception 'cross-account update'; end if;
end $$;
select set_config('request.jwt.claim.sub','ac000000-0000-4000-8000-000000000003',true);
select set_config('request.jwt.claims','{"is_anonymous":true}',true);
do $$ begin
  if exists(select 1 from public.user_media_assets) or exists(select 1 from storage.objects) or public.user_media_usage()<>0 then raise exception 'anonymous signed-in leak'; end if;
end $$;
reset role;
do $$ begin
  if (select public from storage.buckets where id='user-media-library') is distinct from false then raise exception 'library bucket must be private'; end if;
end $$;
rollback;
