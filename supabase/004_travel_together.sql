-- Travelling together: open journeys that carry a program, a real count of places, and the group's consent.
-- Additive and safe to run twice. Dates stay open: "season" is words, and the exact days can come later.
-- Apply after 002 and 003, once reviewed in the Enkiama project.

alter table public.open_journeys
  add column if not exists slug text,
  add column if not exists program text not null default 'open',
  add column if not exists travellers integer,          -- how many are already going
  add column if not exists places integer,              -- how many more they would welcome
  add column if not exists languages text[] not null default '{}',
  add column if not exists starts_on date,              -- empty until the group agrees
  add column if not exists nights integer,
  add column if not exists consent_at timestamptz;      -- when the first client said yes, in writing

create unique index if not exists open_journeys_slug_key on public.open_journeys (slug) where slug is not null;

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'open_journeys_program_ok') then
    alter table public.open_journeys add constraint open_journeys_program_ok check (program in ('summer','climb','group','open'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'open_journeys_numbers_ok') then
    alter table public.open_journeys add constraint open_journeys_numbers_ok
      check ((travellers is null or travellers between 0 and 40) and (places is null or places between 0 and 40) and (nights is null or nights between 1 and 60)) not valid;
  end if;
  -- a booked journey cannot be shown to the public before its own group has agreed
  if not exists (select 1 from pg_constraint where conname = 'open_journeys_needs_consent') then
    alter table public.open_journeys add constraint open_journeys_needs_consent
      check (status <> 'open' or program = 'summer' or consent_at is not null) not valid;
  end if;
end $$;

-- people who ask about one of them; the public may write, never read
create table if not exists public.journey_interest (
  id uuid primary key default gen_random_uuid(),
  journey_id uuid,
  program text not null default 'open' check (program in ('summer','climb','group','open')),
  name text check (char_length(name) <= 120),
  contact text not null check (char_length(contact) between 5 and 200),
  words text check (char_length(words) <= 3000),
  weeks_impossible text check (char_length(weeks_impossible) <= 300),
  status text not null default 'new' check (status in ('new','called','waiting','joined','declined')),
  created_at timestamptz not null default now()
);
alter table public.journey_interest enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename = 'journey_interest' and policyname = 'anyone may ask') then
    create policy "anyone may ask" on public.journey_interest for insert to anon with check (status = 'new');
  end if;
end $$;
grant insert on public.journey_interest to anon;
