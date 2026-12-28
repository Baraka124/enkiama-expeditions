-- A letter reaches the desk as real only when the person who owns the address says "I wrote this".
-- The key travels in one email and nowhere else: the page that sends a letter never sees it.
do $$ declare t text; first_time boolean; begin
  foreach t in array array['enquiries', 'companions', 'journey_interest'] loop
    first_time := not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = t and column_name = 'confirmed_at');
    execute format('alter table public.%I add column if not exists confirm_key text not null default replace(gen_random_uuid()::text, ''-'', ''''), add column if not exists confirmed_at timestamptz, add column if not exists confirmed_by text', t);
    -- letters from before this rule were already read and answered: they stay as they are
    if first_time then execute format('update public.%I set confirmed_at = created_at, confirmed_by = ''before''', t); end if;
    execute format('create unique index if not exists %I on public.%I (confirm_key)', t || '_confirm_key', t);
  end loop;
end $$;

-- what the owner of the address sees before deciding
create or replace function public.read_letter(p_key text) returns jsonb
language sql stable security definer set search_path to '' as $$
  select jsonb_build_object('letter', x.w, 'since', x.created_at, 'done', x.confirmed_at is not null, 'answer_by', x.answer_by, 'room', case when x.confirmed_at is not null then x.room end) from (
    select message w, created_at, confirmed_at, answer_by, room from public.enquiries where confirm_key = p_key
    union all select journey, created_at, confirmed_at, answer_by, room from public.companions where confirm_key = p_key
    union all select words, created_at, confirmed_at, answer_by, room from public.journey_interest where confirm_key = p_key) x
  where p_key ~ '^[a-f0-9]{32}$' limit 1 $$;

-- yes: it becomes a letter. no: it is deleted, and only while nobody has confirmed it.
create or replace function public.confirm_letter(p_key text, p_mine boolean) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare t text; n int := 0;
begin
  if coalesce(p_key, '') !~ '^[a-f0-9]{32}$' or p_mine is null then return null; end if;
  foreach t in array array['enquiries', 'companions', 'journey_interest'] loop
    if p_mine then execute format('update public.%I set confirmed_at = now(), confirmed_by = ''guest'' where confirm_key = $1 and confirmed_at is null', t) using p_key;
    else execute format('delete from public.%I where confirm_key = $1 and confirmed_at is null', t) using p_key; end if;
    get diagnostics n = row_count; exit when n > 0;
  end loop;
  if not p_mine then return jsonb_build_object('deleted', n > 0); end if;
  return public.read_letter(p_key);
end $$;
revoke all on function public.read_letter(text), public.confirm_letter(text, boolean) from public;
grant execute on function public.read_letter(text), public.confirm_letter(text, boolean) to anon, authenticated;

-- the alert goes out at this moment, once; a letter that the desk accepts by hand needs no alert
drop trigger if exists enquiries_confirmed on public.enquiries;               create trigger enquiries_confirmed after update of confirmed_at on public.enquiries               for each row when (old.confirmed_at is null and new.confirmed_at is not null and new.confirmed_by = 'guest') execute function public.notify_arrival();
drop trigger if exists companions_confirmed on public.companions;             create trigger companions_confirmed after update of confirmed_at on public.companions             for each row when (old.confirmed_at is null and new.confirmed_at is not null and new.confirmed_by = 'guest') execute function public.notify_arrival();
drop trigger if exists journey_interest_confirmed on public.journey_interest; create trigger journey_interest_confirmed after update of confirmed_at on public.journey_interest for each row when (old.confirmed_at is null and new.confirmed_at is not null and new.confirmed_by = 'guest') execute function public.notify_arrival();

-- the private page opens only after that
create or replace function public.room_owner(p_key text) returns table (name text, letter text, since timestamptz)
language sql stable security definer set search_path to '' as $$
  select e.name, e.message, e.created_at from public.enquiries e where e.room = p_key and e.status <> 'archived' and e.confirmed_at is not null
  union all select c.name, c.journey, c.created_at from public.companions c where c.room = p_key and c.status <> 'closed' and c.confirmed_at is not null
  union all select j.name, j.words, j.created_at from public.journey_interest j where j.room = p_key and j.status <> 'declined' and j.confirmed_at is not null
  limit 1 $$;
revoke all on function public.room_owner(text) from public, anon, authenticated;
