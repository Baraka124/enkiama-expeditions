-- What people do on the site: a step from a short list, and at most the answers of a drawing. No names, no addresses.
create table if not exists public.visit_steps (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  session_key text not null check (session_key ~ '^[a-z0-9]{6,18}$'),
  step text not null check (step in ('person','drew','changed','walked','asked','letter','kept','shared','saved','checked','sent','paper','climb','opened','wrote')),
  detail text check (detail is null or detail ~ '^[a-z0-9:-]{1,24}$'),
  lang text check (lang in ('en','es'))
);
create index if not exists visit_steps_at on public.visit_steps (at);
create index if not exists visit_steps_session on public.visit_steps (session_key);
alter table public.visit_steps enable row level security;
revoke all on public.visit_steps from anon, authenticated;
grant insert (session_key, step, detail, lang) on public.visit_steps to anon, authenticated;
grant select, delete on public.visit_steps to authenticated;
do $$ declare op uuid; begin
  select substring(qual from '''([0-9a-f-]{36})''')::uuid into op from pg_policies where schemaname = 'public' and tablename = 'journey_interest' and policyname = 'operator reads interest';
  if op is null then raise exception 'No operator found.'; end if;
  drop policy if exists "anyone may leave a step" on public.visit_steps;
  drop policy if exists "operator reads steps" on public.visit_steps;
  drop policy if exists "operator deletes steps" on public.visit_steps;
  create policy "anyone may leave a step" on public.visit_steps for insert to anon, authenticated with check (true);
  execute format('create policy "operator reads steps" on public.visit_steps for select to authenticated using ((select auth.uid()) = %L::uuid)', op);
  execute format('create policy "operator deletes steps" on public.visit_steps for delete to authenticated using ((select auth.uid()) = %L::uuid)', op);
end $$;
-- one visit cannot fill the table
create or replace function public.guard_steps() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if (select count(*) from public.visit_steps where session_key = new.session_key) >= 60
     or (select count(*) from public.visit_steps where at > now() - interval '1 minute') >= 300 then return null; end if;
  return new;
end $$;
revoke all on function public.guard_steps() from public, anon, authenticated;
drop trigger if exists steps_guard on public.visit_steps;
create trigger steps_guard before insert on public.visit_steps for each row execute function public.guard_steps();
