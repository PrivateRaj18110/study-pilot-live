import React, { useState } from 'react';
import {
  ChevronLeft,
  BookOpen,
  Award,
  PlayCircle,
  FileText,
  CheckCircle2,
  ChevronDown,
  Sparkles,
  Trophy,
  ArrowRight,
} from 'lucide-react';
import { Book, Chapter, Topic, MasteryLevel } from '../types';
import { storageService } from '../services/storageService';

interface BookDetailProps {
  book: Book;
  onBack: () => void;
  onSelectTopic: (topicId: string, initialTab?: 'notes' | 'practice') => void;
  onStartUnitTest: (chapterId: string) => void;
  onOpenEnglish: () => void;
}

export const BookDetail: React.FC<BookDetailProps> = ({
  book,
  onBack,
  onSelectTopic,
  onStartUnitTest,
  onOpenEnglish,
}) => {
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>(() => {
    // Open all chapters by default
    const initial: Record<string, boolean> = {};
    book.chapters.forEach((ch) => {
      initial[ch.id] = true;
    });
    return initial;
  });

  const allProgress = storageService.getAllProgress();
  const bookStats = storageService.calculateBookMastery(book);

  const toggleChapter = (chapterId: string) => {
    setExpandedChapters((prev) => ({
      ...prev,
      [chapterId]: !prev[chapterId],
    }));
  };

  const getMasteryBadge = (level: MasteryLevel, points: number) => {
    switch (level) {
      case 'MASTERED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <Award className="w-3.5 h-3.5 text-emerald-600 fill-emerald-500" />
            Mastered ({points} pts)
          </span>
        );
      case 'PROFICIENT':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
            Proficient ({points} pts)
          </span>
        );
      case 'FAMILIAR':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
            Familiar ({points} pts)
          </span>
        );
      case 'ATTEMPTED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-300">
            Attempted ({points} pts)
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-500">
            Not Started
          </span>
        );
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-in">
      {/* Back button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#0b2149] transition-colors"
      >
        <ChevronLeft className="w-4 h-4" /> Back to Dashboard
      </button>

      {/* Book Hero Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <div
              className="w-16 h-20 rounded-2xl flex items-center justify-center text-white shadow-lg shrink-0 font-bold"
              style={{ backgroundColor: book.coverColor }}
            >
              <BookOpen className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-blue-600">
                  {book.subject}
                </span>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                  {book.edition}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
                {book.title}
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                By {book.authors.join(', ')}
              </p>
              <p className="text-xs text-slate-500 mt-2 max-w-2xl leading-relaxed">
                {book.description}
              </p>
            </div>
          </div>

          {/* Mastery Circular Badge */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center shrink-0 w-full sm:w-44">
            <div className="text-3xl font-black text-blue-700">{bookStats.percentage}%</div>
            <div className="text-xs font-bold text-slate-700 uppercase mt-0.5">Mastery</div>
            <div className="text-[11px] text-slate-500 mt-1">
              {bookStats.masteredCount} of {bookStats.totalTopics} topics mastered
            </div>
          </div>
        </div>

        {/* Linear progress bar */}
        <div className="mt-6 w-full bg-slate-100 rounded-full h-3 overflow-hidden border border-slate-200/50">
          <div
            className="bg-gradient-to-r from-blue-600 to-emerald-500 h-3 rounded-full transition-all duration-700"
            style={{ width: `${bookStats.percentage}%` }}
          />
        </div>
      </div>

      {book.subject === 'ENGLISH' && (
        <button onClick={onOpenEnglish} className="inline-flex items-center gap-2 rounded-xl border border-[#e2d9c7] bg-[#fbf5e8] px-4 py-2.5 text-sm font-bold text-[#182944] hover:bg-amber-100">
          <BookOpen className="h-4 w-4" aria-hidden="true" /> Open English Study <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      {/* Chapters Accordion List */}
      <div className="space-y-4">
        {book.chapters.map((chapter) => {
          const isExpanded = expandedChapters[chapter.id];

          return (
            <div
              key={chapter.id}
              className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden"
            >
              {/* Chapter Header */}
              <div className="p-5 sm:p-6 bg-slate-50/70 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <button
                  onClick={() => toggleChapter(chapter.id)}
                  className="flex items-start sm:items-center gap-3 text-left group flex-1"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#0b2149] text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 sm:mt-0">
                    {chapter.chapterNumber}
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                      Chapter {chapter.chapterNumber}: {chapter.title}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-1">{chapter.description}</p>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 group-hover:text-blue-600 transition-transform ml-auto shrink-0 ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <button
                  onClick={() => onStartUnitTest(chapter.id)}
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1.5 transition-colors shrink-0 shadow-sm self-start sm:self-auto"
                >
                  <Trophy className="w-4 h-4 text-amber-600" />
                  Unit Test ({chapter.topics.length * 4} Qs)
                </button>
              </div>

              {/* Topics under chapter */}
              {isExpanded && (
                <div className="divide-y divide-slate-100">
                  {chapter.topics.map((topic) => {
                    const progress = allProgress[topic.id] || {
                      masteryLevel: 'NOT_STARTED',
                      masteryPoints: 0,
                    };

                    return (
                      <div
                        key={topic.id}
                        className="p-4 sm:p-5 hover:bg-blue-50/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-start gap-3 flex-1">
                          <span className="text-xs font-extrabold text-blue-700 px-2 py-1 rounded bg-blue-50 border border-blue-200 shrink-0">
                            {topic.topicNumber}
                          </span>
                          <div>
                            <h4 className="text-sm sm:text-base font-bold text-slate-900">
                              {topic.title}
                            </h4>
                            <div className="flex items-center gap-2 mt-1">
                              {getMasteryBadge(progress.masteryLevel, progress.masteryPoints)}
                              <span className="text-xs text-slate-400">•</span>
                              <span className="text-xs text-slate-500">
                                {topic.questions.length} Practice Questions
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                          <button
                            onClick={() => onSelectTopic(topic.id, 'notes')}
                            className="px-3.5 py-1.5 rounded-xl border border-slate-300 hover:border-blue-500 text-slate-700 hover:text-blue-700 text-xs font-semibold flex items-center gap-1.5 transition-colors bg-white shadow-xs"
                          >
                            <FileText className="w-3.5 h-3.5 text-blue-600" />
                            Lesson Notes
                          </button>

                          <button
                            onClick={() => onSelectTopic(topic.id, 'practice')}
                            className="px-4 py-1.5 rounded-xl bg-[#1865f2] hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
                          >
                            <PlayCircle className="w-4 h-4" />
                            Practice ({topic.questions.length})
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
