-- Review and test before applying to the hosted database.
create table public.campaign_room_themes (
  campaign_id uuid primary key references public.campaigns(id) on delete cascade,
  theme_id text not null default 'hearth' check (theme_id in ('hearth','dark-fantasy','high-fantasy','druid-grove','cell'))
);
alter table public.campaign_room_themes enable row level security;
revoke all on public.campaign_room_themes from public, anon, authenticated;
grant select, insert on public.campaign_room_themes to authenticated;
grant update(theme_id) on public.campaign_room_themes to authenticated;
create policy theme_member_read on public.campaign_room_themes for select to authenticated
using (exists(select 1 from public.campaign_members m where m.campaign_id=campaign_room_themes.campaign_id and m.user_id=(select auth.uid())));
create policy theme_dm_insert on public.campaign_room_themes for insert to authenticated
with check (exists(select 1 from public.campaign_members m where m.campaign_id=campaign_room_themes.campaign_id and m.user_id=(select auth.uid()) and m.role='dm'));
create policy theme_dm_update on public.campaign_room_themes for update to authenticated
using (exists(select 1 from public.campaign_members m where m.campaign_id=campaign_room_themes.campaign_id and m.user_id=(select auth.uid()) and m.role='dm'))
with check (exists(select 1 from public.campaign_members m where m.campaign_id=campaign_room_themes.campaign_id and m.user_id=(select auth.uid()) and m.role='dm'));
alter publication supabase_realtime add table public.campaign_room_themes;
