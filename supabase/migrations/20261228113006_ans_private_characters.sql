create table public.ans_characters (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 sheet jsonb not null check (jsonb_typeof(sheet)='object' and sheet ? 'name'),
 revision integer not null default 1,
 created_at timestamptz not null default now()
);
create index ans_characters_owner on public.ans_characters(owner_id,created_at);
alter table public.ans_characters enable row level security;
revoke all on public.ans_characters from public, anon, authenticated;
grant select, delete, insert(sheet), update(sheet,revision) on public.ans_characters to authenticated;
create policy own_sheets on public.ans_characters for all to authenticated
 using (owner_id=(select auth.uid())) with check (owner_id=(select auth.uid()));