import { NotificationPreferences, NotificationLog, WeeklyReport, WeeklyTestSubmission } from '../types';

const STORAGE_KEYS = {
  PREFS_PREFIX: 'c7_notif_prefs_',
  LOGS_PREFIX: 'c7_notif_logs_',
};

class NotificationService {
  private getStorage<T>(key: string, defaultValue: T): T {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  private setStorage<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn('Storage write error:', e);
    }
  }

  getPreferences(parentId: string): NotificationPreferences {
    const key = `${STORAGE_KEYS.PREFS_PREFIX}${parentId}`;
    return this.getStorage<NotificationPreferences>(key, {
      parentId,
      emailAlerts: true,
      smsAlerts: true,
      weeklyDigest: true,
      phoneNumber: '+1 (555) 382-9104',
    });
  }

  savePreferences(prefs: NotificationPreferences): void {
    const key = `${STORAGE_KEYS.PREFS_PREFIX}${prefs.parentId}`;
    this.setStorage(key, prefs);
  }

  getNotificationLogs(parentId: string): NotificationLog[] {
    const key = `${STORAGE_KEYS.LOGS_PREFIX}${parentId}`;
    const logs = this.getStorage<NotificationLog[]>(key, []);
    if (logs.length === 0) {
      const initialLogs: NotificationLog[] = [
        {
          id: 'notif-1',
          parentId,
          studentName: 'Aarav Sharma',
          channel: 'EMAIL',
          type: 'EXAM_COMPLETED',
          title: 'Aarav completed Week 1 Mathematics Checkpoint Exam!',
          previewText: 'Score: 5/6 (83.3% Merit). View topic breakdown inside.',
          fullBody:
            'Dear Priya, Aarav completed the Cambridge Stage 7 Week 1 Mathematics Checkpoint Exam with an 83.3% Merit rating. He demonstrated strong fluency in prime factorisation and linear equations.',
          timestamp: new Date(Date.now() - 2 * 86400000).toLocaleString(),
          status: 'DELIVERED',
        },
        {
          id: 'notif-2',
          parentId,
          studentName: 'Aarav Sharma',
          channel: 'SMS',
          type: 'STREAK_ALERT',
          title: '🔥 5-Day Study Streak Active!',
          previewText: 'Aarav practiced for 25 mins today and preserved his streak.',
          fullBody:
            'Cambridge Stage 7 Alert: Aarav Sharma has completed today\'s practice session! Streak is now 5 consecutive days. Total mastery points: 480.',
          timestamp: new Date(Date.now() - 86400000).toLocaleString(),
          status: 'DELIVERED',
        },
      ];
      this.setStorage(key, initialLogs);
      return initialLogs;
    }
    return logs;
  }

  dispatchTestCompletionAlert(
    parentId: string,
    submission: WeeklyTestSubmission
  ): NotificationLog {
    const prefs = this.getPreferences(parentId);
    const key = `${STORAGE_KEYS.LOGS_PREFIX}${parentId}`;
    const logs = this.getNotificationLogs(parentId);

    const log: NotificationLog = {
      id: `notif-${Date.now()}`,
      parentId,
      studentName: submission.studentName,
      channel: prefs.smsAlerts ? 'SMS' : 'EMAIL',
      type: 'EXAM_COMPLETED',
      title: `Cambridge Exam Completed: ${submission.testTitle}`,
      previewText: `Score: ${submission.score}/${submission.totalScore} (${submission.percentage}%) • Grade: ${submission.gradeAwarded}`,
      fullBody: `Cambridge Stage 7 Notification: ${submission.studentName} has completed "${submission.testTitle}". Result: ${submission.score}/${submission.totalScore} (${submission.percentage}% - ${submission.gradeAwarded}). Detailed report card is now available in your Parent Portal.`,
      timestamp: new Date().toLocaleString(),
      status: 'DELIVERED',
    };

    logs.unshift(log);
    this.setStorage(key, logs.slice(0, 30));
    return log;
  }

  dispatchWeeklyDigest(parentId: string, report: WeeklyReport): NotificationLog {
    const key = `${STORAGE_KEYS.LOGS_PREFIX}${parentId}`;
    const logs = this.getNotificationLogs(parentId);

    const log: NotificationLog = {
      id: `digest-${Date.now()}`,
      parentId,
      studentName: report.studentName,
      channel: 'EMAIL',
      type: 'WEEKLY_DIGEST',
      title: `Official Cambridge Stage 7 Weekly Report Card (${report.weekStartDate} - ${report.weekEndDate})`,
      previewText: `Accuracy: ${report.accuracyRate}% • Study Time: ${report.studyTimeMinutes} mins • Strengths: ${report.strengths[0]}`,
      fullBody: `Dear Parent, here is ${report.studentName}'s weekly Cambridge Lower Secondary progress summary. Study Time: ${report.studyTimeMinutes} mins across Mathematics, Science, and English. Teacher summary: "${report.teacherSummary}". Log in to view the official report card.`,
      timestamp: new Date().toLocaleString(),
      status: 'DELIVERED',
    };

    logs.unshift(log);
    this.setStorage(key, logs.slice(0, 30));
    return log;
  }
}

export const notificationService = new NotificationService();
