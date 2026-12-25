create table ans_private.campaign_invites (
 id uuid primary key default gen_random_uuid(),
 campaign_id uuid not null references public.campaigns(id) on delete cascade,
 token_hash bytea not null unique,
 expires_at timestamptz not null,
 revoked_at timestamptz,
 redeemed_at timestamptz
);
alter table ans_private.campaign_invites enable row level security;
revoke all on ans_private.campaign_invites from public,anon,authenticated;
create index campaign_invites_campaign_idx on ans_private.campaign_invites(campaign_id);
create function ans_private.issue_invite(p_campaign uuid,p_hours integer) returns table(invite_id uuid,token text) language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); secret text:=gen_random_uuid()::text||gen_random_uuid()::text;
begin
 if actor is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) or not exists(select 1 from public.campaign_members where campaign_id=p_campaign and user_id=actor and role='dm') then raise exception 'Forbidden' using errcode='42501'; end if;
 if p_hours is null or p_hours not between 1 and 168 then raise exception 'Invalid expiry' using errcode='22023'; end if;
 return query insert into ans_private.campaign_invites(campaign_id,token_hash,expires_at) values(p_campaign,sha256(convert_to(secret,'UTF8')),now()+make_interval(hours=>p_hours)) returning id,secret;
end; $$;
create function ans_private.redeem_invite(p_token text) returns uuid language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); cid uuid;
begin
 if actor is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'Forbidden' using errcode='42501'; end if;
 if p_token is null or length(p_token)<>72 then raise exception 'Invalid invite' using errcode='22023'; end if;
 update ans_private.campaign_invites set redeemed_at=clock_timestamp() where token_hash=sha256(convert_to(p_token,'UTF8')) and revoked_at is null and redeemed_at is null and expires_at>clock_timestamp() returning campaign_id into cid;
 if cid is null then raise exception 'Invalid invite' using errcode='22023'; end if;
 insert into public.campaign_members(campaign_id,user_id,role) values(cid,actor,'player');
 return cid;
end; $$;
create function ans_private.revoke_invite(p_id uuid) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'Forbidden' using errcode='42501'; end if;
 update ans_private.campaign_invites i set revoked_at=clock_timestamp() where i.id=p_id and i.revoked_at is null and i.redeemed_at is null and exists(select 1 from public.campaign_members m where m.campaign_id=i.campaign_id and m.user_id=auth.uid() and m.role='dm');
 return found;
end; $$;
create function public.issue_invite(p_campaign uuid,p_hours integer default 24) returns table(invite_id uuid,token text) language sql security invoker set search_path='' as $$ select * from ans_private.issue_invite(p_campaign,p_hours); $$;
create function public.redeem_invite(p_token text) returns uuid language sql security invoker set search_path='' as $$ select ans_private.redeem_invite(p_token); $$;
create function public.revoke_invite(p_id uuid) returns boolean language sql security invoker set search_path='' as $$ select ans_private.revoke_invite(p_id); $$;
revoke all on function ans_private.issue_invite(uuid,integer) from public,anon,authenticated;
grant execute on function ans_private.issue_invite(uuid,integer) to authenticated;
revoke all on function ans_private.redeem_invite(text) from public,anon,authenticated;
grant execute on function ans_private.redeem_invite(text) to authenticated;
revoke all on function ans_private.revoke_invite(uuid) from public,anon,authenticated;
grant execute on function ans_private.revoke_invite(uuid) to authenticated;
revoke all on function public.issue_invite(uuid,integer) from public,anon,authenticated;
grant execute on function public.issue_invite(uuid,integer) to authenticated;
revoke all on function public.redeem_invite(text) from public,anon,authenticated;
grant execute on function public.redeem_invite(text) to authenticated;
revoke all on function public.revoke_invite(uuid) from public,anon,authenticated;
grant execute on function public.revoke_invite(uuid) to authenticated;
