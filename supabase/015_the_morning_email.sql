-- One short email in the morning, only when the desk has something for you. The rules live in supabase/functions/morning.
create extension if not exists pg_cron;

create or replace function public.ring_morning(p_now boolean default false) returns void
language plpgsql security definer set search_path to '' as $$
declare v_url text; v_secret text;
begin
  select value into v_url    from public.app_config where key = 'notify_url';
  select value into v_secret from public.app_config where key = 'notify_secret';
  if v_url is null or coalesce(v_secret, '') = '' then return; end if;
  perform net.http_post(
    url     := regexp_replace(v_url, '/notify$', '/morning'),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-enkiama-secret', v_secret),
    body    := case when p_now then '{"now":true}'::jsonb else '{}'::jsonb end,
    timeout_milliseconds := 8000);
end $$;
revoke all on function public.ring_morning(boolean) from public, anon, authenticated;

-- five and six UTC: one of the two is seven in Spain, and the function keeps only that one
select cron.schedule('enkiama-morning', '0 5,6 * * *', 'select public.ring_morning()');
-- to stop it: select cron.unschedule('enkiama-morning');
