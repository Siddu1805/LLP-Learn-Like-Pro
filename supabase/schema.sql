-- ============================================================================
-- LLP (Learn Like Pro) — GATE 2028 CSE Platform
-- Supabase Database Schema & Row Level Security (RLS)
-- Run this script once in your Supabase SQL Editor.
-- ============================================================================

-- 1. Automatic updated_at trigger helper
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

-- 2. User Profiles & Preferences
create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  learner_name text not null default 'Aspirant',
  plan_start_date text not null default '2026-12-14',
  gate_target_date text not null default '2028-02-05',
  default_exam_duration_minutes integer not null default 60,
  default_exam_question_count integer not null default 20,
  difficulty_mix jsonb not null default '{"easy": 35, "medium": 45, "hard": 20}'::jsonb,
  active_week_number integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_user_profiles_updated_at on public.user_profiles;
create trigger set_user_profiles_updated_at
  before update on public.user_profiles
  for each row execute function public.handle_updated_at();

-- 3. User Learning Progress, Notes, Reflections, Practice & Study Logs
create table if not exists public.user_learning_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state_version integer not null default 1,
  completed_session_ids jsonb not null default '[]'::jsonb,
  session_completion_dates jsonb not null default '{}'::jsonb,
  revised_topic_ids jsonb not null default '[]'::jsonb,
  bookmarked_question_ids jsonb not null default '[]'::jsonb,
  bookmarked_revision_topic_ids jsonb not null default '[]'::jsonb,
  solved_question_ids jsonb not null default '{}'::jsonb,
  personal_topic_notes jsonb not null default '{}'::jsonb,
  weekly_reflections jsonb not null default '{}'::jsonb,
  custom_verified_pyqs jsonb not null default '[]'::jsonb,
  custom_syllabus_weeks jsonb not null default '{}'::jsonb,
  study_logs jsonb not null default '{}'::jsonb,
  migrated_from_local_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_user_learning_state_updated_at on public.user_learning_state;
create trigger set_user_learning_state_updated_at
  before update on public.user_learning_state
  for each row execute function public.handle_updated_at();

-- 4. Weekly Examination & Topic Test Attempts
create table if not exists public.user_exam_attempts (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  mode text not null,
  title text not null,
  week_number integer not null,
  topic_id text,
  started_at timestamptz not null,
  submitted_at timestamptz not null,
  duration_seconds_configured integer not null,
  time_taken_seconds integer not null,
  total_questions integer not null,
  max_marks numeric not null,
  score numeric not null,
  correct_count integer not null,
  incorrect_count integer not null,
  unattempted_count integer not null,
  accuracy_percent numeric not null,
  official_gate_marking boolean not null default true,
  contains_original_practice boolean not null default true,
  question_results jsonb not null default '[]'::jsonb,
  answers_snapshot jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists idx_user_exam_attempts_submitted
  on public.user_exam_attempts (user_id, submitted_at desc);

-- 5. Enable Row Level Security (Strict User Isolation)
alter table public.user_profiles enable row level security;
alter table public.user_learning_state enable row level security;
alter table public.user_exam_attempts enable row level security;

-- 6. Table Privileges (Required so authenticated users reach RLS; anon stays denied)
grant usage on schema public to authenticated;
revoke all on table public.user_profiles from anon, public;
revoke all on table public.user_learning_state from anon, public;
revoke all on table public.user_exam_attempts from anon, public;
grant select, insert, update, delete on table public.user_profiles to authenticated;
grant select, insert, update, delete on table public.user_learning_state to authenticated;
grant select, insert, update, delete on table public.user_exam_attempts to authenticated;

-- user_profiles policies
drop policy if exists "Users can view own profile" on public.user_profiles;
create policy "Users can view own profile"
  on public.user_profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.user_profiles;
create policy "Users can insert own profile"
  on public.user_profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.user_profiles;
create policy "Users can update own profile"
  on public.user_profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Users can delete own profile" on public.user_profiles;
create policy "Users can delete own profile"
  on public.user_profiles for delete
  to authenticated
  using (auth.uid() = id);

-- user_learning_state policies
drop policy if exists "Users can view own learning state" on public.user_learning_state;
create policy "Users can view own learning state"
  on public.user_learning_state for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own learning state" on public.user_learning_state;
create policy "Users can insert own learning state"
  on public.user_learning_state for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own learning state" on public.user_learning_state;
create policy "Users can update own learning state"
  on public.user_learning_state for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own learning state" on public.user_learning_state;
create policy "Users can delete own learning state"
  on public.user_learning_state for delete
  to authenticated
  using (auth.uid() = user_id);

-- user_exam_attempts policies
drop policy if exists "Users can view own exam attempts" on public.user_exam_attempts;
create policy "Users can view own exam attempts"
  on public.user_exam_attempts for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own exam attempts" on public.user_exam_attempts;
create policy "Users can insert own exam attempts"
  on public.user_exam_attempts for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own exam attempts" on public.user_exam_attempts;
create policy "Users can update own exam attempts"
  on public.user_exam_attempts for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own exam attempts" on public.user_exam_attempts;
create policy "Users can delete own exam attempts"
  on public.user_exam_attempts for delete
  to authenticated
  using (auth.uid() = user_id);

-- ============================================================================
-- Multi-Track Learning Extension (e.g. 'python-dsa' Placement Preparation)
-- ============================================================================
create table if not exists public.user_track_states (
  user_id uuid not null references auth.users(id) on delete cascade,
  track_id text not null,
  state_version integer not null default 1,
  current_week integer not null default 1,
  completed_lesson_ids jsonb not null default '[]'::jsonb,
  completed_topic_ids jsonb not null default '[]'::jsonb,
  revision_statuses jsonb not null default '{}'::jsonb,
  bookmarked_problem_ids jsonb not null default '[]'::jsonb,
  solved_problem_ids jsonb not null default '[]'::jsonb,
  attempted_problem_ids jsonb not null default '[]'::jsonb,
  incorrect_problem_ids jsonb not null default '[]'::jsonb,
  saved_code_by_problem jsonb not null default '{}'::jsonb,
  submission_history jsonb not null default '[]'::jsonb,
  personal_notes jsonb not null default '{}'::jsonb,
  study_logs jsonb not null default '{}'::jsonb,
  settings jsonb not null default '{}'::jsonb,
  last_accessed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, track_id)
);

drop trigger if exists set_user_track_states_updated_at on public.user_track_states;
create trigger set_user_track_states_updated_at
  before update on public.user_track_states
  for each row execute function public.handle_updated_at();

create table if not exists public.user_track_exam_attempts (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  track_id text not null,
  week_number integer not null,
  title text not null,
  started_at timestamptz not null,
  submitted_at timestamptz not null,
  duration_seconds_configured integer not null,
  time_taken_seconds integer not null,
  total_problems integer not null,
  solved_count integer not null,
  score numeric not null,
  max_score numeric not null,
  topic_breakdown jsonb not null default '{}'::jsonb,
  problem_results jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  primary key (user_id, track_id, id)
);

create index if not exists idx_user_track_exam_attempts_submitted
  on public.user_track_exam_attempts (user_id, track_id, submitted_at desc);

alter table public.user_track_states enable row level security;
alter table public.user_track_exam_attempts enable row level security;

revoke all on table public.user_track_states from anon, public;
revoke all on table public.user_track_exam_attempts from anon, public;
grant select, insert, update, delete on table public.user_track_states to authenticated;
grant select, insert, update, delete on table public.user_track_exam_attempts to authenticated;

drop policy if exists "Users can view own track states" on public.user_track_states;
create policy "Users can view own track states"
  on public.user_track_states for select to authenticated using (auth.uid() = user_id);

drop policy if exists "Users can insert own track states" on public.user_track_states;
create policy "Users can insert own track states"
  on public.user_track_states for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "Users can update own track states" on public.user_track_states;
create policy "Users can update own track states"
  on public.user_track_states for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users can delete own track states" on public.user_track_states;
create policy "Users can delete own track states"
  on public.user_track_states for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "Users can view own track exam attempts" on public.user_track_exam_attempts;
create policy "Users can view own track exam attempts"
  on public.user_track_exam_attempts for select to authenticated using (auth.uid() = user_id);

drop policy if exists "Users can insert own track exam attempts" on public.user_track_exam_attempts;
create policy "Users can insert own track exam attempts"
  on public.user_track_exam_attempts for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "Users can update own track exam attempts" on public.user_track_exam_attempts;
create policy "Users can update own track exam attempts"
  on public.user_track_exam_attempts for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users can delete own track exam attempts" on public.user_track_exam_attempts;
create policy "Users can delete own track exam attempts"
  on public.user_track_exam_attempts for delete to authenticated using (auth.uid() = user_id);
