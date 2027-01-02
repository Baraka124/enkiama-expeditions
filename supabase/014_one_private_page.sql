-- The page of a journey is the one private place of a client: the same link opens the plan and the conversation.
-- The key of a journey opens its own conversation or, when the journey began with a letter that already had one, that same conversation.
create or replace function public.room_of(p_key text) returns text
language sql stable security definer set search_path to '' as $$
  select coalesce((select coalesce(e.room, b.token) from public.bookings b left join public.enquiries e on e.id = b.enquiry_id and e.confirmed_at is not null where b.token = p_key), p_key) $$;
revoke all on function public.room_of(text) from public, anon, authenticated;

create or replace function public.room_owner(p_key text) returns table (name text, letter text, since timestamptz)
language sql stable security definer set search_path to '' as $$
  select e.name, e.message, e.created_at from public.enquiries e where e.room = p_key and e.status <> 'archived' and e.confirmed_at is not null
  union all select c.name, c.journey, c.created_at from public.companions c where c.room = p_key and c.status <> 'closed' and c.confirmed_at is not null
  union all select j.name, j.words, j.created_at from public.journey_interest j where j.room = p_key and j.status <> 'declined' and j.confirmed_at is not null
  -- a journey, only while its page is open to them
  union all select b.traveller_name, '', b.created_at from public.bookings b where b.token = p_key and b.status <> 'archived' and exists (select 1 from public.proposals p where p.booking_id = b.id and p.state in ('sent', 'accepted'))
  limit 1 $$;
revoke all on function public.room_owner(text) from public, anon, authenticated;

create or replace function public.read_room(p_key text) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare o record; r text;
begin
  if coalesce(p_key, '') !~ '^[a-f0-9]{32}$' then return null; end if;
  select * into o from public.room_owner(p_key);
  if not found then return null; end if;
  r := public.room_of(p_key);
  update public.messages set seen_at = now() where room = r and author = 'enkiama' and seen_at is null;
  return jsonb_build_object('name', o.name, 'letter', o.letter, 'since', o.since, 'messages',
    coalesce((select jsonb_agg(jsonb_build_object('from', m.author, 'body', m.body, 'at', m.created_at) order by m.created_at) from public.messages m where m.room = r), '[]'::jsonb));
end $$;

create or replace function public.write_room(p_key text, p_body text) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare b text := btrim(coalesce(p_body, '')); r text;
begin
  if coalesce(p_key, '') !~ '^[a-f0-9]{32}$' or not exists (select 1 from public.room_owner(p_key)) then return jsonb_build_object('ok', false, 'why', 'link'); end if;
  r := public.room_of(p_key);
  if char_length(b) not between 2 and 4000 then return jsonb_build_object('ok', false, 'why', 'words'); end if;
  if (select count(*) from regexp_matches(b, 'https?://|www\.', 'gi')) > 2 then return jsonb_build_object('ok', false, 'why', 'links'); end if;
  if (select count(*) from public.messages m where m.room = r and m.author = 'guest' and m.created_at > now() - interval '1 day') >= 20
    or (select count(*) from public.messages m where m.author = 'guest' and m.created_at > now() - interval '1 day') >= 300 then return jsonb_build_object('ok', false, 'why', 'many'); end if;
  if exists (select 1 from public.messages m where m.room = r and m.author = 'guest' and m.body = b and m.created_at > now() - interval '10 minutes') then return jsonb_build_object('ok', true); end if;
  insert into public.messages (room, author, body) values (r, 'guest', b);
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.read_room(text), public.write_room(text, text) from public;
grant execute on function public.read_room(text), public.write_room(text, text) to anon, authenticated;

-- when a journey is deleted at the desk, the conversation that lived only there goes with it
create or replace function public.forget_journey() returns trigger
language plpgsql security definer set search_path to '' as $$ begin delete from public.messages where room = old.token; return old; end $$;
revoke all on function public.forget_journey() from public, anon, authenticated;
drop trigger if exists forget_journey on public.bookings; create trigger forget_journey after delete on public.bookings for each row execute function public.forget_journey();
