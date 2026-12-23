import React from 'react';
import { X, CheckCircle2, Mail, GraduationCap, Heart } from 'lucide-react';
import { UserProfile } from '../types';
import { storageService, DEMO_USERS } from '../services/storageService';
import { dailyReportService } from '../services/dailyReportService';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  onUserChanged: (newUser: UserProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUserChanged,
}) => {
  if (!isOpen) return null;

  const settings = dailyReportService.getSettings();

  const handleSelectProfile = (key: 'student1' | 'parent') => {
    const user = storageService.loginAs(key);
    onUserChanged(user);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#0b2149] text-white p-6 relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account switcher"
            className="absolute top-4 right-4 p-1.5 hover:bg-white/10 rounded-full text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-500/30 text-blue-200 border border-blue-400/30">
              Swastik's Family Account
            </span>
          </div>
          <h2 className="text-xl font-black">Switch Profile</h2>
          <p className="text-xs text-blue-200 mt-1">
            Signed in as <strong className="text-white">{currentUser.name}</strong> ({currentUser.role})
          </p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-3">
          {/* Student: Swastik */}
          <button
            type="button"
            onClick={() => handleSelectProfile('student1')}
            className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between group ${
              currentUser.id === DEMO_USERS.student1.id
                ? 'border-[#1865f2] bg-blue-50/70 shadow-sm'
                : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-black text-slate-900 group-hover:text-blue-700">
                    {DEMO_USERS.student1.name}
                  </span>
                  <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-blue-100 text-blue-800">
                    Student
                  </span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Cambridge Stage 7 • Study & Practice Mode
                </div>
              </div>
            </div>
            {currentUser.id === DEMO_USERS.student1.id && (
              <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0" />
            )}
          </button>

          {/* Parent: Mummy */}
          <button
            type="button"
            onClick={() => handleSelectProfile('parent')}
            className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between group ${
              currentUser.id === DEMO_USERS.parent.id
                ? 'border-emerald-500 bg-emerald-50/70 shadow-sm'
                : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Heart className="w-5 h-5 fill-emerald-600 text-emerald-600" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-black text-slate-900 group-hover:text-emerald-700">
                    Parents (Mummy & Dad)
                  </span>
                  <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    Parent Portal
                  </span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                  <Mail className="w-3 h-3 text-blue-600 shrink-0" />
                  <span className="truncate max-w-[230px]">
                    {settings.recipientEmails.join(', ')}
                  </span>
                </div>
              </div>
            </div>
            {currentUser.id === DEMO_USERS.parent.id && (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            )}
          </button>

          <p className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3 leading-relaxed">
            Study time and solved questions are automatically tracked whenever <strong>Swastik</strong> is signed in and actively studying. Switching to <strong>Parents</strong> pauses the study timer so parent visits never inflate Swastik's study time.
          </p>
        </div>
      </div>
    </div>
  );
};
