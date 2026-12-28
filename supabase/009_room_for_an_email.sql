-- Every letter carries an email. A number is kept beside it, only for those who want WhatsApp; a room, only for those who want to write on Enkiama's own page.
-- This file only adds room; it can run while the old pages are still open somewhere.
alter table public.enquiries        add column if not exists phone text, add column if not exists answer_by text, add column if not exists room text;
alter table public.companions       add column if not exists phone text, add column if not exists answer_by text, add column if not exists room text;
alter table public.journey_interest add column if not exists phone text, add column if not exists answer_by text, add column if not exists room text;
alter table public.letters          add column if not exists contact text;

create unique index if not exists enquiries_room on public.enquiries (room);
create unique index if not exists companions_room on public.companions (room);
create unique index if not exists journey_interest_room on public.journey_interest (room);

grant insert (phone, answer_by, room) on public.enquiries, public.companions, public.journey_interest to anon;
grant insert (contact) on public.letters to anon;
-- the desk reads and changes everything; the public never reads who wrote (select on letters stays limited to the published columns)
grant select, update on public.enquiries, public.companions, public.journey_interest, public.letters to authenticated;
