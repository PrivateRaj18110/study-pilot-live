import React, { useState, useEffect } from 'react';
import {
  Users,
  ChevronDown,
  Plus,
  Flame,
  Clock,
  Award,
  CheckCircle2,
  TrendingUp,
  FileText,
  Printer,
  Calendar,
  AlertCircle,
  ExternalLink,
  BookOpen,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  X,
  Bell,
} from 'lucide-react';
import { ParentStudentLink, WeeklyReport, WeeklyTestSubmission } from '../../types';
import { storageService, DEMO_USERS } from '../../services/storageService';
import { NotificationSettingsModal } from './NotificationSettingsModal';

interface ParentPortalProps {
  onGoHome: () => void;
  onOpenAuthModal: () => void;
}

export const ParentPortal: React.FC<ParentPortalProps> = ({ onGoHome, onOpenAuthModal }) => {
  const currentUser = storageService.getCurrentUser();
  const linkedChildren = storageService.getLinkedChildren(currentUser.id);

  // Default selected child is first linked or student 1
  const [selectedChildId, setSelectedChildId] = useState<string>(
    linkedChildren[0]?.studentId || DEMO_USERS.student1.id
  );

  useEffect(() => {
    const valid = linkedChildren.some((c) => c.studentId === selectedChildId);
    if (!valid) {
      setSelectedChildId(linkedChildren[0]?.studentId || DEMO_USERS.student1.id);
    }
  }, [currentUser.id, linkedChildren.length]);

  // Link child modal state
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const [linkEmail, setLinkEmail] = useState('');
  const [linkCode, setLinkCode] = useState('');
  const [linkError, setLinkError] = useState('');
  const [linkSuccess, setLinkSuccess] = useState('');

  // Report view tab: 'overview' | 'reportCard'
  const [activeTab, setActiveTab] = useState<'overview' | 'reportCard'>('overview');

  const selectedChild =
    linkedChildren.find((c) => c.studentId === selectedChildId) || {
      studentId: DEMO_USERS.student1.id,
      studentName: DEMO_USERS.student1.name,
      studentEmail: DEMO_USERS.student1.email,
      studentGrade: DEMO_USERS.student1.grade,
      status: 'ACTIVE',
    };

  // Fetch live stats for selected child
  const studyStats = storageService.getWeeklyStudyStats(selectedChild.studentId);
  const submissions: WeeklyTestSubmission[] = storageService.getWeeklyTestSubmissions(selectedChild.studentId);
  const weeklyReport: WeeklyReport = storageService.generateWeeklyReport(selectedChild.studentId);

  const mathMastery = storageService.calculateSubjectMasteryForStudent('MATH', selectedChild.studentId);
  const sciMastery = storageService.calculateSubjectMasteryForStudent('SCIENCE', selectedChild.studentId);
  const engMastery = storageService.calculateSubjectMasteryForStudent('ENGLISH', selectedChild.studentId);

  const handleLinkChild = (e: React.FormEvent) => {
    e.preventDefault();
    setLinkError('');
    setLinkSuccess('');

    const res = storageService.linkChildWithCode(currentUser.id, linkEmail, linkCode);
    if (res.success) {
      setLinkSuccess(res.message);
      if (res.link) {
        setSelectedChildId(res.link.studentId);
      }
      setTimeout(() => {
        setIsLinkModalOpen(false);
        setLinkEmail('');
        setLinkCode('');
        setLinkSuccess('');
      }, 1500);
    } else {
      setLinkError(res.message);
    }
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in print:p-0 print:m-0 print:max-w-none">
      {/* Top Parent Header & Child Selector (Hidden in Print) */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm print:hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                Parent SaaS Portal
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs text-slate-500">Live Academic Supervision</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              Family Learning Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Real-time monitoring of Cambridge Lower Secondary Stage 7 syllabus progression, weekly assessments, and diagnostic metrics.
            </p>
          </div>

          {/* Child Selector & Actions */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Child Selector Pill */}
            <div className="relative">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Active Student:
              </label>
              <div className="flex items-center gap-2 bg-slate-100 rounded-2xl p-1.5 border border-slate-200">
                {linkedChildren.length > 0 ? (
                  linkedChildren.map((child) => (
                    <button
                      key={child.studentId}
                      onClick={() => setSelectedChildId(child.studentId)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                        selectedChildId === child.studentId
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                      }`}
                    >
                      <span>👨‍🎓</span>
                      <span>{child.studentName.split(' ')[0]}</span>
                    </button>
                  ))
                ) : (
                  <span className="text-xs text-slate-500 px-3 py-1 font-medium">
                    {DEMO_USERS.student1.name}
                  </span>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 self-end">
              <button
                onClick={() => setIsNotificationModalOpen(true)}
                className="px-3.5 py-2.5 rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center gap-1.5 border border-indigo-200 transition-all active:scale-95 shadow-xs"
                title="Configure parent email & SMS notification alerts"
              >
                <Bell className="w-3.5 h-3.5 text-indigo-600" />
                <span className="hidden sm:inline">Alert Settings</span>
              </button>

              <button
                onClick={() => setIsLinkModalOpen(true)}
                className="px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" /> Link Child
              </button>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-3 mt-6 pt-6 border-t border-slate-100">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'overview'
                ? 'bg-[#0b2149] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <TrendingUp className="w-4 h-4" /> Live Dashboard & Mastery
          </button>
          <button
            onClick={() => setActiveTab('reportCard')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'reportCard'
                ? 'bg-[#0b2149] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-4 h-4" /> Official Weekly Report Card
          </button>
        </div>
      </div>

      {/* =========================================================================
          TAB 1: OVERVIEW DASHBOARD & METRICS
          ========================================================================= */}
      {activeTab === 'overview' && (
        <div className="space-y-8 print:hidden">
          {/* Key KPI Metrics Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Flame className="w-6 h-6 fill-amber-500 text-amber-500 animate-pulse" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900">
                  {weeklyReport.streakDays} Days
                </div>
                <div className="text-xs font-semibold text-slate-500">Active Study Streak</div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900">
                  {studyStats.totalMinutes} Mins
                </div>
                <div className="text-xs font-semibold text-slate-500">Weekly Learning Time</div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900">
                  {weeklyReport.accuracyRate}%
                </div>
                <div className="text-xs font-semibold text-slate-500">Quiz Accuracy Rate</div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                <Award className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900">
                  +{weeklyReport.masteryPointsGained} pts
                </div>
                <div className="text-xs font-semibold text-slate-500">Points Gained This Week</div>
              </div>
            </div>
          </div>

          {/* Subject Mastery Rings / Progress Bars */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  Cambridge Stage 7 Subject Mastery
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Aggregated mastery across official textbooks and topic challenges for {selectedChild.studentName}.
                </p>
              </div>
              <Sparkles className="w-5 h-5 text-amber-500" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Mathematics Card */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50/50 to-emerald-50/10 border border-emerald-200">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                    Mathematics 7
                  </span>
                  <span className="text-lg font-black text-emerald-700">{mathMastery.percentage}%</span>
                </div>
                <div className="w-full bg-emerald-100 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-emerald-600 h-3 rounded-full transition-all duration-700"
                    style={{ width: `${mathMastery.percentage}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-600 mt-2 font-medium">
                  {mathMastery.totalPoints} / {mathMastery.maxPoints} pts • Strong in HCF, LCM & Roots
                </p>
              </div>

              {/* Science Card */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-50/50 to-purple-50/10 border border-purple-200">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-purple-800">
                    Science 7
                  </span>
                  <span className="text-lg font-black text-purple-700">{sciMastery.percentage}%</span>
                </div>
                <div className="w-full bg-purple-100 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-purple-600 h-3 rounded-full transition-all duration-700"
                    style={{ width: `${sciMastery.percentage}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-600 mt-2 font-medium">
                  {sciMastery.totalPoints} / {sciMastery.maxPoints} pts • Mastered Cell Structures
                </p>
              </div>

              {/* English Card */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-50/50 to-blue-50/10 border border-blue-200">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-blue-800">
                    English 7 (Comp & Grammar)
                  </span>
                  <span className="text-lg font-black text-blue-700">{engMastery.percentage}%</span>
                </div>
                <div className="w-full bg-blue-100 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-blue-600 h-3 rounded-full transition-all duration-700"
                    style={{ width: `${engMastery.percentage}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-600 mt-2 font-medium">
                  {engMastery.totalPoints} / {engMastery.maxPoints} pts • Strong in Reading Comprehension
                </p>
              </div>
            </div>
          </div>

          {/* Recent Checkpoint Exam Submissions Table */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  Weekly Checkpoint Examination Submissions
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Official timed assessments simulating Cambridge Checkpoint Lower Secondary Stage 7 standards.
                </p>
              </div>
              <Award className="w-5 h-5 text-amber-500" />
            </div>

            {submissions.length === 0 ? (
              <div className="py-10 text-center text-slate-500">
                <p className="text-sm">No exam submissions recorded for this student yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Examination Paper</th>
                      <th className="py-3 px-4">Subject</th>
                      <th className="py-3 px-4">Score</th>
                      <th className="py-3 px-4">Percentage</th>
                      <th className="py-3 px-4">Cambridge Grade Band</th>
                      <th className="py-3 px-4">Date Completed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                    {submissions.map((sub) => (
                      <tr key={sub.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900 max-w-xs truncate">
                          {sub.testTitle}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-extrabold uppercase text-[10px] px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                            {sub.subject}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono font-bold">
                          {sub.score} / {sub.totalScore}
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900">{sub.percentage}%</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              sub.gradeAwarded === 'DISTINCTION'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : sub.gradeAwarded === 'MERIT'
                                ? 'bg-blue-100 text-blue-800 border border-blue-300'
                                : sub.gradeAwarded === 'PASS'
                                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                : 'bg-red-100 text-red-800 border border-red-300'
                            }`}
                          >
                            {sub.gradeAwarded}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-500">
                          {new Date(sub.submittedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: PRINTABLE OFFICIAL CAMBRIDGE WEEKLY REPORT CARD
          ========================================================================= */}
      {activeTab === 'reportCard' && (
        <div className="space-y-6">
          {/* Print button bar (Hidden in Print) */}
          <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 print:hidden">
            <div>
              <span className="text-xs font-bold text-slate-600">Official Cambridge Progress Document</span>
              <p className="text-[11px] text-slate-400">Ready for parent filing, school submission, or PDF download.</p>
            </div>
            <button
              onClick={handlePrintReport}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Printer className="w-4 h-4" /> Print / Export PDF
            </button>
          </div>

          {/* Official Cambridge Report Card Card Document */}
          <div className="bg-white rounded-3xl p-8 sm:p-12 border-2 border-slate-300 shadow-md print:border-none print:shadow-none print:p-0">
            {/* School / Examination Board Header */}
            <div className="border-b-2 border-[#0b2149] pb-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#0b2149] text-white flex items-center justify-center font-black text-2xl shadow-md">
                  C7
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-[#0b2149] tracking-tight">
                    CAMBRIDGE LOWER SECONDARY
                  </h2>
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-600">
                    Stage 7 Weekly Academic & Progress Diagnostic Report
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Curriculum Framework: Stage 7 (Grade 7) • Standard Evaluation
                  </p>
                </div>
              </div>

              <div className="text-right sm:text-right text-xs text-slate-600">
                <div><strong>Period:</strong> {weeklyReport.weekStartDate} — {weeklyReport.weekEndDate}</div>
                <div><strong>Report ID:</strong> {weeklyReport.id}</div>
                <div><strong>Status:</strong> <span className="text-emerald-700 font-bold">VERIFIED</span></div>
              </div>
            </div>

            {/* Student Particulars Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-b border-slate-200 text-xs">
              <div>
                <span className="text-slate-400 font-bold uppercase text-[10px]">Student Name</span>
                <div className="font-extrabold text-slate-900 text-sm mt-0.5">{selectedChild.studentName}</div>
              </div>
              <div>
                <span className="text-slate-400 font-bold uppercase text-[10px]">Academic Stage</span>
                <div className="font-bold text-slate-800 text-sm mt-0.5">{selectedChild.studentGrade}</div>
              </div>
              <div>
                <span className="text-slate-400 font-bold uppercase text-[10px]">Study Streak</span>
                <div className="font-bold text-amber-600 text-sm mt-0.5">{weeklyReport.streakDays} Consecutive Days</div>
              </div>
              <div>
                <span className="text-slate-400 font-bold uppercase text-[10px]">Total Weekly Study</span>
                <div className="font-bold text-blue-600 text-sm mt-0.5">{studyStats.totalMinutes} Minutes</div>
              </div>
            </div>

            {/* Subject Mastery Assessment Table */}
            <div className="my-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
                Subject Mastery & Curriculum Competencies:
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                  <thead className="bg-[#0b2149] text-white font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-2.5 px-4">Subject</th>
                      <th className="py-2.5 px-4">Prescribed Stage 7 Textbook</th>
                      <th className="py-2.5 px-4">Mastery Index</th>
                      <th className="py-2.5 px-4">Evaluation Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <td className="py-3 px-4 font-bold text-slate-900">Mathematics</td>
                      <td className="py-3 px-4 text-slate-600">Cambridge Lower Secondary Mathematics 7 (Duncombe et al.)</td>
                      <td className="py-3 px-4 font-bold text-emerald-700">{weeklyReport.subjectMastery.mathPercent}%</td>
                      <td className="py-3 px-4 font-extrabold text-emerald-800">
                        {weeklyReport.subjectMastery.mathPercent >= 80 ? 'Proficient' : 'Developing'}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-bold text-slate-900">Science</td>
                      <td className="py-3 px-4 text-slate-600">Lower Secondary Science Stage 7 (Peter D. Riley)</td>
                      <td className="py-3 px-4 font-bold text-purple-700">{weeklyReport.subjectMastery.sciencePercent}%</td>
                      <td className="py-3 px-4 font-extrabold text-purple-800">
                        {weeklyReport.subjectMastery.sciencePercent >= 80 ? 'Mastered' : 'Familiar'}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-bold text-slate-900">English (Reading & Grammar)</td>
                      <td className="py-3 px-4 text-slate-600">Checkpoint English 7 (Reynolds) & Nelson English 7</td>
                      <td className="py-3 px-4 font-bold text-blue-700">{weeklyReport.subjectMastery.englishPercent}%</td>
                      <td className="py-3 px-4 font-extrabold text-blue-800">Competent</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Diagnostic Strengths & Focus Areas */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                <span className="text-xs font-black uppercase text-emerald-900 flex items-center gap-1.5 mb-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Key Demonstrated Strengths:
                </span>
                <ul className="text-xs text-emerald-800 space-y-1.5 list-disc pl-5">
                  {weeklyReport.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
                <span className="text-xs font-black uppercase text-amber-900 flex items-center gap-1.5 mb-2">
                  <AlertCircle className="w-4 h-4 text-amber-600" /> Recommended Revision Focus:
                </span>
                <ul className="text-xs text-amber-800 space-y-1.5 list-disc pl-5">
                  {weeklyReport.areasForFocus.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Teacher / Academic Narrative Summary */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800 leading-relaxed my-6">
              <span className="font-black uppercase tracking-wider text-slate-700 block mb-1">
                Academic Supervisor Evaluation & Guidance:
              </span>
              <p>{weeklyReport.teacherSummary}</p>
            </div>

            {/* Formal Signature & Acknowledgement Footer */}
            <div className="pt-8 border-t border-slate-200 grid grid-cols-2 gap-8 text-center text-xs text-slate-500">
              <div>
                <div className="h-10 border-b border-slate-400 max-w-xs mx-auto mb-1 flex items-end justify-center font-serif italic text-slate-800 text-sm">
                  Dr. E. Harrison (Cambridge Coordinator)
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider">Cambridge Academic Lead</span>
              </div>

              <div>
                <div className="h-10 border-b border-slate-400 max-w-xs mx-auto mb-1 flex items-end justify-center font-serif italic text-slate-800 text-sm">
                  {currentUser.name}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider">Parent / Guardian Signature</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          LINK CHILD MODAL DIALOG
          ========================================================================= */}
      {isLinkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200">
            <div className="bg-[#0b2149] text-white p-6 relative">
              <button
                onClick={() => setIsLinkModalOpen(false)}
                className="absolute top-5 right-5 p-1.5 hover:bg-white/10 rounded-full text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2 mb-1">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-blue-200">
                  Secure Linking Protocol
                </span>
              </div>
              <h3 className="text-xl font-black">Link Student Account</h3>
              <p className="text-xs text-blue-200 mt-1">
                Enter your child's Cambridge Stage 7 email address and their 6-character linking code.
              </p>
            </div>

            <form onSubmit={handleLinkChild} className="p-6 space-y-4">
              {linkError && (
                <div className="p-3 rounded-xl bg-red-50 text-red-800 text-xs font-semibold border border-red-200">
                  {linkError}
                </div>
              )}
              {linkSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
                  {linkSuccess}
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Child's Registered Email:
                </label>
                <input
                  type="email"
                  required
                  value={linkEmail}
                  onChange={(e) => setLinkEmail(e.target.value)}
                  placeholder="e.g. ananya.sharma@cambridge7.edu"
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  6-Character Link Code:
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={linkCode}
                  onChange={(e) => setLinkCode(e.target.value.toUpperCase())}
                  placeholder="e.g. CAM7K2 or STG7N8"
                  className="w-full text-lg font-mono font-bold tracking-widest px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase text-center"
                />
                <p className="text-[10px] text-slate-400 mt-1 text-center">
                  Students generate this in their profile under "Parent Link Code". Demo codes: <strong>CAM7K2</strong> or <strong>STG7N8</strong>.
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-[#0b2149] hover:bg-[#12336e] text-white font-black text-xs shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 mt-2"
              >
                Verify & Link Child <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
      {/* Notification Preferences Modal */}
      <NotificationSettingsModal
        isOpen={isNotificationModalOpen}
        onClose={() => setIsNotificationModalOpen(false)}
        parentId={currentUser.id}
      />
    </div>
  );
};
