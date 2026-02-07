-- Cadence - initial schema
-- This migration sets up:
--   - profiles
--   - tasks
--   - task_logs
--   - daily_metrics
--   - RLS + policies
--   - trigger to auto-create profiles on signup

-- Extensions (gen_random_uuid)
create extension if not exists "pgcrypto";

-- 1) PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: read own"
on public.profiles for select
using (auth.uid() = id);

create policy "profiles: insert own"
on public.profiles for insert
with check (auth.uid() = id);

create policy "profiles: update own"
on public.profiles for update
using (auth.uid() = id);

-- 2) TASKS (routine/habits definitions)
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null default 'Routine',
  days_of_week int[] not null, -- 0=Sun .. 6=Sat
  time_window_start time,
  time_window_end time,
  created_at timestamptz not null default now()
);

alter table public.tasks enable row level security;

create policy "tasks: select own"
on public.tasks for select
using (auth.uid() = user_id);

create policy "tasks: insert own"
on public.tasks for insert
with check (auth.uid() = user_id);

create policy "tasks: update own"
on public.tasks for update
using (auth.uid() = user_id);

create policy "tasks: delete own"
on public.tasks for delete
using (auth.uid() = user_id);

-- 3) TASK_LOGS (one row per task per day)
create table if not exists public.task_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid not null references public.tasks(id) on delete cascade,
  day date not null,
  status text not null check (status in ('pending','completed','skipped')),
  note text,
  updated_at timestamptz not null default now(),
  unique (task_id, day)
);

alter table public.task_logs enable row level security;

create policy "task_logs: select own"
on public.task_logs for select
using (auth.uid() = user_id);

create policy "task_logs: insert own"
on public.task_logs for insert
with check (auth.uid() = user_id);

create policy "task_logs: update own"
on public.task_logs for update
using (auth.uid() = user_id);

create policy "task_logs: delete own"
on public.task_logs for delete
using (auth.uid() = user_id);

-- 4) DAILY_METRICS (steps, weight, calorie burn, etc per day)
create table if not exists public.daily_metrics (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  steps int,
  weight_kg numeric(5,2),
  calorie_burn int,
  source jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, day)
);

alter table public.daily_metrics enable row level security;

create policy "daily_metrics: select own"
on public.daily_metrics for select
using (auth.uid() = user_id);

create policy "daily_metrics: insert own"
on public.daily_metrics for insert
with check (auth.uid() = user_id);

create policy "daily_metrics: update own"
on public.daily_metrics for update
using (auth.uid() = user_id);

create policy "daily_metrics: delete own"
on public.daily_metrics for delete
using (auth.uid() = user_id);

-- 5) TRIGGER: auto-create profile when a new auth user is created
-- Security hardening: empty search_path; fully qualify table references
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
