import React, { useState } from 'react';
import {
  Search,
  BookOpen,
  Flame,
  Star,
  ChevronDown,
  PenTool,
  GraduationCap,
  Sparkles,
  Users,
  Shield,
  FileCheck,
  UserCheck,
  Trophy,
  Wifi,
  WifiOff,
  Bot,
  CreditCard,
  Compass,
  Globe,
  Mail,
} from 'lucide-react';
import { SubjectType, UserProfile, UserRole, CurriculumDomain } from '../types';
import { curriculumBooks, CURRICULUM_DOMAINS } from '../data/curriculumData';

interface NavbarProps {
  currentSubject: SubjectType | 'ALL';
  currentDomain?: CurriculumDomain;
  onSelectDomain?: (domain: CurriculumDomain) => void;
  onSelectSubject: (subject: SubjectType | 'ALL') => void;
  onSelectBook: (bookId: string) => void;
  onOpenEnglish: () => void;
  onGoHome: () => void;
  onOpenSearch: () => void;
  onToggleScratchpad: () => void;
  isScratchpadOpen: boolean;
  onOpenStats: () => void;
  onOpenAuth: () => void;
  onOpenWeeklyExams: () => void;
  onNavigateToParentPortal: () => void;
  onOpenDailyReport?: () => void;
  todayUsageLabel?: string;
  onNavigateToTeacher?: () => void;
  onNavigateToAdmin: () => void;
  onOpenAITutor?: () => void;
  onOpenSubscription?: () => void;
  onOpenLeaderboard?: () => void;
  isSimulatedOffline?: boolean;
  onToggleSimulatedOffline?: () => void;
  currentView: string;
  profile: UserProfile;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentSubject,
  currentDomain = 'CAMBRIDGE_STAGE_7',
  onSelectDomain,
  onSelectSubject,
  onSelectBook,
  onOpenEnglish,
  onGoHome,
  onOpenSearch,
  onToggleScratchpad,
  isScratchpadOpen,
  onOpenStats,
  onOpenAuth,
  onOpenWeeklyExams,
  onNavigateToParentPortal,
  onOpenDailyReport,
  todayUsageLabel,
  onNavigateToTeacher,
  onNavigateToAdmin,
  onOpenAITutor,
  onOpenSubscription,
  onOpenLeaderboard,
  isSimulatedOffline = false,
  onToggleSimulatedOffline,
  currentView,
  profile,
}) => {
  const [coursesDropdownOpen, setCoursesDropdownOpen] = useState(false);
  const [domainDropdownOpen, setDomainDropdownOpen] = useState(false);

  const activeDomain =
    CURRICULUM_DOMAINS.find((d) => d.id === currentDomain) || CURRICULUM_DOMAINS[0];

  return (
    <header className="sticky top-0 z-40 bg-[#0b2149] text-white shadow-md border-b border-[#14326d] print:hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex min-h-16 flex-wrap items-center gap-1.5 py-2 xl:flex-nowrap xl:justify-between xl:gap-2">
          {/* Left: Brand + Navigation Items */}
          <div className="contents xl:flex xl:shrink-0 xl:items-center xl:gap-2">
            <button
              onClick={onGoHome}
              aria-label="Study Pilot dashboard"
              className="flex items-center gap-2 text-left group focus:outline-none shrink-0"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#1865f2] to-indigo-600 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform shrink-0">
                <Compass className="w-5 h-5 text-white" />
              </div>
              <div className="hidden sm:block">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-base tracking-tight text-white flex items-center">
                    Study<span className="text-amber-400">Pilot</span>
                  </span>
                  <span className="hidden lg:inline text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 tracking-wider">
                    {activeDomain.badge}
                  </span>
                </div>
                <div className="hidden xl:block text-[10px] text-blue-200 -mt-0.5 tracking-tight font-medium truncate max-w-[140px]">
                  {activeDomain.name}
                </div>
              </div>
            </button>

            {/* Multi-Subject Domain Switcher */}
            <div className="relative hidden 2xl:block shrink-0">
              <button
                onClick={() => setDomainDropdownOpen(!domainDropdownOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#12336e] hover:bg-[#19428c] text-white transition-colors border border-white/10"
                title="Switch Curriculum Scope & Syllabus Domain"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                <span className="max-w-[130px] truncate">{activeDomain.badge}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${domainDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {domainDropdownOpen && (
                <div
                  className="absolute left-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl py-2 text-slate-800 border border-slate-200 z-50 animate-fade-in"
                  onMouseLeave={() => setDomainDropdownOpen(false)}
                >
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Curriculum Scope Domain
                    </span>
                    <Globe className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <div className="p-1 space-y-1">
                    {CURRICULUM_DOMAINS.map((domain) => (
                      <button
                        key={domain.id}
                        onClick={() => {
                          onSelectDomain?.(domain.id);
                          setDomainDropdownOpen(false);
                        }}
                        className={`w-full text-left p-2.5 rounded-xl transition-colors flex items-start gap-2.5 ${
                          currentDomain === domain.id
                            ? 'bg-blue-50 border border-blue-200'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="w-2 h-2 rounded-full mt-1.5 bg-emerald-500 shrink-0" />
                        <div>
                          <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                            <span>{domain.name}</span>
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 font-mono">
                              {domain.badge}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                            {domain.subtitle}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Courses Dropdown */}
            <div className="relative hidden md:block shrink-0">
              <button
                onClick={() => setCoursesDropdownOpen(!coursesDropdownOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#12336e] hover:bg-[#19428c] text-white transition-colors border border-white/10"
                title="Stage 7 Textbooks"
              >
                <BookOpen className="w-3.5 h-3.5 text-blue-300 shrink-0" />
                <span className="hidden xl:inline">Textbooks</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${coursesDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {coursesDropdownOpen && (
                <div
                  className="absolute left-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl py-2 text-slate-800 border border-slate-200 z-50 animate-fade-in"
                  onMouseLeave={() => setCoursesDropdownOpen(false)}
                >
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Official Stage 7 Textbooks
                    </span>
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  </div>
                  <div className="p-1 space-y-0.5">
                    {curriculumBooks.map((book) => (
                      <button
                        key={book.id}
                        onClick={() => {
                          onSelectBook(book.id);
                          setCoursesDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-blue-50/80 flex items-start gap-3 transition-colors group"
                      >
                        <div
                          className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0"
                          style={{ backgroundColor: book.coverColor }}
                        />
                        <div>
                          <div className="text-xs font-bold text-slate-900 group-hover:text-blue-700">
                            {book.title}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {book.subject} • {book.edition}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {profile.role === 'STUDENT' && (
              <button
                onClick={onOpenEnglish}
                title="English Study"
                aria-label="English Study"
                aria-current={currentView === 'ENGLISH_STUDY' ? 'page' : undefined}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-colors ${currentView === 'ENGLISH_STUDY' ? 'border-[#e2d9c7] bg-[#fbf5e8] text-[#182944]' : 'border-white/10 bg-[#12336e] text-blue-100 hover:bg-[#19428c]'}`}
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="md:hidden xl:inline">English</span>
              </button>
            )}

            {/* Weekly Exams Trigger */}
            <button
              onClick={onOpenWeeklyExams}
              title="Weekly Checkpoint Exams"
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border shrink-0 whitespace-nowrap ${
                currentView === 'WEEKLY_EXAMS'
                  ? 'bg-amber-500 text-slate-900 border-amber-400 shadow-sm'
                  : 'bg-[#12336e] hover:bg-[#19428c] text-amber-300 border-amber-400/20'
              }`}
            >
              <FileCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="hidden lg:inline">Exams</span>
            </button>

            {/* Parent Portal Nav Link */}
            <button
              onClick={onNavigateToParentPortal}
              title="Parents' Portal (Daily Email Reports)"
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border shrink-0 whitespace-nowrap ${
                currentView === 'PARENT_PORTAL'
                  ? 'bg-emerald-500 text-slate-900 border-emerald-400 shadow-sm'
                  : 'bg-[#12336e] hover:bg-[#19428c] text-emerald-300 border-emerald-400/20'
              }`}
            >
              <Users className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="hidden xl:inline">Parents</span>
            </button>

            {/* Daily Email Report Quick Button */}
            {onOpenDailyReport && (
              <button
                onClick={onOpenDailyReport}
                title="View Swastik's Daily Email Report & 11:00 PM Auto-Email Setup"
                className="px-2.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all border shrink-0 whitespace-nowrap bg-blue-500/20 hover:bg-blue-500/30 text-blue-200 border-blue-400/40"
              >
                <Mail className="w-3.5 h-3.5 text-blue-300 shrink-0" />
                <span className="hidden md:inline">Daily Email</span>
                {todayUsageLabel && (
                  <span className="text-[10px] font-mono font-black px-1.5 py-0.2 rounded bg-blue-400/20 text-white">
                    {todayUsageLabel}
                  </span>
                )}
              </button>
            )}

            {/* Teacher Studio Nav Link */}
            {(profile.role === 'TEACHER' || profile.role === 'ADMIN') && onNavigateToTeacher && (
              <button
                onClick={onNavigateToTeacher}
                title="Teacher Studio"
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border shrink-0 whitespace-nowrap ${
                  currentView === 'TEACHER_DASHBOARD'
                    ? 'bg-indigo-600 text-white border-indigo-400 shadow-sm'
                    : 'bg-[#12336e] hover:bg-[#19428c] text-indigo-300 border-indigo-400/20'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span className="hidden xl:inline">Teacher</span>
              </button>
            )}

            {/* Admin Console Link (if admin) */}
            {profile.role === 'ADMIN' && (
              <button
                onClick={onNavigateToAdmin}
                title="Admin Studio"
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border shrink-0 whitespace-nowrap ${
                  currentView === 'ADMIN'
                    ? 'bg-purple-600 text-white border-purple-400 shadow-sm'
                    : 'bg-[#12336e] hover:bg-[#19428c] text-purple-300 border-purple-400/20'
                }`}
              >
                <Shield className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden xl:inline">Admin</span>
              </button>
            )}
          </div>

          {/* Right Controls: AI Tutor, Membership, Search, Scratchpad, Streak, Points, Role Switcher */}
          <div className="contents xl:flex xl:shrink-0 xl:items-center xl:gap-2">
            {/* Cambridge AI Socratic Tutor Trigger */}
            {onOpenAITutor && (
              <button
                onClick={onOpenAITutor}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400/20 to-amber-500/20 hover:from-amber-400/30 hover:to-amber-500/30 text-amber-300 border border-amber-400/40 text-xs font-black shadow-xs transition-all active:scale-95 group shrink-0 whitespace-nowrap"
                title="Open Study Pilot AI Socratic Study Buddy with Voice"
              >
                <Bot className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
                <span className="hidden sm:inline">AI Tutor</span>
              </button>
            )}

            {/* Membership & Licensing Trigger */}
            {onOpenSubscription && (
              <button
                onClick={onOpenSubscription}
                className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-bold shadow transition-all active:scale-95 border border-purple-400/30 shrink-0"
                title="View Subscription Plans & School District Licensing"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span className="hidden 2xl:inline">Plans</span>
              </button>
            )}

            {/* Search Trigger */}
            <button
              onClick={onOpenSearch}
              className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-[#071530]/70 hover:bg-[#071530] text-slate-300 hover:text-white border border-white/10 text-xs transition-colors shrink-0"
              title="Search curriculum (Cmd+K)"
            >
              <Search className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden 2xl:inline">Search</span>
            </button>

            {/* Scratchpad Trigger */}
            <button
              onClick={onToggleScratchpad}
              className={`p-1.5 sm:px-2 sm:py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all border shrink-0 ${
                isScratchpadOpen
                  ? 'bg-amber-500 text-slate-900 border-amber-400 font-bold shadow-md'
                  : 'bg-[#12336e] hover:bg-[#19428c] text-slate-200 border-white/10'
              }`}
              title="Toggle Scratchpad for rough work"
            >
              <PenTool className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden 2xl:inline">Scratchpad</span>
            </button>

            {/* Stage 7 Leaderboard Trigger */}
            {onOpenLeaderboard && (
              <button
                onClick={onOpenLeaderboard}
                className="flex items-center gap-1 p-1.5 sm:px-2 sm:py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold transition-colors shrink-0"
                title="Stage 7 Weekly Honor Roll & XP Leaderboard"
              >
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden 2xl:inline">Leaderboard</span>
              </button>
            )}

            {/* PWA Offline Simulation Toggle */}
            {onToggleSimulatedOffline && (
              <button
                onClick={onToggleSimulatedOffline}
                className={`p-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all border shrink-0 ${
                  isSimulatedOffline
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md animate-pulse'
                    : 'bg-[#12336e] hover:bg-[#19428c] text-slate-300 border-white/10'
                }`}
                title={
                  isSimulatedOffline
                    ? 'Offline Mode Active (Click to switch back Online)'
                    : 'Simulate Offline PWA Mode (Service Worker cached)'
                }
              >
                {isSimulatedOffline ? (
                  <WifiOff className="w-3.5 h-3.5" />
                ) : (
                  <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                )}
              </button>
            )}

            {/* Streak Counter */}
            <div
              onClick={onOpenStats}
              className="hidden sm:flex items-center gap-1 px-2 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold cursor-pointer hover:bg-amber-500/20 transition-colors shrink-0"
              title="Daily Learning Streak"
            >
              <Flame className="w-3.5 h-3.5 fill-amber-400 text-amber-400 animate-pulse" />
              <span>{profile.streakDays}</span>
            </div>

            {/* Mastery Energy Points */}
            <div
              onClick={onOpenStats}
              className="hidden md:flex items-center gap-1 px-2 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold cursor-pointer hover:bg-emerald-500/20 transition-colors shrink-0"
              title="Total Mastery Points"
            >
              <Star className="w-3.5 h-3.5 fill-emerald-400 text-emerald-400" />
              <span>{profile.totalMasteryPoints}</span>
            </div>

            {/* Role & Persona Switcher / Login Pill */}
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold shadow transition-transform active:scale-95 border border-white/20 shrink-0 whitespace-nowrap"
              title="Sign In or Switch Account (Student, Parent, Teacher, Admin)"
            >
              <UserCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{profile.name.split(' ')[0]}</span>
              <span className="text-[10px] uppercase font-black px-1.5 py-0.2 rounded bg-white/20">
                {profile.role}
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
