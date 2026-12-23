import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  BookOpen,
  FileText,
  PlayCircle,
  HelpCircle,
  Award,
  ArrowRight,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { Topic, Chapter, Book, MasteryLevel } from '../types';
import { MathMarkdown } from './MathMarkdown';
import { storageService } from '../services/storageService';
import { dailyReportService } from '../services/dailyReportService';

interface LessonViewProps {
  topic: Topic;
  chapter: Chapter;
  book: Book;
  onBackToBook: () => void;
  onStartPractice: () => void;
  onNextTopic?: () => void;
  initialTab?: 'notes' | 'practice';
}

export const LessonView: React.FC<LessonViewProps> = ({
  topic,
  chapter,
  book,
  onBackToBook,
  onStartPractice,
  onNextTopic,
  initialTab = 'notes',
}) => {
  const [activeTab, setActiveTab] = useState<'notes' | 'video'>(
    initialTab === 'practice' ? 'notes' : initialTab
  );

  const progress = storageService.getUserProgress(topic.id);

  useEffect(() => {
    dailyReportService.recordTopicVisited(book.subject, `${topic.topicNumber} ${topic.title}`);
  }, [book.subject, topic.id, topic.topicNumber, topic.title]);

  const getMasteryPill = (level: MasteryLevel, points: number) => {
    switch (level) {
      case 'MASTERED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <Award className="w-4 h-4 text-emerald-600 fill-emerald-500" />
            Mastered ({points}/100 pts)
          </span>
        );
      case 'PROFICIENT':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-300">
            Proficient ({points}/100 pts)
          </span>
        );
      case 'FAMILIAR':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
            Familiar ({points}/100 pts)
          </span>
        );
      case 'ATTEMPTED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-300">
            Attempted ({points}/100 pts)
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-500">
            Not Started
          </span>
        );
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-in">
      {/* Breadcrumb Navigation */}
      <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
        <button
          onClick={onBackToBook}
          className="hover:text-blue-600 flex items-center gap-1"
        >
          <ChevronLeft className="w-3.5 h-3.5" /> {book.title}
        </button>
        <span>/</span>
        <span>Ch {chapter.chapterNumber}: {chapter.title}</span>
        <span>/</span>
        <span className="font-bold text-slate-800">{topic.topicNumber} {topic.title}</span>
      </div>

      {/* Lesson Header Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-blue-600">
              {book.subject} • Topic {topic.topicNumber}
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs text-slate-500">{book.title}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
            {topic.title}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Cambridge Lower Secondary Stage 7 Curriculum
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          {getMasteryPill(progress.masteryLevel, progress.masteryPoints)}

          <button
            onClick={onStartPractice}
            className="px-5 py-2.5 rounded-2xl bg-[#1865f2] hover:bg-blue-700 text-white font-extrabold text-sm shadow-md transition-all active:scale-95 flex items-center gap-2"
          >
            <PlayCircle className="w-5 h-5" />
            Practice Quiz ({topic.questions.length} Qs)
          </button>
        </div>
      </div>

      {/* Tabs: Notes vs Video */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('notes')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
            activeTab === 'notes'
              ? 'bg-[#0b2149] text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-4 h-4" /> Comprehensive Notes & Formulas
        </button>

        <button
          onClick={() => setActiveTab('video')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
            activeTab === 'video'
              ? 'bg-[#0b2149] text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <PlayCircle className="w-4 h-4" /> Concept Video & Walkthrough
        </button>
      </div>

      {/* Tab 1: Comprehensive Notes */}
      {activeTab === 'notes' && (
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-sm space-y-8">
          <MathMarkdown content={topic.lessonMarkdown} />

          {/* Quick Understanding CTA at the bottom of lesson */}
          <div className="mt-8 p-6 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-blue-900 font-extrabold text-base">
                <Sparkles className="w-5 h-5 text-amber-500" />
                Ready to test what you learned?
              </div>
              <p className="text-xs text-blue-700 mt-1">
                Complete {topic.questions.length} interactive practice questions with progressive step-by-step hints to earn mastery points!
              </p>
            </div>

            <button
              onClick={onStartPractice}
              className="px-6 py-3 rounded-2xl bg-[#00a60e] hover:bg-[#00820b] text-white font-black text-sm shadow-md transition-all active:scale-95 flex items-center gap-2 shrink-0"
            >
              Start Practice Now <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: Concept Video */}
      {activeTab === 'video' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
          <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-900 shadow-md">
            {topic.videoUrl ? (
              <iframe
                src={topic.videoUrl}
                title={topic.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-6 text-center">
                <PlayCircle className="w-16 h-16 text-slate-500 mb-2" />
                <p className="font-semibold text-slate-300">Video Walkthrough</p>
                <p className="text-xs text-slate-500 max-w-md mt-1">
                  Master the core concepts of {topic.title} step-by-step through our curriculum visual tutorial.
                </p>
              </div>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
            <span>Video concept: {topic.title} (Cambridge Lower Secondary Stage 7)</span>
            <button
              onClick={onStartPractice}
              className="font-bold text-blue-600 hover:text-blue-800"
            >
              Skip to Practice Questions &rarr;
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
