import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  X,
  Trophy,
  Award,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  RotateCcw,
  BookOpen,
} from 'lucide-react';
import { Chapter, Book, Question, UnitTestResult } from '../types';
import { MathMarkdown } from './MathMarkdown';
import { storageService } from '../services/storageService';
import { dailyReportService } from '../services/dailyReportService';

interface UnitTestModalProps {
  chapter: Chapter;
  book: Book;
  onClose: () => void;
}

export const UnitTestModal: React.FC<UnitTestModalProps> = ({
  chapter,
  book,
  onClose,
}) => {
  // Aggregate all questions across chapter topics
  const allQuestions: Question[] = [];
  chapter.topics.forEach((t) => {
    allQuestions.push(...t.questions);
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [result, setResult] = useState<UnitTestResult | null>(null);
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  useEffect(() => {
    if (isSubmitted) return;
    const interval = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isSubmitted]);

  const currentQ: Question | undefined = allQuestions[currentIndex];

  const handleSelectAnswer = (ans: string) => {
    if (isSubmitted) return;
    setAnswers((prev) => ({
      ...prev,
      [currentIndex]: ans,
    }));
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs
      .toString()
      .padStart(2, '0')}`;
  };

  const handleSubmitTest = () => {
    let score = 0;
    allQuestions.forEach((q, idx) => {
      const userAns = (answers[idx] || '').trim().toLowerCase();
      const target = q.correctAnswer.trim().toLowerCase();
      const allAcceptable = [target, ...(q.acceptedAnswers || []).map((a) => a.trim().toLowerCase())];

      if (q.type === 'MCQ') {
        if (userAns === target) score++;
      } else {
        if (allAcceptable.includes(userAns)) score++;
      }
    });

    const total = allQuestions.length;
    const percentage = Math.round((score / total) * 100);

    let gradeBand = 'Developing';
    if (percentage >= 90) gradeBand = 'Checkpoint Distinction';
    else if (percentage >= 75) gradeBand = 'Checkpoint Merit';
    else if (percentage >= 50) gradeBand = 'Checkpoint Pass';

    const testResult: UnitTestResult = {
      id: `ut-${Date.now()}`,
      chapterId: chapter.id,
      chapterTitle: `Ch ${chapter.chapterNumber}: ${chapter.title}`,
      score,
      total,
      percentage,
      gradeBand,
      completedAt: new Date().toISOString(),
    };

    storageService.saveUnitTestResult(testResult);

    const answeredCount = Object.values(answers).filter((a) => Boolean(a?.trim())).length || total;
    dailyReportService.recordCompletedActivity({
      subject: book.subject,
      type: 'UNIT_TEST',
      title: `Ch ${chapter.chapterNumber}: ${chapter.title}`,
      questionsSolved: answeredCount,
      questionsCorrect: score,
      scoreLabel: `${score}/${total} (${percentage}%)`,
      addToQuestionTotals: true,
      markTestCompleted: true,
    });

    setResult(testResult);
    setIsSubmitted(true);

    try {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.5 },
      });
    } catch (e) {}
  };

  if (allQuestions.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#0b2149]/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fade-in">
      <div className="bg-[#f8fafc] rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden border border-slate-200 flex flex-col max-h-[92vh]">
        {/* Unit Test Header */}
        <div className="bg-[#0b2149] text-white p-4 sm:p-6 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500 text-slate-900">
                Cambridge Stage 7 Unit Test
              </span>
              <span className="text-xs text-blue-200">{book.title}</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black mt-1">
              Chapter {chapter.chapterNumber}: {chapter.title}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-xs font-mono bg-white/10 px-3 py-1.5 rounded-xl border border-white/10 text-blue-200">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              {formatTime(secondsElapsed)}
            </div>

            <button
              onClick={onClose}
              className="p-1.5 hover:bg-white/10 rounded-full text-slate-300 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8">
          {!isSubmitted ? (
            <div className="space-y-6">
              {/* Question Navigator Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
                {allQuestions.map((_, idx) => {
                  const answered = Boolean(answers[idx]);
                  const isCurrent = idx === currentIndex;

                  return (
                    <button
                      key={idx}
                      onClick={() => setCurrentIndex(idx)}
                      className={`w-8 h-8 rounded-xl font-bold text-xs shrink-0 transition-all ${
                        isCurrent
                          ? 'bg-[#1865f2] text-white ring-2 ring-blue-300'
                          : answered
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Current Question */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
                <div className="flex justify-between items-center text-xs text-slate-500 font-bold uppercase tracking-wider">
                  <span>
                    Question {currentIndex + 1} of {allQuestions.length}
                  </span>
                  <span>{currentQ.difficulty}</span>
                </div>

                {currentQ.passageText && (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-slate-800 italic leading-relaxed">
                    <div className="font-bold uppercase tracking-wider text-amber-900 not-italic text-[10px] mb-1">
                      Reading Reference:
                    </div>
                    {currentQ.passageText}
                  </div>
                )}

                <div className="text-base sm:text-lg font-bold text-slate-900">
                  <MathMarkdown content={currentQ.questionText} />
                </div>

                {/* Options */}
                {currentQ.type === 'MCQ' && currentQ.options && (
                  <div className="space-y-2.5">
                    {currentQ.options.map((opt, oIdx) => {
                      const isSelected = answers[currentIndex] === opt;
                      const letter = String.fromCharCode(65 + oIdx);

                      return (
                        <button
                          key={opt}
                          onClick={() => handleSelectAnswer(opt)}
                          className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-start gap-3.5 ${
                            isSelected
                              ? 'border-[#1865f2] bg-blue-50/70 text-blue-900'
                              : 'border-slate-200 hover:bg-slate-50 text-slate-800'
                          }`}
                        >
                          <div
                            className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                              isSelected
                                ? 'bg-[#1865f2] text-white'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {letter}
                          </div>
                          <div className="text-sm font-medium flex-1 pt-0.5">
                            <MathMarkdown content={opt} />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {(currentQ.type === 'NUMERIC_INPUT' || currentQ.type === 'FILL_IN_THE_BLANK') && (
                  <div>
                    <input
                      type="text"
                      value={answers[currentIndex] || ''}
                      onChange={(e) => handleSelectAnswer(e.target.value)}
                      placeholder="Type your answer here..."
                      className="w-full text-lg font-bold px-4 py-3 rounded-2xl border-2 border-slate-300 focus:border-[#1865f2] focus:outline-none focus:ring-4 focus:ring-blue-100 text-slate-900"
                    />
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Results Screen */
            result && (
              <div className="space-y-6">
                <div className="p-8 bg-white rounded-3xl border border-slate-200 text-center shadow-sm">
                  <div className="w-20 h-20 mx-auto rounded-3xl bg-amber-100 flex items-center justify-center text-4xl mb-4">
                    🏆
                  </div>
                  <h3 className="text-2xl font-black text-slate-900">
                    Unit Test Assessment Report
                  </h3>
                  <p className="text-slate-500 text-sm mt-1">{result.chapterTitle}</p>

                  <div className="mt-6 inline-flex flex-col items-center p-6 bg-slate-50 rounded-3xl border border-slate-200">
                    <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">
                      Overall Score
                    </span>
                    <div className="text-4xl font-black text-blue-700 mt-1">
                      {result.score} / {result.total}
                    </div>
                    <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300">
                      <Award className="w-4 h-4 text-emerald-600 fill-emerald-500" />
                      {result.gradeBand} ({result.percentage}%)
                    </div>
                  </div>
                </div>

                {/* Review Questions */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Question Review & Explanations:
                  </h4>
                  {allQuestions.map((q, idx) => {
                    const userAns = answers[idx] || 'Not Answered';
                    const target = q.correctAnswer;
                    const isRight =
                      userAns.trim().toLowerCase() === target.trim().toLowerCase() ||
                      (q.acceptedAnswers || []).some(
                        (a) => a.trim().toLowerCase() === userAns.trim().toLowerCase()
                      );

                    return (
                      <div
                        key={q.id}
                        className={`p-4 rounded-2xl border ${
                          isRight
                            ? 'bg-emerald-50/50 border-emerald-200'
                            : 'bg-red-50/50 border-red-200'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-bold mb-1">
                          <span className={isRight ? 'text-emerald-800' : 'text-red-800'}>
                            Q{idx + 1}: {isRight ? 'Correct ✓' : 'Incorrect ✗'}
                          </span>
                          <span className="text-slate-500">Correct Answer: {q.correctAnswer}</span>
                        </div>
                        <div className="text-sm font-semibold text-slate-900">
                          <MathMarkdown content={q.questionText} />
                        </div>
                        <div className="text-xs text-slate-600 mt-2 bg-white/70 p-2.5 rounded-xl border border-slate-200/60">
                          <strong>Explanation:</strong> <MathMarkdown content={q.explanation} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-6 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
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
                {currentIndex < allQuestions.length - 1 ? (
                  <button
                    onClick={() => setCurrentIndex((prev) => prev + 1)}
                    className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
                  >
                    Next Question
                  </button>
                ) : (
                  <button
                    onClick={handleSubmitTest}
                    className="px-8 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md"
                  >
                    Submit Unit Test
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
                Close & Return to Course
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
