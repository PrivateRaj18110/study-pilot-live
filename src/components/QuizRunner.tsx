import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  X,
  Lightbulb,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Award,
  Sparkles,
  PenTool,
  BookOpen,
  HelpCircle,
  AlertCircle,
  Zap,
  BrainCircuit,
} from 'lucide-react';
import { Question, Topic, Chapter, Book, MasteryLevel, AdaptiveDifficultyMode } from '../types';
import { MathMarkdown } from './MathMarkdown';
import { storageService } from '../services/storageService';
import { aiService, AIMicroExplanation } from '../services/aiService';
import { gamificationService } from '../services/gamificationService';
import { offlineSyncService } from '../services/offlineSyncService';
import { dailyReportService } from '../services/dailyReportService';

interface QuizRunnerProps {
  topic: Topic;
  chapter: Chapter;
  book: Book;
  onClose: () => void;
  onNextTopic?: () => void;
  onToggleScratchpad: () => void;
  isScratchpadOpen: boolean;
}

type QuestionStatus = 'UNATTEMPTED' | 'CORRECT_FIRST_TRY' | 'CORRECT_WITH_HINTS' | 'INCORRECT';

export const QuizRunner: React.FC<QuizRunnerProps> = ({
  topic,
  chapter,
  book,
  onClose,
  onNextTopic,
  onToggleScratchpad,
  isScratchpadOpen,
}) => {
  const currentUser = storageService.getCurrentUser();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [textInput, setTextInput] = useState<string>('');
  const [revealedHints, setRevealedHints] = useState<number>(0);
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [hasRetried, setHasRetried] = useState(false);

  // AI Adaptive Engine State
  const [consecutiveCorrect, setConsecutiveCorrect] = useState(0);
  const [consecutiveIncorrect, setConsecutiveIncorrect] = useState(0);
  const [adaptiveMode, setAdaptiveMode] = useState<AdaptiveDifficultyMode>('MEDIUM');
  const [adaptiveNotice, setAdaptiveNotice] = useState<{ type: 'PROMOTED' | 'REINFORCE'; message: string } | null>(null);
  const [microExplanation, setMicroExplanation] = useState<AIMicroExplanation | null>(null);

  // Track status for each question
  const [statuses, setStatuses] = useState<QuestionStatus[]>(() =>
    topic.questions.map(() => 'UNATTEMPTED')
  );
  const [hintsUsedPerQuestion, setHintsUsedPerQuestion] = useState<number[]>(() =>
    topic.questions.map(() => 0)
  );
  // Deduplicate per-question daily tracking within a single quiz run
  const attemptedRecordedRef = useRef<Set<number>>(new Set());
  const correctRecordedRef = useRef<Set<number>>(new Set());

  // Summary state
  const [isQuizCompleted, setIsQuizCompleted] = useState(false);
  const [summaryData, setSummaryData] = useState<{
    correctCount: number;
    pointsEarned: number;
    xpEarned: number;
    newLevel: MasteryLevel;
    previousLevel: MasteryLevel;
    levelUp: boolean;
  } | null>(null);

  const currentQ: Question | undefined = topic.questions[currentIndex];

  useEffect(() => {
    setSelectedOption('');
    setTextInput('');
    setRevealedHints(0);
    setIsAnswerChecked(false);
    setIsCorrect(false);
    setHasRetried(false);
  }, [currentIndex]);

  const fireConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#00a60e', '#1865f2', '#e27a00', '#6b38fb'],
      });
    } catch {}
  };

  const handleRevealHint = () => {
    if (!currentQ) return;
    if (revealedHints < currentQ.hints.length) {
      const nextHintsCount = revealedHints + 1;
      setRevealedHints(nextHintsCount);
      const updated = [...hintsUsedPerQuestion];
      updated[currentIndex] = Math.max(updated[currentIndex], nextHintsCount);
      setHintsUsedPerQuestion(updated);
    }
  };

  const checkAnswer = () => {
    if (!currentQ) return;

    let userAns = '';
    if (currentQ.type === 'MCQ') {
      userAns = selectedOption;
    } else {
      userAns = textInput.trim();
    }

    if (!userAns) return;

    const targetCorrect = currentQ.correctAnswer.trim();
    let correct = false;

    if (currentQ.type === 'MCQ') {
      correct = userAns.toLowerCase() === targetCorrect.toLowerCase();
    } else {
      const allAcceptable = [targetCorrect, ...(currentQ.acceptedAnswers || [])].map((a) =>
        a.trim().toLowerCase()
      );
      correct = allAcceptable.includes(userAns.toLowerCase());
    }

    setIsCorrect(correct);
    setIsAnswerChecked(true);

    // Record live question solved into Swastik's daily report
    const alreadyAttempted = attemptedRecordedRef.current.has(currentIndex);
    const alreadyCorrect = correctRecordedRef.current.has(currentIndex);
    if (!alreadyAttempted) {
      attemptedRecordedRef.current.add(currentIndex);
      if (correct) correctRecordedRef.current.add(currentIndex);
      dailyReportService.recordQuestionSolved({
        subject: book.subject,
        correct,
        topicTitle: `${topic.topicNumber} ${topic.title}`,
        incrementAttempted: true,
        incrementCorrect: correct,
      });
    } else if (correct && !alreadyCorrect) {
      correctRecordedRef.current.add(currentIndex);
      dailyReportService.recordQuestionSolved({
        subject: book.subject,
        correct: true,
        topicTitle: `${topic.topicNumber} ${topic.title}`,
        incrementAttempted: false,
        incrementCorrect: true,
      });
    }

    const updatedStatuses = [...statuses];
    if (correct) {
      const usedHints = hintsUsedPerQuestion[currentIndex] > 0 || hasRetried;
      updatedStatuses[currentIndex] = usedHints ? 'CORRECT_WITH_HINTS' : 'CORRECT_FIRST_TRY';
      setStatuses(updatedStatuses);
      fireConfetti();

      // Adaptive Routing Logic: 3 consecutive correct -> Promote to CHALLENGE
      const nextCorrect = consecutiveCorrect + 1;
      setConsecutiveCorrect(nextCorrect);
      setConsecutiveIncorrect(0);
      setMicroExplanation(null);

      if (nextCorrect >= 2 && adaptiveMode !== 'CHALLENGE') {
        setAdaptiveMode('CHALLENGE');
        setAdaptiveNotice({
          type: 'PROMOTED',
          message:
            '🚀 AI Adaptive Engine: Outstanding streak! Shifting question difficulty to Checkpoint Challenge mode (+20 Bonus XP).',
        });
      }
    } else {
      updatedStatuses[currentIndex] = 'INCORRECT';
      setStatuses(updatedStatuses);

      // Adaptive Routing Logic: 2 consecutive wrong -> Shift to Reinforcement + Micro-explanation
      const nextIncorrect = consecutiveIncorrect + 1;
      setConsecutiveIncorrect(nextIncorrect);
      setConsecutiveCorrect(0);

      if (nextIncorrect >= 2) {
        setAdaptiveMode('EASY');
        const explanation = aiService.generateMicroExplanation(
          currentQ.questionText,
          book.subject,
          topic.title
        );
        setMicroExplanation(explanation);
        setAdaptiveNotice({
          type: 'REINFORCE',
          message:
            '💡 AI Adaptive Support: Let\'s solidify foundational concepts before continuing.',
        });
      }
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex < topic.questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setAdaptiveNotice(null);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    let correctCount = 0;
    statuses.forEach((s) => {
      if (s === 'CORRECT_FIRST_TRY' || s === 'CORRECT_WITH_HINTS') correctCount++;
    });

    const totalHints = hintsUsedPerQuestion.reduce((a, b) => a + b, 0);
    const result = storageService.saveQuizAttempt(
      topic.id,
      correctCount,
      topic.questions.length,
      totalHints
    );

    const pct = topic.questions.length > 0 ? Math.round((correctCount / topic.questions.length) * 100) : 0;
    dailyReportService.recordCompletedActivity({
      subject: book.subject,
      type: 'QUIZ',
      title: `${topic.topicNumber} ${topic.title}`,
      questionsSolved: topic.questions.length,
      questionsCorrect: correctCount,
      scoreLabel: `${correctCount}/${topic.questions.length} (${pct}%)`,
      addToQuestionTotals: false, // already counted live per question above
      markQuizCompleted: true,
    });

    // Gamification XP Award
    const xpBase = correctCount * 15;
    const bonusXp = adaptiveMode === 'CHALLENGE' ? 40 : 10;
    const totalXpEarned = xpBase + bonusXp;
    gamificationService.addXp(currentUser.id, totalXpEarned);

    // Offline-first: the attempt is applied locally above; if we're offline,
    // also queue it in IndexedDB so it is pushed upstream on reconnection.
    if (!offlineSyncService.isOnline()) {
      void offlineSyncService.enqueue(currentUser.id, 'QUIZ_ATTEMPT', {
        topicId: topic.id,
        correctCount,
        totalQuestions: topic.questions.length,
        hintsUsed: totalHints,
        masteryLevel: result.progress.masteryLevel,
        xpEarned: totalXpEarned,
        completedAt: new Date().toISOString(),
      });
    }

    setSummaryData({
      correctCount,
      pointsEarned: result.pointsGained,
      xpEarned: totalXpEarned,
      newLevel: result.progress.masteryLevel,
      previousLevel: result.previousLevel,
      levelUp: result.levelUp,
    });
    setIsQuizCompleted(true);

    try {
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.5 },
      });
    } catch {}
  };

  const handleRetryCurrentQuestion = () => {
    setIsAnswerChecked(false);
    setHasRetried(true);
  };

  const restartQuiz = () => {
    setCurrentIndex(0);
    setStatuses(topic.questions.map(() => 'UNATTEMPTED'));
    setHintsUsedPerQuestion(topic.questions.map(() => 0));
    setConsecutiveCorrect(0);
    setConsecutiveIncorrect(0);
    setAdaptiveMode('MEDIUM');
    setAdaptiveNotice(null);
    setMicroExplanation(null);
    setIsQuizCompleted(false);
    setSummaryData(null);
    attemptedRecordedRef.current.clear();
    correctRecordedRef.current.clear();
  };

  if (!currentQ && !isQuizCompleted) return null;

  // --- CELEBRATION SUMMARY SCREEN ---
  if (isQuizCompleted && summaryData) {
    return (
      <div className="fixed inset-0 z-50 bg-[#0b2149]/70 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in overflow-y-auto">
        <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 my-8">
          <div className="bg-gradient-to-br from-[#0b2149] via-[#12336e] to-[#1865f2] p-8 text-center text-white relative">
            <div className="w-20 h-20 mx-auto rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-4xl shadow-inner mb-4 animate-bounce">
              🎉
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-2 border border-emerald-400/30">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Practice Session Completed
            </div>

            <h2 className="text-2xl sm:text-3xl font-black">
              {summaryData.correctCount === topic.questions.length
                ? 'Outstanding Mastery!'
                : summaryData.correctCount >= 2
                ? 'Great Work!'
                : 'Good Practice Attempt!'}
            </h2>
            <p className="text-blue-100 text-sm mt-1 max-w-sm mx-auto">
              You answered {summaryData.correctCount} out of {topic.questions.length} questions correctly.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-2 gap-4">
              <div>
                <span className="text-[11px] font-bold text-slate-500 uppercase">Mastery Level</span>
                <div className="text-lg font-black text-slate-900 flex items-center gap-1.5 mt-0.5">
                  <Award className="w-5 h-5 text-emerald-600 fill-emerald-500" />
                  {summaryData.newLevel}
                </div>
              </div>

              <div className="text-right">
                <span className="text-[11px] font-bold text-slate-500 uppercase">XP Awarded</span>
                <div className="text-lg font-black text-amber-600 font-mono">
                  +{summaryData.xpEarned} XP
                </div>
              </div>
            </div>

            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Question Breakdown:
              </div>
              <div className="grid grid-cols-4 gap-2 text-center">
                {topic.questions.map((q, idx) => {
                  const status = statuses[idx];
                  const isCorrectAnswer =
                    status === 'CORRECT_FIRST_TRY' || status === 'CORRECT_WITH_HINTS';
                  return (
                    <div
                      key={q.id}
                      className={`p-2.5 rounded-xl border text-xs font-bold ${
                        status === 'CORRECT_FIRST_TRY'
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : status === 'CORRECT_WITH_HINTS'
                          ? 'bg-amber-50 border-amber-300 text-amber-800'
                          : 'bg-red-50 border-red-300 text-red-800'
                      }`}
                    >
                      <div className="text-[10px] text-slate-400">Q{idx + 1}</div>
                      <div className="mt-0.5">{isCorrectAnswer ? 'Correct' : 'Missed'}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={restartQuiz}
                className="flex-1 py-3 px-4 rounded-2xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <RotateCcw className="w-4 h-4" /> Practice Again
              </button>

              {onNextTopic && (
                <button
                  onClick={() => {
                    onClose();
                    onNextTopic();
                  }}
                  className="flex-1 py-3 px-4 rounded-2xl bg-[#1865f2] hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
                >
                  Next Topic <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <button
                onClick={onClose}
                className="flex-1 py-3 px-4 rounded-2xl bg-[#0b2149] hover:bg-[#12336e] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isAnswerProvided =
    currentQ.type === 'MCQ' ? Boolean(selectedOption) : Boolean(textInput.trim());

  return (
    <div className="fixed inset-0 z-50 bg-[#f8fafc] flex flex-col justify-between overflow-hidden animate-fade-in">
      {/* Top Header Bar */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between shrink-0 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-xl text-slate-500 hover:text-slate-900 transition-colors"
            title="Exit Practice"
          >
            <X className="w-5 h-5" />
          </button>
          <div>
            <div className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <span>{book.title}</span>
              <span>•</span>
              <span className="text-blue-600 font-extrabold">{topic.topicNumber} {topic.title}</span>
            </div>
            <div className="text-sm font-black text-slate-900 hidden sm:flex items-center gap-2">
              <span>Question {currentIndex + 1} of {topic.questions.length}</span>
              {adaptiveMode === 'CHALLENGE' && (
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200 flex items-center gap-1">
                  <Zap className="w-3 h-3 text-purple-600 fill-purple-600" /> AI Challenge Active
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Question Progress Dots */}
        <div className="flex items-center gap-2">
          {topic.questions.map((q, idx) => {
            const status = statuses[idx];
            const isCurrent = idx === currentIndex;

            return (
              <button
                key={q.id}
                onClick={() => setCurrentIndex(idx)}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  isCurrent ? 'ring-2 ring-blue-500 ring-offset-2' : ''
                } ${
                  status === 'CORRECT_FIRST_TRY'
                    ? 'bg-emerald-600 text-white'
                    : status === 'CORRECT_WITH_HINTS'
                    ? 'bg-amber-500 text-white'
                    : status === 'INCORRECT'
                    ? 'bg-red-500 text-white'
                    : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                }`}
              >
                {status === 'CORRECT_FIRST_TRY' ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : status === 'CORRECT_WITH_HINTS' ? (
                  <Sparkles className="w-3.5 h-3.5" />
                ) : status === 'INCORRECT' ? (
                  <XCircle className="w-4 h-4" />
                ) : (
                  idx + 1
                )}
              </button>
            );
          })}
        </div>

        {/* Scratchpad Button */}
        <button
          onClick={onToggleScratchpad}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all ${
            isScratchpadOpen
              ? 'bg-amber-500 text-slate-900 border-amber-400 shadow-sm'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
          }`}
          title="Open Khan Scratchpad for calculations"
        >
          <PenTool className="w-3.5 h-3.5 text-amber-600" />
          <span className="hidden md:inline">Scratchpad</span>
        </button>
      </header>

      {/* Adaptive Mode Alert Banner */}
      {adaptiveNotice && (
        <aside
          aria-label="Adaptive Mode Status"
          className={`px-4 py-2 text-xs font-bold border-b flex items-center justify-center gap-2 animate-fade-in ${
            adaptiveNotice.type === 'PROMOTED'
              ? 'bg-purple-600 text-white border-purple-700'
              : 'bg-amber-500 text-slate-950 border-amber-600'
          }`}
        >
          <BrainCircuit className="w-4 h-4 shrink-0" />
          <span>{adaptiveNotice.message}</span>
        </aside>
      )}

      {/* Main Question Body */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
        <div
          className={`grid gap-6 ${
            currentQ.passageText ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1 max-w-3xl mx-auto'
          }`}
        >
          {/* Left Column: English Reading Passage */}
          {currentQ.passageText && (
            <div className="bg-amber-50/40 rounded-3xl p-6 border border-amber-200 shadow-sm self-start">
              <div className="flex items-center gap-2 mb-3 text-amber-900 font-extrabold text-xs uppercase tracking-wider">
                <BookOpen className="w-4 h-4 text-amber-600" />
                Reading Passage:
              </div>
              <div className="text-slate-800 text-sm sm:text-base leading-relaxed italic font-serif border-l-2 border-amber-400 pl-4 py-1">
                {currentQ.passageText}
              </div>
            </div>
          )}

          {/* Right Column: Question & Answering Interface */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <span
                className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                  currentQ.difficulty === 'CHECKPOINT_CHALLENGE'
                    ? 'bg-purple-100 text-purple-800 border border-purple-200'
                    : currentQ.difficulty === 'MEDIUM'
                    ? 'bg-blue-100 text-blue-800 border border-blue-200'
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                }`}
              >
                {currentQ.difficulty}
              </span>

              {revealedHints < currentQ.hints.length && !isAnswerChecked && (
                <button
                  onClick={handleRevealHint}
                  className="text-xs font-bold text-amber-700 hover:text-amber-800 hover:bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 transition-colors flex items-center gap-1.5"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
                  Get a hint ({revealedHints}/{currentQ.hints.length})
                </button>
              )}
            </div>

            {/* Prompt */}
            <div className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
              <MathMarkdown content={currentQ.questionText} />
            </div>

            {/* Inputs */}
            {currentQ.type === 'MCQ' && currentQ.options && (
              <div className="space-y-2.5 pt-2">
                {currentQ.options.map((opt, oIdx) => {
                  const letter = String.fromCharCode(65 + oIdx);
                  const isSelected = selectedOption === opt;

                  return (
                    <button
                      key={opt}
                      onClick={() => !isAnswerChecked && setSelectedOption(opt)}
                      disabled={isAnswerChecked && isCorrect}
                      className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-start gap-3.5 ${
                        isSelected
                          ? 'border-[#1865f2] bg-blue-50/70 shadow-sm text-blue-900'
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/60 text-slate-800'
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                          isSelected ? 'bg-[#1865f2] text-white' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {letter}
                      </div>
                      <div className="text-sm sm:text-base font-medium flex-1 pt-0.5">
                        <MathMarkdown content={opt} />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {currentQ.type === 'NUMERIC_INPUT' && (
              <div className="pt-2 space-y-2">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                  Enter your numerical answer:
                </label>
                <input
                  type="text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  disabled={isAnswerChecked && isCorrect}
                  placeholder="e.g. 12, 36, 16..."
                  className="w-full text-xl font-bold font-mono px-4 py-3 rounded-2xl border-2 border-slate-300 focus:border-[#1865f2] focus:outline-none focus:ring-4 focus:ring-blue-100 text-slate-900"
                />
              </div>
            )}

            {currentQ.type === 'FILL_IN_THE_BLANK' && (
              <div className="pt-2 space-y-2">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                  Type the exact missing term:
                </label>
                <input
                  type="text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  disabled={isAnswerChecked && isCorrect}
                  placeholder="Type missing word or phrase..."
                  className="w-full text-base font-semibold px-4 py-3 rounded-2xl border-2 border-slate-300 focus:border-[#1865f2] focus:outline-none focus:ring-4 focus:ring-blue-100 text-slate-900"
                />
              </div>
            )}

            {/* AI Targeted Micro-Explanation Card */}
            {microExplanation && !isCorrect && isAnswerChecked && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-300 text-xs space-y-2 animate-fade-in">
                <div className="flex items-center gap-1.5 font-black uppercase text-amber-900 text-[10px] tracking-wider">
                  <BrainCircuit className="w-4 h-4 text-amber-600" />
                  AI Adaptive Diagnostic: {microExplanation.topicTitle}
                </div>
                <p className="text-slate-800 leading-relaxed font-medium">
                  {microExplanation.conceptBreakdown}
                </p>
                <div className="p-2.5 rounded-xl bg-white/80 border border-amber-200 text-amber-950">
                  <strong>Common Cambridge Error:</strong> {microExplanation.commonPitfall}
                </div>
                <p className="text-blue-900 font-semibold italic text-[11px]">
                  💡 Tip: {microExplanation.practiceTip}
                </p>
              </div>
            )}

            {/* Revealed Progressive Hints */}
            {revealedHints > 0 && (
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 uppercase tracking-wider">
                  <Lightbulb className="w-4 h-4 text-amber-600 fill-amber-500" />
                  Progressive Step-by-Step Hints ({revealedHints} of {currentQ.hints.length}):
                </div>
                {currentQ.hints.slice(0, revealedHints).map((hint, hIdx) => (
                  <div
                    key={hIdx}
                    className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs sm:text-sm text-amber-900 leading-relaxed animate-fade-in"
                  >
                    <span className="font-bold text-amber-800">
                      {hIdx === currentQ.hints.length - 1 ? 'Final Solution Step: ' : `Hint ${hIdx + 1}: `}
                    </span>
                    <MathMarkdown content={hint} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Sticky Bottom Feedback Bar */}
      <footer
        className={`shrink-0 border-t transition-colors duration-300 px-4 sm:px-8 py-4 ${
          !isAnswerChecked
            ? 'bg-white border-slate-200'
            : isCorrect
            ? 'bg-[#e6f7e9] border-[#00a60e]/30'
            : 'bg-[#fef7e6] border-[#e27a00]/30'
        }`}
      >
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            {!isAnswerChecked ? (
              <div className="text-xs text-slate-500 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-slate-400" />
                Select or type your answer and click <strong>Check</strong>.
              </div>
            ) : isCorrect ? (
              <div className="animate-fade-in">
                <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-base">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-100" />
                  Nice work! That's correct! (+15 XP)
                </div>
                <div className="text-xs sm:text-sm text-emerald-900 mt-1 max-w-xl font-medium">
                  <MathMarkdown content={currentQ.explanation} />
                </div>
              </div>
            ) : (
              <div className="animate-fade-in">
                <div className="flex items-center gap-2 text-amber-900 font-extrabold text-base">
                  <AlertCircle className="w-5 h-5 text-amber-600 fill-amber-100" />
                  Not quite yet.
                </div>
                <div className="text-xs text-amber-800 mt-0.5">
                  Review the diagnostic tip above or get a hint to guide your next step.
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
            {!isAnswerChecked ? (
              <button
                onClick={checkAnswer}
                disabled={!isAnswerProvided}
                className={`w-full sm:w-auto px-8 py-3 rounded-2xl font-black text-sm shadow-md transition-all ${
                  isAnswerProvided
                    ? 'bg-[#1865f2] hover:bg-blue-700 text-white active:scale-95'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                Check
              </button>
            ) : isCorrect ? (
              <button
                onClick={handleNextQuestion}
                className="w-full sm:w-auto px-8 py-3 rounded-2xl bg-[#00a60e] hover:bg-[#00820b] text-white font-black text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                {currentIndex < topic.questions.length - 1 ? 'Next Question' : 'View Summary'}
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex gap-2 w-full sm:w-auto">
                <button
                  onClick={handleRetryCurrentQuestion}
                  className="flex-1 sm:flex-none px-6 py-3 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-black text-sm shadow-md transition-all"
                >
                  Try Again
                </button>
                <button
                  onClick={handleRevealHint}
                  className="flex-1 sm:flex-none px-4 py-3 rounded-2xl border border-amber-300 bg-white text-amber-900 hover:bg-amber-50 font-bold text-xs"
                >
                  Show Hint
                </button>
              </div>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};
