-- Enkiama's own messages: one private page for each person who asks for it, opened by a key that only they and the desk have.
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  room text not null check (room ~ '^[a-f0-9]{32}$'),
  author text not null check (author in ('guest', 'enkiama')),
  body text not null check (char_length(btrim(body)) between 1 and 4000),
  seen_at timestamptz
);
create index if not exists messages_room on public.messages (room, created_at);
alter table public.messages enable row level security;
revoke all on public.messages from anon, authenticated;
grant select, insert, update, delete on public.messages to authenticated;
do $$ declare op uuid; begin
  -- the same one person who reads the letters
  select substring(qual from '''([0-9a-f-]{36})''')::uuid into op from pg_policies where schemaname = 'public' and tablename = 'journey_interest' and policyname = 'operator reads interest';
  if op is null then raise exception 'No operator found.'; end if;
  drop policy if exists "operator all messages" on public.messages;
  execute format('create policy "operator all messages" on public.messages for all to authenticated using ((select auth.uid()) = %L::uuid) with check ((select auth.uid()) = %L::uuid)', op, op);
end $$;

-- who a key belongs to; never callable from outside
create or replace function public.room_owner(p_key text) returns table (name text, letter text, since timestamptz)
language sql stable security definer set search_path to '' as $$
  select e.name, e.message, e.created_at from public.enquiries e where e.room = p_key and e.status <> 'archived'
  union all select c.name, c.journey, c.created_at from public.companions c where c.room = p_key and c.status <> 'closed'
  union all select j.name, j.words, j.created_at from public.journey_interest j where j.room = p_key and j.status <> 'declined'
  limit 1 $$;
revoke all on function public.room_owner(text) from public, anon, authenticated;

create or replace function public.read_room(p_key text) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare o record;
begin
  if coalesce(p_key, '') !~ '^[a-f0-9]{32}$' then return null; end if;
  select * into o from public.room_owner(p_key);
  if not found then return null; end if;
  update public.messages set seen_at = now() where room = p_key and author = 'enkiama' and seen_at is null;
  return jsonb_build_object('name', o.name, 'letter', o.letter, 'since', o.since, 'messages',
    coalesce((select jsonb_agg(jsonb_build_object('from', m.author, 'body', m.body, 'at', m.created_at) order by m.created_at) from public.messages m where m.room = p_key), '[]'::jsonb));
end $$;

create or replace function public.write_room(p_key text, p_body text) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare b text := btrim(coalesce(p_body, ''));
begin
  if coalesce(p_key, '') !~ '^[a-f0-9]{32}$' or not exists (select 1 from public.room_owner(p_key)) then return jsonb_build_object('ok', false, 'why', 'link'); end if;
  if char_length(b) not between 2 and 4000 then return jsonb_build_object('ok', false, 'why', 'words'); end if;
  if (select count(*) from regexp_matches(b, 'https?://|www\.', 'gi')) > 2 then return jsonb_build_object('ok', false, 'why', 'links'); end if;
  if (select count(*) from public.messages m where m.room = p_key and m.author = 'guest' and m.created_at > now() - interval '1 day') >= 20
    or (select count(*) from public.messages m where m.author = 'guest' and m.created_at > now() - interval '1 day') >= 300 then return jsonb_build_object('ok', false, 'why', 'many'); end if;
  if exists (select 1 from public.messages m where m.room = p_key and m.author = 'guest' and m.body = b and m.created_at > now() - interval '10 minutes') then return jsonb_build_object('ok', true); end if;
  insert into public.messages (room, author, body) values (p_key, 'guest', b);
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.read_room(text), public.write_room(text, text) from public;
grant execute on function public.read_room(text), public.write_room(text, text) to anon, authenticated;

drop trigger if exists messages_notify on public.messages;
create trigger messages_notify after insert on public.messages for each row execute function public.notify_arrival();

-- when a letter is deleted at the desk, its conversation goes with it
create or replace function public.forget_room() returns trigger
language plpgsql security definer set search_path to '' as $$ begin if old.room is not null then delete from public.messages where room = old.room; end if; return old; end $$;
revoke all on function public.forget_room() from public, anon, authenticated;
drop trigger if exists forget_room on public.enquiries;        create trigger forget_room after delete on public.enquiries        for each row execute function public.forget_room();
drop trigger if exists forget_room on public.companions;       create trigger forget_room after delete on public.companions       for each row execute function public.forget_room();
drop trigger if exists forget_room on public.journey_interest; create trigger forget_room after delete on public.journey_interest for each row execute function public.forget_room();
