# Cambridge Lower Secondary Stage 7 Global Learning & Parent SaaS Platform

A production-grade, multi-tenant educational web application modeled after **Khan Academy**, customized specifically for **Cambridge Lower Secondary Stage 7 (Grade 7)** students, parents, and academic administrators.

---

## 🌟 Ecosystem Architecture

### 1. Student Learning Hub (`/dashboard`)
- **Khan Academy Aesthetic**: Deep Navy `#0b2149`, Royal Blue `#1865f2`, Emerald Green `#00a60e`, Warm Amber `#e27a00`.
- **4 Official Pre-Seeded Cambridge Stage 7 Textbooks**:
  1. *Cambridge Checkpoint English Stage 7* (John Reynolds, South Asia Edition)
  2. *English Students Book 7 (Nelson English)* (Wendy Wren, John Jackman)
  3. *Cambridge Lower Secondary Mathematics Stage 7* (Duncombe, Cottingham, Ellis, George, Speed)
  4. *Lower Secondary Science Stage 7* (Peter D. Riley, South Asia Edition)
- **Interactive Practice Quizzes**:
  - Question types: `MCQ`, `NUMERIC_INPUT`, `FILL_IN_THE_BLANK`.
  - Progressive step-by-step hints (Hint 1 $\to$ Hint 2 $\to$ Final Solution).
  - Split-screen English reading comprehension passage pane.
  - Sticky bottom feedback bar with confetti bursts and KaTeX mathematical/scientific explanations.
  - 5-level mastery progression (`NOT_STARTED` $\to$ `ATTEMPTED` $\to$ `FAMILIAR` $\to$ `PROFICIENT` $\to$ `MASTERED`).
- **Floating Digital Scratchpad**:
  - Canvas drawing tool with pencil swatches, stroke sizes, eraser, and opacity toggle for working out formulas.

### 2. Weekly Checkpoint Examination Hub
- **Timed Assessment Papers**:
  - Week 1: Mathematics Checkpoint Exam (Integers, Roots & Equations)
  - Week 2: Science Checkpoint Exam (Cellular Biology & Matter)
  - Week 3: English Checkpoint Exam (Comprehension & Clause Syntax)
- **Examination Engine**:
  - Live countdown timer with auto-submit.
  - Question flagging / bookmarking ("Mark for Review").
  - Pre-submission Review Drawer (shows Answered, Unanswered, Flagged).
  - Official Cambridge Checkpoint Grading Scale:
    - $\ge 85\%$ = **Distinction**
    - $70\% - 84\%$ = **Merit**
    - $50\% - 69\%$ = **Pass**
    - $< 50\%$ = **Developing**

### 3. Parent SaaS Portal (`/parent`)
- **Child Selector Dropdown**: Toggle real-time views between multiple children (e.g., Aarav Sharma $\leftrightarrow$ Ananya Sharma).
- **Secure Parent-Child Linking**: Enter child's email and 6-character token (`CAM7K2`) generated in student profile.
- **Academic Monitoring Dashboard**:
  - Active study streak counter and weekly learning minutes.
  - Quiz accuracy percentage and mastery points gained.
  - Subject Mastery Progress Bars for Mathematics 7, Science 7, and English 7.
- **Weekly Checkpoint Exam Submissions Table**: Real-time review of grades, percentages, and completed dates.
- **Official Cambridge Weekly Report Card**:
  - Diagnostic strengths and recommended revision focus areas.
  - AI / Cambridge Academic Supervisor narrative summary.
  - **Printable / Exportable Report Card**: Clean, formal Cambridge layout with school header and signature blocks ready for printing (`Ctrl+P` / `⌘P`).

### 4. Admin Content Studio (`/admin`)
- Complete Stage 7 Question Bank Explorer with subject, difficulty, and type filters.
- Curriculum metadata inspector.
- Supabase PostgreSQL schema and Row Level Security (RLS) policies viewer.

---

## 🗄️ Supabase PostgreSQL Schema & RLS

The database migration script is provided in `supabase/schema.sql` with full Row-Level Security (RLS):
- `public.profiles`: User roles (`STUDENT`, `PARENT`, `ADMIN`).
- `public.parent_student_links`: Multi-tenant linking with status tracking (`ACTIVE`, `PENDING`, `REVOKED`).
- `public.parent_link_tokens`: 24-hour expiring 6-character linking codes.
- `public.books`, `chapters`, `topics`, `questions`: Curriculum repository.
- `public.user_progress`: Student progress isolated by `user_id`.
- `public.weekly_tests` & `weekly_test_submissions`: Timed papers and scores.
- `public.weekly_reports`: Automated weekly student evaluations.

---

## 🚀 Live Demo & Persona Switcher

The live application is running at **`http://localhost:3000`**.

Click the user pill in the top navigation bar to switch between personas:
1. 👨‍🎓 **Student (Aarav Sharma)**: Explore lessons, practice quizzes, scratchpad, and generate a parent link code.
2. 👩‍💼 **Parent (Priya Sharma)**: Monitor Aarav and Ananya, inspect study minutes, test submissions, and export the official report card.
3. 🛠 **Admin (Cambridge Content Lead)**: Browse the question bank and review database architecture.
