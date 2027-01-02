-- A journey with a free place can have its own page (join.html) and its own pictures. They are drawn from this one field.
-- It holds places, nights, a photograph and one line in each language. It has no room for a name, a contact, a price or a lodge:
-- anything that is not on the list below is refused here, because the whole row can be read by everybody while the journey is open.
alter table public.open_journeys add column if not exists page jsonb;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'open_journeys_page_ok') then
    alter table public.open_journeys add constraint open_journeys_page_ok check (page is null or (
      jsonb_typeof(page) = 'object' and pg_column_size(page) < 6000
      and (page - array['climb','photo','stops','until','en','es']) = '{}'::jsonb
      and jsonb_typeof(page->'stops') is not distinct from 'array'
      and (coalesce(page->'en', '{}'::jsonb) - array['name','line']) = '{}'::jsonb
      and (coalesce(page->'es', '{}'::jsonb) - array['name','line']) = '{}'::jsonb
      and char_length(coalesce(page->'en'->>'line', '')) <= 240 and char_length(coalesce(page->'es'->>'line', '')) <= 240));
  end if;
end $$;
-- nobody is invited to a page that says nothing true: an open journey with a page says its first day, who goes and what is free
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'open_journeys_page_says') then
    alter table public.open_journeys add constraint open_journeys_page_says check (page is null or status <> 'open' or (starts_on is not null and travellers is not null and places is not null and slug is not null));
  end if;
end $$;
