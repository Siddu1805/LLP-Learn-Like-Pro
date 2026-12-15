-- ============================================================================
-- LLP (Learn Like Pro) — Multi-Track Learning Platform Migration
-- Safe, additive migration extending existing GATE 2028 Supabase schema
-- to support independent progress per learning track (e.g. 'python-dsa').
-- Existing user_profiles, user_learning_state, and user_exam_attempts
-- remain untouched so zero GATE 2028 records are altered or deleted.
-- ============================================================================

-- Ensure updated_at trigger helper exists with hardened search_path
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

-- 1. Track-scoped Learning & Coding Progress State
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

-- 2. Track-scoped Weekly Coding Examination Attempts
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

-- 3. Enable Row Level Security & Strict Table Privileges
alter table public.user_track_states enable row level security;
alter table public.user_track_exam_attempts enable row level security;

grant usage on schema public to authenticated;
revoke all on table public.user_track_states from anon, public;
revoke all on table public.user_track_exam_attempts from anon, public;
grant select, insert, update, delete on table public.user_track_states to authenticated;
grant select, insert, update, delete on table public.user_track_exam_attempts to authenticated;

-- user_track_states policies
drop policy if exists "Users can view own track states" on public.user_track_states;
create policy "Users can view own track states"
  on public.user_track_states for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own track states" on public.user_track_states;
create policy "Users can insert own track states"
  on public.user_track_states for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own track states" on public.user_track_states;
create policy "Users can update own track states"
  on public.user_track_states for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own track states" on public.user_track_states;
create policy "Users can delete own track states"
  on public.user_track_states for delete
  to authenticated
  using (auth.uid() = user_id);

-- user_track_exam_attempts policies
drop policy if exists "Users can view own track exam attempts" on public.user_track_exam_attempts;
create policy "Users can view own track exam attempts"
  on public.user_track_exam_attempts for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own track exam attempts" on public.user_track_exam_attempts;
create policy "Users can insert own track exam attempts"
  on public.user_track_exam_attempts for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own track exam attempts" on public.user_track_exam_attempts;
create policy "Users can update own track exam attempts"
  on public.user_track_exam_attempts for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own track exam attempts" on public.user_track_exam_attempts;
create policy "Users can delete own track exam attempts"
  on public.user_track_exam_attempts for delete
  to authenticated
  using (auth.uid() = user_id);
