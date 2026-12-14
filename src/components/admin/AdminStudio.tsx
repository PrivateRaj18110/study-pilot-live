import React, { useState } from 'react';
import {
  Shield,
  BookOpen,
  Database,
  Layers,
  Sparkles,
  HelpCircle,
  CheckCircle2,
  Filter,
  RefreshCw,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  BrainCircuit,
  Award,
  Bell,
  WifiOff,
  Code2,
} from 'lucide-react';
import { curriculumBooks } from '../../data/curriculumData';
import { weeklyTestsData } from '../../data/weeklyTestsData';
import { Question, SubjectType } from '../../types';
import { aiService, AIHintGenerationResult } from '../../services/aiService';
import { MathMarkdown } from '../MathMarkdown';

export const AdminStudio: React.FC = () => {
  const [selectedSubject, setSelectedSubject] = useState<string>('ALL');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('ALL');
  const [activeTab, setActiveTab] = useState<'QUESTIONS' | 'DATABASE_SCHEMA' | 'AI_GENERATOR'>('QUESTIONS');
  
  // AI Hint Generator State
  const [selectedQuestionForAI, setSelectedQuestionForAI] = useState<{
    q: Question;
    subject: SubjectType;
    bookTitle: string;
  } | null>(null);
  const [aiGenerating, setAiGenerating] = useState<boolean>(false);
  const [aiResult, setAiResult] = useState<AIHintGenerationResult | null>(null);
  const [copiedHintIndex, setCopiedHintIndex] = useState<number | null>(null);

  // Aggregate questions across all 4 books
  const allCurriculumQuestions: { q: Question; bookTitle: string; topicTitle: string; subject: SubjectType }[] = [];
  curriculumBooks.forEach((book) => {
    book.chapters.forEach((ch) => {
      ch.topics.forEach((top) => {
        top.questions.forEach((q) => {
          allCurriculumQuestions.push({
            q,
            bookTitle: book.title,
            topicTitle: `${top.topicNumber} ${top.title}`,
            subject: book.subject,
          });
        });
      });
    });
  });

  const filteredQuestions = allCurriculumQuestions.filter((item) => {
    const matchSubj = selectedSubject === 'ALL' || item.subject === selectedSubject;
    const matchDiff = selectedDifficulty === 'ALL' || item.q.difficulty === selectedDifficulty;
    return matchSubj && matchDiff;
  });

  const handleGenerateAIHints = async (q: Question, subject: SubjectType, bookTitle: string) => {
    setSelectedQuestionForAI({ q, subject, bookTitle });
    setAiGenerating(true);
    setAiResult(null);

    try {
      const res = await aiService.generateHintsForQuestion(q, subject);
      setAiResult(res);
    } catch (err) {
      console.error('Failed to generate hints:', err);
    } finally {
      setAiGenerating(false);
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedHintIndex(index);
    setTimeout(() => setCopiedHintIndex(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Admin Studio Header */}
      <div className="bg-gradient-to-r from-purple-950 via-[#0b2149] to-indigo-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="flex items-center gap-2 mb-2">
          <Shield className="w-5 h-5 text-purple-400" />
          <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/10 text-purple-200 border border-white/20">
            Cambridge Academic Studio • Administrator & Faculty Console
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black">
          Curriculum, AI Synthesis & Database Studio
        </h1>
        <p className="text-xs sm:text-sm text-purple-200 mt-1 max-w-3xl">
          Supervise curriculum integrity, inspect pre-seeded Stage 7 textbook questions, synthesize AI-powered 3-tier pedagogical hints via Gemini, and inspect PostgreSQL schemas with Row Level Security.
        </p>

        {/* Studio Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
            <div className="text-2xl font-black">{curriculumBooks.length}</div>
            <div className="text-xs text-purple-200">Prescribed Books</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
            <div className="text-2xl font-black">8</div>
            <div className="text-xs text-purple-200">Curriculum Units</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
            <div className="text-2xl font-black">16</div>
            <div className="text-xs text-purple-200">Stage 7 Topics</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
            <div className="text-2xl font-black">{allCurriculumQuestions.length}</div>
            <div className="text-xs text-purple-200">Interactive Questions</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-white/10">
          <button
            onClick={() => setActiveTab('QUESTIONS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'QUESTIONS'
                ? 'bg-white text-[#0b2149] shadow-md'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Stage 7 Question Bank ({filteredQuestions.length})
          </button>
          <button
            onClick={() => setActiveTab('DATABASE_SCHEMA')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'DATABASE_SCHEMA'
                ? 'bg-white text-[#0b2149] shadow-md'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            Supabase PostgreSQL Architecture
          </button>
        </div>
      </div>

      {/* TAB 1: QUESTION BANK & AI HINT GENERATOR */}
      {activeTab === 'QUESTIONS' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  Stage 7 Question Bank & AI Hint Synthesizer
                </h2>
                <p className="text-xs text-slate-500">
                  Browse questions across all 4 textbooks. Click &ldquo;Generate AI Hints&rdquo; to trigger the Gemini pedagogical engine.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="text-xs font-bold px-3 py-2 rounded-xl border border-slate-300 bg-white shadow-sm focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ALL">All Subjects</option>
                  <option value="MATH">Mathematics (Duncombe et al.)</option>
                  <option value="SCIENCE">Science (Peter D. Riley)</option>
                  <option value="ENGLISH">English (Reynolds & Nelson)</option>
                </select>

                <select
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                  className="text-xs font-bold px-3 py-2 rounded-xl border border-slate-300 bg-white shadow-sm focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ALL">All Difficulties</option>
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="CHECKPOINT_CHALLENGE">Checkpoint Challenge</option>
                </select>
              </div>
            </div>

            {/* Questions Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Topic Reference</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Question Prompt</th>
                    <th className="py-3 px-4">Correct Answer</th>
                    <th className="py-3 px-4">Difficulty</th>
                    <th className="py-3 px-4 text-right">AI Tools</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredQuestions.map(({ q, topicTitle, subject, bookTitle }) => (
                    <tr key={q.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <span
                          className={`font-black uppercase text-[10px] px-2 py-0.5 rounded ${
                            subject === 'MATH'
                              ? 'bg-blue-50 text-blue-700'
                              : subject === 'SCIENCE'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {subject}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 max-w-[160px] truncate font-medium">
                        {topicTitle}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                        {q.type}
                      </td>
                      <td className="py-3 px-4 text-slate-900 max-w-xs truncate">
                        {q.questionText}
                      </td>
                      <td className="py-3 px-4 font-bold text-emerald-700 font-mono truncate max-w-[120px]">
                        {q.correctAnswer}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            q.difficulty === 'CHECKPOINT_CHALLENGE'
                              ? 'bg-purple-100 text-purple-800'
                              : q.difficulty === 'MEDIUM'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {q.difficulty}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleGenerateAIHints(q, subject, bookTitle)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-[11px] font-bold transition shadow-sm active:scale-95"
                        >
                          <Sparkles className="w-3 h-3 text-purple-200" />
                          <span>AI Hints</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* AI Pedagogical Hint Synthesizer Modal / Drawer */}
          {selectedQuestionForAI && (
            <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-indigo-800 shadow-2xl space-y-6">
              <div className="flex items-center justify-between border-b border-indigo-800/60 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center shadow-lg">
                    <BrainCircuit className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        {selectedQuestionForAI.subject} • {selectedQuestionForAI.bookTitle}
                      </span>
                    </div>
                    <h3 className="text-lg font-black mt-1">
                      AI Pedagogical 3-Tier Hint Synthesizer
                    </h3>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedQuestionForAI(null)}
                  className="text-slate-400 hover:text-white text-xs font-bold px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition"
                >
                  Close
                </button>
              </div>

              {/* Question Context Preview */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2">
                <div className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                  Target Question Prompt:
                </div>
                <div className="text-sm font-medium text-slate-100 bg-white/5 p-3 rounded-xl border border-white/5">
                  <MathMarkdown content={selectedQuestionForAI.q.questionText} className="text-white" />
                </div>
                <div className="flex items-center gap-4 text-xs pt-1">
                  <span className="text-slate-400">
                    Correct Answer:{' '}
                    <span className="font-bold text-emerald-400 font-mono">
                      {selectedQuestionForAI.q.correctAnswer}
                    </span>
                  </span>
                  <span className="text-slate-400">
                    Difficulty:{' '}
                    <span className="font-bold text-purple-300">
                      {selectedQuestionForAI.q.difficulty}
                    </span>
                  </span>
                </div>
              </div>

              {/* Synthesized Output */}
              {aiGenerating ? (
                <div className="py-12 flex flex-col items-center justify-center gap-3 text-indigo-200">
                  <RefreshCw className="w-8 h-8 animate-spin text-purple-400" />
                  <p className="text-sm font-bold">
                    Synthesizing progressive hints via Cambridge Pedagogical Engine & Gemini...
                  </p>
                  <p className="text-xs text-indigo-300">
                    Calibrating Hint 1 (Concept) &rarr; Hint 2 (Step-by-step) &rarr; Hint 3 (Guided resolution)
                  </p>
                </div>
              ) : aiResult ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                      <CheckCircle2 className="w-4 h-4" />
                      Generated 3-Tier Progressive Scaffolding Hints
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 font-mono text-[10px]">
                      Engine: {aiResult.source}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {aiResult.hints.map((hintText, idx) => (
                      <div
                        key={idx}
                        className="bg-white/5 border border-white/10 rounded-2xl p-4 relative group hover:border-indigo-400/40 transition"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                            Hint {idx + 1}:{' '}
                            {idx === 0
                              ? 'Core Concept Clue'
                              : idx === 1
                              ? 'Intermediate Working'
                              : 'Final Guided Resolution'}
                          </span>
                          <button
                            onClick={() => copyToClipboard(hintText, idx)}
                            className="text-[10px] text-slate-300 hover:text-white flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 transition"
                          >
                            {copiedHintIndex === idx ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" /> Copied!
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" /> Copy
                              </>
                            )}
                          </button>
                        </div>
                        <div className="text-xs text-slate-200 leading-relaxed">
                          <MathMarkdown content={hintText} className="text-slate-100" />
                        </div>
                      </div>
                    ))}
                  </div>

                  {aiResult.pedagogicalRationale && (
                    <div className="p-3 rounded-xl bg-purple-950/50 border border-purple-800/40 text-xs text-purple-200 flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">Cambridge Pedagogical Rationale:</span>{' '}
                        {aiResult.pedagogicalRationale}
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SUPABASE POSTGRESQL ARCHITECTURE */}
      {activeTab === 'DATABASE_SCHEMA' && (
        <div className="bg-slate-900 text-slate-100 rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-6 h-6 text-emerald-400" />
              <div>
                <h3 className="text-lg font-bold">
                  Supabase PostgreSQL Relational Architecture
                </h3>
                <p className="text-xs text-slate-400">
                  Fully normalized PostgreSQL schema with 12 tables and strict Row Level Security (RLS) policies.
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold">
              RLS ENFORCED
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
            The schema lives in <code className="text-emerald-400 font-mono">supabase/schema.sql</code>. It secures student data isolation, allows parent-child linking tokens, aggregates automated weekly reports, manages gamification XP/badges, and coordinates offline PWA queues.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {/* Core & Auth */}
            <div className="p-4 rounded-2xl bg-slate-800/90 border border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-emerald-400 font-bold text-xs">public.profiles</span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase">Phase 1</span>
              </div>
              <p className="text-xs text-slate-400">
                Extends <code className="font-mono text-slate-300">auth.users</code> with role enum (<code className="font-mono text-slate-300">STUDENT</code>, <code className="font-mono text-slate-300">PARENT</code>, <code className="font-mono text-slate-300">ADMIN</code>) and link code.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/90 border border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-emerald-400 font-bold text-xs">public.parent_student_links</span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase">Phase 2</span>
              </div>
              <p className="text-xs text-slate-400">
                Maps parent UUIDs to linked student UUIDs via secure 6-character linking tokens.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/90 border border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-emerald-400 font-bold text-xs">public.weekly_reports</span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase">Phase 2</span>
              </div>
              <p className="text-xs text-slate-400">
                Stores automated weekly diagnostic report cards with Cambridge teacher evaluations and band ratings.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/90 border border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-purple-400 font-bold text-xs flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" /> public.user_gamification
                </span>
                <span className="text-[10px] text-purple-300 font-semibold uppercase">Phase 3</span>
              </div>
              <p className="text-xs text-slate-400">
                Tracks total XP, current daily streak, longest streak, and last active date for leaderboard rank.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/90 border border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-purple-400 font-bold text-xs flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" /> public.badges & user_badges
                </span>
                <span className="text-[10px] text-purple-300 font-semibold uppercase">Phase 3</span>
              </div>
              <p className="text-xs text-slate-400">
                Catalog of 8 Stage 7 achievement badges with many-to-many user unlocks and timestamps.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/90 border border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-amber-400 font-bold text-xs flex items-center gap-1">
                  <Bell className="w-3.5 h-3.5" /> public.notification_preferences
                </span>
                <span className="text-[10px] text-amber-300 font-semibold uppercase">Phase 3</span>
              </div>
              <p className="text-xs text-slate-400">
                Parent communication channels for Resend email digests and Twilio SMS instant alerts.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/90 border border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-cyan-400 font-bold text-xs flex items-center gap-1">
                  <WifiOff className="w-3.5 h-3.5" /> public.offline_sync_queue
                </span>
                <span className="text-[10px] text-cyan-300 font-semibold uppercase">Phase 3</span>
              </div>
              <p className="text-xs text-slate-400">
                Stores queued offline quiz attempts with automatic re-sync when network connectivity returns.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/90 border border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-emerald-400 font-bold text-xs">public.weekly_tests</span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase">Phase 2</span>
              </div>
              <p className="text-xs text-slate-400">
                Timed 45-minute Checkpoint exam papers with multi-subject Stage 7 curriculum questions.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/90 border border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-emerald-400 font-bold text-xs">public.user_progress</span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase">Phase 1</span>
              </div>
              <p className="text-xs text-slate-400">
                Topic mastery states (<code className="font-mono text-slate-300">NOT_STARTED</code> to <code className="font-mono text-slate-300">MASTERED</code>) and mastery points.
              </p>
            </div>

            {/* Phase 4 Enterprise & AI Tables */}
            <div className="p-4 rounded-2xl bg-slate-800/90 border border-indigo-700/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-indigo-400 font-bold text-xs">public.schools</span>
                <span className="text-[10px] text-indigo-300 font-semibold uppercase">Phase 4</span>
              </div>
              <p className="text-xs text-slate-400">
                Institutional district accounts, seat quotas, country codes, and multi-campus configurations.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/90 border border-indigo-700/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-indigo-400 font-bold text-xs">public.classrooms & enrollments</span>
                <span className="text-[10px] text-indigo-300 font-semibold uppercase">Phase 4</span>
              </div>
              <p className="text-xs text-slate-400">
                Section rosters, faculty assignments, classroom codes (e.g. <code className="font-mono text-slate-300">CAM-7A</code>), and gradebooks.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/90 border border-amber-600/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-amber-400 font-bold text-xs">public.ai_tutor_sessions</span>
                <span className="text-[10px] text-amber-300 font-semibold uppercase">Phase 4</span>
              </div>
              <p className="text-xs text-slate-400">
                Persists Socratic tutoring dialogs, KaTeX formulas, and conversational mastery transcripts.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/90 border border-emerald-600/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-emerald-400 font-bold text-xs">public.subscriptions</span>
                <span className="text-[10px] text-emerald-300 font-semibold uppercase">Phase 4</span>
              </div>
              <p className="text-xs text-slate-400">
                Stripe customer IDs, seat billing licenses, renewal dates, and commercial status.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
