import React, { useState, useEffect } from 'react';
import {
  X,
  ArrowRight,
  CheckCircle2,
  LogIn,
  UserPlus,
  Users,
  AlertCircle,
  KeyRound,
  Mail,
  User,
} from 'lucide-react';
import { UserRole, UserProfile } from '../types';
import { storageService, DEMO_USERS } from '../services/storageService';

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
  const [tab, setTab] = useState<'demo' | 'signin' | 'signup'>('demo');

  // Sign In state
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  // Create Account state
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [customPassword, setCustomPassword] = useState('');
  const [customRole, setCustomRole] = useState<UserRole>('STUDENT');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
    }
  }, [isOpen, tab]);

  if (!isOpen) return null;

  const handleSelectDemo = (key: 'student1' | 'student2' | 'parent' | 'teacher' | 'admin') => {
    setErrorMsg(null);
    const user = storageService.loginAs(key);
    onUserChanged(user);
    onClose();
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const result = storageService.signInWithEmail(signInEmail, signInPassword);
    if (!result.success || !result.user) {
      setErrorMsg(result.message);
      return;
    }
    setSignInEmail('');
    setSignInPassword('');
    onUserChanged(result.user);
    onClose();
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const result = storageService.registerAccount(
      customName,
      customEmail,
      customRole,
      customPassword || undefined
    );
    if (!result.success || !result.user) {
      setErrorMsg(result.message);
      return;
    }
    setCustomName('');
    setCustomEmail('');
    setCustomPassword('');
    onUserChanged(result.user);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#0b2149] text-white p-5 sm:p-6 relative shrink-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login modal"
            className="absolute top-4 right-4 p-1.5 hover:bg-white/10 rounded-full text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-500/30 text-blue-200 border border-blue-400/30">
              Study Pilot Accounts
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black">
            Sign In or Switch Account
          </h2>
          <p className="text-xs text-blue-200 mt-1">
            Signed in as <strong className="text-white">{currentUser.name}</strong> ({currentUser.role})
          </p>

          <div className="flex flex-wrap gap-2 mt-4">
            <button
              type="button"
              onClick={() => setTab('demo')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                tab === 'demo'
                  ? 'bg-white text-[#0b2149] shadow-sm'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Quick Demo
            </button>
            <button
              type="button"
              onClick={() => setTab('signin')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                tab === 'signin'
                  ? 'bg-white text-[#0b2149] shadow-sm'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setTab('signup')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                tab === 'signup'
                  ? 'bg-white text-[#0b2149] shadow-sm'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              Create Account
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {tab === 'demo' && (
            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                One-Click Demo Login:
              </div>

              {/* Student 1: Aarav */}
              <button
                type="button"
                onClick={() => handleSelectDemo('student1')}
                className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all flex items-center justify-between group ${
                  currentUser.id === DEMO_USERS.student1.id
                    ? 'border-[#1865f2] bg-blue-50/70 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm shrink-0">
                    👨‍🎓
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-slate-900 group-hover:text-blue-700">
                        {DEMO_USERS.student1.name}
                      </span>
                      <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-blue-100 text-blue-800">
                        Student
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">{DEMO_USERS.student1.email}</div>
                  </div>
                </div>
                {currentUser.id === DEMO_USERS.student1.id && (
                  <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0" />
                )}
              </button>

              {/* Student 2: Ananya */}
              <button
                type="button"
                onClick={() => handleSelectDemo('student2')}
                className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all flex items-center justify-between group ${
                  currentUser.id === DEMO_USERS.student2.id
                    ? 'border-[#1865f2] bg-blue-50/70 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm shrink-0">
                    👩‍🎓
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-slate-900 group-hover:text-blue-700">
                        {DEMO_USERS.student2.name}
                      </span>
                      <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800">
                        Student
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">{DEMO_USERS.student2.email}</div>
                  </div>
                </div>
                {currentUser.id === DEMO_USERS.student2.id && (
                  <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0" />
                )}
              </button>

              {/* Parent: Priya */}
              <button
                type="button"
                onClick={() => handleSelectDemo('parent')}
                className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all flex items-center justify-between group ${
                  currentUser.id === DEMO_USERS.parent.id
                    ? 'border-emerald-500 bg-emerald-50/70 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm shrink-0">
                    👩‍💼
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">
                        {DEMO_USERS.parent.name}
                      </span>
                      <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        Parent Portal
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {DEMO_USERS.parent.email} • Monitors Aarav & Ananya
                    </div>
                  </div>
                </div>
                {currentUser.id === DEMO_USERS.parent.id && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                )}
              </button>

              {/* Teacher: Dr. Evelyn Vance */}
              <button
                type="button"
                onClick={() => handleSelectDemo('teacher')}
                className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all flex items-center justify-between group ${
                  currentUser.id === DEMO_USERS.teacher.id
                    ? 'border-indigo-500 bg-indigo-50/70 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm shrink-0">
                    👩‍🏫
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-slate-900 group-hover:text-indigo-700">
                        {DEMO_USERS.teacher.name}
                      </span>
                      <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800">
                        Lead Faculty
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {DEMO_USERS.teacher.email} • Sections 7A–7C
                    </div>
                  </div>
                </div>
                {currentUser.id === DEMO_USERS.teacher.id && (
                  <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0" />
                )}
              </button>

              {/* Admin */}
              <button
                type="button"
                onClick={() => handleSelectDemo('admin')}
                className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all flex items-center justify-between group ${
                  currentUser.id === DEMO_USERS.admin.id
                    ? 'border-purple-500 bg-purple-50/70 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-sm shrink-0">
                    🛠
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-slate-900 group-hover:text-purple-700">
                        {DEMO_USERS.admin.name}
                      </span>
                      <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-purple-100 text-purple-800">
                        Admin Studio
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">{DEMO_USERS.admin.email}</div>
                  </div>
                </div>
                {currentUser.id === DEMO_USERS.admin.id && (
                  <CheckCircle2 className="w-5 h-5 text-purple-600 shrink-0" />
                )}
              </button>
            </div>
          )}

          {tab === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={signInEmail}
                    onChange={(e) => setSignInEmail(e.target.value)}
                    placeholder="e.g. aarav.sharma@studypilot.edu"
                    className="w-full text-sm font-medium pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    value={signInPassword}
                    onChange={(e) => setSignInPassword(e.target.value)}
                    placeholder="Enter password (optional for demo accounts)"
                    className="w-full text-sm font-medium pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100 text-[11px] text-blue-900 space-y-1">
                <div className="font-bold">Quick-fill a demo email:</div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[
                    { label: 'Student', email: DEMO_USERS.student1.email },
                    { label: 'Parent', email: DEMO_USERS.parent.email },
                    { label: 'Teacher', email: DEMO_USERS.teacher.email },
                    { label: 'Admin', email: DEMO_USERS.admin.email },
                  ].map((item) => (
                    <button
                      key={item.email}
                      type="button"
                      onClick={() => setSignInEmail(item.email)}
                      className="px-2 py-0.5 rounded-lg bg-white border border-blue-200 hover:bg-blue-100 text-blue-700 font-semibold transition"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-[#1865f2] hover:bg-blue-700 text-white font-extrabold text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                Sign In <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {tab === 'signup' && (
            <form onSubmit={handleCreateCustom} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="e.g. Maya Patel"
                    className="w-full text-sm font-medium pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={customEmail}
                    onChange={(e) => setCustomEmail(e.target.value)}
                    placeholder="e.g. maya.patel@studypilot.edu"
                    className="w-full text-sm font-medium pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    value={customPassword}
                    onChange={(e) => setCustomPassword(e.target.value)}
                    placeholder="Create a password"
                    className="w-full text-sm font-medium pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Account Role
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setCustomRole('STUDENT')}
                    className={`py-2 px-2 rounded-xl border text-xs font-bold transition-all text-center ${
                      customRole === 'STUDENT'
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    🎓 Student
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomRole('PARENT')}
                    className={`py-2 px-2 rounded-xl border text-xs font-bold transition-all text-center ${
                      customRole === 'PARENT'
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    👨‍👩‍👧 Parent
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomRole('TEACHER')}
                    className={`py-2 px-2 rounded-xl border text-xs font-bold transition-all text-center ${
                      customRole === 'TEACHER'
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    👩‍🏫 Teacher
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-[#0b2149] hover:bg-[#12336e] text-white font-extrabold text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 mt-2"
              >
                Create & Sign In as {customRole} <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
