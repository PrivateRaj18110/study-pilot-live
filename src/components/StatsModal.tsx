import React, { useState, useEffect } from 'react';
import {
  X,
  Award,
  Flame,
  Star,
  BookOpen,
  RotateCcw,
  CheckCircle2,
  Trophy,
  Clock,
  ShieldCheck,
  Copy,
  RefreshCw,
} from 'lucide-react';
import { UserProfile, UnitTestResult } from '../types';
import { storageService } from '../services/storageService';
import { curriculumBooks } from '../data/curriculumData';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onProfileUpdated: () => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({
  isOpen,
  onClose,
  profile,
  onProfileUpdated,
}) => {
  const [name, setName] = useState(profile.name);
  const [isEditing, setIsEditing] = useState(false);
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setName(profile.name);
    setIsEditing(false);
  }, [profile.id, profile.name]);

  if (!isOpen) return null;

  const allProgress = storageService.getAllProgress();
  const unitTests: UnitTestResult[] = storageService.getUnitTestResults();

  // Calculate distribution
  let totalTopics = 0;
  let masteredCount = 0;
  let proficientCount = 0;
  let familiarCount = 0;
  let attemptedCount = 0;

  curriculumBooks.forEach((book) => {
    book.chapters.forEach((ch) => {
      ch.topics.forEach((top) => {
        totalTopics += 1;
        const p = allProgress[top.id];
        if (p) {
          if (p.masteryLevel === 'MASTERED') masteredCount++;
          else if (p.masteryLevel === 'PROFICIENT') proficientCount++;
          else if (p.masteryLevel === 'FAMILIAR') familiarCount++;
          else if (p.masteryLevel === 'ATTEMPTED') attemptedCount++;
        }
      });
    });
  });

  const handleSaveName = () => {
    if (name.trim()) {
      storageService.updateUserProfile({ name: name.trim() });
      setIsEditing(false);
      onProfileUpdated();
    }
  };

  const handleReset = () => {
    storageService.resetAllProgress();
    setShowConfirmReset(false);
    onProfileUpdated();
    onClose();
  };

  const handleGenerateNewCode = () => {
    storageService.generateParentLinkCode(profile.id);
    onProfileUpdated();
  };

  const handleCopyCode = () => {
    if (profile.activeLinkCode) {
      navigator.clipboard.writeText(profile.activeLinkCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#0b2149] text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-1.5 hover:bg-white/10 rounded-full text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 border-2 border-white/20 flex items-center justify-center text-2xl shadow-lg">
              🎓
            </div>
            <div>
              {isEditing ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-white/10 border border-white/30 rounded-lg px-2.5 py-1 text-white font-bold text-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <button
                    onClick={handleSaveName}
                    className="px-3 py-1 bg-emerald-500 text-white rounded-lg text-xs font-semibold hover:bg-emerald-600"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-extrabold">{profile.name}</h2>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-xs text-blue-300 hover:text-white underline underline-offset-2"
                  >
                    Edit
                  </button>
                </div>
              )}
              <p className="text-xs text-blue-200 mt-0.5">{profile.grade}</p>
              <div className="flex items-center gap-3 mt-3">
                <span className="flex items-center gap-1 text-xs font-semibold bg-white/10 px-2.5 py-1 rounded-full text-amber-300 border border-white/10">
                  <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  {profile.streakDays} Day Streak
                </span>
                <span className="flex items-center gap-1 text-xs font-semibold bg-white/10 px-2.5 py-1 rounded-full text-emerald-300 border border-white/10">
                  <Star className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
                  {profile.totalMasteryPoints} Mastery Points
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-6">
          {/* Parent Linking Token Card */}
          {profile.role === 'STUDENT' && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-black uppercase tracking-wider text-blue-900">
                    Parent Linking Token
                  </span>
                </div>
                <button
                  onClick={handleGenerateNewCode}
                  className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> Regenerate
                </button>
              </div>

              <p className="text-[11px] text-blue-700 mt-1">
                Give this 6-character code to your parents so they can link your profile in the Parent Portal.
              </p>

              <div className="mt-3 flex items-center gap-2">
                <div className="flex-1 bg-white border border-blue-300 rounded-xl px-4 py-2 text-center font-mono font-black text-xl tracking-widest text-[#0b2149]">
                  {profile.activeLinkCode || 'SWK701'}
                </div>
                <button
                  onClick={handleCopyCode}
                  className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm transition-all"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Mastery Breakdown */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-blue-600" /> Stage 7 Topic Mastery Status
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200">
                <div className="text-2xl font-black text-emerald-700">{masteredCount}</div>
                <div className="text-[11px] font-bold text-emerald-800 uppercase mt-0.5">Mastered</div>
                <div className="text-[10px] text-emerald-600">100 pts each</div>
              </div>
              <div className="p-3 bg-blue-50 rounded-2xl border border-blue-200">
                <div className="text-2xl font-black text-blue-700">{proficientCount}</div>
                <div className="text-[11px] font-bold text-blue-800 uppercase mt-0.5">Proficient</div>
                <div className="text-[10px] text-blue-600">80 pts each</div>
              </div>
              <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200">
                <div className="text-2xl font-black text-amber-700">{familiarCount}</div>
                <div className="text-[11px] font-bold text-amber-800 uppercase mt-0.5">Familiar</div>
                <div className="text-[10px] text-amber-600">50 pts each</div>
              </div>
              <div className="p-3 bg-slate-100 rounded-2xl border border-slate-200">
                <div className="text-2xl font-black text-slate-700">
                  {totalTopics - (masteredCount + proficientCount + familiarCount + attemptedCount)}
                </div>
                <div className="text-[11px] font-bold text-slate-600 uppercase mt-0.5">Not Started</div>
                <div className="text-[10px] text-slate-400">Total {totalTopics}</div>
              </div>
            </div>
          </div>

          {/* Curriculum Coverage */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-blue-600" /> Textbook Mastery Progress
            </h3>
            <div className="space-y-3">
              {curriculumBooks.map((book) => {
                const stats = storageService.calculateBookMastery(book);
                return (
                  <div key={book.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="flex justify-between items-center text-xs font-semibold text-slate-800 mb-1.5">
                      <span className="truncate max-w-[280px]">{book.title}</span>
                      <span className="text-blue-600 font-bold">{stats.percentage}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${stats.percentage}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                      <span>{stats.masteredCount} of {stats.totalTopics} topics mastered</span>
                      <span>{stats.totalPoints} / {stats.maxPoints} pts</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Danger Zone: Reset */}
          <div className="pt-4 border-t border-slate-200">
            {showConfirmReset ? (
              <div className="p-3 bg-red-50 rounded-xl border border-red-200">
                <p className="text-xs text-red-800 font-medium mb-2">
                  Are you sure? This will reset all your quiz answers, mastery levels, points, and test results back to 0.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={handleReset}
                    className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold"
                  >
                    Yes, Reset Everything
                  </button>
                  <button
                    onClick={() => setShowConfirmReset(false)}
                    className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowConfirmReset(true)}
                className="text-xs text-slate-500 hover:text-red-600 flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset learning data & start fresh
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
