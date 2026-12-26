import {
  DailyActivityEvent,
  DailyActivityEventType,
  DailyStudyRecord,
  EmailDeliveryLog,
  EmailReportSettings,
  SubjectDailyStats,
  TrackedSubject,
} from '../types';
import {
  buildDailyEmailHtml,
  buildDailyEmailPlainText,
  buildDailyEmailSubject,
  buildSampleDailyRecord,
} from './emailTemplate';

export const SWASTIK_STUDENT_ID = 'usr-student-swastik';
export const MUMMY_PARENT_ID = 'usr-parent-mummy';
export const DEFAULT_PARENT_EMAILS = ['rajydv141@gmail.com', 'saritaydv1849@gmail.com'];

const ENV_EMAIL_SYNC_URL: string =
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_EMAIL_SYNC_URL?.trim() ||
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_REPORT_SYNC_URL?.trim() ||
  '';

const ENV_EMAIL_SYNC_SECRET: string =
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_EMAIL_SYNC_SECRET?.trim() ||
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_REPORT_SYNC_SECRET?.trim() ||
  '';

const STORAGE_KEYS = {
  DAILY_RECORDS: 'c7_swastik_daily_records_v1',
  EMAIL_SETTINGS: 'c7_parent_email_settings_v1',
  DELIVERY_LOGS: 'c7_parent_email_delivery_logs_v1',
  LAST_CLOUD_SYNC: 'c7_swastik_email_cloud_sync_v1',
};

const ALL_TRACKED_SUBJECTS: TrackedSubject[] = ['MATH', 'SCIENCE', 'ENGLISH', 'GENERAL'];

export const SUBJECT_LABELS: Record<TrackedSubject, string> = {
  MATH: 'Mathematics',
  SCIENCE: 'Science',
  ENGLISH: 'English',
  GENERAL: 'General / Dashboard',
};

export const SUBJECT_EMOJIS: Record<TrackedSubject, string> = {
  MATH: '🧮',
  SCIENCE: '🔬',
  ENGLISH: '📖',
  GENERAL: '🧭',
};

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatReadableDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatShortDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  if (safe === 0) return '0 mins';
  if (safe < 60) return `${safe} sec${safe === 1 ? '' : 's'}`;
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hours > 0) return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  if (mins < 5 && secs >= 15) return `${mins}m ${secs}s`;
  return `${mins} min${mins === 1 ? '' : 's'}`;
}

export function formatTimeClock(isoString?: string): string {
  if (!isoString) return '--';
  const dt = new Date(isoString);
  if (Number.isNaN(dt.getTime())) return '--';
  return dt.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function parseEmailList(raw: string): string[] {
  const parsed = raw
    .split(/[,;\s]+/)
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.includes('@') && e.includes('.'));
  return parsed.length > 0 ? Array.from(new Set(parsed)) : [...DEFAULT_PARENT_EMAILS];
}

function createEmptySubjectStats(subject: TrackedSubject): SubjectDailyStats {
  return {
    subject,
    activeSeconds: 0,
    questionsSolved: 0,
    questionsCorrect: 0,
    quizzesCompleted: 0,
    testsCompleted: 0,
    lessonsCompleted: 0,
    topicsTouched: [],
  };
}

export function createEmptyDailyRecord(dateKey: string): DailyStudyRecord {
  return {
    date: dateKey,
    totalActiveSeconds: 0,
    totalQuestionsSolved: 0,
    totalQuestionsCorrect: 0,
    subjects: {
      MATH: createEmptySubjectStats('MATH'),
      SCIENCE: createEmptySubjectStats('SCIENCE'),
      ENGLISH: createEmptySubjectStats('ENGLISH'),
      GENERAL: createEmptySubjectStats('GENERAL'),
    },
    events: [],
  };
}

function normalizeRecord(dateKey: string, raw?: Partial<DailyStudyRecord>): DailyStudyRecord {
  const empty = createEmptyDailyRecord(dateKey);
  if (!raw) return empty;
  const subjects: Record<TrackedSubject, SubjectDailyStats> = {
    MATH: { ...empty.subjects.MATH, ...(raw.subjects?.MATH || {}), subject: 'MATH' },
    SCIENCE: { ...empty.subjects.SCIENCE, ...(raw.subjects?.SCIENCE || {}), subject: 'SCIENCE' },
    ENGLISH: { ...empty.subjects.ENGLISH, ...(raw.subjects?.ENGLISH || {}), subject: 'ENGLISH' },
    GENERAL: { ...empty.subjects.GENERAL, ...(raw.subjects?.GENERAL || {}), subject: 'GENERAL' },
  };
  return {
    ...empty,
    ...raw,
    date: dateKey,
    subjects,
    events: Array.isArray(raw.events) ? raw.events : [],
  };
}

class DailyReportService {
  private listeners = new Set<() => void>();
  private syncTimer: number | null = null;
  private lastSyncedSeconds = -1;
  private lastSyncedQuestions = -1;
  private lastSyncedEvents = -1;

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    this.listeners.forEach((fn) => {
      try {
        fn();
      } catch {
        // ignore
      }
    });
  }

  private readRecordsMap(): Record<string, DailyStudyRecord> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.DAILY_RECORDS);
      if (!raw) return {};
      const parsed = JSON.parse(raw) as Record<string, Partial<DailyStudyRecord>>;
      const normalized: Record<string, DailyStudyRecord> = {};
      for (const [k, v] of Object.entries(parsed)) {
        normalized[k] = normalizeRecord(k, v);
      }
      return normalized;
    } catch {
      return {};
    }
  }

  private writeRecordsMap(map: Record<string, DailyStudyRecord>): void {
    try {
      localStorage.setItem(STORAGE_KEYS.DAILY_RECORDS, JSON.stringify(map));
    } catch (e) {
      console.warn('Could not save daily study records:', e);
    }
    this.emit();
  }

  getRecord(dateKey: string = getLocalDateKey()): DailyStudyRecord {
    const map = this.readRecordsMap();
    return map[dateKey] ? normalizeRecord(dateKey, map[dateKey]) : createEmptyDailyRecord(dateKey);
  }

  getTodayRecord(): DailyStudyRecord {
    return this.getRecord(getLocalDateKey());
  }

  getRecentRecords(days: number = 14): DailyStudyRecord[] {
    const map = this.readRecordsMap();
    const list: DailyStudyRecord[] = [];
    for (let i = 0; i < days; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = getLocalDateKey(d);
      list.push(map[key] ? normalizeRecord(key, map[key]) : createEmptyDailyRecord(key));
    }
    return list;
  }

  getActiveStreakDays(): number {
    const map = this.readRecordsMap();
    let streak = 0;
    const cursor = new Date();
    const isActiveDay = (rec?: DailyStudyRecord) =>
      Boolean(rec && (rec.totalActiveSeconds >= 30 || rec.totalQuestionsSolved > 0));

    if (!isActiveDay(map[getLocalDateKey(cursor)])) {
      cursor.setDate(cursor.getDate() - 1);
    }

    while (isActiveDay(map[getLocalDateKey(cursor)])) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  recordActiveTime(subject: TrackedSubject, seconds: number, topicTitle?: string): DailyStudyRecord {
    const clamped = Math.max(0, Math.min(300, Math.round(seconds)));
    const dateKey = getLocalDateKey();
    if (clamped <= 0) return this.getRecord(dateKey);

    const map = this.readRecordsMap();
    const rec = normalizeRecord(dateKey, map[dateKey]);
    const nowIso = new Date().toISOString();

    if (!rec.firstActiveAt) rec.firstActiveAt = nowIso;
    rec.lastActiveAt = nowIso;
    rec.totalActiveSeconds += clamped;
    rec.subjects[subject].activeSeconds += clamped;

    if (topicTitle && !rec.subjects[subject].topicsTouched.includes(topicTitle)) {
      rec.subjects[subject].topicsTouched = [...rec.subjects[subject].topicsTouched, topicTitle].slice(0, 20);
    }

    map[dateKey] = rec;
    this.writeRecordsMap(map);
    this.scheduleCloudSync(false);
    return rec;
  }

  recordTopicVisited(subject: TrackedSubject, topicTitle: string): void {
    const clean = topicTitle.trim();
    if (!clean) return;
    const dateKey = getLocalDateKey();
    const map = this.readRecordsMap();
    const rec = normalizeRecord(dateKey, map[dateKey]);
    const nowIso = new Date().toISOString();
    if (!rec.firstActiveAt) rec.firstActiveAt = nowIso;
    rec.lastActiveAt = nowIso;

    if (!rec.subjects[subject].topicsTouched.includes(clean)) {
      rec.subjects[subject].topicsTouched = [...rec.subjects[subject].topicsTouched, clean].slice(0, 20);
      map[dateKey] = rec;
      this.writeRecordsMap(map);
      this.scheduleCloudSync(true);
    }
  }

  recordQuestionSolved(params: {
    subject: TrackedSubject;
    correct: boolean;
    topicTitle?: string;
    incrementAttempted?: boolean;
    incrementCorrect?: boolean;
  }): DailyStudyRecord {
    const {
      subject,
      correct,
      topicTitle,
      incrementAttempted = true,
      incrementCorrect = correct,
    } = params;
    const dateKey = getLocalDateKey();
    const map = this.readRecordsMap();
    const rec = normalizeRecord(dateKey, map[dateKey]);
    const nowIso = new Date().toISOString();

    if (!rec.firstActiveAt) rec.firstActiveAt = nowIso;
    rec.lastActiveAt = nowIso;

    if (incrementAttempted) {
      rec.totalQuestionsSolved += 1;
      rec.subjects[subject].questionsSolved += 1;
    }
    if (incrementCorrect) {
      rec.totalQuestionsCorrect += 1;
      rec.subjects[subject].questionsCorrect += 1;
    }

    if (topicTitle && !rec.subjects[subject].topicsTouched.includes(topicTitle)) {
      rec.subjects[subject].topicsTouched = [...rec.subjects[subject].topicsTouched, topicTitle].slice(0, 20);
    }

    map[dateKey] = rec;
    this.writeRecordsMap(map);
    this.scheduleCloudSync(true);
    return rec;
  }

  recordCompletedActivity(params: {
    subject: TrackedSubject;
    type: DailyActivityEventType;
    title: string;
    questionsSolved: number;
    questionsCorrect?: number;
    scoreLabel?: string;
    addToQuestionTotals?: boolean;
    markQuizCompleted?: boolean;
    markTestCompleted?: boolean;
    markLessonCompleted?: boolean;
  }): DailyStudyRecord {
    const {
      subject,
      type,
      title,
      questionsSolved,
      questionsCorrect,
      scoreLabel,
      addToQuestionTotals = false,
      markQuizCompleted = false,
      markTestCompleted = false,
      markLessonCompleted = false,
    } = params;

    const dateKey = getLocalDateKey();
    const map = this.readRecordsMap();
    const rec = normalizeRecord(dateKey, map[dateKey]);
    const nowIso = new Date().toISOString();

    if (!rec.firstActiveAt) rec.firstActiveAt = nowIso;
    rec.lastActiveAt = nowIso;

    if (addToQuestionTotals && questionsSolved > 0) {
      rec.totalQuestionsSolved += questionsSolved;
      rec.subjects[subject].questionsSolved += questionsSolved;
      if (typeof questionsCorrect === 'number' && questionsCorrect > 0) {
        rec.totalQuestionsCorrect += questionsCorrect;
        rec.subjects[subject].questionsCorrect += questionsCorrect;
      }
    }

    if (markQuizCompleted) rec.subjects[subject].quizzesCompleted += 1;
    if (markTestCompleted) rec.subjects[subject].testsCompleted += 1;
    if (markLessonCompleted) rec.subjects[subject].lessonsCompleted += 1;

    if (title && !rec.subjects[subject].topicsTouched.includes(title)) {
      rec.subjects[subject].topicsTouched = [...rec.subjects[subject].topicsTouched, title].slice(0, 20);
    }

    const event: DailyActivityEvent = {
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: nowIso,
      timeLabel: formatTimeClock(nowIso),
      subject,
      type,
      title,
      questionsSolved,
      questionsCorrect,
      scoreLabel,
    };

    rec.events = [event, ...rec.events].slice(0, 50);
    map[dateKey] = rec;
    this.writeRecordsMap(map);
    this.scheduleCloudSync(true);
    return rec;
  }

  // --- EMAIL SETTINGS & CLOUD SYNC (GOOGLE APPS SCRIPT 11:00 PM IST ENGINE) ---
  getSettings(): EmailReportSettings {
    const defaults: EmailReportSettings = {
      recipientName: 'Parents (Mummy & Dad)',
      recipientEmails: [...DEFAULT_PARENT_EMAILS],
      autoMode: 'APPS_SCRIPT_11PM',
      appsScriptUrl: ENV_EMAIL_SYNC_URL,
      syncSecret: ENV_EMAIL_SYNC_SECRET,
      webhookUrl: '',
      dailySendTime: '23:00',
      autoSendOnExamComplete: false,
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.EMAIL_SETTINGS);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw) as Partial<EmailReportSettings>;
      return {
        ...defaults,
        ...parsed,
        recipientName: parsed.recipientName?.trim() || defaults.recipientName,
        recipientEmails:
          Array.isArray(parsed.recipientEmails) && parsed.recipientEmails.length > 0
            ? parsed.recipientEmails
            : defaults.recipientEmails,
        appsScriptUrl: parsed.appsScriptUrl?.trim() || ENV_EMAIL_SYNC_URL,
        syncSecret: parsed.syncSecret?.trim() || ENV_EMAIL_SYNC_SECRET,
      };
    } catch {
      return defaults;
    }
  }

  saveSettings(settings: EmailReportSettings): EmailReportSettings {
    const cleaned: EmailReportSettings = {
      ...settings,
      recipientName: settings.recipientName.trim() || 'Parents',
      recipientEmails:
        settings.recipientEmails.length > 0 ? settings.recipientEmails : [...DEFAULT_PARENT_EMAILS],
      appsScriptUrl: settings.appsScriptUrl.trim(),
      syncSecret: settings.syncSecret.trim(),
      webhookUrl: settings.webhookUrl.trim(),
    };
    try {
      localStorage.setItem(STORAGE_KEYS.EMAIL_SETTINGS, JSON.stringify(cleaned));
    } catch (e) {
      console.warn('Could not save email settings:', e);
    }
    this.emit();
    if (cleaned.appsScriptUrl) {
      void this.syncToCloud(false);
    }
    return cleaned;
  }

  getCloudSyncStatus(): {
    configured: boolean;
    url: string;
    lastSyncedAt?: string;
    lastStatus?: 'OK' | 'ERROR';
    lastError?: string;
  } {
    const settings = this.getSettings();
    const url = settings.appsScriptUrl.trim();
    let meta: { lastSyncedAt?: string; lastStatus?: 'OK' | 'ERROR'; lastError?: string } = {};
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.LAST_CLOUD_SYNC);
      if (raw) meta = JSON.parse(raw);
    } catch {
      // ignore
    }
    return {
      configured: Boolean(url),
      url,
      ...meta,
    };
  }

  private saveCloudSyncMeta(meta: {
    lastSyncedAt: string;
    lastStatus: 'OK' | 'ERROR';
    lastError?: string;
  }): void {
    try {
      localStorage.setItem(STORAGE_KEYS.LAST_CLOUD_SYNC, JSON.stringify(meta));
    } catch {
      // ignore
    }
    this.emit();
  }

  scheduleCloudSync(immediate = false): void {
    const { configured } = this.getCloudSyncStatus();
    if (!configured || typeof window === 'undefined') return;

    const today = this.getTodayRecord();
    const changed =
      immediate ||
      today.totalQuestionsSolved !== this.lastSyncedQuestions ||
      today.events.length !== this.lastSyncedEvents ||
      today.totalActiveSeconds - this.lastSyncedSeconds >= 15;

    if (!changed) return;

    if (this.syncTimer !== null) {
      window.clearTimeout(this.syncTimer);
    }
    this.syncTimer = window.setTimeout(() => {
      this.syncTimer = null;
      void this.syncToCloud(false);
    }, immediate ? 1200 : 3000);
  }

  async syncToCloud(useKeepalive = false, dateKey?: string): Promise<{ ok: boolean; error?: string }> {
    const settings = this.getSettings();
    const endpoint = settings.appsScriptUrl.trim();
    if (!endpoint) return { ok: false, error: 'Google Apps Script URL not configured' };

    const rec = dateKey ? this.getRecord(dateKey) : this.getTodayRecord();
    const streakDays = this.getActiveStreakDays();
    const payloadStr = JSON.stringify({
      action: 'sync',
      secret: settings.syncSecret || undefined,
      recipients: settings.recipientEmails,
      streakDays,
      record: rec,
    });

    // On page hide/unload, sendBeacon survives mobile/iPad/desktop tab close even across Apps Script redirects
    if (useKeepalive && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      try {
        const blob = new Blob([payloadStr], { type: 'text/plain;charset=utf-8' });
        const queued = navigator.sendBeacon(endpoint, blob);
        if (queued) {
          this.lastSyncedSeconds = rec.totalActiveSeconds;
          this.lastSyncedQuestions = rec.totalQuestionsSolved;
          this.lastSyncedEvents = rec.events.length;
          this.saveCloudSyncMeta({
            lastSyncedAt: new Date().toISOString(),
            lastStatus: 'OK',
          });
          return { ok: true };
        }
      } catch {
        // fall through to fetch
      }
    }

    try {
      // Use text/plain so Google Apps Script Web App accepts cross-origin POST without OPTIONS preflight
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: payloadStr,
        keepalive: useKeepalive,
      });
      if (!res.ok && res.type !== 'opaque') {
        const msg = `HTTP ${res.status}`;
        this.saveCloudSyncMeta({
          lastSyncedAt: new Date().toISOString(),
          lastStatus: 'ERROR',
          lastError: msg,
        });
        return { ok: false, error: msg };
      }
      this.lastSyncedSeconds = rec.totalActiveSeconds;
      this.lastSyncedQuestions = rec.totalQuestionsSolved;
      this.lastSyncedEvents = rec.events.length;
      this.saveCloudSyncMeta({
        lastSyncedAt: new Date().toISOString(),
        lastStatus: 'OK',
      });
      return { ok: true };
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Network error';
      this.saveCloudSyncMeta({
        lastSyncedAt: new Date().toISOString(),
        lastStatus: 'ERROR',
        lastError: detail,
      });
      return { ok: false, error: detail };
    }
  }

  async checkCloudHealth(): Promise<{ ok: boolean; message: string }> {
    const settings = this.getSettings();
    const endpoint = settings.appsScriptUrl.trim();
    if (!endpoint) {
      return { ok: false, message: 'Please paste your Google Apps Script Web App URL first.' };
    }
    try {
      const sep = endpoint.includes('?') ? '&' : '?';
      const res = await fetch(`${endpoint}${sep}action=health`, { method: 'GET' });
      const data = (await res.json()) as {
        ok?: boolean;
        recipients?: string[];
        schedule?: string;
      };
      if (!res.ok || !data.ok) {
        return { ok: false, message: `Script responded with HTTP ${res.status}.` };
      }
      return {
        ok: true,
        message: `Connected! Daily 11:00 PM IST automated email active for ${(
          data.recipients || settings.recipientEmails
        ).join(', ')}.`,
      };
    } catch (err) {
      return {
        ok: false,
        message: `Could not reach Apps Script URL (${
          err instanceof Error ? err.message : 'Network error'
        }). Ensure Web App access is set to "Anyone".`,
      };
    }
  }

  // --- EMAIL CONTENT & SENDING ---
  getEmailPreviewData(dateKey: string = getLocalDateKey(), sample = false): {
    record: DailyStudyRecord;
    subject: string;
    plainText: string;
    html: string;
    recipients: string[];
  } {
    const settings = this.getSettings();
    const record = sample ? buildSampleDailyRecord(dateKey) : this.getRecord(dateKey);
    const streak = sample ? Math.max(1, this.getActiveStreakDays()) : this.getActiveStreakDays();
    return {
      record,
      subject: buildDailyEmailSubject(record, sample),
      plainText: buildDailyEmailPlainText(record, streak, sample),
      html: buildDailyEmailHtml(record, streak, settings.recipientEmails, sample),
      recipients: settings.recipientEmails,
    };
  }

  openMailtoReport(dateKey: string = getLocalDateKey(), sample = false): void {
    const preview = this.getEmailPreviewData(dateKey, sample);
    const to = preview.recipients.join(',');
    const url = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(
      preview.subject
    )}&body=${encodeURIComponent(preview.plainText)}`;

    if (!sample) {
      this.markReportSent(dateKey, 'MAILTO');
    }
    this.appendDeliveryLog({
      id: `mail-${Date.now()}`,
      date: dateKey,
      sentAt: new Date().toISOString(),
      recipients: preview.recipients,
      subject: preview.subject,
      method: 'MAILTO',
      status: 'OPENED_MAIL',
    });

    if (typeof window !== 'undefined') {
      window.location.href = url;
    }
  }

  async sendEmailNow(options?: {
    dateKey?: string;
    sample?: boolean;
  }): Promise<{ success: boolean; message: string }> {
    const settings = this.getSettings();
    const dateKey = options?.dateKey || getLocalDateKey();
    const sample = Boolean(options?.sample);
    const preview = this.getEmailPreviewData(dateKey, sample);

    if (settings.autoMode === 'WEBHOOK') {
      if (!settings.webhookUrl) {
        return { success: false, message: 'Please enter a Custom Webhook URL first.' };
      }
      try {
        const res = await fetch(settings.webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentName: 'Swastik',
            recipients: preview.recipients,
            date: dateKey,
            subject: preview.subject,
            plainText: preview.plainText,
            html: preview.html,
            record: preview.record,
          }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        if (!sample) this.markReportSent(dateKey, 'WEBHOOK');
        this.appendDeliveryLog({
          id: `wh-${Date.now()}`,
          date: dateKey,
          sentAt: new Date().toISOString(),
          recipients: preview.recipients,
          subject: preview.subject,
          method: 'WEBHOOK',
          status: 'SENT',
        });
        return {
          success: true,
          message: `Daily email report dispatched to webhook for ${preview.recipients.join(', ')}.`,
        };
      } catch (err) {
        const detail = err instanceof Error ? err.message : 'Network error';
        this.appendDeliveryLog({
          id: `wh-err-${Date.now()}`,
          date: dateKey,
          sentAt: new Date().toISOString(),
          recipients: preview.recipients,
          subject: preview.subject,
          method: 'WEBHOOK',
          status: 'FAILED',
          errorDetail: detail,
        });
        return { success: false, message: `Webhook failed: ${detail}` };
      }
    }

    const endpoint = settings.appsScriptUrl.trim();
    if (!endpoint) {
      return {
        success: false,
        message: 'Paste your Google Apps Script Web App URL in the 11 PM Auto-Email Setup tab first.',
      };
    }

    if (!sample) {
      await this.syncToCloud(false);
    }

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'sendNow',
          secret: settings.syncSecret || undefined,
          date: dateKey,
          sample,
          recipients: preview.recipients,
          subject: preview.subject,
          plainText: preview.plainText,
          html: preview.html,
          streakDays: this.getActiveStreakDays(),
          record: preview.record,
        }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }

      if (!sample) {
        this.markReportSent(dateKey, 'APPS_SCRIPT_EMAIL');
      }
      this.appendDeliveryLog({
        id: `gas-${Date.now()}`,
        date: dateKey,
        sentAt: new Date().toISOString(),
        recipients: preview.recipients,
        subject: preview.subject,
        method: 'APPS_SCRIPT_EMAIL',
        status: 'SENT',
      });

      return {
        success: true,
        message: `${
          sample ? 'Sample' : "Today's"
        } HTML study report email sent to ${preview.recipients.join(', ')}!`,
      };
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Network error';
      this.appendDeliveryLog({
        id: `gas-err-${Date.now()}`,
        date: dateKey,
        sentAt: new Date().toISOString(),
        recipients: preview.recipients,
        subject: preview.subject,
        method: 'APPS_SCRIPT_EMAIL',
        status: 'FAILED',
        errorDetail: detail,
      });
      return { success: false, message: `Could not send via Apps Script: ${detail}` };
    }
  }

  getDeliveryLogs(): EmailDeliveryLog[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.DELIVERY_LOGS);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private appendDeliveryLog(log: EmailDeliveryLog): void {
    const logs = this.getDeliveryLogs();
    logs.unshift(log);
    try {
      localStorage.setItem(STORAGE_KEYS.DELIVERY_LOGS, JSON.stringify(logs.slice(0, 40)));
    } catch (e) {
      console.warn('Could not save email delivery log:', e);
    }
    this.emit();
  }

  markReportSent(dateKey: string, method: 'APPS_SCRIPT_EMAIL' | 'MAILTO' | 'WEBHOOK'): void {
    const map = this.readRecordsMap();
    const rec = normalizeRecord(dateKey, map[dateKey]);
    rec.reportSentAt = new Date().toISOString();
    rec.reportSentVia = method;
    map[dateKey] = rec;
    this.writeRecordsMap(map);
  }

  resetAllDailyRecords(): void {
    localStorage.removeItem(STORAGE_KEYS.DAILY_RECORDS);
    this.emit();
  }

  getAllSubjectsList(): TrackedSubject[] {
    return ALL_TRACKED_SUBJECTS;
  }
}

export const dailyReportService = new DailyReportService();
