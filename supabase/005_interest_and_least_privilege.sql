-- Who asks to join a journey: written by the public, read only by the operator. And: the website keeps only the rights it uses.
-- Apply after 004. Safe to run twice.

do $$
declare op text; t text;
begin
  -- the operator is whoever the enquiries already belong to
  select substring(qual from '''([0-9a-f-]{36})''') into op from pg_policies where schemaname='public' and tablename='enquiries' and policyname='operator reads all enquiries';
  if op is null then raise exception 'operator policy not found'; end if;
  if not exists (select 1 from pg_policies where tablename='journey_interest' and policyname='operator reads interest') then
    execute format('create policy "operator reads interest" on public.journey_interest for select to authenticated using (auth.uid() = %L::uuid)', op);
    execute format('create policy "operator updates interest" on public.journey_interest for update to authenticated using (auth.uid() = %L::uuid) with check (auth.uid() = %L::uuid)', op, op);
    execute format('create policy "operator deletes interest" on public.journey_interest for delete to authenticated using (auth.uid() = %L::uuid)', op);
  end if;
  if not exists (select 1 from pg_constraint where conname='journey_interest_journey_fk') then
    alter table public.journey_interest add constraint journey_interest_journey_fk foreign key (journey_id) references public.open_journeys(id) on delete set null;
  end if;

  -- nothing on the website truncates, references or triggers; the public never updates or deletes
  foreach t in array array['admin_audit','app_config','bookings','companions','contact_log','enquiries','journey_interest','letters','open_journeys','page_views','analytics_daily','analytics_pages','analytics_referrers'] loop
    execute format('revoke all on public.%I from anon', t);
    execute format('revoke truncate, references, trigger on public.%I from authenticated', t);
  end loop;
end $$;

alter table public.journey_interest add column if not exists notes text;
create index if not exists journey_interest_journey_idx on public.journey_interest (journey_id);

grant insert on public.enquiries, public.companions, public.letters, public.page_views to anon;
grant insert (journey_id, program, name, contact, words, weeks_impossible) on public.journey_interest to anon;
grant select on public.open_journeys to anon;                                                             -- the policy shows only those marked open
grant select (id, name, journey, place, lat, lng, published_excerpt, created_at, status, consent_to_publish) on public.letters to anon;  -- never the private notes or the whole letter
revoke all on public.app_config from authenticated;
alter function public.touch_bookings() set search_path = '';

drop trigger if exists journey_interest_rate on public.journey_interest;
create trigger journey_interest_rate before insert on public.journey_interest for each row execute function public.guard_submission_rate();
drop trigger if exists journey_interest_notify on public.journey_interest;
create trigger journey_interest_notify after insert on public.journey_interest for each row execute function public.notify_arrival();
