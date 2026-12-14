import React, { useState } from 'react';
import { X, Trophy, Flame, Award, Users, Globe, Sparkles, Star } from 'lucide-react';
import { gamificationService } from '../services/gamificationService';
import { storageService } from '../services/storageService';

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ isOpen, onClose }) => {
  const [scope, setScope] = useState<'GLOBAL' | 'COHORT'>('GLOBAL');
  const currentUser = storageService.getCurrentUser();
  const leaderboard = gamificationService.getLeaderboard(currentUser.id);

  if (!isOpen) return null;

  const top3 = leaderboard.slice(0, 3);
  const remaining = leaderboard.slice(3);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0b2149] via-[#12336e] to-[#1865f2] text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-1.5 hover:bg-white/10 rounded-full text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/10 text-amber-300 border border-white/20">
              Stage 7 Cambridge Honor Roll
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black">
            Weekly Stage 7 Leaderboard
          </h2>
          <p className="text-xs text-blue-200 mt-1">
            Compete, practice daily, and earn XP across Cambridge Mathematics, Science, and English.
          </p>

          {/* Scope Selector */}
          <div className="flex gap-2 mt-4">
            <button
              onClick={() => setScope('GLOBAL')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                scope === 'GLOBAL'
                  ? 'bg-white text-[#0b2149] shadow-sm'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Globe className="w-3.5 h-3.5" /> Global Stage 7
            </button>
            <button
              onClick={() => setScope('COHORT')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                scope === 'COHORT'
                  ? 'bg-white text-[#0b2149] shadow-sm'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Users className="w-3.5 h-3.5" /> Class 7-A Cohort
            </button>
          </div>
        </div>

        {/* Podium for Top 3 */}
        <div className="p-6 bg-slate-50 border-b border-slate-200">
          <div className="grid grid-cols-3 gap-3 items-end max-w-md mx-auto pt-4">
            {/* 2nd Place */}
            {top3[1] && (
              <div className="flex flex-col items-center">
                <div className="text-xl">🥈</div>
                <div className="w-12 h-12 rounded-2xl bg-slate-200 border-2 border-slate-300 flex items-center justify-center font-bold text-sm shadow-xs mt-1">
                  👨‍🎓
                </div>
                <div className="text-xs font-bold text-slate-800 mt-1 truncate max-w-[90px] text-center">
                  {top3[1].studentName.split(' ')[0]}
                </div>
                <div className="text-[10px] font-extrabold text-blue-600">{top3[1].totalXp} XP</div>
                <div className="h-14 w-full bg-slate-200/90 rounded-t-xl mt-2 flex items-center justify-center font-black text-slate-500 text-sm">
                  2
                </div>
              </div>
            )}

            {/* 1st Place (Winner) */}
            {top3[0] && (
              <div className="flex flex-col items-center -mt-4">
                <div className="text-2xl animate-bounce">👑</div>
                <div className="w-14 h-14 rounded-2xl bg-amber-100 border-2 border-amber-400 flex items-center justify-center font-bold text-base shadow-md mt-1 ring-2 ring-amber-300">
                  👨‍🎓
                </div>
                <div className="text-xs font-black text-slate-900 mt-1 truncate max-w-[100px] text-center">
                  {top3[0].studentName.split(' ')[0]}
                </div>
                <div className="text-[11px] font-black text-amber-600">{top3[0].totalXp} XP</div>
                <div className="h-20 w-full bg-gradient-to-t from-amber-400 to-amber-300 rounded-t-xl mt-2 flex items-center justify-center font-black text-amber-950 text-base shadow-sm">
                  1
                </div>
              </div>
            )}

            {/* 3rd Place */}
            {top3[2] && (
              <div className="flex flex-col items-center">
                <div className="text-xl">🥉</div>
                <div className="w-12 h-12 rounded-2xl bg-amber-50 border-2 border-amber-300 flex items-center justify-center font-bold text-sm shadow-xs mt-1">
                  👩‍🎓
                </div>
                <div className="text-xs font-bold text-slate-800 mt-1 truncate max-w-[90px] text-center">
                  {top3[2].studentName.split(' ')[0]}
                </div>
                <div className="text-[10px] font-extrabold text-blue-600">{top3[2].totalXp} XP</div>
                <div className="h-10 w-full bg-amber-100/80 rounded-t-xl mt-2 flex items-center justify-center font-black text-amber-800 text-sm">
                  3
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Full Rankings List */}
        <div className="p-6 max-h-[42vh] overflow-y-auto space-y-2">
          {leaderboard.map((student) => (
            <div
              key={student.studentId}
              className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all ${
                student.isCurrentUser
                  ? 'bg-blue-50/80 border-blue-300 ring-2 ring-blue-200'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs ${
                    student.rank === 1
                      ? 'bg-amber-400 text-amber-950 font-black'
                      : student.rank === 2
                      ? 'bg-slate-300 text-slate-900'
                      : student.rank === 3
                      ? 'bg-amber-200 text-amber-900'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {student.rank}
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-900">
                      {student.studentName}
                    </span>
                    {student.isCurrentUser && (
                      <span className="text-[9px] font-black uppercase px-1.5 py-0.2 rounded bg-blue-600 text-white">
                        You
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-500 flex items-center gap-2 mt-0.5">
                    <span>Level {student.level} Scholar</span>
                    <span>•</span>
                    <span className="flex items-center gap-0.5 text-amber-600 font-bold">
                      <Flame className="w-3 h-3 fill-amber-500 text-amber-500" />
                      {student.streakDays}d streak
                    </span>
                    <span>•</span>
                    <span className="text-purple-600 font-bold">{student.badgeCount} badges</span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <span className="text-sm font-black text-[#0b2149] font-mono">
                  {student.totalXp} XP
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* XP Guide Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
          <span>Earn XP: +10 XP per quiz question • +50 XP per lesson • +200 XP for Checkpoint distinction!</span>
          <span className="font-bold text-blue-600">Updated hourly</span>
        </div>
      </div>
    </div>
  );
};
