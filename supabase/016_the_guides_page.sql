-- The guide's page: the same plan, for the one who walks beside them. Its key is its own. It never opens the client's page,
-- and it never carries a price, a payment, the client's contact, or the letter.
create table if not exists public.guide_pages (
  booking_id uuid primary key references public.bookings(id) on delete cascade,
  token      text not null unique default replace(gen_random_uuid()::text, '-', '') check (token ~ '^[0-9a-f]{32}$'),
  open       boolean not null default false,
  note       text not null default '' check (char_length(note) <= 4000),                 -- what the guide should know: only what the travellers agreed to share
  days       jsonb not null default '[]' check (jsonb_typeof(days) = 'array' and jsonb_array_length(days) <= 60 and pg_column_size(days) < 100000),   -- one text for each day, in the guide's language; empty means the words of the plan
  updated_at timestamptz not null default now()
);
-- one evening line for each day, written by the guide
create table if not exists public.guide_notes (
  booking_id uuid not null references public.bookings(id) on delete cascade,
  day        int  not null check (day between 1 and 60),
  body       text not null check (char_length(body) between 1 and 2000),
  updated_at timestamptz not null default now(),
  primary key (booking_id, day)
);
alter table public.guide_pages enable row level security;
alter table public.guide_notes enable row level security;
revoke all on public.guide_pages, public.guide_notes from anon, authenticated;
grant select, insert, update, delete on public.guide_pages to authenticated;
grant select, delete on public.guide_notes to authenticated;
do $$ declare op uuid; begin
  select substring(qual from '''([0-9a-f-]{36})''')::uuid into op from pg_policies where schemaname = 'public' and tablename = 'journey_interest' and policyname = 'operator reads interest';
  if op is null then raise exception 'No operator found.'; end if;
  drop policy if exists "operator all guide pages" on public.guide_pages;
  drop policy if exists "operator reads guide notes" on public.guide_notes;
  drop policy if exists "operator deletes guide notes" on public.guide_notes;
  execute format('create policy "operator all guide pages" on public.guide_pages for all to authenticated using ((select auth.uid()) = %L::uuid) with check ((select auth.uid()) = %L::uuid)', op, op);
  execute format('create policy "operator reads guide notes" on public.guide_notes for select to authenticated using ((select auth.uid()) = %L::uuid)', op);
  execute format('create policy "operator deletes guide notes" on public.guide_notes for delete to authenticated using ((select auth.uid()) = %L::uuid)', op);
end $$;

-- which journey a guide's key opens: only while the desk keeps it open, and until two weeks after they fly home
create or replace function public.guided(p_key text) returns uuid
language sql stable security definer set search_path to '' as $$
  select g.booking_id from public.guide_pages g join public.bookings b on b.id = g.booking_id
  where p_key ~ '^[0-9a-f]{32}$' and g.token = p_key and g.open and b.status <> 'archived' and (b.return_date is null or b.return_date + 14 >= current_date) $$;
revoke all on function public.guided(text) from public, anon, authenticated;

create or replace function public.get_guide(p_key text) returns jsonb
language sql stable security definer set search_path to '' as $$
  select jsonb_build_object('title', b.journey_title, 'name', b.traveller_name, 'party', b.party_note, 'lang', b.lang, 'from', b.depart_date, 'until', b.return_date,
    'guide', p.guide, 'who_answers', p.who_answers, 'note', g.note,
    'people', coalesce((select jsonb_agg(jsonb_build_object('name', h->>'name', 'from', h->'from', 'to', h->'to') order by i) from jsonb_array_elements(p.people) with ordinality x(h, i)), '[]'::jsonb),
    'days', coalesce((select jsonb_agg(jsonb_build_object('place', d->>'place', 'title', d->>'title', 'words', d->>'words', 'sleep', d->>'sleep', 'meals', d->>'meals', 'fly', coalesce(d->'fly', 'false'::jsonb), 'home', coalesce(d->'home', 'false'::jsonb), 'yours', coalesce(g.days->>(i::int - 1), '')) order by i) from jsonb_array_elements(p.days) with ordinality y(d, i)), '[]'::jsonb),
    'notes', coalesce((select jsonb_object_agg(n.day, n.body) from public.guide_notes n where n.booking_id = b.id), '{}'::jsonb))
  from public.bookings b join public.guide_pages g on g.booking_id = b.id join public.proposals p on p.booking_id = b.id and p.state in ('sent', 'accepted')
  where b.id = public.guided(p_key) limit 1 $$;

create or replace function public.guide_says(p_key text, p_day int, p_body text) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare j uuid := public.guided(p_key); w text := btrim(coalesce(p_body, '')); n int;
begin
  if j is null then return jsonb_build_object('ok', false, 'why', 'link'); end if;
  select jsonb_array_length(days) into n from public.proposals where booking_id = j and state in ('sent', 'accepted') limit 1;
  if p_day is null or p_day < 1 or p_day > least(coalesce(n, 0), 60) or char_length(w) > 2000 then return jsonb_build_object('ok', false, 'why', 'words'); end if;
  if w = '' then delete from public.guide_notes where booking_id = j and day = p_day;
  else insert into public.guide_notes (booking_id, day, body) values (j, p_day, w) on conflict (booking_id, day) do update set body = excluded.body, updated_at = now(); end if;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.get_guide(text), public.guide_says(text, int, text) from public;
grant execute on function public.get_guide(text), public.guide_says(text, int, text) to anon, authenticated;
