-- Proposals: a plan written on the desk, read and answered by the client on a private page.
--
-- Rules kept here, in the database, so that no page can forget them:
--   1. A plan cannot be sent unless it says everything terms.html promises: every night, who answers,
--      what is included and not, one price, the deposit, the date of the balance, and what happens if plans change.
--   2. Once sent, a plan never changes. A change is a new version, and the client always sees which one is current.
--   3. Only the holder of the private link can read or answer, and only through the two functions below.
--   4. A yes is recorded with the name written, the moment, and the exact version.

alter table public.bookings add column if not exists enquiry_id uuid references public.enquiries(id) on delete set null;
alter table public.bookings add column if not exists contact text check (contact is null or char_length(contact) <= 200);
alter table public.bookings add column if not exists lang text not null default 'en' check (lang in ('en','es'));
create index if not exists bookings_enquiry_idx on public.bookings(enquiry_id);
alter table public.bookings drop constraint if exists bookings_status_check;
alter table public.bookings add constraint bookings_status_check
  check (status in ('planning','proposed','accepted','confirmed','travelling','complete','archived'));

create table if not exists public.proposals (
  id          uuid primary key default gen_random_uuid(),
  booking_id  uuid not null references public.bookings(id) on delete cascade,
  version     int  not null check (version > 0),
  state       text not null default 'draft' check (state in ('draft','sent','replaced','withdrawn','accepted')),
  note        text not null default '' check (char_length(note) <= 4000),
  days        jsonb not null default '[]' check (jsonb_typeof(days) = 'array' and jsonb_array_length(days) <= 60 and pg_column_size(days) < 200000),
  included     jsonb not null default '[]' check (jsonb_typeof(included) = 'array' and jsonb_array_length(included) <= 40),
  not_included jsonb not null default '[]' check (jsonb_typeof(not_included) = 'array' and jsonb_array_length(not_included) <= 40),
  who_answers text not null default '' check (char_length(who_answers) <= 600),
  guide       text not null default '' check (char_length(guide) <= 600),
  price       numeric(12,2) check (price > 0),
  currency    text not null default 'EUR' check (currency in ('EUR','USD','GBP')),
  price_for   text not null default '' check (char_length(price_for) <= 200),
  deposit     numeric(12,2) check (deposit > 0),
  balance_due date,
  if_plans_change text not null default '' check (char_length(if_plans_change) <= 4000),
  valid_until date,
  sent_at     timestamptz,
  answered_at timestamptz,
  answered_name text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (booking_id, version)
);
create unique index if not exists proposals_one_draft on public.proposals(booking_id) where state = 'draft';
create unique index if not exists proposals_one_open  on public.proposals(booking_id) where state in ('sent','accepted');

create table if not exists public.proposal_replies (
  id          uuid primary key default gen_random_uuid(),
  proposal_id uuid not null references public.proposals(id) on delete cascade,
  kind        text not null check (kind in ('yes','change')),
  name        text not null check (char_length(name) between 2 and 120),
  message     text not null default '' check (char_length(message) <= 4000),
  status      text not null default 'new' check (status in ('new','read')),
  created_at  timestamptz not null default now()
);
create index if not exists proposal_replies_proposal_idx on public.proposal_replies(proposal_id, created_at desc);

-- What is still missing before a plan may be sent. An empty list means it is ready.
create or replace function public.proposal_missing(p public.proposals) returns text[]
language sql immutable set search_path = '' as $$
  select array_remove(array[
    case when jsonb_array_length(p.days) = 0 then 'days' end,
    case when exists (select 1 from jsonb_array_elements(p.days) d where coalesce(btrim(d->>'title'),'') = '' or coalesce(btrim(d->>'words'),'') = '') then 'words for every day' end,
    case when exists (select 1 from jsonb_array_elements(p.days) with ordinality x(d,i) where i < jsonb_array_length(p.days) and coalesce(btrim(d->>'sleep'),'') = '') then 'where they sleep, every night' end,
    case when btrim(p.who_answers) = '' then 'who answers, day and night' end,
    case when btrim(p.guide) = '' then 'who guides them' end,
    case when jsonb_array_length(p.included) = 0 then 'what is included' end,
    case when jsonb_array_length(p.not_included) = 0 then 'what is not included' end,
    case when p.price is null then 'the price' end,
    case when p.deposit is null or p.deposit > p.price then 'the deposit' end,
    case when p.balance_due is null then 'the date of the balance' end,
    case when btrim(p.if_plans_change) = '' then 'what happens if plans change' end,
    case when p.valid_until is null then 'the date the plan is held until' end
  ], null)
$$;

-- A plan that has left the desk never changes, except in its state.
create or replace function public.guard_proposal() returns trigger
language plpgsql set search_path = '' as $$
declare gaps text[];
begin
  if tg_op = 'INSERT' then
    if new.state <> 'draft' then raise exception 'A plan starts as a draft.' using errcode = 'check_violation'; end if;
    return new;
  end if;
  new.updated_at := now();
  if new.booking_id <> old.booking_id or new.version <> old.version then
    raise exception 'A plan keeps its journey and its number.' using errcode = 'check_violation';
  end if;
  if old.state <> 'draft' and
     (to_jsonb(new) - array['state','updated_at','answered_at','answered_name']) is distinct from
     (to_jsonb(old) - array['state','updated_at','answered_at','answered_name']) then
    raise exception 'This plan has been sent. Make a new version instead.' using errcode = 'check_violation';
  end if;
  if new.state <> old.state then
    if not ((old.state = 'draft' and new.state = 'sent')
         or (old.state = 'sent' and new.state in ('replaced','withdrawn','accepted'))
         or (old.state = 'accepted' and new.state in ('replaced','withdrawn'))) then
      raise exception 'A plan cannot go from % to %.', old.state, new.state using errcode = 'check_violation';
    end if;
    if new.state = 'sent' then
      gaps := public.proposal_missing(new);
      if cardinality(gaps) > 0 then raise exception 'Still missing: %', array_to_string(gaps, ', ') using errcode = 'check_violation'; end if;
      if new.valid_until < current_date then raise exception 'The plan is held until a date that has passed.' using errcode = 'check_violation'; end if;
      new.sent_at := now();
    end if;
    if new.state = 'accepted' and coalesce(btrim(new.answered_name),'') = '' then
      raise exception 'A yes needs a name.' using errcode = 'check_violation';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists proposals_guard on public.proposals;
create trigger proposals_guard before insert or update on public.proposals for each row execute function public.guard_proposal();

-- Desk: a new draft, copied from the latest version when there is one. Runs with the caller's own rights.
create or replace function public.new_proposal(p_booking uuid) returns public.proposals
language plpgsql security invoker set search_path = '' as $$
declare last public.proposals; made public.proposals;
begin
  perform 1 from public.bookings where id = p_booking for update;
  if not found then raise exception 'No such journey.'; end if;
  select * into last from public.proposals where booking_id = p_booking order by version desc limit 1;
  if last.state = 'draft' then return last; end if;
  insert into public.proposals (booking_id, version, note, days, included, not_included, who_answers, guide, price, currency, price_for, deposit, balance_due, if_plans_change, valid_until)
  values (p_booking, coalesce(last.version,0)+1, coalesce(last.note,''), coalesce(last.days,'[]'), coalesce(last.included,'[]'), coalesce(last.not_included,'[]'),
          coalesce(last.who_answers,''), coalesce(last.guide,''), last.price, coalesce(last.currency,'EUR'), coalesce(last.price_for,''), last.deposit, last.balance_due, coalesce(last.if_plans_change,''), null)
  returning * into made;
  return made;
end $$;

-- Desk: send the draft. The version before it stops being the current one in the same moment.
create or replace function public.send_proposal(p_id uuid) returns public.proposals
language plpgsql security invoker set search_path = '' as $$
declare d public.proposals;
begin
  select * into d from public.proposals where id = p_id;
  if not found then raise exception 'No such plan.'; end if;
  perform 1 from public.bookings where id = d.booking_id for update;
  update public.proposals set state = 'replaced' where booking_id = d.booking_id and state in ('sent','accepted');
  update public.proposals set state = 'sent' where id = p_id returning * into d;
  update public.bookings set status = 'proposed' where id = d.booking_id;
  return d;
end $$;

-- Client: the current plan behind a private link, or null.
create or replace function public.get_proposal(p_token text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('version', p.version, 'state', p.state, 'note', p.note, 'days', p.days, 'included', p.included,
    'not_included', p.not_included, 'who_answers', p.who_answers, 'guide', p.guide, 'price', p.price, 'currency', p.currency,
    'price_for', p.price_for, 'deposit', p.deposit, 'balance_due', p.balance_due, 'if_plans_change', p.if_plans_change,
    'valid_until', p.valid_until, 'open', p.state = 'sent' and p.valid_until >= current_date,
    'sent_at', p.sent_at, 'answered_at', p.answered_at, 'answered_name', p.answered_name, 'lang', b.lang)
  from public.bookings b join public.proposals p on p.booking_id = b.id and p.state in ('sent','accepted')
  where char_length(p_token) >= 32 and b.token = p_token and b.status <> 'archived'
  limit 1
$$;

-- Client: yes, or please change this. The answer must name the version that was on the screen.
create or replace function public.answer_proposal(p_token text, p_version int, p_kind text, p_name text, p_message text default '') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare b public.bookings; p public.proposals; n text := btrim(regexp_replace(coalesce(p_name,''), '\s+', ' ', 'g')); m text := btrim(coalesce(p_message,''));
begin
  if char_length(coalesce(p_token,'')) < 32 then return jsonb_build_object('ok', false, 'why', 'link'); end if;
  select * into b from public.bookings where token = p_token and status <> 'archived' for update;
  if not found then return jsonb_build_object('ok', false, 'why', 'link'); end if;
  select * into p from public.proposals where booking_id = b.id and state in ('sent','accepted');
  if not found or p.version is distinct from p_version then return jsonb_build_object('ok', false, 'why', 'version'); end if;
  if char_length(n) not between 2 and 120 then return jsonb_build_object('ok', false, 'why', 'name'); end if;
  if char_length(m) > 4000 or p_kind is null or p_kind not in ('yes','change') or (p_kind = 'change' and char_length(m) < 3) then return jsonb_build_object('ok', false, 'why', 'words'); end if;
  if (select count(*) from public.proposal_replies r join public.proposals q on q.id = r.proposal_id where q.booking_id = b.id and r.created_at > now() - interval '1 day') >= 15 then
    return jsonb_build_object('ok', false, 'why', 'many');
  end if;
  if p_kind = 'yes' then
    if p.state = 'accepted' then return jsonb_build_object('ok', true, 'state', 'accepted'); end if;
    if p.valid_until < current_date then return jsonb_build_object('ok', false, 'why', 'late'); end if;
    update public.proposals set state = 'accepted', answered_at = now(), answered_name = n where id = p.id;
    update public.bookings set status = 'accepted' where id = b.id;
  end if;
  insert into public.proposal_replies (proposal_id, kind, name, message) values (p.id, p_kind, n, m);
  return jsonb_build_object('ok', true, 'state', case when p_kind = 'yes' then 'accepted' else p.state end);
end $$;

-- An email to the founder when a client answers (same road as every other letter).
drop trigger if exists proposal_replies_notify on public.proposal_replies;
create trigger proposal_replies_notify after insert on public.proposal_replies for each row execute function public.notify_arrival();

-- Who may do what. The operator is read from the policy that already guards bookings, so the id lives in one place.
alter table public.proposals enable row level security;
alter table public.proposal_replies enable row level security;
revoke all on public.proposals, public.proposal_replies from public, anon, authenticated;
grant select, insert, update, delete on public.proposals to authenticated;
grant select, update, delete on public.proposal_replies to authenticated;
do $$
declare op text;
begin
  select (regexp_match(qual, '''([0-9a-f-]{36})''::uuid'))[1] into op from pg_policies where schemaname = 'public' and tablename = 'bookings' and policyname = 'operator all bookings';
  if op is null then raise exception 'operator not found'; end if;
  execute 'drop policy if exists "operator all proposals" on public.proposals';
  execute 'drop policy if exists "operator all replies" on public.proposal_replies';
  execute format('create policy "operator all proposals" on public.proposals for all to authenticated using ((select auth.uid()) = %L::uuid) with check ((select auth.uid()) = %L::uuid)', op, op);
  execute format('create policy "operator all replies" on public.proposal_replies for all to authenticated using ((select auth.uid()) = %L::uuid) with check ((select auth.uid()) = %L::uuid)', op, op);
end $$;
revoke all on function public.proposal_missing(public.proposals), public.guard_proposal(), public.new_proposal(uuid), public.send_proposal(uuid), public.get_proposal(text), public.answer_proposal(text,int,text,text,text) from public, anon, authenticated;
grant execute on function public.proposal_missing(public.proposals), public.new_proposal(uuid), public.send_proposal(uuid) to authenticated;
grant execute on function public.get_proposal(text), public.answer_proposal(text,int,text,text,text) to anon, authenticated;
