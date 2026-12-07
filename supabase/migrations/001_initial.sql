create table watchlist (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid references auth.users not null,
  ticker       text not null,
  added_at     timestamptz default now(),
  score_at_add int,
  unique(user_id, ticker)
);

alter table watchlist enable row level security;
create policy "users own their watchlist"
  on watchlist for all
  using (auth.uid() = user_id);

create table score_cache (
  ticker       text primary key,
  score        int not null,
  breakdown    jsonb not null,
  computed_at  timestamptz default now()
);

create table sp500_constituents (
  ticker       text primary key,
  name         text not null,
  sector       text,
  updated_at   timestamptz default now()
);
