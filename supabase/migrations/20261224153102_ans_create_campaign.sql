create schema if not exists ans_private;
revoke all on schema ans_private from public, anon, authenticated;
grant usage on schema ans_private to authenticated;
create function ans_private.create_campaign(p_name text) returns uuid language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); new_id uuid;
begin
 if actor is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'Authentication required' using errcode='42501'; end if;
 if p_name is null or char_length(btrim(p_name)) not between 1 and 120 then raise exception 'Invalid campaign name' using errcode='22023'; end if;
 insert into public.campaigns(owner_id,name) values(actor,btrim(p_name)) returning id into new_id;
 insert into public.campaign_members(campaign_id,user_id,role) values(new_id,actor,'dm');
 return new_id;
end;
$$;
revoke all on function ans_private.create_campaign(text) from public,anon,authenticated;
grant execute on function ans_private.create_campaign(text) to authenticated;
create function public.create_campaign(p_name text) returns uuid language sql security invoker set search_path = '' as $$ select ans_private.create_campaign(p_name); $$;
revoke all on function public.create_campaign(text) from public,anon,authenticated;
grant execute on function public.create_campaign(text) to authenticated;
