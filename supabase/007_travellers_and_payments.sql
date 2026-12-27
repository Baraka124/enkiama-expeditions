-- A price for each traveller, and the money received.
--
--   people   on the plan:    [{name, from, to, lines:[{what, note, amount}], pay:[reservation, organisation, during the journey], notes:[…]}]
--            It is part of the plan, so once the plan is sent it cannot change.
--   payments on the journey: [{who, amount, on}]
--            Written by the desk as money arrives. It never touches the plan the client said yes to.

alter table public.proposals add column if not exists people jsonb not null default '[]'
  check (jsonb_typeof(people) = 'array' and jsonb_array_length(people) <= 30 and pg_column_size(people) < 60000);
alter table public.bookings add column if not exists payments jsonb not null default '[]'
  check (jsonb_typeof(payments) = 'array' and jsonb_array_length(payments) <= 200);

-- True when the travellers do not add up: a line, a payment, the price of everybody or the first payment of everybody.
create or replace function public.people_wrong(people jsonb, price numeric, deposit numeric) returns boolean
language plpgsql immutable set search_path = '' as $$
declare h jsonb; total numeric; paid numeric; every numeric := 0; first numeric := 0;
begin
  if jsonb_array_length(people) = 0 then return false; end if;
  for h in select * from jsonb_array_elements(people) loop
    if coalesce(btrim(h->>'name'),'') = '' or jsonb_array_length(h->'lines') = 0 or jsonb_array_length(h->'pay') <> 3 then return true; end if;
    if exists (select 1 from jsonb_array_elements(h->'lines') l where coalesce(btrim(l->>'what'),'') = '') then return true; end if;
    if exists (select 1 from jsonb_array_elements_text(h->'pay') v where v::numeric < 0) then return true; end if;
    select sum((l->>'amount')::numeric) into total from jsonb_array_elements(h->'lines') l;
    select sum(v::numeric) into paid from jsonb_array_elements_text(h->'pay') v;
    if total is null or paid is null or total <= 0 or total <> paid then return true; end if;
    every := every + total; first := first + (h->'pay'->>0)::numeric;
  end loop;
  return every is distinct from price or first is distinct from deposit;
exception when others then return true;
end $$;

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
    case when public.people_wrong(p.people, p.price, p.deposit) then 'a price for each traveller that adds up' end,
    case when p.valid_until is null then 'the date the plan is held until' end
  ], null)
$$;

-- A new version copies the travellers too.
create or replace function public.new_proposal(p_booking uuid) returns public.proposals
language plpgsql security invoker set search_path = '' as $$
declare last public.proposals; made public.proposals;
begin
  perform 1 from public.bookings where id = p_booking for update;
  if not found then raise exception 'No such journey.'; end if;
  select * into last from public.proposals where booking_id = p_booking order by version desc limit 1;
  if last.state = 'draft' then return last; end if;
  insert into public.proposals (booking_id, version, note, days, included, not_included, who_answers, guide, price, currency, price_for, deposit, balance_due, if_plans_change, people, valid_until)
  values (p_booking, coalesce(last.version,0)+1, coalesce(last.note,''), coalesce(last.days,'[]'), coalesce(last.included,'[]'), coalesce(last.not_included,'[]'),
          coalesce(last.who_answers,''), coalesce(last.guide,''), last.price, coalesce(last.currency,'EUR'), coalesce(last.price_for,''), last.deposit, last.balance_due, coalesce(last.if_plans_change,''), coalesce(last.people,'[]'), null)
  returning * into made;
  return made;
end $$;

-- The client sees the travellers and what has arrived.
create or replace function public.get_proposal(p_token text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('version', p.version, 'state', p.state, 'note', p.note, 'days', p.days, 'included', p.included,
    'not_included', p.not_included, 'who_answers', p.who_answers, 'guide', p.guide, 'price', p.price, 'currency', p.currency,
    'price_for', p.price_for, 'deposit', p.deposit, 'balance_due', p.balance_due, 'if_plans_change', p.if_plans_change,
    'valid_until', p.valid_until, 'open', p.state = 'sent' and p.valid_until >= current_date,
    'sent_at', p.sent_at, 'answered_at', p.answered_at, 'answered_name', p.answered_name, 'lang', b.lang,
    'people', p.people, 'payments', b.payments)
  from public.bookings b join public.proposals p on p.booking_id = b.id and p.state in ('sent','accepted')
  where char_length(p_token) >= 32 and b.token = p_token and b.status <> 'archived'
  limit 1
$$;

revoke all on function public.people_wrong(jsonb,numeric,numeric) from public, anon, authenticated;
grant execute on function public.people_wrong(jsonb,numeric,numeric) to authenticated;
