import React from 'react';
import {
  FileCheck,
  Clock,
  Award,
  ArrowRight,
  Sparkles,
  ChevronLeft,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import { weeklyTestsData } from '../data/weeklyTestsData';
import { WeeklyTest } from '../types';
import { storageService } from '../services/storageService';

interface WeeklyExamsHubProps {
  onStartTest: (test: WeeklyTest) => void;
  onBack: () => void;
}

export const WeeklyExamsHub: React.FC<WeeklyExamsHubProps> = ({ onStartTest, onBack }) => {
  const currentUser = storageService.getCurrentUser();
  const submissions = storageService.getWeeklyTestSubmissions(currentUser.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Back button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#0b2149] transition-colors"
      >
        <ChevronLeft className="w-4 h-4" /> Back to Dashboard
      </button>

      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-[#0b2149] via-[#12336e] to-[#1865f2] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold uppercase tracking-wider mb-2 border border-white/10">
            <Sparkles className="w-3.5 h-3.5" /> Cambridge Assessment International Education Simulation
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Weekly Checkpoint Examinations
          </h1>
          <p className="text-xs sm:text-sm text-blue-100 mt-2 leading-relaxed">
            Timed assessment papers designed to prepare Stage 7 students for official Cambridge Checkpoint examinations. Includes countdown timer, question review, and Cambridge performance band grading.
          </p>
        </div>
      </div>

      {/* Tests Grid */}
      <div className="space-y-4">
        <h2 className="text-lg font-black text-slate-900">Available Examination Papers:</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {weeklyTestsData.map((test) => {
            const previousSub = submissions.find((s) => s.testId === test.id);

            return (
              <div
                key={test.id}
                className="bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between group"
              >
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                        test.subject === 'MATH'
                          ? 'bg-emerald-100 text-emerald-800'
                          : test.subject === 'SCIENCE'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {test.subject} • Week {test.weekNumber}
                    </span>

                    <span className="flex items-center gap-1 text-xs text-slate-500 font-mono">
                      <Clock className="w-3.5 h-3.5" /> {test.timeLimitMinutes} Mins
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors leading-snug">
                      {test.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-2 leading-relaxed line-clamp-3">
                      {test.instructions}
                    </p>
                  </div>

                  {/* Previous Result Badge if completed */}
                  {previousSub && (
                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-medium">Previous Score:</span>
                      <span className="font-extrabold text-slate-900">
                        {previousSub.score}/{previousSub.totalScore} ({previousSub.percentage}%) •{' '}
                        <span className="text-emerald-700">{previousSub.gradeAwarded}</span>
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-6 pt-0">
                  <button
                    onClick={() => onStartTest(test)}
                    className="w-full py-3 rounded-2xl bg-[#0b2149] hover:bg-[#12336e] text-white font-extrabold text-xs shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
                  >
                    <span>{previousSub ? 'Retake Examination' : 'Start Checkpoint Paper'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
