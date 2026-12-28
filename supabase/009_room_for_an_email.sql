-- Every letter carries an email. A number is kept beside it, only for those who want WhatsApp or a text message.
-- This file only adds room; it can run while the old pages are still open somewhere.
alter table public.enquiries        add column if not exists phone text, add column if not exists answer_by text;
alter table public.companions       add column if not exists phone text, add column if not exists answer_by text;
alter table public.journey_interest add column if not exists phone text, add column if not exists answer_by text;
alter table public.letters          add column if not exists contact text;

grant insert (phone, answer_by) on public.enquiries, public.companions, public.journey_interest to anon;
grant insert (contact) on public.letters to anon;
-- the desk reads and changes everything; the public never reads who wrote (select on letters stays limited to the published columns)
grant select, update on public.enquiries, public.companions, public.journey_interest, public.letters to authenticated;
