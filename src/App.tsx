import React, { useState, useEffect, useRef } from 'react';
import { SubjectType, UserProfile, WeeklyTest, CurriculumDomain, TrackedSubject, DailyStudyRecord } from './types';
import { curriculumBooks, getBookById, getTopicById, getChapterById } from './data/curriculumData';
import { storageService } from './services/storageService';
import { dailyReportService, formatDuration } from './services/dailyReportService';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { BookDetail } from './components/BookDetail';
import { LessonView } from './components/LessonView';
import { QuizRunner } from './components/QuizRunner';
import { UnitTestModal } from './components/UnitTestModal';
import { Scratchpad } from './components/Scratchpad';
import { SearchModal } from './components/SearchModal';
import { StatsModal } from './components/StatsModal';
import { AuthModal } from './components/AuthModal';
import { ParentPortal } from './components/parent/ParentPortal';
import { EmailReportModal } from './components/parent/EmailReportModal';
import { WeeklyExamsHub } from './components/WeeklyExamsHub';
import { WeeklyTestRunner } from './components/WeeklyTestRunner';
import { AdminStudio } from './components/admin/AdminStudio';
import { LeaderboardModal } from './components/LeaderboardModal';
import { OfflineBanner } from './components/OfflineBanner';
import { TeacherDashboard } from './components/teacher/TeacherDashboard';
import { AITutorModal } from './components/ai/AITutorModal';
import { SubscriptionModal } from './components/billing/SubscriptionModal';
import { CollaborativeWhiteboardModal } from './components/collaboration/CollaborativeWhiteboardModal';
import { EnglishStudy } from './components/english/EnglishStudy';
import { getEnglishModule } from './data/english';

type AppView =
  | 'DASHBOARD'
  | 'BOOK'
  | 'LESSON'
  | 'ENGLISH_STUDY'
  | 'WEEKLY_EXAMS'
  | 'PARENT_PORTAL'
  | 'TEACHER_DASHBOARD'
  | 'ADMIN';

export function App() {
  const [profile, setProfile] = useState<UserProfile>(() => storageService.getCurrentUser());
  const [view, setView] = useState<AppView>(() => {
    const user = storageService.getCurrentUser();
    if (user.role === 'PARENT') return 'PARENT_PORTAL';
    if (user.role === 'TEACHER') return 'TEACHER_DASHBOARD';
    if (user.role === 'ADMIN') return 'ADMIN';
    return 'DASHBOARD';
  });

  const [currentSubject, setCurrentSubject] = useState<SubjectType | 'ALL'>('ALL');
  const [currentDomain, setCurrentDomain] = useState<CurriculumDomain>('CAMBRIDGE_STAGE_7');
  const [selectedBookId, setSelectedBookId] = useState<string>('book-math-stage7');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('top-math-1-1');
  const [lessonInitialTab, setLessonInitialTab] = useState<'notes' | 'practice'>('notes');
  const [englishModuleId, setEnglishModuleId] = useState<string | null>(null);

  // Modals & Runners
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [unitTestChapterId, setUnitTestChapterId] = useState<string | null>(null);
  const [activeWeeklyExam, setActiveWeeklyExam] = useState<WeeklyTest | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isScratchpadOpen, setIsScratchpadOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [isSimulatedOffline, setIsSimulatedOffline] = useState(false);
  const [isDailyReportOpen, setIsDailyReportOpen] = useState(false);
  const [todayRecord, setTodayRecord] = useState<DailyStudyRecord>(() =>
    dailyReportService.getTodayRecord()
  );

  // Phase 4 Enterprise & AI States
  const [isAITutorOpen, setIsAITutorOpen] = useState(false);
  const [isSubscriptionOpen, setIsSubscriptionOpen] = useState(false);
  const [isCollaborativeWhiteboardOpen, setIsCollaborativeWhiteboardOpen] = useState(false);
  const [activeWhiteboardCode, setActiveWhiteboardCode] = useState('CAM-7A');

  const refreshProfile = () => {
    setProfile(storageService.getCurrentUser());
  };

  // Automatically route view when role changes
  const handleUserChanged = (newUser: UserProfile) => {
    setProfile(newUser);
    if (newUser.role === 'PARENT') {
      setView('PARENT_PORTAL');
    } else if (newUser.role === 'TEACHER') {
      setView('TEACHER_DASHBOARD');
    } else if (newUser.role === 'ADMIN') {
      setView('ADMIN');
    } else {
      setView('DASHBOARD');
    }
  };

  // Keyboard shortcut listener (Cmd+K / Ctrl+K for search)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handlers
  const handleGoHome = () => {
    if (profile.role === 'PARENT') {
      setView('PARENT_PORTAL');
    } else if (profile.role === 'TEACHER') {
      setView('TEACHER_DASHBOARD');
    } else if (profile.role === 'ADMIN') {
      setView('ADMIN');
    } else {
      setView('DASHBOARD');
    }
  };

  const handleSelectBook = (bookId: string) => {
    setSelectedBookId(bookId);
    setView('BOOK');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEnglish = (moduleId: string | null = null) => {
    setEnglishModuleId(moduleId);
    setView('ENGLISH_STUDY');
    window.scrollTo({ top: 0 });
  };

  const handleSelectTopic = (topicId: string, initialTab: 'notes' | 'practice' = 'notes') => {
    const topicData = getTopicById(topicId);
    if (topicData) {
      setSelectedBookId(topicData.book.id);
      setSelectedTopicId(topicId);
      setLessonInitialTab(initialTab);
      if (initialTab === 'practice') {
        setIsQuizOpen(true);
      } else {
        setView('LESSON');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleStartPractice = () => {
    setIsQuizOpen(true);
  };

  const handleStartUnitTest = (chapterId: string) => {
    setUnitTestChapterId(chapterId);
  };

  const handleStartWeeklyExam = (test: WeeklyTest) => {
    setActiveWeeklyExam(test);
  };

  // Next topic resolver
  const handleNextTopic = () => {
    const current = getTopicById(selectedTopicId);
    if (!current) return;

    const { chapter, book, topic } = current;
    const topicIdx = chapter.topics.findIndex((t) => t.id === topic.id);

    if (topicIdx < chapter.topics.length - 1) {
      const nextTop = chapter.topics[topicIdx + 1];
      handleSelectTopic(nextTop.id, 'notes');
    } else {
      const chIdx = book.chapters.findIndex((c) => c.id === chapter.id);
      if (chIdx < book.chapters.length - 1) {
        const nextChapter = book.chapters[chIdx + 1];
        const nextTop = nextChapter.topics[0];
        if (nextTop) {
          handleSelectTopic(nextTop.id, 'notes');
        }
      } else {
        handleGoHome();
      }
    }
  };

  const currentBook = getBookById(selectedBookId) || curriculumBooks[0];
  const currentTopicData = getTopicById(selectedTopicId);
  const unitTestChapterData = unitTestChapterId ? getChapterById(unitTestChapterId) : null;

  // Determine active subject for live study-time tracking
  const activeTrackedSubject: TrackedSubject = activeWeeklyExam
    ? activeWeeklyExam.subject
    : unitTestChapterData
    ? unitTestChapterData.book.subject
    : isQuizOpen && currentTopicData
    ? currentTopicData.book.subject
    : view === 'ENGLISH_STUDY'
    ? 'ENGLISH'
    : view === 'LESSON' && currentTopicData
    ? currentTopicData.book.subject
    : view === 'BOOK' && currentBook
    ? currentBook.subject
    : view === 'DASHBOARD' && currentSubject !== 'ALL'
    ? currentSubject
    : 'GENERAL';

  const activeTrackedTopicTitle: string | undefined =
    view === 'ENGLISH_STUDY'
      ? getEnglishModule(englishModuleId ?? '')?.title
      : (view === 'LESSON' || isQuizOpen) && currentTopicData
      ? `${currentTopicData.topic.topicNumber} ${currentTopicData.topic.title}`
      : unitTestChapterData
      ? `Ch ${unitTestChapterData.chapter.chapterNumber}: ${unitTestChapterData.chapter.title}`
      : activeWeeklyExam?.title;

  // Subscribe to live daily report updates
  useEffect(() => {
    return dailyReportService.subscribe(() => {
      setTodayRecord(dailyReportService.getTodayRecord());
      setProfile(storageService.getCurrentUser());
    });
  }, []);

  // Real-time active study time tracker for Swastik (pauses when tab hidden, idle > 3 mins, or in Parent view)
  const trackingContextRef = useRef({
    isStudentActive: profile.role === 'STUDENT' && view !== 'PARENT_PORTAL',
    subject: activeTrackedSubject,
    topicTitle: activeTrackedTopicTitle,
  });

  useEffect(() => {
    trackingContextRef.current = {
      isStudentActive: profile.role === 'STUDENT' && view !== 'PARENT_PORTAL',
      subject: activeTrackedSubject,
      topicTitle: activeTrackedTopicTitle,
    };
  }, [profile.role, view, activeTrackedSubject, activeTrackedTopicTitle]);

  useEffect(() => {
    let lastInteractionAt = Date.now();
    let lastTickAt = Date.now();
    const IDLE_THRESHOLD_MS = 5 * 60 * 1000;

    // Immediately sync any unsynced local study data on startup or when reconnecting online
    const syncExistingIfAny = () => {
      const today = dailyReportService.getTodayRecord();
      if (today.totalActiveSeconds > 0 || today.totalQuestionsSolved > 0 || today.events.length > 0) {
        void dailyReportService.syncToCloud(false);
      }
    };
    syncExistingIfAny();

    const markInteraction = () => {
      lastInteractionAt = Date.now();
    };

    const flushElapsed = () => {
      const now = Date.now();
      const deltaSeconds = Math.floor((now - lastTickAt) / 1000);
      lastTickAt = now;

      const ctx = trackingContextRef.current;
      const isVisible = typeof document !== 'undefined' && document.visibilityState === 'visible';
      const isRecentlyActive = now - lastInteractionAt <= IDLE_THRESHOLD_MS;

      if (ctx.isStudentActive && isVisible && isRecentlyActive && deltaSeconds > 0) {
        dailyReportService.recordActiveTime(ctx.subject, deltaSeconds, ctx.topicTitle);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushElapsed();
        void dailyReportService.syncToCloud(true);
      } else {
        lastTickAt = Date.now();
        lastInteractionAt = Date.now();
      }
    };

    const handleBeforeUnload = () => {
      flushElapsed();
      void dailyReportService.syncToCloud(true);
    };

    const events = ['pointerdown', 'keydown', 'mousemove', 'scroll', 'touchstart'] as const;
    events.forEach((ev) => window.addEventListener(ev, markInteraction, { passive: true }));
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('online', syncExistingIfAny);

    const intervalId = window.setInterval(flushElapsed, 5000);

    return () => {
      flushElapsed();
      window.clearInterval(intervalId);
      events.forEach((ev) => window.removeEventListener(ev, markInteraction));
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('online', syncExistingIfAny);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans">
      {/* Offline PWA Banner */}
      <OfflineBanner
        isSimulatedOffline={isSimulatedOffline}
        onToggleSimulatedOffline={() => setIsSimulatedOffline((prev) => !prev)}
      />

      {/* Top Navigation */}
      <Navbar
        currentSubject={currentSubject}
        currentDomain={currentDomain}
        onSelectDomain={setCurrentDomain}
        onSelectSubject={(subj) => {
          setCurrentSubject(subj);
          if (view !== 'DASHBOARD' && profile.role === 'STUDENT') setView('DASHBOARD');
        }}
        onSelectBook={handleSelectBook}
        onOpenEnglish={() => handleOpenEnglish()}
        onGoHome={handleGoHome}
        onOpenSearch={() => setIsSearchOpen(true)}
        onToggleScratchpad={() => setIsScratchpadOpen((prev) => !prev)}
        isScratchpadOpen={isScratchpadOpen}
        onOpenStats={() => setIsStatsOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenWeeklyExams={() => setView('WEEKLY_EXAMS')}
        onNavigateToParentPortal={() => setView('PARENT_PORTAL')}
        onOpenDailyReport={() => setIsDailyReportOpen(true)}
        todayUsageLabel={formatDuration(todayRecord.totalActiveSeconds)}
        onNavigateToTeacher={() => setView('TEACHER_DASHBOARD')}
        onNavigateToAdmin={() => setView('ADMIN')}
        onOpenAITutor={() => setIsAITutorOpen(true)}
        onOpenSubscription={() => setIsSubscriptionOpen(true)}
        onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
        isSimulatedOffline={isSimulatedOffline}
        onToggleSimulatedOffline={() => setIsSimulatedOffline((prev) => !prev)}
        currentView={view}
        profile={profile}
      />

      {/* Main Content Pages */}
      <main className="flex-1 pb-16">
        {view === 'DASHBOARD' && (
          <Dashboard
            currentSubject={currentSubject}
            onSelectSubject={setCurrentSubject}
            onSelectBook={handleSelectBook}
            onSelectTopic={handleSelectTopic}
            onStartUnitTest={handleStartUnitTest}
            onOpenEnglish={() => handleOpenEnglish()}
            onOpenDailyReport={() => setIsDailyReportOpen(true)}
            todayRecord={todayRecord}
            profile={profile}
          />
        )}

        {view === 'BOOK' && (
          <BookDetail
            book={currentBook}
            onBack={handleGoHome}
            onSelectTopic={handleSelectTopic}
            onStartUnitTest={handleStartUnitTest}
            onOpenEnglish={() => handleOpenEnglish()}
          />
        )}

        {view === 'ENGLISH_STUDY' && (
          <EnglishStudy
            key={profile.id}
            profileId={profile.id}
            moduleId={englishModuleId}
            onSelectModule={handleOpenEnglish}
            onOverview={() => handleOpenEnglish()}
            onBack={handleGoHome}
          />
        )}

        {view === 'LESSON' && currentTopicData && (
          <LessonView
            topic={currentTopicData.topic}
            chapter={currentTopicData.chapter}
            book={currentTopicData.book}
            onBackToBook={() => handleSelectBook(currentTopicData.book.id)}
            onStartPractice={handleStartPractice}
            onNextTopic={handleNextTopic}
            initialTab={lessonInitialTab}
          />
        )}

        {view === 'WEEKLY_EXAMS' && (
          <WeeklyExamsHub
            onStartTest={handleStartWeeklyExam}
            onBack={handleGoHome}
          />
        )}

        {view === 'PARENT_PORTAL' && (
          <ParentPortal
            onGoHome={handleGoHome}
            onOpenAuthModal={() => setIsAuthOpen(true)}
          />
        )}

        {view === 'TEACHER_DASHBOARD' && (
          <TeacherDashboard
            onLaunchLiveWhiteboard={(code) => {
              setActiveWhiteboardCode(code);
              setIsCollaborativeWhiteboardOpen(true);
            }}
            onGoHome={handleGoHome}
          />
        )}

        {view === 'ADMIN' && <AdminStudio />}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 px-4 text-center text-xs text-slate-500 print:hidden">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-[#0b2149]">Study Pilot — Global Adaptive Learning & District Platform</span>
            <span>•</span>
            <span>Cambridge Lower Secondary & IGCSE Foundations</span>
          </div>
          <div>
            Official Stage 7 Textbooks: Checkpoint English, Nelson English, Mathematics 7, and Science 7.
          </div>
        </div>
      </footer>

      {/* Interactive Practice Quiz Runner */}
      {isQuizOpen && currentTopicData && (
        <QuizRunner
          topic={currentTopicData.topic}
          chapter={currentTopicData.chapter}
          book={currentTopicData.book}
          onClose={() => {
            setIsQuizOpen(false);
            refreshProfile();
          }}
          onNextTopic={handleNextTopic}
          onToggleScratchpad={() => setIsScratchpadOpen((prev) => !prev)}
          isScratchpadOpen={isScratchpadOpen}
        />
      )}

      {/* Unit Test Modal */}
      {unitTestChapterData && (
        <UnitTestModal
          chapter={unitTestChapterData.chapter}
          book={unitTestChapterData.book}
          onClose={() => {
            setUnitTestChapterId(null);
            refreshProfile();
          }}
        />
      )}

      {/* Weekly Checkpoint Examination Runner */}
      {activeWeeklyExam && (
        <WeeklyTestRunner
          test={activeWeeklyExam}
          onClose={() => {
            setActiveWeeklyExam(null);
            refreshProfile();
          }}
          onSubmitted={() => {
            refreshProfile();
          }}
        />
      )}

      {/* Auth & Persona Switcher Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        currentUser={profile}
        onUserChanged={handleUserChanged}
      />

      {/* Scratchpad Whiteboard */}
      <Scratchpad
        isOpen={isScratchpadOpen}
        onClose={() => setIsScratchpadOpen(false)}
      />

      {/* Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectTopic={handleSelectTopic}
        onSelectBook={handleSelectBook}
        onSelectEnglishModule={handleOpenEnglish}
      />

      {/* Profile & Mastery Stats Modal */}
      <StatsModal
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
        profile={profile}
        onProfileUpdated={refreshProfile}
      />

      {/* Stage 7 Leaderboard & Honor Roll Modal */}
      <LeaderboardModal
        isOpen={isLeaderboardOpen}
        onClose={() => setIsLeaderboardOpen(false)}
      />

      {/* Cambridge AI Socratic Tutor Modal with Voice */}
      <AITutorModal
        isOpen={isAITutorOpen}
        onClose={() => setIsAITutorOpen(false)}
        currentTopicTitle={view === 'ENGLISH_STUDY' ? getEnglishModule(englishModuleId ?? '')?.title : currentTopicData?.topic.title}
        currentSubject={view === 'ENGLISH_STUDY' ? 'ENGLISH' : currentTopicData?.book.subject}
      />

      {/* Stripe Subscriptions & Seat Licensing Modal */}
      <SubscriptionModal
        isOpen={isSubscriptionOpen}
        onClose={() => setIsSubscriptionOpen(false)}
        userId={profile.id}
      />

      {/* Real-Time Collaborative Whiteboard Live Room */}
      <CollaborativeWhiteboardModal
        isOpen={isCollaborativeWhiteboardOpen}
        onClose={() => setIsCollaborativeWhiteboardOpen(false)}
        roomCode={activeWhiteboardCode}
      />

      {/* Swastik's Daily Study & 11:00 PM Email Report Modal */}
      <EmailReportModal
        isOpen={isDailyReportOpen}
        onClose={() => setIsDailyReportOpen(false)}
      />
    </div>
  );
}
export default App;
