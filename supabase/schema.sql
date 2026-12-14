-- =========================================================================
-- CAMBRIDGE LOWER SECONDARY STAGE 7 - GLOBAL LEARNING & PARENT ECOSYSTEM
-- PostgreSQL Schema & Row Level Security (RLS) Policies for Supabase
-- Phase 1, Phase 2, Phase 3 & Phase 4 (Enterprise, Teacher Dashboard, AI Socratic Tutor & Stripe Subscriptions)
-- =========================================================================

-- 1. Custom Enum Types
create type user_role as enum ('STUDENT', 'PARENT', 'TEACHER', 'ADMIN');
create type mastery_level as enum ('NOT_STARTED', 'ATTEMPTED', 'FAMILIAR', 'PROFICIENT', 'MASTERED');
create type question_type as enum ('MCQ', 'NUMERIC_INPUT', 'FILL_IN_THE_BLANK');

-- 2. Profiles Table (Extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  full_name text not null,
  role user_role not null default 'STUDENT',
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Parent-Student Linking Table
create table public.parent_student_links (
  id uuid default gen_random_uuid() primary key,
  parent_id uuid references public.profiles(id) on delete cascade not null,
  student_id uuid references public.profiles(id) on delete cascade not null,
  status text default 'ACTIVE' check (status in ('ACTIVE', 'PENDING', 'REVOKED')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(parent_id, student_id)
);

-- 4. Secure Parent-Child Linking Tokens Table (24-hour expiration)
create table public.parent_link_tokens (
  id uuid default gen_random_uuid() primary key,
  student_id uuid references public.profiles(id) on delete cascade not null,
  token_code varchar(6) not null,
  expires_at timestamp with time zone not null,
  is_used boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(token_code)
);

-- 5. Curriculum Books, Chapters, Topics, and Questions
create table public.books (
  id uuid default gen_random_uuid() primary key,
  subject text not null, -- 'ENGLISH', 'MATH', 'SCIENCE'
  title text not null,
  authors text[] not null,
  edition text not null,
  cover_color text not null,
  description text
);

create table public.chapters (
  id uuid default gen_random_uuid() primary key,
  book_id uuid references public.books(id) on delete cascade not null,
  chapter_number integer not null,
  title text not null,
  description text
);

create table public.topics (
  id uuid default gen_random_uuid() primary key,
  chapter_id uuid references public.chapters(id) on delete cascade not null,
  topic_number text not null, -- e.g., "1.1"
  title text not null,
  lesson_markdown text not null,
  video_url text
);

create table public.questions (
  id uuid default gen_random_uuid() primary key,
  topic_id uuid references public.topics(id) on delete cascade not null,
  type question_type not null,
  passage_text text,
  question_text text not null,
  image_url text,
  options jsonb,
  correct_answer text not null,
  accepted_answers text[],
  hints text[] not null,
  explanation text not null,
  difficulty text default 'MEDIUM' check (difficulty in ('EASY', 'MEDIUM', 'CHECKPOINT_CHALLENGE'))
);

-- 6. User Progress & Mastery Tracking
create table public.user_progress (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  topic_id uuid references public.topics(id) on delete cascade not null,
  mastery_points integer default 0 check (mastery_points between 0 and 100),
  mastery_level mastery_level default 'NOT_STARTED',
  best_score integer default 0 check (best_score between 0 and 100),
  attempts integer default 0,
  last_practiced_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, topic_id)
);

-- 7. Weekly Tests & Checkpoint Assessments
create table public.weekly_tests (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  subject text not null,
  week_number integer not null,
  total_questions integer not null,
  time_limit_minutes integer default 30,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.weekly_test_submissions (
  id uuid default gen_random_uuid() primary key,
  test_id uuid references public.weekly_tests(id) on delete cascade not null,
  student_id uuid references public.profiles(id) on delete cascade not null,
  score integer not null,
  total_score integer not null,
  percentage numeric(5,2) not null,
  grade_awarded text not null check (grade_awarded in ('DISTINCTION', 'MERIT', 'PASS', 'DEVELOPING')),
  answers_json jsonb not null,
  submitted_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 8. Automated Weekly Reports
create table public.weekly_reports (
  id uuid default gen_random_uuid() primary key,
  student_id uuid references public.profiles(id) on delete cascade not null,
  week_start_date date not null,
  week_end_date date not null,
  total_questions_attempted integer default 0,
  accuracy_rate numeric(5,2) default 0.00,
  mastery_points_gained integer default 0,
  streak_days integer default 0,
  teacher_summary text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- =========================================================================
-- PHASE 3 SCHEMA ADDITIONS: GAMIFICATION, NOTIFICATIONS & PWA SYNC
-- =========================================================================

-- 9. Gamification Badges Table
create table public.badges (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text not null,
  icon_name text not null,
  criteria_type text not null, -- e.g., 'STREAK_7', 'MASTERY_MATH_100', 'WEEKLY_DISTINCTION'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.user_badges (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  badge_id uuid references public.badges(id) on delete cascade not null,
  earned_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, badge_id)
);

-- 10. Student XP and Leaderboard Table
create table public.user_gamification (
  user_id uuid references public.profiles(id) on delete cascade primary key,
  total_xp integer default 0,
  current_streak integer default 0,
  longest_streak integer default 0,
  last_active_date date default current_date
);

-- 11. Parent Notification Preferences
create table public.notification_preferences (
  id uuid default gen_random_uuid() primary key,
  parent_id uuid references public.profiles(id) on delete cascade not null,
  email_alerts boolean default true,
  sms_alerts boolean default false,
  weekly_digest boolean default true,
  phone_number text,
  unique(parent_id)
);

-- 12. Offline PWA Synchronization Queue
create table public.offline_sync_queue (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  action_type text not null, -- 'QUIZ_ATTEMPT', 'EXAM_SUBMISSION'
  payload_json jsonb not null,
  synced boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- =========================================================================
-- PHASE 4: ENTERPRISE, TEACHER DASHBOARD, AI SOCRATIC TUTOR & STRIPE BILLING
-- =========================================================================

-- 13. Schools Table (Institutional District Accounts)
create table public.schools (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  country text not null,
  subscription_tier text default 'STANDARD', -- 'STANDARD', 'ENTERPRISE_DISTRICT'
  total_seats_allocated integer default 100,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 14. Classrooms Table
create table public.classrooms (
  id uuid default gen_random_uuid() primary key,
  school_id uuid references public.schools(id) on delete cascade,
  teacher_id uuid references public.profiles(id) on delete cascade not null,
  name text not null, -- e.g., "Stage 7 Mathematics - Section 7A"
  grade_level integer default 7,
  class_code varchar(8) unique not null, -- e.g., "CAM-7A"
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 15. Classroom Student Enrollments Table
create table public.classroom_students (
  classroom_id uuid references public.classrooms(id) on delete cascade not null,
  student_id uuid references public.profiles(id) on delete cascade not null,
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (classroom_id, student_id)
);

-- 16. AI Tutor Chat History & Socratic Sessions Table
create table public.ai_tutor_sessions (
  id uuid default gen_random_uuid() primary key,
  student_id uuid references public.profiles(id) on delete cascade not null,
  topic_id uuid references public.topics(id) on delete set null,
  transcript_json jsonb not null, -- Array of messages: [{role: 'user' | 'assistant', content: string, timestamp: string}]
  started_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 17. Subscriptions & Stripe Seat Licensing Table
create table public.subscriptions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  stripe_customer_id text,
  stripe_subscription_id text unique,
  plan_name text not null, -- 'FREE_EXPLORER', 'FAMILY_PASS', 'SCHOOL_DISTRICT'
  status text not null check (status in ('ACTIVE', 'TRIALING', 'CANCELED', 'PAST_DUE')),
  current_period_end timestamp with time zone not null,
  seats_total integer default 1,
  seats_used integer default 1,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- =========================================================================
-- ROW-LEVEL SECURITY (RLS) POLICIES
-- =========================================================================

alter table public.profiles enable row level security;
alter table public.parent_student_links enable row level security;
alter table public.parent_link_tokens enable row level security;
alter table public.books enable row level security;
alter table public.chapters enable row level security;
alter table public.topics enable row level security;
alter table public.questions enable row level security;
alter table public.user_progress enable row level security;
alter table public.weekly_tests enable row level security;
alter table public.weekly_test_submissions enable row level security;
alter table public.weekly_reports enable row level security;
alter table public.badges enable row level security;
alter table public.user_badges enable row level security;
alter table public.user_gamification enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.offline_sync_queue enable row level security;
alter table public.schools enable row level security;
alter table public.classrooms enable row level security;
alter table public.classroom_students enable row level security;
alter table public.ai_tutor_sessions enable row level security;
alter table public.subscriptions enable row level security;

-- Profiles
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Parents can view linked student profiles"
  on public.profiles for select
  using (
    exists (
      select 1 from public.parent_student_links
      where parent_id = auth.uid() and student_id = public.profiles.id and status = 'ACTIVE'
    )
  );

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Curriculum: Public read for authenticated users
create policy "Authenticated users can read books" on public.books for select to authenticated using (true);
create policy "Authenticated users can read chapters" on public.chapters for select to authenticated using (true);
create policy "Authenticated users can read topics" on public.topics for select to authenticated using (true);
create policy "Authenticated users can read questions" on public.questions for select to authenticated using (true);
create policy "Authenticated users can read weekly tests" on public.weekly_tests for select to authenticated using (true);
create policy "Authenticated users can read badges" on public.badges for select to authenticated using (true);

-- User Progress
create policy "Students can view own progress" on public.user_progress for select using (auth.uid() = user_id);
create policy "Students can upsert own progress" on public.user_progress for all using (auth.uid() = user_id);
create policy "Parents can view linked student progress" on public.user_progress for select
  using (exists (select 1 from public.parent_student_links where parent_id = auth.uid() and student_id = public.user_progress.user_id and status = 'ACTIVE'));

-- Gamification & Badges
create policy "Users can view own gamification" on public.user_gamification for select using (auth.uid() = user_id);
create policy "Users can update own gamification" on public.user_gamification for all using (auth.uid() = user_id);
create policy "Leaderboard read access" on public.user_gamification for select to authenticated using (true);

create policy "Users can view own badges" on public.user_badges for select using (auth.uid() = user_id);
create policy "Parents can view child badges" on public.user_badges for select
  using (exists (select 1 from public.parent_student_links where parent_id = auth.uid() and student_id = public.user_badges.user_id and status = 'ACTIVE'));

-- Notification Preferences
create policy "Parents can manage own notification preferences" on public.notification_preferences for all
  using (auth.uid() = parent_id);

-- Offline Sync Queue
create policy "Users can manage own sync queue" on public.offline_sync_queue for all
  using (auth.uid() = user_id);

-- Phase 4: Schools, Classrooms & Enrollments
create policy "Authenticated users can view schools" on public.schools for select to authenticated using (true);

create policy "Teachers can manage own classrooms" on public.classrooms for all
  using (auth.uid() = teacher_id);

create policy "Enrolled students can view their classrooms" on public.classrooms for select
  using (exists (select 1 from public.classroom_students where classroom_id = public.classrooms.id and student_id = auth.uid()));

create policy "Teachers can manage classroom students" on public.classroom_students for all
  using (exists (select 1 from public.classrooms where id = public.classroom_students.classroom_id and teacher_id = auth.uid()));

create policy "Students can view own classroom enrollments" on public.classroom_students for select
  using (auth.uid() = student_id);

-- Phase 4: AI Tutor Sessions
create policy "Students can manage own AI tutor sessions" on public.ai_tutor_sessions for all
  using (auth.uid() = student_id);

create policy "Teachers can review AI tutor sessions for enrolled students" on public.ai_tutor_sessions for select
  using (exists (
    select 1 from public.classroom_students cs
    join public.classrooms c on c.id = cs.classroom_id
    where cs.student_id = public.ai_tutor_sessions.student_id and c.teacher_id = auth.uid()
  ));

-- Phase 4: Subscriptions & Billing
create policy "Users can view own subscription" on public.subscriptions for select
  using (auth.uid() = user_id);

create policy "Users can update own subscription" on public.subscriptions for all
  using (auth.uid() = user_id);
