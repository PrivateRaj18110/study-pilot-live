import React from 'react';
import {
  BookOpen,
  Award,
  ArrowRight,
  Flame,
  Star,
  CheckCircle,
  Clock,
  Sparkles,
  ChevronRight,
  GraduationCap,
  Mail,
} from 'lucide-react';
import { Book, DailyStudyRecord, SubjectType, TrackedSubject, UserProfile } from '../types';
import { curriculumBooks } from '../data/curriculumData';
import { storageService } from '../services/storageService';
import {
  dailyReportService,
  formatDuration,
  SUBJECT_EMOJIS,
  SUBJECT_LABELS,
} from '../services/dailyReportService';

interface DashboardProps {
  currentSubject: SubjectType | 'ALL';
  onSelectSubject: (subject: SubjectType | 'ALL') => void;
  onSelectBook: (bookId: string) => void;
  onSelectTopic: (topicId: string) => void;
  onStartUnitTest: (chapterId: string) => void;
  onOpenEnglish: () => void;
  onOpenDailyReport?: () => void;
  todayRecord?: DailyStudyRecord;
  profile: UserProfile;
}

export const Dashboard: React.FC<DashboardProps> = ({
  currentSubject,
  onSelectSubject,
  onSelectBook,
  onSelectTopic,
  onStartUnitTest,
  onOpenEnglish,
  onOpenDailyReport,
  todayRecord,
  profile,
}) => {
  const filteredBooks =
    currentSubject === 'ALL'
      ? curriculumBooks
      : curriculumBooks.filter((b) => b.subject === currentSubject);

  const allProgress = storageService.getAllProgress();
  const history = storageService.getQuizHistory();

  // Find recent topic or default to first topic
  const lastActiveTopicId = history[0]?.topicId || 'top-math-1-1';
  let recentTopicInfo: { topicTitle: string; bookTitle: string; topicId: string } | null = null;

  for (const b of curriculumBooks) {
    for (const ch of b.chapters) {
      const top = ch.topics.find((t) => t.id === lastActiveTopicId);
      if (top) {
        recentTopicInfo = {
          topicTitle: `${top.topicNumber} ${top.title}`,
          bookTitle: b.title,
          topicId: top.id,
        };
        break;
      }
    }
  }

  // Calculate overall stats
  let totalTopics = 0;
  let masteredTopics = 0;
  curriculumBooks.forEach((b) => {
    b.chapters.forEach((ch) => {
      ch.topics.forEach((top) => {
        totalTopics += 1;
        if (allProgress[top.id]?.masteryLevel === 'MASTERED') masteredTopics += 1;
      });
    });
  });

  const overallMasteryPercent =
    totalTopics > 0 ? Math.round((profile.totalMasteryPoints / (totalTopics * 100)) * 100) : 0;

  const liveToday = todayRecord || dailyReportService.getTodayRecord();
  const emailSettings = dailyReportService.getSettings();
  const cloudSync = dailyReportService.getCloudSyncStatus();
  const academicSubjects: TrackedSubject[] = ['MATH', 'SCIENCE', 'ENGLISH'];
  const studiedToday = academicSubjects.filter(
    (s) => liveToday.subjects[s].activeSeconds > 0 || liveToday.subjects[s].questionsSolved > 0
  );
  const todayAccuracy =
    liveToday.totalQuestionsSolved > 0
      ? Math.round((liveToday.totalQuestionsCorrect / liveToday.totalQuestionsSolved) * 100)
      : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Hero / Welcome Banner */}
      <div className="bg-gradient-to-r from-[#0b2149] via-[#12336e] to-[#1865f2] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        {/* Subtle background decoration */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute right-20 top-4 opacity-10 hidden md:block">
          <GraduationCap className="w-48 h-48" />
        </div>

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-blue-200 text-xs font-bold tracking-wide uppercase backdrop-blur-sm mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Official Cambridge Stage 7 Hub
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Welcome back, {profile.name}!
          </h1>
          <p className="text-blue-100 text-sm sm:text-base mt-2 leading-relaxed">
            Your personalised learning path across Cambridge Lower Secondary Stage 7 English, Mathematics, and Science.
          </p>

          {/* Quick Resume Card */}
          {recentTopicInfo && (
            <div className="mt-6 p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Up Next / Continue Learning
                </span>
                <div className="text-base font-bold text-white mt-0.5">
                  {recentTopicInfo.topicTitle}
                </div>
                <div className="text-xs text-blue-200">{recentTopicInfo.bookTitle}</div>
              </div>

              <button
                onClick={() => onSelectTopic(recentTopicInfo!.topicId)}
                className="px-5 py-2.5 rounded-xl bg-white text-[#0b2149] hover:bg-blue-50 font-extrabold text-sm shadow-md transition-transform active:scale-95 flex items-center justify-center gap-1.5 shrink-0"
              >
                Resume Topic <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Live Today's Study Tracker & 11:00 PM Daily Email Strip */}
      <section className="rounded-3xl border border-blue-200 bg-gradient-to-r from-blue-50/90 via-white to-indigo-50/70 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-900 border border-blue-200">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
                Live Today's Tracker
              </span>
              <span className="text-xs font-semibold text-slate-600">
                11:00 PM Email → <strong className="text-slate-900">{emailSettings.recipientEmails.join(', ')}</strong>
              </span>
              <span
                className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                  cloudSync.configured
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : 'bg-amber-50 text-amber-800 border-amber-300'
                }`}
              >
                {cloudSync.configured ? '11:00 PM Auto-Email Active' : '11:00 PM Auto-Email Setup Pending'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-800 pt-0.5">
              <span className="flex items-center gap-1.5 font-bold">
                <Clock className="w-4 h-4 text-blue-600" />
                Time today: <strong className="text-blue-700">{formatDuration(liveToday.totalActiveSeconds)}</strong>
              </span>
              <span className="flex items-center gap-1.5 font-bold">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                Questions solved:{' '}
                <strong className="text-emerald-700">
                  {liveToday.totalQuestionsSolved}
                  {todayAccuracy !== null ? ` (${todayAccuracy}%)` : ''}
                </strong>
              </span>
              <span className="flex items-center gap-1.5 font-bold">
                <BookOpen className="w-4 h-4 text-purple-600" />
                Subjects:{' '}
                <strong className="text-slate-900">
                  {studiedToday.length > 0
                    ? studiedToday.map((s) => `${SUBJECT_EMOJIS[s]} ${SUBJECT_LABELS[s]}`).join(', ')
                    : 'Not started yet'}
                </strong>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenDailyReport && (
              <button
                onClick={onOpenDailyReport}
                className="px-4 py-2.5 rounded-2xl bg-[#1865f2] hover:bg-blue-700 text-white font-black text-xs shadow-sm transition-all active:scale-95 flex items-center gap-1.5"
              >
                <Mail className="w-4 h-4" />
                Preview & Setup Daily Email
              </button>
            )}
          </div>
        </div>
      </section>

      {(currentSubject === 'ALL' || currentSubject === 'ENGLISH') && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e2d9c7] bg-[#fbf5e8] p-5 sm:px-6">
          <div className="flex items-start gap-4 sm:items-center">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#24365b] text-white"><BookOpen className="h-5 w-5" aria-hidden="true" /></div>
            <div>
              <h2 className="font-serif text-2xl font-bold leading-tight text-[#182944]">English Study</h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">Eight lessons in grammar, comprehension and writing with exam-style practice.</p>
            </div>
          </div>
          <button onClick={onOpenEnglish} className="inline-flex items-center gap-2 rounded-xl bg-[#24365b] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#304975]">
            Open English <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Star className="w-6 h-6 fill-blue-600" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{profile.totalMasteryPoints}</div>
            <div className="text-xs font-semibold text-slate-500">Mastery Points</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Flame className="w-6 h-6 fill-amber-500" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{profile.streakDays} Days</div>
            <div className="text-xs font-semibold text-slate-500">Active Daily Streak</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Award className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">
              {masteredTopics} <span className="text-sm font-normal text-slate-400">/ {totalTopics}</span>
            </div>
            <div className="text-xs font-semibold text-slate-500">Topics Mastered</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <GraduationCap className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{overallMasteryPercent}%</div>
            <div className="text-xs font-semibold text-slate-500">Stage 7 Readiness</div>
          </div>
        </div>
      </div>

      {/* Curriculum Textbooks Section */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0b2149]">
              Cambridge Stage 7 Textbooks
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Select a curriculum textbook to practice topics, read structured notes, or take unit challenges.
            </p>
          </div>

          {/* Subject Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {(['ALL', 'MATH', 'SCIENCE', 'ENGLISH'] as const).map((sub) => (
              <button
                key={sub}
                onClick={() => onSelectSubject(sub)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 ${
                  currentSubject === sub
                    ? 'bg-[#0b2149] text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {sub === 'ALL' ? 'All Subjects' : sub === 'MATH' ? 'Mathematics' : sub}
              </button>
            ))}
          </div>
        </div>

        {/* Textbooks Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredBooks.map((book) => {
            const stats = storageService.calculateBookMastery(book);
            const firstChapter = book.chapters[0];
            const firstTopic = firstChapter?.topics[0];

            return (
              <div
                key={book.id}
                className="bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col justify-between group"
              >
                {/* Book Card Top Banner */}
                <div className="p-6">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-14 rounded-xl flex items-center justify-center text-white shadow-md font-bold text-xs shrink-0"
                        style={{ backgroundColor: book.coverColor }}
                      >
                        <BookOpen className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-[11px] font-black uppercase tracking-wider text-blue-600">
                          {book.subject}
                        </span>
                        <h3 className="text-lg font-bold text-slate-900 leading-snug group-hover:text-blue-700 transition-colors">
                          {book.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {book.authors.join(', ')} •{' '}
                          <span className="font-medium text-slate-600">{book.edition}</span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
                    {book.description}
                  </p>

                  {/* Mastery Progress Bar */}
                  <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100">
                    <div className="flex justify-between items-center text-xs font-bold mb-1.5">
                      <span className="text-slate-700">Course Mastery</span>
                      <span className="text-blue-700 font-extrabold">{stats.percentage}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-blue-600 h-2.5 rounded-full transition-all duration-700"
                        style={{ width: `${stats.percentage}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500 mt-1.5 font-medium">
                      <span>{stats.masteredCount} of {stats.totalTopics} topics mastered</span>
                      <span>{stats.totalPoints} / {stats.maxPoints} pts</span>
                    </div>
                  </div>

                  {/* Chapters quick list */}
                  <div className="mt-4 space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Units Included ({book.chapters.length} Chapters):
                    </div>
                    {book.chapters.map((ch) => (
                      <div
                        key={ch.id}
                        className="text-xs text-slate-700 flex items-center justify-between py-1 border-b border-slate-100 last:border-none"
                      >
                        <span className="font-medium truncate max-w-[260px]">
                          Ch {ch.chapterNumber}: {ch.title}
                        </span>
                        <span className="text-[10px] text-slate-400">{ch.topics.length} topics</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Book Card Bottom Action Bar */}
                <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    onClick={() => onSelectBook(book.id)}
                    className="text-xs font-bold text-slate-700 hover:text-blue-700 flex items-center gap-1 transition-colors"
                  >
                    View Chapters & Topics <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center gap-2">
                    {firstChapter && (
                      <button
                        onClick={() => onStartUnitTest(firstChapter.id)}
                        className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 transition-colors"
                        title="Take a Chapter Checkpoint Test"
                      >
                        Unit Test
                      </button>
                    )}
                    {firstTopic && (
                      <button
                        onClick={() => onSelectTopic(firstTopic.id)}
                        className="px-4 py-1.5 text-xs font-bold rounded-xl bg-[#1865f2] hover:bg-blue-700 text-white shadow-sm transition-all active:scale-95 flex items-center gap-1"
                      >
                        Start Learning <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
