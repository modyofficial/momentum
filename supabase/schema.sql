-- Momentum — Supabase PostgreSQL + Row Level Security Schema
-- Run this script in Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'مستخدم Momentum',
  language text not null default 'ar',
  theme text not null default 'system',
  morning_notification_time time not null default '07:00',
  created_at timestamptz not null default now()
);

-- 2. Habits
create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  emoji text not null default '⚡',
  category text not null default 'focus',
  preferred_time text not null default 'morning' check (preferred_time in ('morning', 'afternoon', 'evening')),
  duration_minutes int not null default 20 check (duration_minutes > 0),
  micro_version text not null default 'دقيقة واحدة فقط للحفاظ على السلسلة',
  energy_cost text not null default 'medium' check (energy_cost in ('low', 'medium', 'high')),
  current_streak int not null default 0,
  best_streak int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Habit Completions
create table if not exists public.habit_completions (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  date date not null default current_date,
  duration_minutes int not null default 0,
  is_micro boolean not null default false,
  skipped boolean not null default false,
  created_at timestamptz not null default now(),
  unique (habit_id, date)
);

-- 4. Calendar Events (Read-only sync cache)
create table if not exists public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  start_time timestamptz not null,
  end_time timestamptz not null,
  source text not null default 'device'
);

-- 5. Daily Energy Logs
create table if not exists public.energy_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  date date not null default current_date,
  sleep_hours numeric(3,1) not null default 7.5,
  hrv_score int not null default 65,
  morning_score int not null,
  afternoon_score int not null,
  evening_score int not null,
  unique (user_id, date)
);

-- 6. Accountability Buddies (Privacy-First: exposes ONLY boolean status, never habit names/times)
create table if not exists public.accountability_buddies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  buddy_id uuid references public.profiles(id) on delete set null,
  invite_code text unique not null default encode(gen_random_bytes(6), 'hex'),
  owner_done_today boolean not null default false,
  buddy_done_today boolean not null default false,
  updated_at timestamptz not null default now()
);

-- 7. 21-Day Challenges
create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  days_total int not null default 21,
  starts_at date not null default current_date,
  is_public boolean not null default true
);

create table if not exists public.challenge_participants (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  display_name text not null,
  days_completed int not null default 0,
  streak int not null default 0,
  updated_at timestamptz not null default now(),
  unique (challenge_id, user_id)
);

-- 8. AI Coach History
create table if not exists public.coach_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.habits enable row level security;
alter table public.habit_completions enable row level security;
alter table public.calendar_events enable row level security;
alter table public.energy_logs enable row level security;
alter table public.accountability_buddies enable row level security;
alter table public.challenges enable row level security;
alter table public.challenge_participants enable row level security;
alter table public.coach_messages enable row level security;

-- Policies
create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users manage own habits" on public.habits
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own completions" on public.habit_completions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own calendar cache" on public.calendar_events
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own energy logs" on public.energy_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Buddy participants can view status only" on public.accountability_buddies
  for select using (auth.uid() = owner_id or auth.uid() = buddy_id);

create policy "Owner manages buddy invite" on public.accountability_buddies
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create policy "Public challenges readable" on public.challenges
  for select using (is_public = true);

create policy "Challenge participants readable" on public.challenge_participants
  for select using (true);

create policy "Users update own challenge progress" on public.challenge_participants
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own coach messages" on public.coach_messages
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Realtime publications
alter publication supabase_realtime add table public.accountability_buddies;
alter publication supabase_realtime add table public.challenge_participants;
