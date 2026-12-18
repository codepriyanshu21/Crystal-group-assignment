-- Demo setup for the hardcoded-login prototype.
-- These policies make the table publicly readable/writable to anyone with the anon key.
-- Do not use this policy with real employee data. Replace it with Supabase Auth and
-- role-aware row-level security before deploying to a real team.

create table if not exists public.monthly_reviews (
  id uuid primary key default gen_random_uuid(),
  employee_id text not null,
  employee_name text not null,
  review_month date not null check (extract(day from review_month) = 1),
  output_quality smallint not null check (output_quality between 1 and 5),
  attendance smallint not null check (attendance between 1 and 5),
  teamwork smallint not null check (teamwork between 1 and 5),
  comment text not null check (length(trim(comment)) > 0),
  created_at timestamptz not null default now(),
  constraint monthly_reviews_employee_month_unique unique (employee_id, review_month)
);

alter table public.monthly_reviews enable row level security;
grant usage on schema public to anon;
grant select, insert, update on table public.monthly_reviews to anon;

drop policy if exists "demo users can read monthly reviews" on public.monthly_reviews;
drop policy if exists "demo users can insert monthly reviews" on public.monthly_reviews;
drop policy if exists "demo users can update monthly reviews" on public.monthly_reviews;

create policy "demo users can read monthly reviews"
  on public.monthly_reviews
  for select
  to anon
  using (true);

create policy "demo users can insert monthly reviews"
  on public.monthly_reviews
  for insert
  to anon
  with check (true);

create policy "demo users can update monthly reviews"
  on public.monthly_reviews
  for update
  to anon
  using (true)
  with check (true);
