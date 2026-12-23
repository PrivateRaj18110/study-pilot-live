import React, { useEffect, useState } from 'react';
import {
  X,
  Mail,
  Copy,
  Check,
  Clock,
  CheckCircle2,
  Settings,
  History,
  Send,
  Sparkles,
  AlertCircle,
  Calendar,
  ExternalLink,
  Eye,
  Cloud,
} from 'lucide-react';
import {
  dailyReportService,
  formatDuration,
  formatReadableDate,
  formatShortDate,
  formatTimeClock,
  getLocalDateKey,
  parseEmailList,
} from '../../services/dailyReportService';
import { EmailAutoMode, EmailReportSettings } from '../../types';

interface EmailReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'preview' | 'setup' | 'history';
  initialDateKey?: string;
}

export const EmailReportModal: React.FC<EmailReportModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'preview',
  initialDateKey,
}) => {
  const [activeTab, setActiveTab] = useState<'preview' | 'setup' | 'history'>(initialTab);
  const [selectedDate, setSelectedDate] = useState<string>(initialDateKey || getLocalDateKey());
  const [showSamplePreview, setShowSamplePreview] = useState(false);
  const [, setTick] = useState(0);
  const [copied, setCopied] = useState(false);

  const [settings, setSettings] = useState<EmailReportSettings>(() =>
    dailyReportService.getSettings()
  );
  const [emailsInput, setEmailsInput] = useState<string>(() =>
    dailyReportService.getSettings().recipientEmails.join(', ')
  );
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const current = dailyReportService.getSettings();
      setActiveTab(initialTab);
      setSelectedDate(initialDateKey || getLocalDateKey());
      setSettings(current);
      setEmailsInput(current.recipientEmails.join(', '));
      setStatusBanner(null);
      setSaveMessage(null);
    }
  }, [isOpen, initialTab, initialDateKey]);

  useEffect(() => {
    if (!isOpen) return;
    return dailyReportService.subscribe(() => setTick((t) => t + 1));
  }, [isOpen]);

  if (!isOpen) return null;

  const recentRecords = dailyReportService.getRecentRecords(14);
  const preview = dailyReportService.getEmailPreviewData(selectedDate, showSamplePreview);
  const deliveryLogs = dailyReportService.getDeliveryLogs();
  const cloudStatus = dailyReportService.getCloudSyncStatus();
  const currentSettings = dailyReportService.getSettings();

  const handleCopyPlainText = async () => {
    try {
      await navigator.clipboard.writeText(preview.plainText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSendNow = async (sampleOverride?: boolean) => {
    setIsBusy(true);
    setStatusBanner(null);
    const res = await dailyReportService.sendEmailNow({
      dateKey: selectedDate,
      sample: sampleOverride !== undefined ? sampleOverride : showSamplePreview,
    });
    setIsBusy(false);
    setStatusBanner({
      type: res.success ? 'success' : 'error',
      text: res.message,
    });
    setTick((t) => t + 1);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedEmails = parseEmailList(emailsInput);
    const saved = dailyReportService.saveSettings({
      ...settings,
      recipientEmails: parsedEmails,
    });
    setSettings(saved);
    setEmailsInput(saved.recipientEmails.join(', '));
    setSaveMessage('Daily 11:00 PM email settings saved!');
    setTimeout(() => setSaveMessage(null), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/65 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[93vh] flex flex-col overflow-hidden border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0b2149] via-[#14387d] to-[#1865f2] text-white p-5 sm:p-6 relative shrink-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close daily email report modal"
            className="absolute top-4 right-4 p-1.5 hover:bg-white/10 rounded-full text-white/80 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 text-blue-100 border border-white/20">
              <Mail className="w-3 h-3" /> Automated 11:00 PM IST Email Report
            </span>
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                cloudStatus.configured
                  ? 'bg-emerald-400 text-emerald-950'
                  : 'bg-amber-300 text-amber-950'
              }`}
            >
              <Cloud className="w-3 h-3" />
              {cloudStatus.configured ? '11 PM Auto-Email Connected' : 'Setup Needed for 11 PM Auto'}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Swastik's Daily Study Email Report
          </h2>
          <p className="text-xs text-blue-100/90 mt-0.5 truncate">
            Recipients: <strong className="text-white">{currentSettings.recipientEmails.join(', ')}</strong>
          </p>

          {/* Tabs */}
          <div className="flex flex-wrap gap-2 mt-4">
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'preview'
                  ? 'bg-white text-[#0b2149] shadow-sm'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Eye className="w-3.5 h-3.5" /> Email Preview & Send
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('setup')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'setup'
                  ? 'bg-white text-[#0b2149] shadow-sm'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Settings className="w-3.5 h-3.5" /> 11 PM Auto-Email Setup
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'history'
                  ? 'bg-white text-[#0b2149] shadow-sm'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <History className="w-3.5 h-3.5" /> Sent Log ({deliveryLogs.length})
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4">
          {activeTab === 'preview' && (
            <>
              {/* Toolbar: Date Selector + Sample Toggle */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
                  <select
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setShowSamplePreview(false);
                    }}
                    className="text-xs font-bold text-slate-900 bg-white border border-slate-300 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {recentRecords.map((r) => {
                      const isToday = r.date === getLocalDateKey();
                      const summary =
                        r.totalActiveSeconds > 0 || r.totalQuestionsSolved > 0
                          ? ` — ${formatDuration(r.totalActiveSeconds)}, ${r.totalQuestionsSolved} Qs`
                          : ' — No activity';
                      return (
                        <option key={r.date} value={r.date}>
                          {isToday ? `Today (${formatShortDate(r.date)})` : formatReadableDate(r.date)}
                          {summary}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setShowSamplePreview(false)}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${
                      !showSamplePreview
                        ? 'bg-[#0b2149] text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Swastik's Real Data
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSamplePreview(true)}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${
                      showSamplePreview
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Sample Email UI
                  </button>
                </div>
              </div>

              {/* Inbox Envelope Header + Rendered HTML Email Preview */}
              <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-xs bg-slate-100">
                <div className="bg-white px-4 py-3 border-b border-slate-200 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="truncate">
                      <span className="font-bold text-slate-400 mr-1.5">To:</span>
                      <span className="font-semibold text-slate-800">
                        {preview.recipients.join(', ')}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 shrink-0">
                      HTML Email Preview
                    </span>
                  </div>
                  <div className="truncate">
                    <span className="font-bold text-slate-400 mr-1.5">Subject:</span>
                    <span className="font-extrabold text-slate-900">{preview.subject}</span>
                  </div>
                </div>

                <iframe
                  title="Daily Study Report Email Preview"
                  srcDoc={preview.html}
                  sandbox=""
                  className="w-full h-[420px] bg-[#f1f5f9] border-0 block"
                />
              </div>

              {statusBanner && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold flex items-start gap-2 border ${
                    statusBanner.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  {statusBanner.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                  )}
                  <span>{statusBanner.text}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                {cloudStatus.configured ? (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleSendNow()}
                    className="flex-1 py-3 px-4 rounded-2xl bg-[#1865f2] hover:bg-blue-700 text-white font-black text-xs sm:text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    {isBusy
                      ? 'Sending Email...'
                      : showSamplePreview
                      ? 'Send Sample Email Now'
                      : 'Send HTML Report Email Now'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveTab('setup')}
                    className="flex-1 py-3 px-4 rounded-2xl bg-[#1865f2] hover:bg-blue-700 text-white font-black text-xs sm:text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    Connect 11:00 PM Auto-Email (2-Min Free Setup)
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => dailyReportService.openMailtoReport(selectedDate, showSamplePreview)}
                  className="py-3 px-4 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-blue-600" />
                  Open in Mail App
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </button>

                <button
                  type="button"
                  onClick={handleCopyPlainText}
                  className="py-3 px-4 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" /> Copy Summary
                    </>
                  )}
                </button>
              </div>
            </>
          )}

          {activeTab === 'setup' && (
            <form onSubmit={handleSaveSettings} className="space-y-5">
              {saveMessage && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>{saveMessage}</span>
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Recipient Email Addresses (comma-separated)
                </label>
                <input
                  type="text"
                  required
                  value={emailsInput}
                  onChange={(e) => setEmailsInput(e.target.value)}
                  placeholder="rajydv141@gmail.com, saritaydv1849@gmail.com"
                  className="w-full text-sm font-semibold px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Both Mummy and Dad will receive Swastik's rich HTML study report every night at 11:00 PM IST.
                </p>
              </div>

              {/* Delivery Mode */}
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
                  Automated Delivery Engine
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(
                    [
                      {
                        id: 'APPS_SCRIPT_11PM',
                        title: 'Google Apps Script (Free)',
                        desc: 'Sends HTML emails from Gmail every night at 11:00 PM IST automatically.',
                      },
                      {
                        id: 'WEBHOOK',
                        title: 'Custom Email Webhook',
                        desc: 'POST HTML + JSON to Make, Zapier, n8n, or Cloudflare + Resend.',
                      },
                      {
                        id: 'MANUAL',
                        title: 'Manual Mail App Only',
                        desc: 'Open pre-filled report in your email client whenever you click.',
                      },
                    ] as { id: EmailAutoMode; title: string; desc: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSettings({ ...settings, autoMode: opt.id })}
                      className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                        settings.autoMode === opt.id
                          ? 'border-blue-600 bg-blue-50/70'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="text-xs font-black text-slate-900">{opt.title}</div>
                      <div className="text-[11px] text-slate-500 mt-1 leading-snug">{opt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {settings.autoMode === 'APPS_SCRIPT_11PM' && (
                <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-black text-blue-950 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-blue-600" />
                      2-Minute Free 11:00 PM IST Gmail Setup
                    </div>
                    {cloudStatus.configured && cloudStatus.lastSyncedAt && (
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                          cloudStatus.lastStatus === 'OK'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {cloudStatus.lastStatus === 'OK'
                          ? `Synced ${formatTimeClock(cloudStatus.lastSyncedAt)}`
                          : `Sync issue: ${cloudStatus.lastError || 'error'}`}
                      </span>
                    )}
                  </div>

                  <ol className="text-xs text-blue-950 space-y-1.5 list-decimal pl-4 leading-relaxed">
                    <li>
                      Open{' '}
                      <a
                        href="https://script.google.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline font-bold"
                      >
                        script.google.com
                      </a>{' '}
                      → <strong>New project</strong> → paste the code from{' '}
                      <code className="bg-white px-1.5 py-0.5 rounded font-mono font-bold">
                        google-apps-script/Code.gs
                      </code>
                      .
                    </li>
                    <li>
                      In <strong>Project Settings</strong>, set Time Zone to{' '}
                      <strong>(GMT+05:30) India Standard Time</strong>, then run{' '}
                      <code className="bg-white px-1.5 py-0.5 rounded font-mono font-bold">
                        setupDaily11PMTrigger
                      </code>{' '}
                      once.
                    </li>
                    <li>
                      Click <strong>Deploy → New deployment → Web app</strong> (Execute as: <em>Me</em>, Access:{' '}
                      <em>Anyone</em>) and paste the Web App URL below:
                    </li>
                  </ol>

                  <div>
                    <label className="text-[11px] font-bold text-blue-900 uppercase block mb-1">
                      Google Apps Script Web App URL
                    </label>
                    <input
                      type="url"
                      value={settings.appsScriptUrl}
                      onChange={(e) => setSettings({ ...settings, appsScriptUrl: e.target.value })}
                      placeholder="https://script.google.com/macros/s/.../exec"
                      className="w-full text-xs font-mono px-3.5 py-2.5 rounded-xl border border-blue-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={async () => {
                        dailyReportService.saveSettings({
                          ...settings,
                          recipientEmails: parseEmailList(emailsInput),
                        });
                        setIsBusy(true);
                        setStatusBanner(null);
                        const health = await dailyReportService.checkCloudHealth();
                        setIsBusy(false);
                        setStatusBanner({
                          type: health.ok ? 'success' : 'error',
                          text: health.message,
                        });
                      }}
                      className="px-3.5 py-2 rounded-xl bg-white border border-blue-300 text-blue-900 hover:bg-blue-100 text-xs font-bold"
                    >
                      Check Connection
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={async () => {
                        dailyReportService.saveSettings({
                          ...settings,
                          recipientEmails: parseEmailList(emailsInput),
                        });
                        await handleSendNow(true);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#0b2149] hover:bg-[#14387d] text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {isBusy ? 'Sending...' : 'Send Sample HTML Email Now'}
                    </button>
                  </div>
                </div>
              )}

              {settings.autoMode === 'WEBHOOK' && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <label className="text-xs font-bold text-slate-800 block">
                    Custom Email Webhook URL (HTTPS POST)
                  </label>
                  <input
                    type="url"
                    value={settings.webhookUrl}
                    onChange={(e) => setSettings({ ...settings, webhookUrl: e.target.value })}
                    placeholder="https://hook.eu2.make.com/..."
                    className="w-full text-xs font-mono px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white"
                  />
                </div>
              )}

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-blue-600" />
                      Scheduled Daily Delivery Time
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Google Apps Script trigger runs automatically every night at 11:00 PM IST.
                    </div>
                  </div>
                  <span className="text-xs font-mono font-black px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-[#0b2149]">
                    11:00 PM IST
                  </span>
                </div>

                <label className="flex items-center justify-between gap-3 pt-2.5 border-t border-slate-200 cursor-pointer">
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Also email immediately when Swastik finishes a Weekly Exam
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Sends an extra updated HTML report right after any Weekly Checkpoint Exam submission.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.autoSendOnExamComplete}
                    onChange={(e) =>
                      setSettings({ ...settings, autoSendOnExamComplete: e.target.checked })
                    }
                    className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500"
                  />
                </label>
              </div>

              {statusBanner && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold flex items-start gap-2 border ${
                    statusBanner.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{statusBanner.text}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-2xl bg-[#1865f2] hover:bg-blue-700 text-white font-black text-xs shadow-sm transition-all"
              >
                Save Daily Email Settings
              </button>
            </form>
          )}

          {activeTab === 'history' && (
            <div className="space-y-3">
              {deliveryLogs.length === 0 ? (
                <div className="py-12 text-center text-slate-500 space-y-2">
                  <Mail className="w-10 h-10 mx-auto text-slate-300" />
                  <p className="text-sm font-bold text-slate-700">No emails dispatched from this browser yet</p>
                  <p className="text-xs text-slate-500">
                    Once Google Apps Script is connected, reports send automatically every night at 11:00 PM IST.
                  </p>
                </div>
              ) : (
                deliveryLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-900">
                      <span className="truncate">{log.subject}</span>
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full shrink-0 ${
                          log.status === 'FAILED'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {log.status === 'SENT'
                          ? 'Email Sent'
                          : log.status === 'OPENED_MAIL'
                          ? 'Mail App Opened'
                          : 'Failed'}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      To: {log.recipients.join(', ')} • {new Date(log.sentAt).toLocaleString('en-IN')}
                    </div>
                    {log.errorDetail && (
                      <div className="text-[11px] text-rose-600">{log.errorDetail}</div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
