-- Run this in the Supabase SQL editor AFTER enabling pg_cron and pg_net extensions
-- in your project's Database → Extensions settings.
--
-- Replace https://your-app.vercel.app with your deployed URL.
-- Replace <your-cron-secret> with the value of CRON_SECRET in your env.

-- Weekly S&P 500 constituent sync (Sunday 2am UTC)
select cron.schedule(
  'sync-sp500-weekly',
  '0 2 * * 0',
  $$
  select net.http_post(
    url := 'https://your-app.vercel.app/api/cron/sync-sp500',
    headers := '{"Authorization": "Bearer <your-cron-secret>", "Content-Type": "application/json"}'::jsonb,
    body := '{}'::jsonb
  )
  $$
);

-- Nightly score batch — 10 batches of 50, staggered 2 min apart (2:10–2:28 UTC)
do $$
declare
  i int;
begin
  for i in 0..9 loop
    perform cron.schedule(
      format('score-batch-%s', i),
      format('%s 2 * * *', 10 + i * 2),
      format(
        $cron$
        select net.http_post(
          url := 'https://your-app.vercel.app/api/cron/score-batch?offset=%s&limit=50',
          headers := '{"Authorization": "Bearer <your-cron-secret>", "Content-Type": "application/json"}'::jsonb,
          body := '{}'::jsonb
        )
        $cron$,
        i * 50
      )
    );
  end loop;
end;
$$;
