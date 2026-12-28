-- The door. Nothing enters without a real-looking email address, whatever the page or the program that sends it.
create or replace function public.guard_letter() returns trigger
language plpgsql security definer set search_path to '' as $$
declare
  r jsonb := to_jsonb(new);
  mail text := lower(btrim(coalesce(new.contact, '')));
  words text := btrim(coalesce(r->>'message', r->>'words', r->>'journey', ''));
  how text; num text; key text; n int;
begin
  if tg_table_name = 'letters' then words := btrim(coalesce(r->>'letter', '')); end if;

  if char_length(mail) > 200 or mail !~ '^[a-z0-9._%+''-]+@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,24}$' or mail ~ '\.\.' then
    raise exception 'An email address is needed.' using errcode = 'check_violation';
  end if;
  if split_part(mail, '@', 2) = any (array['mailinator.com','guerrillamail.com','10minutemail.com','temp-mail.org','tempmail.com','yopmail.com','trashmail.com','sharklasers.com','getnada.com','dispostable.com','example.com','test.com']) then
    raise exception 'That address cannot receive an answer.' using errcode = 'check_violation';
  end if;
  if char_length(words) < 10 then
    raise exception 'A few words are needed.' using errcode = 'check_violation';
  end if;
  if (select count(*) from regexp_matches(words, 'https?://|www\.', 'gi')) > 2 then
    raise exception 'Too many links.' using errcode = 'check_violation';
  end if;

  -- one person, one day: five letters are plenty. The same letter twice is kept once, and nobody is alarmed twice.
  select count(*) into n from (
    select 1 from public.enquiries        where contact = mail and created_at > now() - interval '1 day' union all
    select 1 from public.companions       where contact = mail and created_at > now() - interval '1 day' union all
    select 1 from public.journey_interest where contact = mail and created_at > now() - interval '1 day' union all
    select 1 from public.letters          where contact = mail and created_at > now() - interval '1 day') t;
  if n >= 5 then raise exception 'Many letters from this address today.' using errcode = 'check_violation'; end if;

  -- what only the desk may decide
  new.contact := mail; new.created_at := now(); new.notes := null;

  if tg_table_name = 'letters' then
    new.status := 'private'; new.published_excerpt := null;
    if exists (select 1 from public.letters l where l.contact = mail and l.letter = new.letter and l.created_at > now() - interval '1 day') then return null; end if;
    return new;
  end if;

  how := coalesce(r->>'answer_by', 'email'); num := btrim(coalesce(r->>'phone', '')); key := coalesce(r->>'room', '');
  if how not in ('email', 'whatsapp', 'message') then raise exception 'We answer by email, on WhatsApp or on your Enkiama page.' using errcode = 'check_violation'; end if;
  if how = 'whatsapp' and (num !~ '^\+[0-9][0-9 ().-]{6,24}$' or char_length(regexp_replace(num, '\D', '', 'g')) not between 8 and 15) then
    raise exception 'A number with its country code is needed.' using errcode = 'check_violation';
  end if;
  if how = 'message' and key !~ '^[a-f0-9]{32}$' then raise exception 'The private page needs its key.' using errcode = 'check_violation'; end if;
  new.answer_by := how; new.phone := case when how = 'whatsapp' then num end; new.room := case when how = 'message' then key end;

  if tg_table_name = 'enquiries' then
    new.status := 'new';
    if exists (select 1 from public.enquiries e where e.contact = mail and e.message = new.message and e.created_at > now() - interval '1 day') then return null; end if;
  elsif tg_table_name = 'companions' then
    new.status := 'pending';
    if exists (select 1 from public.companions c where c.contact = mail and c.journey = new.journey and c.created_at > now() - interval '1 day') then return null; end if;
  else
    new.status := 'new';
    if exists (select 1 from public.journey_interest j where j.contact = mail and j.words = new.words and j.journey_id is not distinct from new.journey_id and j.created_at > now() - interval '1 day') then return null; end if;
  end if;
  return new;
end $$;
revoke all on function public.guard_letter() from public, anon, authenticated;

drop trigger if exists a_guard on public.enquiries;        create trigger a_guard before insert on public.enquiries        for each row execute function public.guard_letter();
drop trigger if exists a_guard on public.companions;       create trigger a_guard before insert on public.companions       for each row execute function public.guard_letter();
drop trigger if exists a_guard on public.journey_interest; create trigger a_guard before insert on public.journey_interest for each row execute function public.guard_letter();
drop trigger if exists a_guard on public.letters;          create trigger a_guard before insert on public.letters          for each row execute function public.guard_letter();

-- a stranger may fill in the form, and nothing else: not the date, not the status, not the desk's notes
revoke insert on public.enquiries, public.companions, public.letters, public.journey_interest from anon;
grant insert (name, contact, phone, answer_by, room, message, composed_journey, source_page) on public.enquiries to anon;
grant insert (name, contact, phone, answer_by, room, journey) on public.companions to anon;
grant insert (name, contact, phone, answer_by, room, words, weeks_impossible, program, journey_id) on public.journey_interest to anon;
grant insert (name, contact, letter, place, journey, consent_to_publish) on public.letters to anon;
