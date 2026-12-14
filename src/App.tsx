import React, { useState, useEffect } from 'react';
import { SubjectType, UserProfile, Book, Topic, Chapter, WeeklyTest, CurriculumDomain } from './types';
import { curriculumBooks, getBookById, getTopicById, getChapterById } from './data/curriculumData';
import { storageService, DEMO_USERS } from './services/storageService';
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
import { WeeklyExamsHub } from './components/WeeklyExamsHub';
import { WeeklyTestRunner } from './components/WeeklyTestRunner';
import { AdminStudio } from './components/admin/AdminStudio';
import { LeaderboardModal } from './components/LeaderboardModal';
import { OfflineBanner } from './components/OfflineBanner';
import { TeacherDashboard } from './components/teacher/TeacherDashboard';
import { AITutorModal } from './components/ai/AITutorModal';
import { SubscriptionModal } from './components/billing/SubscriptionModal';
import { CollaborativeWhiteboardModal } from './components/collaboration/CollaborativeWhiteboardModal';

type AppView =
  | 'DASHBOARD'
  | 'BOOK'
  | 'LESSON'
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
        onGoHome={handleGoHome}
        onOpenSearch={() => setIsSearchOpen(true)}
        onToggleScratchpad={() => setIsScratchpadOpen((prev) => !prev)}
        isScratchpadOpen={isScratchpadOpen}
        onOpenStats={() => setIsStatsOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenWeeklyExams={() => setView('WEEKLY_EXAMS')}
        onNavigateToParentPortal={() => setView('PARENT_PORTAL')}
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
            profile={profile}
          />
        )}

        {view === 'BOOK' && (
          <BookDetail
            book={currentBook}
            onBack={handleGoHome}
            onSelectTopic={handleSelectTopic}
            onStartUnitTest={handleStartUnitTest}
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
        currentTopicTitle={currentTopicData?.topic.title}
        currentSubject={currentTopicData?.book.subject}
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
    </div>
  );
}
export default App;
