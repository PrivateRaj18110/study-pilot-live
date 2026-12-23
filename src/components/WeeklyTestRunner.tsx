import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  X,
  Clock,
  Flag,
  CheckCircle2,
  AlertCircle,
  Award,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  ArrowRight,
  Send,
  Sparkles,
} from 'lucide-react';
import { WeeklyTest, Question, WeeklyTestSubmission, GradeAwarded } from '../types';
import { MathMarkdown } from './MathMarkdown';
import { storageService } from '../services/storageService';
import { offlineSyncService } from '../services/offlineSyncService';
import { dailyReportService } from '../services/dailyReportService';

interface WeeklyTestRunnerProps {
  test: WeeklyTest;
  onClose: () => void;
  onSubmitted: () => void;
}

export const WeeklyTestRunner: React.FC<WeeklyTestRunnerProps> = ({
  test,
  onClose,
  onSubmitted,
}) => {
  const currentUser = storageService.getCurrentUser();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsRemaining, setSecondsRemaining] = useState(test.timeLimitMinutes * 60);
  const [showReviewDrawer, setShowReviewDrawer] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<WeeklyTestSubmission | null>(null);

  // Live Exam Countdown Timer
  useEffect(() => {
    if (isSubmitted) return;
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isSubmitted]);

  const currentQ: Question | undefined = test.questions[currentIndex];

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
  };

  const handleSelectAnswer = (qId: string, ans: string) => {
    if (isSubmitted) return;
    setAnswers((prev) => ({
      ...prev,
      [qId]: ans,
    }));
  };

  const toggleFlag = (qId: string) => {
    setFlagged((prev) => ({
      ...prev,
      [qId]: !prev[qId],
    }));
  };

  const handleAutoSubmit = () => {
    handleSubmitExam();
  };

  const handleSubmitExam = () => {
    let score = 0;
    test.questions.forEach((q) => {
      const userAns = (answers[q.id] || '').trim().toLowerCase();
      const target = q.correctAnswer.trim().toLowerCase();
      const allAcceptable = [target, ...(q.acceptedAnswers || []).map((a) => a.trim().toLowerCase())];

      if (q.type === 'MCQ') {
        if (userAns === target) score++;
      } else {
        if (allAcceptable.includes(userAns)) score++;
      }
    });

    const totalScore = test.questions.length;
    const percentage = Math.round((score / totalScore) * 1000) / 10;

    let gradeAwarded: GradeAwarded = 'DEVELOPING';
    if (percentage >= 85) gradeAwarded = 'DISTINCTION';
    else if (percentage >= 70) gradeAwarded = 'MERIT';
    else if (percentage >= 50) gradeAwarded = 'PASS';

    const timeSpent = Math.max(1, Math.round((test.timeLimitMinutes * 60 - secondsRemaining) / 60));

    const submission: WeeklyTestSubmission = {
      id: `sub-${Date.now()}`,
      testId: test.id,
      testTitle: test.title,
      subject: test.subject,
      studentId: currentUser.id,
      studentName: currentUser.name,
      score,
      totalScore,
      percentage,
      gradeAwarded,
      timeTakenMinutes: timeSpent,
      answersJson: answers,
      submittedAt: new Date().toISOString(),
    };

    storageService.submitWeeklyTest(submission);
    const attemptedInExam = Object.values(answers).filter((a) => Boolean(a?.trim())).length || totalScore;
    dailyReportService.recordCompletedActivity({
      subject: test.subject,
      type: 'WEEKLY_EXAM',
      title: test.title,
      questionsSolved: attemptedInExam,
      questionsCorrect: score,
      scoreLabel: `${score}/${totalScore} (${percentage}% • ${gradeAwarded})`,
      addToQuestionTotals: true,
      markTestCompleted: true,
    });

    const emailSettings = dailyReportService.getSettings();
    if (emailSettings.autoSendOnExamComplete && emailSettings.autoMode !== 'MANUAL') {
      void dailyReportService.sendEmailNow();
    }

    if (!offlineSyncService.isOnline()) {
      void offlineSyncService.enqueue(currentUser.id, 'EXAM_SUBMISSION', submission);
    }
    setSubmissionResult(submission);
    setIsSubmitted(true);
    setShowReviewDrawer(false);

    try {
      confetti({
        particleCount: 120,
        spread: 90,
        origin: { y: 0.5 },
      });
    } catch (e) {}

    onSubmitted();
  };

  const answeredCount = Object.keys(answers).filter((k) => answers[k]?.trim()).length;
  const flaggedCount = Object.values(flagged).filter(Boolean).length;

  return (
    <div className="fixed inset-0 z-50 bg-[#0b2149]/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fade-in">
      <div className="bg-[#f8fafc] rounded-3xl shadow-2xl w-full max-w-5xl overflow-hidden border border-slate-200 flex flex-col max-h-[94vh]">
        {/* Header with Live Exam Status */}
        <header className="bg-[#0b2149] text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-900">
                Cambridge Checkpoint Paper • Week {test.weekNumber}
              </span>
              <span className="text-xs text-blue-200 uppercase font-bold">{test.subject}</span>
            </div>
            <h2 className="text-base sm:text-lg font-black mt-0.5 truncate max-w-lg">
              {test.title}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {/* Timer */}
            {!isSubmitted && (
              <div
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono font-bold ${
                  secondsRemaining < 300
                    ? 'bg-red-500/20 text-red-300 border-red-500/40 animate-pulse'
                    : 'bg-white/10 text-white border-white/20'
                }`}
              >
                <Clock className="w-4 h-4 text-amber-400" />
                <span>{formatTime(secondsRemaining)}</span>
              </div>
            )}

            <button
              onClick={onClose}
              className="p-1.5 hover:bg-white/10 rounded-full text-slate-300 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8">
          {!isSubmitted ? (
            <div className="space-y-6">
              {/* Question Navigator Toolbar */}
              <div className="flex items-center justify-between bg-white p-3 rounded-2xl border border-slate-200 text-xs">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  {test.questions.map((q, idx) => {
                    const isAnswered = Boolean(answers[q.id]);
                    const isFlagged = Boolean(flagged[q.id]);
                    const isCurrent = idx === currentIndex;

                    return (
                      <button
                        key={q.id}
                        onClick={() => setCurrentIndex(idx)}
                        className={`w-8 h-8 rounded-xl font-bold text-xs relative flex items-center justify-center transition-all ${
                          isCurrent
                            ? 'bg-[#1865f2] text-white shadow-sm ring-2 ring-blue-300'
                            : isAnswered
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {idx + 1}
                        {isFlagged && (
                          <span className="w-2 h-2 rounded-full bg-amber-500 absolute -top-0.5 -right-0.5 ring-1 ring-white" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3 shrink-0 ml-3">
                  <button
                    onClick={() => currentQ && toggleFlag(currentQ.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors ${
                      currentQ && flagged[currentQ.id]
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>{currentQ && flagged[currentQ.id] ? 'Flagged' : 'Flag'}</span>
                  </button>

                  <button
                    onClick={() => setShowReviewDrawer(true)}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800"
                  >
                    Review ({answeredCount}/{test.questions.length})
                  </button>
                </div>
              </div>

              {/* Question Body */}
              {currentQ && (
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <span>Question {currentIndex + 1} of {test.questions.length}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                      Difficulty: {currentQ.difficulty}
                    </span>
                  </div>

                  {currentQ.passageText && (
                    <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs sm:text-sm text-slate-800 leading-relaxed italic border-l-4 border-l-amber-500">
                      <div className="not-italic font-black text-amber-900 text-[10px] uppercase tracking-wider mb-1">
                        Reading Reference Passage:
                      </div>
                      {currentQ.passageText}
                    </div>
                  )}

                  <div className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
                    <MathMarkdown content={currentQ.questionText} />
                  </div>

                  {/* Options Input */}
                  {currentQ.type === 'MCQ' && currentQ.options && (
                    <div className="space-y-3 pt-2">
                      {currentQ.options.map((opt, oIdx) => {
                        const letter = String.fromCharCode(65 + oIdx);
                        const isSelected = answers[currentQ.id] === opt;

                        return (
                          <button
                            key={opt}
                            onClick={() => handleSelectAnswer(currentQ.id, opt)}
                            className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-start gap-3.5 ${
                              isSelected
                                ? 'border-[#1865f2] bg-blue-50/70 text-blue-900 shadow-sm'
                                : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800'
                            }`}
                          >
                            <div
                              className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                                isSelected ? 'bg-[#1865f2] text-white' : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {letter}
                            </div>
                            <div className="text-sm font-medium pt-0.5">
                              <MathMarkdown content={opt} />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {currentQ.type !== 'MCQ' && (
                    <div className="pt-2">
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                        Type your numerical/text answer:
                      </label>
                      <input
                        type="text"
                        value={answers[currentQ.id] || ''}
                        onChange={(e) => handleSelectAnswer(currentQ.id, e.target.value)}
                        placeholder="Enter answer here..."
                        className="w-full text-lg font-bold font-mono px-4 py-3 rounded-2xl border-2 border-slate-300 focus:border-[#1865f2] focus:outline-none focus:ring-4 focus:ring-blue-100 text-slate-900"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* =========================================================================
                EXAM RESULT & CAMBRIDGE REPORT
               ========================================================================= */
            submissionResult && (
              <div className="space-y-6">
                <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center shadow-sm">
                  <div className="w-20 h-20 mx-auto rounded-3xl bg-amber-100 text-4xl flex items-center justify-center mb-4">
                    🏆
                  </div>
                  <h3 className="text-2xl font-black text-slate-900">
                    Official Cambridge Checkpoint Assessment Result
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">{submissionResult.testTitle}</p>

                  <div className="mt-6 inline-flex flex-col items-center p-6 bg-slate-50 rounded-3xl border border-slate-200">
                    <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">
                      Official Grade Band Awarded
                    </span>
                    <div className="text-4xl font-black text-[#0b2149] mt-1">
                      {submissionResult.score} / {submissionResult.totalScore}
                    </div>
                    <div
                      className={`mt-2 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider ${
                        submissionResult.gradeAwarded === 'DISTINCTION'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : submissionResult.gradeAwarded === 'MERIT'
                          ? 'bg-blue-100 text-blue-800 border border-blue-300'
                          : submissionResult.gradeAwarded === 'PASS'
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : 'bg-red-100 text-red-800 border border-red-300'
                      }`}
                    >
                      <Award className="w-4 h-4" />
                      {submissionResult.gradeAwarded} ({submissionResult.percentage}%)
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mt-4">
                    This result has been automatically logged to your student profile and synchronized with the Parent Portal.
                  </p>
                </div>

                {/* Review Question Explanations */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Detailed Question Review:
                  </h4>
                  {test.questions.map((q, idx) => {
                    const userAns = (answers[q.id] || '').trim().toLowerCase();
                    const target = q.correctAnswer.trim().toLowerCase();
                    const isRight =
                      userAns === target ||
                      (q.acceptedAnswers || []).some((a) => a.trim().toLowerCase() === userAns);

                    return (
                      <div
                        key={q.id}
                        className={`p-4 rounded-2xl border ${
                          isRight
                            ? 'bg-emerald-50/50 border-emerald-200'
                            : 'bg-red-50/50 border-red-200'
                        }`}
                      >
                        <div className="flex justify-between items-center text-xs font-bold mb-1">
                          <span className={isRight ? 'text-emerald-800' : 'text-red-800'}>
                            Q{idx + 1}: {isRight ? 'Correct ✓' : 'Incorrect ✗'}
                          </span>
                          <span className="text-slate-600 font-mono">
                            Correct: {q.correctAnswer}
                          </span>
                        </div>
                        <div className="text-sm font-semibold text-slate-900">
                          <MathMarkdown content={q.questionText} />
                        </div>
                        <div className="text-xs text-slate-600 mt-2 p-2.5 bg-white/80 rounded-xl border border-slate-200/60">
                          <strong>Solution:</strong> <MathMarkdown content={q.explanation} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )
          )}
        </div>

        {/* Footer Navigation Bar */}
        <footer className="bg-white border-t border-slate-200 p-4 sm:p-6 flex items-center justify-between shrink-0">
          {!isSubmitted ? (
            <>
              <button
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                disabled={currentIndex === 0}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-40"
              >
                Previous
              </button>

              <div className="flex items-center gap-3">
                {currentIndex < test.questions.length - 1 ? (
                  <button
                    onClick={() => setCurrentIndex((prev) => prev + 1)}
                    className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
                  >
                    Next Question
                  </button>
                ) : (
                  <button
                    onClick={() => setShowReviewDrawer(true)}
                    className="px-8 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md transition-all active:scale-95"
                  >
                    Review & Submit Exam
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="w-full flex justify-end">
              <button
                onClick={onClose}
                className="px-8 py-3 rounded-2xl bg-[#0b2149] hover:bg-[#12336e] text-white font-black text-xs shadow-md"
              >
                Exit Exam & Return to Hub
              </button>
            </div>
          )}
        </footer>
      </div>

      {/* Review Drawer Modal */}
      {showReviewDrawer && !isSubmitted && (
        <div className="fixed inset-0 z-60 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-200 shadow-2xl space-y-6">
            <div>
              <h3 className="text-lg font-black text-slate-900">Final Pre-Submission Review</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Ensure you have answered all questions before turning in your paper.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
                <div className="text-2xl font-black text-emerald-700">{answeredCount}</div>
                <div className="text-[10px] font-bold text-emerald-800 uppercase">Answered</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-100 border border-slate-200">
                <div className="text-2xl font-black text-slate-700">
                  {test.questions.length - answeredCount}
                </div>
                <div className="text-[10px] font-bold text-slate-800 uppercase">Unanswered</div>
              </div>
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200">
                <div className="text-2xl font-black text-amber-700">{flaggedCount}</div>
                <div className="text-[10px] font-bold text-amber-800 uppercase">Flagged</div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowReviewDrawer(false)}
                className="flex-1 py-3 rounded-2xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-100"
              >
                Back to Questions
              </button>
              <button
                onClick={handleSubmitExam}
                className="flex-1 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md transition-all active:scale-95"
              >
                Submit Exam Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
