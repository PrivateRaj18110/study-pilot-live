import React, { useState } from 'react';
import {
  X,
  Bell,
  Mail,
  MessageSquare,
  Smartphone,
  CheckCircle2,
  Send,
  Eye,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { NotificationPreferences, NotificationLog, WeeklyReport } from '../../types';
import { notificationService } from '../../services/notificationService';
import { storageService, DEMO_USERS } from '../../services/storageService';

interface NotificationSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  parentId: string;
}

export const NotificationSettingsModal: React.FC<NotificationSettingsModalProps> = ({
  isOpen,
  onClose,
  parentId,
}) => {
  const [prefs, setPrefs] = useState<NotificationPreferences>(() =>
    notificationService.getPreferences(parentId)
  );
  const [savedNotice, setSavedNotice] = useState(false);
  const [activeTab, setActiveTab] = useState<'settings' | 'emailPreview' | 'smsSimulator'>('settings');
  const [simulatedSms, setSimulatedSms] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    notificationService.savePreferences(prefs);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const report: WeeklyReport = storageService.generateWeeklyReport(DEMO_USERS.student1.id);

  const handleTriggerSmsSimulation = () => {
    const text = `🔔 [Cambridge Stage 7 Alert] Aarav Sharma has just scored 100% DISTINCTION on the Science Checkpoint Exam (Cellular Biology & Matter). View report: https://cambridge7.edu/parent`;
    setSimulatedSms(text);
    setActiveTab('smsSimulator');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#0b2149] text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-1.5 hover:bg-white/10 rounded-full text-slate-300 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-1">
            <Bell className="w-4 h-4 text-emerald-400" />
            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-emerald-300">
              Notification Gateway
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black">Parent Notification Preferences</h2>
          <p className="text-xs text-blue-200 mt-1">
            Automated alerts via Resend (Transactional Email) and Twilio (Instant SMS/WhatsApp).
          </p>

          <div className="flex gap-2 mt-4">
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'settings'
                  ? 'bg-white text-[#0b2149] shadow-sm'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              Alert Settings
            </button>
            <button
              onClick={() => setActiveTab('emailPreview')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                activeTab === 'emailPreview'
                  ? 'bg-white text-[#0b2149] shadow-sm'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Mail className="w-3.5 h-3.5" /> Resend Email Template
            </button>
            <button
              onClick={() => setActiveTab('smsSimulator')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                activeTab === 'smsSimulator'
                  ? 'bg-white text-[#0b2149] shadow-sm'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" /> Twilio SMS Gateway
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[65vh] overflow-y-auto">
          {activeTab === 'settings' && (
            <form onSubmit={handleSave} className="space-y-6">
              {savedNotice && (
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Preferences saved successfully!
                </div>
              )}

              <div className="space-y-4">
                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">
                      Email Alerts (Resend API)
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Receive immediate notifications when your child completes a checkpoint paper or upgrades mastery.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.emailAlerts}
                    onChange={(e) => setPrefs({ ...prefs, emailAlerts: e.target.checked })}
                    className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500"
                  />
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">
                      Instant SMS / WhatsApp Alerts (Twilio)
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Get real-time mobile push texts when a test score is under 50% or daily study streak is at risk.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.smsAlerts}
                    onChange={(e) => setPrefs({ ...prefs, smsAlerts: e.target.checked })}
                    className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500"
                  />
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">
                      Automated Sunday Weekly Digest
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Comprehensive weekly PDF and summary report delivered every Sunday at 18:00 UTC.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.weeklyDigest}
                    onChange={(e) => setPrefs({ ...prefs, weeklyDigest: e.target.checked })}
                    className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    Emergency Parent Contact Phone (E.164 format):
                  </label>
                  <input
                    type="text"
                    value={prefs.phoneNumber}
                    onChange={(e) => setPrefs({ ...prefs, phoneNumber: e.target.value })}
                    className="w-full text-sm font-mono px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleTriggerSmsSimulation}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-bold"
                >
                  Test SMS Trigger
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-sm transition-all"
                >
                  Save Notification Settings
                </button>
              </div>
            </form>
          )}

          {/* Resend Email Template Live Preview */}
          {activeTab === 'emailPreview' && (
            <div className="space-y-4">
              <div className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                Resend Transactional Template: <code>weekly-student-digest.html</code>
              </div>

              <div className="border border-slate-300 rounded-2xl p-6 bg-white shadow-xs font-sans text-xs space-y-4">
                <div className="flex items-center justify-between border-b pb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-[#0b2149] text-white font-black flex items-center justify-center text-xs">
                      C7
                    </div>
                    <div>
                      <span className="font-extrabold text-[#0b2149] block">Cambridge Lower Secondary Stage 7</span>
                      <span className="text-[10px] text-slate-400">Official Student Progress Digest</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">To: priya.sharma@family.org</span>
                </div>

                <div>
                  <h4 className="text-sm font-extrabold text-slate-900">
                    Weekly Report for Aarav Sharma ({report.weekStartDate} — {report.weekEndDate})
                  </h4>
                  <p className="text-slate-600 mt-1">
                    Dear Priya, your child completed <strong>{report.totalQuestionsAttempted} practice questions</strong> with an overall accuracy of <strong>{report.accuracyRate}%</strong> and an active <strong>{report.streakDays}-day streak</strong>!
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center py-2 bg-slate-50 rounded-xl p-3 border border-slate-200">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Study Time</span>
                    <div className="text-base font-black text-blue-700">{report.studyTimeMinutes} mins</div>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Accuracy</span>
                    <div className="text-base font-black text-emerald-700">{report.accuracyRate}%</div>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Points Gained</span>
                    <div className="text-base font-black text-purple-700">+{report.masteryPointsGained} pts</div>
                  </div>
                </div>

                <div className="p-3 bg-blue-50 rounded-xl text-blue-900 border border-blue-200 text-[11px] leading-relaxed">
                  <strong>Teacher Commentary:</strong> "{report.teacherSummary}"
                </div>

                <div className="text-center pt-2">
                  <a
                    href="#parent"
                    onClick={(e) => {
                      e.preventDefault();
                      onClose();
                    }}
                    className="inline-block px-5 py-2.5 bg-[#0b2149] text-white rounded-xl font-extrabold text-xs"
                  >
                    Open Official Parent Portal &rarr;
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Twilio SMS Simulator */}
          {activeTab === 'smsSimulator' && (
            <div className="space-y-4">
              <div className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                Twilio Programmable SMS / WhatsApp Gateway
              </div>

              <div className="max-w-sm mx-auto bg-slate-900 rounded-3xl p-4 text-white shadow-xl border-4 border-slate-800 space-y-4">
                <div className="text-center text-[10px] text-slate-400 border-b border-slate-800 pb-2 flex items-center justify-between">
                  <span>Messages • Cambridge AI</span>
                  <span>Now</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-blue-600 text-white text-xs leading-relaxed font-sans shadow-md">
                  {simulatedSms ||
                    '🔔 [Cambridge Stage 7 Alert] Aarav Sharma has completed today\'s Mathematics Checkpoint with 83.3% Merit! Streak preserved for 5 days.'}
                </div>

                <div className="text-center">
                  <button
                    onClick={() => {
                      setSimulatedSms(
                        `⚠️ [Streak Alert] Aarav Sharma has not completed today's 15-min Cambridge session. Streak will reset in 2 hours! Practice link: https://cambridge7.edu`
                      );
                    }}
                    className="text-[10px] text-blue-400 hover:text-white underline"
                  >
                    Simulate Streak-At-Risk Alert
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
