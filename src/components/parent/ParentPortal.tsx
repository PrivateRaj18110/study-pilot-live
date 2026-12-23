import React, { useEffect, useState } from 'react';
import {
  Flame,
  Clock,
  Award,
  CheckCircle2,
  TrendingUp,
  FileText,
  Printer,
  Calendar,
  AlertCircle,
  BookOpen,
  Sparkles,
  Mail,
  Settings,
  Activity,
  Send,
  Eye,
} from 'lucide-react';
import { TrackedSubject, WeeklyReport, WeeklyTestSubmission } from '../../types';
import { storageService, DEMO_USERS } from '../../services/storageService';
import {
  dailyReportService,
  formatDuration,
  formatReadableDate,
  formatShortDate,
  formatTimeClock,
  getLocalDateKey,
  SUBJECT_EMOJIS,
  SUBJECT_LABELS,
} from '../../services/dailyReportService';
import { EmailReportModal } from './EmailReportModal';

interface ParentPortalProps {
  onGoHome: () => void;
  onOpenAuthModal: () => void;
}

export const ParentPortal: React.FC<ParentPortalProps> = () => {
  const swastik = DEMO_USERS.student1;
  const [selectedDate, setSelectedDate] = useState<string>(getLocalDateKey());
  const [activeTab, setActiveTab] = useState<'daily' | 'mastery' | 'reportCard'>('daily');
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailModalTab, setEmailModalTab] = useState<'preview' | 'setup' | 'history'>('preview');
  const [sendFeedback, setSendFeedback] = useState<string | null>(null);
  const [, setTick] = useState(0);

  useEffect(() => {
    return dailyReportService.subscribe(() => setTick((t) => t + 1));
  }, []);

  const recentRecords = dailyReportService.getRecentRecords(14);
  const selectedRecord = dailyReportService.getRecord(selectedDate);
  const streakDays = dailyReportService.getActiveStreakDays();
  const emailSettings = dailyReportService.getSettings();
  const cloudSync = dailyReportService.getCloudSyncStatus();
  const emailPreview = dailyReportService.getEmailPreviewData(selectedDate, false);

  const studyStats = storageService.getWeeklyStudyStats(swastik.id);
  const submissions: WeeklyTestSubmission[] = storageService.getWeeklyTestSubmissions(swastik.id);
  const unitTests = storageService.getUnitTestResults();
  const weeklyReport: WeeklyReport = storageService.generateWeeklyReport(swastik.id);

  const mathMastery = storageService.calculateSubjectMasteryForStudent('MATH', swastik.id);
  const sciMastery = storageService.calculateSubjectMasteryForStudent('SCIENCE', swastik.id);
  const engMastery = storageService.calculateSubjectMasteryForStudent('ENGLISH', swastik.id);

  const academicSubjects: TrackedSubject[] = ['MATH', 'SCIENCE', 'ENGLISH'];
  const studiedSubjectsCount = academicSubjects.filter(
    (s) => selectedRecord.subjects[s].activeSeconds > 0 || selectedRecord.subjects[s].questionsSolved > 0
  ).length;
  const selectedAccuracy =
    selectedRecord.totalQuestionsSolved > 0
      ? Math.round((selectedRecord.totalQuestionsCorrect / selectedRecord.totalQuestionsSolved) * 100)
      : 0;

  const handleQuickSendEmail = async (dateKey: string) => {
    if (!cloudSync.configured) {
      setSelectedDate(dateKey);
      setEmailModalTab('setup');
      setEmailModalOpen(true);
      return;
    }
    setSendFeedback('Sending HTML report email...');
    const res = await dailyReportService.sendEmailNow({ dateKey, sample: false });
    setSendFeedback(res.message);
    setTimeout(() => setSendFeedback(null), 4000);
    setTick((t) => t + 1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in print:p-0 print:m-0 print:max-w-none">
      {/* Top Parent Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-900 border border-blue-200">
                Parents' Portal
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs font-bold text-slate-600">
                Student: <strong className="text-slate-900">Swastik</strong> (Cambridge Stage 7)
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs font-semibold text-blue-700">
                Daily 11:00 PM IST Email → {emailSettings.recipientEmails.join(', ')}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1.5">
              Swastik's Daily Study & Email Reports
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Live tracking of daily app usage, subjects studied, solved questions, and automatic 11:00 PM IST HTML email digests.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => {
                setEmailModalTab('preview');
                setEmailModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-2xl bg-[#1865f2] hover:bg-blue-700 text-white font-black text-xs flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
            >
              <Mail className="w-4 h-4" />
              Preview & Send Email Report
            </button>

            <button
              onClick={() => {
                setEmailModalTab('setup');
                setEmailModalOpen(true);
              }}
              className="px-3.5 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
            >
              <Settings className="w-3.5 h-3.5 text-blue-300" />
              11 PM Auto-Email Setup
            </button>
          </div>
        </div>

        {sendFeedback && (
          <div className="mt-4 p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-bold">
            {sendFeedback}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex flex-wrap items-center gap-2.5 mt-6 pt-5 border-t border-slate-100">
          <button
            onClick={() => setActiveTab('daily')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'daily'
                ? 'bg-[#0b2149] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Calendar className="w-4 h-4" /> Daily Usage & Email Report
          </button>
          <button
            onClick={() => setActiveTab('mastery')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'mastery'
                ? 'bg-[#0b2149] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <TrendingUp className="w-4 h-4" /> Subject Mastery & Exams
          </button>
          <button
            onClick={() => setActiveTab('reportCard')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'reportCard'
                ? 'bg-[#0b2149] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-4 h-4" /> Printable Report Card
          </button>
        </div>
      </div>

      {/* =========================================================================
          TAB 1: DAILY USAGE, SUBJECTS, SOLVED QUESTIONS & HTML EMAIL PREVIEW
          ========================================================================= */}
      {activeTab === 'daily' && (
        <div className="space-y-6 print:hidden">
          {/* Date Strip (Last 14 Days) */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-600" />
                Select Day (Last 14 Days)
              </span>
              <span className="text-xs font-bold text-slate-700">
                Showing: {formatReadableDate(selectedDate)}
              </span>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {recentRecords.map((rec) => {
                const isSelected = rec.date === selectedDate;
                const isToday = rec.date === getLocalDateKey();
                const hasActivity = rec.totalActiveSeconds > 0 || rec.totalQuestionsSolved > 0;
                return (
                  <button
                    key={rec.date}
                    onClick={() => setSelectedDate(rec.date)}
                    className={`px-3 py-2 rounded-2xl border text-left shrink-0 transition-all min-w-[96px] ${
                      isSelected
                        ? 'bg-[#0b2149] text-white border-[#0b2149] shadow-sm'
                        : hasActivity
                        ? 'bg-blue-50/70 text-slate-900 border-blue-200 hover:bg-blue-100/70'
                        : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="text-[10px] font-black uppercase tracking-wider flex items-center justify-between gap-1">
                      <span>{isToday ? 'Today' : formatShortDate(rec.date).split(',')[0]}</span>
                      {hasActivity && (
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isSelected ? 'bg-emerald-400' : 'bg-blue-500'
                          }`}
                        />
                      )}
                    </div>
                    <div className="text-xs font-bold mt-0.5">
                      {formatShortDate(rec.date).split(', ')[1] || rec.date.slice(5)}
                    </div>
                    <div
                      className={`text-[10px] mt-0.5 ${
                        isSelected ? 'text-blue-200' : 'text-slate-500'
                      }`}
                    >
                      {formatDuration(rec.totalActiveSeconds)} • {rec.totalQuestionsSolved} Qs
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900">
                  {formatDuration(selectedRecord.totalActiveSeconds)}
                </div>
                <div className="text-xs font-semibold text-slate-500">App Time Used</div>
                {selectedRecord.firstActiveAt && (
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {formatTimeClock(selectedRecord.firstActiveAt)} – {formatTimeClock(selectedRecord.lastActiveAt)}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900">
                  {selectedRecord.totalQuestionsSolved}
                </div>
                <div className="text-xs font-semibold text-slate-500">Questions Solved</div>
                <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                  {selectedRecord.totalQuestionsSolved > 0
                    ? `${selectedRecord.totalQuestionsCorrect} correct (${selectedAccuracy}%)`
                    : 'No questions yet'}
                </div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                <BookOpen className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900">
                  {studiedSubjectsCount} / 3
                </div>
                <div className="text-xs font-semibold text-slate-500">Subjects Studied</div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {academicSubjects
                    .filter(
                      (s) =>
                        selectedRecord.subjects[s].activeSeconds > 0 ||
                        selectedRecord.subjects[s].questionsSolved > 0
                    )
                    .map((s) => SUBJECT_LABELS[s])
                    .join(', ') || 'None recorded'}
                </div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Flame className="w-6 h-6 fill-amber-500 text-amber-500" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900">
                  {streakDays} {streakDays === 1 ? 'Day' : 'Days'}
                </div>
                <div className="text-xs font-semibold text-slate-500">Active Study Streak</div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {selectedRecord.reportSentAt
                    ? `Emailed ${formatTimeClock(selectedRecord.reportSentAt)}`
                    : 'Auto-emails at 11:00 PM IST'}
                </div>
              </div>
            </div>
          </div>

          {/* Subject Breakdown + Live Email Digest Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left 7 cols */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-black text-slate-900">
                      Subject-wise Time & Questions ({formatShortDate(selectedDate)})
                    </h3>
                    <p className="text-xs text-slate-500">
                      Exact breakdown of what Swastik studied on this day.
                    </p>
                  </div>
                  <Sparkles className="w-4 h-4 text-amber-500" />
                </div>

                <div className="space-y-3">
                  {academicSubjects.map((subj) => {
                    const stats = selectedRecord.subjects[subj];
                    const subjAcc =
                      stats.questionsSolved > 0
                        ? Math.round((stats.questionsCorrect / stats.questionsSolved) * 100)
                        : null;
                    const timeShare =
                      selectedRecord.totalActiveSeconds > 0
                        ? Math.round((stats.activeSeconds / selectedRecord.totalActiveSeconds) * 100)
                        : 0;
                    const accentBar =
                      subj === 'MATH'
                        ? 'bg-emerald-600'
                        : subj === 'SCIENCE'
                        ? 'bg-purple-600'
                        : 'bg-blue-600';
                    const accentBg =
                      subj === 'MATH'
                        ? 'bg-emerald-50/50 border-emerald-200'
                        : subj === 'SCIENCE'
                        ? 'bg-purple-50/50 border-purple-200'
                        : 'bg-blue-50/50 border-blue-200';

                    return (
                      <div key={subj} className={`p-4 rounded-2xl border ${accentBg}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="font-extrabold text-sm text-slate-900">
                            {SUBJECT_EMOJIS[subj]} {SUBJECT_LABELS[subj]}
                          </div>
                          <div className="flex items-center gap-3 text-xs font-bold">
                            <span className="text-slate-800">{formatDuration(stats.activeSeconds)}</span>
                            <span className="text-slate-300">|</span>
                            <span className="text-emerald-800">
                              {stats.questionsSolved} Qs solved
                              {subjAcc !== null
                                ? ` (${stats.questionsCorrect}/${stats.questionsSolved} • ${subjAcc}%)`
                                : ''}
                            </span>
                          </div>
                        </div>

                        <div className="w-full bg-white/80 rounded-full h-2 overflow-hidden mt-2.5 border border-slate-200/60">
                          <div
                            className={`${accentBar} h-2 rounded-full transition-all duration-500`}
                            style={{ width: `${Math.min(100, timeShare)}%` }}
                          />
                        </div>

                        {stats.topicsTouched.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5 mt-2.5">
                            {stats.topicsTouched.map((topicName) => (
                              <span
                                key={topicName}
                                className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-slate-700"
                              >
                                {topicName}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[11px] text-slate-500 mt-2">
                            Not studied on {formatShortDate(selectedDate)}.
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Activity Timeline */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-black text-slate-900">
                      Completed Activities Log
                    </h3>
                    <p className="text-xs text-slate-500">
                      Quizzes, unit tests, weekly exams, and lessons finished by Swastik.
                    </p>
                  </div>
                  <Activity className="w-4 h-4 text-blue-600" />
                </div>

                {selectedRecord.events.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-500 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    No completed quizzes or tests logged for {formatShortDate(selectedDate)} yet.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {selectedRecord.events.map((ev) => (
                      <div
                        key={ev.id}
                        className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                              {SUBJECT_LABELS[ev.subject]}
                            </span>
                            <span className="text-[10px] font-bold text-slate-500">
                              {ev.timeLabel}
                            </span>
                          </div>
                          <div className="text-xs font-bold text-slate-900 mt-1">{ev.title}</div>
                        </div>
                        {ev.scoreLabel && (
                          <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-xl shrink-0">
                            {ev.scoreLabel}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right 5 cols: Live HTML Email Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden sticky top-20">
                <div className="bg-gradient-to-r from-[#0b2149] to-[#1865f2] text-white p-4 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-black flex items-center gap-1.5">
                      <Mail className="w-4 h-4 text-blue-200" />
                      11:00 PM Daily Email Preview
                    </div>
                    <div className="text-[10px] text-blue-100 mt-0.5 truncate max-w-[230px]">
                      To: {emailSettings.recipientEmails.join(', ')}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setEmailModalTab('setup');
                      setEmailModalOpen(true);
                    }}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors"
                  >
                    Setup
                  </button>
                </div>

                <iframe
                  title="Daily Study Email Mini Preview"
                  srcDoc={emailPreview.html}
                  sandbox=""
                  className="w-full h-[360px] bg-[#f1f5f9] border-0 block"
                />

                <div className="p-4 space-y-2 bg-white border-t border-slate-200">
                  <button
                    onClick={() => handleQuickSendEmail(selectedDate)}
                    className="w-full py-3 px-4 rounded-2xl bg-[#1865f2] hover:bg-blue-700 text-white font-black text-xs shadow-sm transition-all active:scale-95 flex items-center justify-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {cloudSync.configured ? 'Send This Report Email Now' : 'Connect 11 PM Auto-Email'}
                  </button>

                  <button
                    onClick={() => {
                      setEmailModalTab('preview');
                      setEmailModalOpen(true);
                    }}
                    className="w-full py-2.5 px-3 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5 text-blue-600" />
                    Full Preview & Sample Email
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 14-Day History Table */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
            <h3 className="text-base font-black text-slate-900 mb-1">
              Daily Study History (Past 14 Days)
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Day-by-day record of Swastik's app time, subjects, solved questions, and email delivery status.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3">App Usage</th>
                    <th className="py-3 px-3">Subjects Studied</th>
                    <th className="py-3 px-3">Questions Solved</th>
                    <th className="py-3 px-3">Email Status</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                  {recentRecords.map((rec) => {
                    const activeSubjs = academicSubjects.filter(
                      (s) => rec.subjects[s].activeSeconds > 0 || rec.subjects[s].questionsSolved > 0
                    );
                    const acc =
                      rec.totalQuestionsSolved > 0
                        ? Math.round((rec.totalQuestionsCorrect / rec.totalQuestionsSolved) * 100)
                        : null;
                    return (
                      <tr
                        key={rec.date}
                        onClick={() => setSelectedDate(rec.date)}
                        className={`cursor-pointer transition-colors ${
                          rec.date === selectedDate ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-3 px-3 font-bold text-slate-900 whitespace-nowrap">
                          {rec.date === getLocalDateKey()
                            ? `Today (${formatShortDate(rec.date)})`
                            : formatShortDate(rec.date)}
                        </td>
                        <td className="py-3 px-3 font-bold text-blue-700 whitespace-nowrap">
                          {formatDuration(rec.totalActiveSeconds)}
                        </td>
                        <td className="py-3 px-3">
                          {activeSubjs.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {activeSubjs.map((s) => (
                                <span
                                  key={s}
                                  className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700"
                                >
                                  {SUBJECT_EMOJIS[s]} {SUBJECT_LABELS[s]}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className="font-bold text-slate-900">{rec.totalQuestionsSolved}</span>
                          {acc !== null && (
                            <span className="text-[11px] text-emerald-700 ml-1">({acc}%)</span>
                          )}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          {rec.reportSentAt ? (
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                              Sent {formatTimeClock(rec.reportSentAt)}
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold text-slate-400">Scheduled 11 PM</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedDate(rec.date);
                              setEmailModalTab('preview');
                              setEmailModalOpen(true);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-900 font-bold text-[11px] inline-flex items-center gap-1"
                          >
                            <Mail className="w-3 h-3" /> Email
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: OVERALL SUBJECT MASTERY & EXAM SUBMISSIONS
          ========================================================================= */}
      {activeTab === 'mastery' && (
        <div className="space-y-8 print:hidden">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  Swastik's Cambridge Stage 7 Subject Mastery
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Real progress calculated directly from Swastik's completed quizzes and textbook topics.
                </p>
              </div>
              <Sparkles className="w-5 h-5 text-amber-500" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                  {mathMastery.totalPoints} / {mathMastery.maxPoints} mastery pts
                </p>
              </div>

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
                  {sciMastery.totalPoints} / {sciMastery.maxPoints} mastery pts
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-50/50 to-blue-50/10 border border-blue-200">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-blue-800">
                    English 7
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
                  {engMastery.totalPoints} / {engMastery.maxPoints} mastery pts
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  Swastik's Exam & Unit Test Submissions
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  All completed Cambridge Checkpoint weekly papers and chapter unit tests.
                </p>
              </div>
              <Award className="w-5 h-5 text-amber-500" />
            </div>

            {submissions.length === 0 && unitTests.length === 0 ? (
              <div className="py-10 text-center text-slate-500 text-sm">
                No exam or unit test submissions recorded for Swastik yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Paper / Chapter</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Score</th>
                      <th className="py-3 px-4">Percentage</th>
                      <th className="py-3 px-4">Grade</th>
                      <th className="py-3 px-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                    {submissions.map((sub) => (
                      <tr key={sub.id} className="hover:bg-slate-50/60">
                        <td className="py-3 px-4 font-bold text-slate-900">{sub.testTitle}</td>
                        <td className="py-3 px-4">
                          <span className="font-extrabold uppercase text-[10px] px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                            {sub.subject} Exam
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono font-bold">
                          {sub.score} / {sub.totalScore}
                        </td>
                        <td className="py-3 px-4 font-bold">{sub.percentage}%</td>
                        <td className="py-3 px-4 font-black text-emerald-700">{sub.gradeAwarded}</td>
                        <td className="py-3 px-4 text-slate-500">
                          {new Date(sub.submittedAt).toLocaleDateString('en-IN')}
                        </td>
                      </tr>
                    ))}
                    {unitTests.map((ut) => (
                      <tr key={ut.id} className="hover:bg-slate-50/60">
                        <td className="py-3 px-4 font-bold text-slate-900">{ut.chapterTitle}</td>
                        <td className="py-3 px-4">
                          <span className="font-extrabold uppercase text-[10px] px-2 py-0.5 rounded bg-amber-50 text-amber-800">
                            Unit Test
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono font-bold">
                          {ut.score} / {ut.total}
                        </td>
                        <td className="py-3 px-4 font-bold">{ut.percentage}%</td>
                        <td className="py-3 px-4 font-black text-blue-700">{ut.gradeBand}</td>
                        <td className="py-3 px-4 text-slate-500">
                          {new Date(ut.completedAt).toLocaleDateString('en-IN')}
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
          TAB 3: PRINTABLE REPORT CARD
          ========================================================================= */}
      {activeTab === 'reportCard' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 print:hidden">
            <div>
              <span className="text-xs font-bold text-slate-600">Swastik's Weekly Progress Document</span>
              <p className="text-[11px] text-slate-400">Print or export as PDF for parent filing.</p>
            </div>
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Printer className="w-4 h-4" /> Print / Export PDF
            </button>
          </div>

          <div className="bg-white rounded-3xl p-8 sm:p-12 border-2 border-slate-300 shadow-md print:border-none print:shadow-none print:p-0">
            <div className="border-b-2 border-[#0b2149] pb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#0b2149] text-white flex items-center justify-center font-black text-2xl shadow-md">
                  S7
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-[#0b2149] tracking-tight">
                    SWASTIK — STAGE 7 PROGRESS REPORT
                  </h2>
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-600">
                    Cambridge Lower Secondary Study Pilot Summary
                  </p>
                </div>
              </div>
              <div className="text-right text-xs text-slate-600">
                <div>
                  <strong>Period:</strong> {weeklyReport.weekStartDate} — {weeklyReport.weekEndDate}
                </div>
                <div>
                  <strong>Parent Emails:</strong> {emailSettings.recipientEmails.join(', ')}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-b border-slate-200 text-xs">
              <div>
                <span className="text-slate-400 font-bold uppercase text-[10px]">Student</span>
                <div className="font-extrabold text-slate-900 text-sm mt-0.5">Swastik</div>
              </div>
              <div>
                <span className="text-slate-400 font-bold uppercase text-[10px]">7-Day App Usage</span>
                <div className="font-bold text-blue-600 text-sm mt-0.5">
                  {studyStats.totalMinutes} mins
                </div>
              </div>
              <div>
                <span className="text-slate-400 font-bold uppercase text-[10px]">Questions Solved</span>
                <div className="font-bold text-emerald-700 text-sm mt-0.5">
                  {weeklyReport.totalQuestionsAttempted} ({weeklyReport.accuracyRate}% acc)
                </div>
              </div>
              <div>
                <span className="text-slate-400 font-bold uppercase text-[10px]">Study Streak</span>
                <div className="font-bold text-amber-600 text-sm mt-0.5">
                  {weeklyReport.streakDays} Days
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                <span className="text-xs font-black uppercase text-emerald-900 flex items-center gap-1.5 mb-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Highlights:
                </span>
                <ul className="text-xs text-emerald-800 space-y-1.5 list-disc pl-5">
                  {weeklyReport.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
                <span className="text-xs font-black uppercase text-amber-900 flex items-center gap-1.5 mb-2">
                  <AlertCircle className="w-4 h-4 text-amber-600" /> Next Focus:
                </span>
                <ul className="text-xs text-amber-800 space-y-1.5 list-disc pl-5">
                  {weeklyReport.areasForFocus.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800 leading-relaxed">
              <span className="font-black uppercase tracking-wider text-slate-700 block mb-1">
                Weekly Summary:
              </span>
              <p>{weeklyReport.teacherSummary}</p>
            </div>
          </div>
        </div>
      )}

      {/* Daily Email Report Preview & 11 PM Setup Modal */}
      <EmailReportModal
        isOpen={emailModalOpen}
        onClose={() => setEmailModalOpen(false)}
        initialTab={emailModalTab}
        initialDateKey={selectedDate}
      />
    </div>
  );
};
