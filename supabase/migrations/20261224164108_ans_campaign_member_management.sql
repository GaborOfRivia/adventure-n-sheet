create function ans_private.list_campaign_members(p_campaign uuid)
returns table(user_id uuid,role text,display_name text)
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) or not exists(select 1 from public.campaign_members m where m.campaign_id=p_campaign and m.user_id=auth.uid() and m.role='dm') then raise exception 'Forbidden' using errcode='42501'; end if;
 return query select m.user_id,m.role,p.display_name from public.campaign_members m left join public.profiles p on p.id=m.user_id where m.campaign_id=p_campaign;
end; $$;
create function ans_private.remove_campaign_player(p_campaign uuid,p_user uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) or not exists(select 1 from public.campaign_members m where m.campaign_id=p_campaign and m.user_id=auth.uid() and m.role='dm') then raise exception 'Forbidden' using errcode='42501'; end if;
 delete from public.campaign_members m where m.campaign_id=p_campaign and m.user_id=p_user and m.role='player' and not exists(select 1 from public.campaigns c where c.id=p_campaign and c.owner_id=p_user);
 return found;
end; $$;
create function ans_private.leave_campaign(p_campaign uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'Forbidden' using errcode='42501'; end if;
 delete from public.campaign_members m where m.campaign_id=p_campaign and m.user_id=auth.uid() and m.role='player' and not exists(select 1 from public.campaigns c where c.id=p_campaign and c.owner_id=auth.uid());
 return found;
end; $$;
create function public.list_campaign_members(p_campaign uuid) returns table(user_id uuid,role text,display_name text) language sql security invoker set search_path='' as $$ select * from ans_private.list_campaign_members(p_campaign); $$;
create function public.remove_campaign_player(p_campaign uuid,p_user uuid) returns boolean language sql security invoker set search_path='' as $$ select ans_private.remove_campaign_player(p_campaign,p_user); $$;
create function public.leave_campaign(p_campaign uuid) returns boolean language sql security invoker set search_path='' as $$ select ans_private.leave_campaign(p_campaign); $$;
revoke all on function public.list_campaign_members(uuid) from public,anon,authenticated;
grant execute on function public.list_campaign_members(uuid) to authenticated;
revoke all on function public.remove_campaign_player(uuid,uuid) from public,anon,authenticated;
grant execute on function public.remove_campaign_player(uuid,uuid) to authenticated;
revoke all on function public.leave_campaign(uuid) from public,anon,authenticated;
grant execute on function public.leave_campaign(uuid) to authenticated;
revoke all on function ans_private.list_campaign_members(uuid) from public,anon,authenticated;
grant execute on function ans_private.list_campaign_members(uuid) to authenticated;
revoke all on function ans_private.remove_campaign_player(uuid,uuid) from public,anon,authenticated;
grant execute on function ans_private.remove_campaign_player(uuid,uuid) to authenticated;
revoke all on function ans_private.leave_campaign(uuid) from public,anon,authenticated;
grant execute on function ans_private.leave_campaign(uuid) to authenticated;

