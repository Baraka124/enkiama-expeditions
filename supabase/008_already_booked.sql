-- A journey agreed in person or by message, before it had a page here.
-- It is not an offer: nobody is asked for a yes, no date runs out, and its money counts from the first day.
-- Its page stays closed until the desk opens it, exactly like any other plan.

alter table public.bookings add column if not exists booked boolean not null default false;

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
      if exists (select 1 from public.bookings b where b.id = new.booking_id and b.booked) then gaps := array_remove(gaps, 'the date the plan is held until'); end if;
      if cardinality(gaps) > 0 then raise exception 'Still missing: %', array_to_string(gaps, ', ') using errcode = 'check_violation'; end if;
      if new.valid_until < current_date and not exists (select 1 from public.bookings b where b.id = new.booking_id and b.booked) then raise exception 'The plan is held until a date that has passed.' using errcode = 'check_violation'; end if;
      new.sent_at := now();
    end if;
    if new.state = 'accepted' and coalesce(btrim(new.answered_name),'') = '' then
      raise exception 'A yes needs a name.' using errcode = 'check_violation';
    end if;
  end if;
  return new;
end $$;

create or replace function public.send_proposal(p_id uuid) returns public.proposals
language plpgsql security invoker set search_path = '' as $$
declare d public.proposals;
begin
  select * into d from public.proposals where id = p_id;
  if not found then raise exception 'No such plan.'; end if;
  perform 1 from public.bookings where id = d.booking_id for update;
  update public.proposals set state = 'replaced' where booking_id = d.booking_id and state in ('sent','accepted');
  update public.proposals set state = 'sent' where id = p_id returning * into d;
  update public.bookings set status = 'proposed' where id = d.booking_id and not booked;
  return d;
end $$;

create or replace function public.get_proposal(p_token text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('version', p.version, 'state', p.state, 'note', p.note, 'days', p.days, 'included', p.included,
    'not_included', p.not_included, 'who_answers', p.who_answers, 'guide', p.guide, 'price', case when p.prices <> 'hidden' then p.price end, 'currency', p.currency,
    'price_for', p.price_for, 'deposit', case when p.prices <> 'hidden' then p.deposit end, 'balance_due', case when p.prices <> 'hidden' then p.balance_due end, 'if_plans_change', p.if_plans_change,
    'valid_until', p.valid_until, 'open', p.state = 'sent' and not b.booked and p.valid_until >= current_date,
    'sent_at', p.sent_at, 'answered_at', p.answered_at, 'answered_name', p.answered_name, 'lang', b.lang,
    'booked', b.booked, 'prices', p.prices, 'people', public.people_shown(p.people, p.prices, b.lang), 'payments', case when p.prices <> 'hidden' then b.payments else '[]'::jsonb end)
  from public.bookings b join public.proposals p on p.booking_id = b.id and p.state in ('sent','accepted')
  where char_length(p_token) >= 32 and b.token = p_token and b.status <> 'archived'
  limit 1
$$;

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
    if p.state = 'accepted' or b.booked then return jsonb_build_object('ok', true, 'state', 'accepted'); end if;
    if p.prices = 'hidden' then return jsonb_build_object('ok', false, 'why', 'price'); end if;
    if p.valid_until < current_date then return jsonb_build_object('ok', false, 'why', 'late'); end if;
    update public.proposals set state = 'accepted', answered_at = now(), answered_name = n where id = p.id;
    update public.bookings set status = 'accepted' where id = b.id;
  end if;
  insert into public.proposal_replies (proposal_id, kind, name, message) values (p.id, p_kind, n, m);
  return jsonb_build_object('ok', true, 'state', case when p_kind = 'yes' then 'accepted' else p.state end);
end $$;
