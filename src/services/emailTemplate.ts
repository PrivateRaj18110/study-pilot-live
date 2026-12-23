import { DailyStudyRecord, TrackedSubject } from '../types';

export const SUBJECT_META: Record<
  TrackedSubject,
  { label: string; emoji: string; accent: string; softBg: string; border: string; text: string }
> = {
  MATH: {
    label: 'Mathematics',
    emoji: '🧮',
    accent: '#059669',
    softBg: '#ecfdf5',
    border: '#a7f3d0',
    text: '#065f46',
  },
  SCIENCE: {
    label: 'Science',
    emoji: '🔬',
    accent: '#7c3aed',
    softBg: '#f5f3ff',
    border: '#ddd6fe',
    text: '#5b21b6',
  },
  ENGLISH: {
    label: 'English',
    emoji: '📖',
    accent: '#2563eb',
    softBg: '#eff6ff',
    border: '#bfdbfe',
    text: '#1e40af',
  },
  GENERAL: {
    label: 'General / Dashboard',
    emoji: '🧭',
    accent: '#475569',
    softBg: '#f8fafc',
    border: '#cbd5e1',
    text: '#334155',
  },
};

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatReadableDateLabel(dateKey: string): string {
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

export function formatDurationLabel(totalSeconds: number): string {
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

export function formatTimeClockLabel(isoString?: string): string {
  if (!isoString) return '--';
  const dt = new Date(isoString);
  if (Number.isNaN(dt.getTime())) return '--';
  return dt.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function buildSampleDailyRecord(dateKey: string): DailyStudyRecord {
  return {
    date: dateKey,
    firstActiveAt: `${dateKey}T13:45:00.000Z`,
    lastActiveAt: `${dateKey}T14:35:00.000Z`,
    totalActiveSeconds: 45 * 60,
    totalQuestionsSolved: 18,
    totalQuestionsCorrect: 15,
    subjects: {
      MATH: {
        subject: 'MATH',
        activeSeconds: 20 * 60,
        questionsSolved: 8,
        questionsCorrect: 7,
        quizzesCompleted: 1,
        testsCompleted: 0,
        lessonsCompleted: 1,
        topicsTouched: ['1.1 Integers, Factors & Multiples', '1.2 Prime Factorisation'],
      },
      SCIENCE: {
        subject: 'SCIENCE',
        activeSeconds: 15 * 60,
        questionsSolved: 6,
        questionsCorrect: 5,
        quizzesCompleted: 1,
        testsCompleted: 0,
        lessonsCompleted: 1,
        topicsTouched: ['1.1 Plant & Animal Cells'],
      },
      ENGLISH: {
        subject: 'ENGLISH',
        activeSeconds: 10 * 60,
        questionsSolved: 4,
        questionsCorrect: 3,
        quizzesCompleted: 0,
        testsCompleted: 0,
        lessonsCompleted: 1,
        topicsTouched: ['Sentence Structure & Clauses'],
      },
      GENERAL: {
        subject: 'GENERAL',
        activeSeconds: 0,
        questionsSolved: 0,
        questionsCorrect: 0,
        quizzesCompleted: 0,
        testsCompleted: 0,
        lessonsCompleted: 0,
        topicsTouched: [],
      },
    },
    events: [
      {
        id: 'sample-evt-3',
        timestamp: `${dateKey}T14:33:00.000Z`,
        timeLabel: '8:03 PM',
        subject: 'ENGLISH',
        type: 'ENGLISH_CHECK',
        title: 'Sentence Structure & Clauses',
        questionsSolved: 4,
        questionsCorrect: 3,
        scoreLabel: '3/4 (75%)',
      },
      {
        id: 'sample-evt-2',
        timestamp: `${dateKey}T14:19:00.000Z`,
        timeLabel: '7:49 PM',
        subject: 'SCIENCE',
        type: 'QUIZ',
        title: '1.1 Plant & Animal Cells',
        questionsSolved: 6,
        questionsCorrect: 5,
        scoreLabel: '5/6 (83%)',
      },
      {
        id: 'sample-evt-1',
        timestamp: `${dateKey}T14:02:00.000Z`,
        timeLabel: '7:32 PM',
        subject: 'MATH',
        type: 'QUIZ',
        title: '1.1 Integers, Factors & Multiples',
        questionsSolved: 4,
        questionsCorrect: 4,
        scoreLabel: '4/4 (100%)',
      },
    ],
  };
}

export function buildDailyEmailSubject(
  rec: DailyStudyRecord,
  isSample = false
): string {
  const dateShort = formatReadableDateLabel(rec.date);
  const samplePrefix = isSample ? '[Sample] ' : '';
  if (rec.totalActiveSeconds === 0 && rec.totalQuestionsSolved === 0) {
    return `${samplePrefix}Swastik's Daily Study Report — No Study Logged (${dateShort})`;
  }
  return `${samplePrefix}Swastik's Daily Study Report — ${formatDurationLabel(
    rec.totalActiveSeconds
  )}, ${rec.totalQuestionsSolved} Qs Solved (${dateShort})`;
}

export function buildDailyEmailPlainText(
  rec: DailyStudyRecord,
  streakDays: number,
  isSample = false
): string {
  const readableDate = formatReadableDateLabel(rec.date);
  const accuracy =
    rec.totalQuestionsSolved > 0
      ? Math.round((rec.totalQuestionsCorrect / rec.totalQuestionsSolved) * 100)
      : 0;

  const lines: string[] = [
    `SWASTIK'S DAILY STUDY REPORT${isSample ? ' (SAMPLE)' : ''}`,
    `Date: ${readableDate}`,
    `--------------------------------------------------`,
  ];

  const hasActivity =
    rec.totalActiveSeconds > 0 || rec.totalQuestionsSolved > 0 || rec.events.length > 0;

  if (!hasActivity) {
    lines.push(`No study activity recorded on Study Pilot for this date.`);
    lines.push(`App Usage: 0 mins | Questions Solved: 0 | Streak: ${streakDays} day(s)`);
    lines.push(``);
    lines.push(`— Study Pilot Automated Daily Report (11:00 PM IST)`);
    return lines.join('\n');
  }

  lines.push(`Total App Usage: ${formatDurationLabel(rec.totalActiveSeconds)}`);
  lines.push(
    `Questions Solved: ${rec.totalQuestionsSolved} (${rec.totalQuestionsCorrect} correct • ${accuracy}% accuracy)`
  );
  lines.push(`Study Streak: ${streakDays} day${streakDays === 1 ? '' : 's'}`);
  if (rec.firstActiveAt && rec.lastActiveAt) {
    lines.push(
      `Active Window: ${formatTimeClockLabel(rec.firstActiveAt)} – ${formatTimeClockLabel(
        rec.lastActiveAt
      )}`
    );
  }
  lines.push(``);
  lines.push(`SUBJECT-WISE BREAKDOWN:`);

  const academicSubjects: TrackedSubject[] = ['MATH', 'SCIENCE', 'ENGLISH'];
  for (const subj of academicSubjects) {
    const s = rec.subjects[subj];
    const meta = SUBJECT_META[subj];
    if (s.activeSeconds > 0 || s.questionsSolved > 0 || s.topicsTouched.length > 0) {
      const acc =
        s.questionsSolved > 0 ? Math.round((s.questionsCorrect / s.questionsSolved) * 100) : null;
      lines.push(
        `- ${meta.label}: ${formatDurationLabel(s.activeSeconds)} | ${s.questionsSolved} Qs solved${
          acc !== null ? ` (${s.questionsCorrect}/${s.questionsSolved} • ${acc}%)` : ''
        }`
      );
      if (s.topicsTouched.length > 0) {
        lines.push(`  Topics: ${s.topicsTouched.join(', ')}`);
      }
    } else {
      lines.push(`- ${meta.label}: Not studied today`);
    }
  }

  if (rec.events.length > 0) {
    lines.push(``);
    lines.push(`ACTIVITY LOG:`);
    for (const ev of [...rec.events].reverse().slice(-10)) {
      lines.push(
        `- [${ev.timeLabel}] ${SUBJECT_META[ev.subject].label}: ${ev.title}${
          ev.scoreLabel ? ` — ${ev.scoreLabel}` : ''
        }`
      );
    }
  }

  lines.push(``);
  lines.push(`— Study Pilot • Swastik's Daily Tracker (Cambridge Stage 7)`);
  return lines.join('\n');
}

export function buildDailyEmailHtml(
  rec: DailyStudyRecord,
  streakDays: number,
  recipients: string[],
  isSample = false
): string {
  const readableDate = formatReadableDateLabel(rec.date);
  const hasActivity =
    rec.totalActiveSeconds > 0 || rec.totalQuestionsSolved > 0 || rec.events.length > 0;
  const accuracy =
    rec.totalQuestionsSolved > 0
      ? Math.round((rec.totalQuestionsCorrect / rec.totalQuestionsSolved) * 100)
      : 0;

  const academicSubjects: TrackedSubject[] = ['MATH', 'SCIENCE', 'ENGLISH'];
  const studiedSubjects = academicSubjects.filter(
    (s) =>
      rec.subjects[s].activeSeconds > 0 ||
      rec.subjects[s].questionsSolved > 0 ||
      rec.subjects[s].topicsTouched.length > 0
  );
  const notStudiedSubjects = academicSubjects.filter((s) => !studiedSubjects.includes(s));

  const accuracyBadge =
    rec.totalQuestionsSolved === 0
      ? { label: 'Reading Day', bg: '#f1f5f9', fg: '#475569' }
      : accuracy >= 85
      ? { label: 'Excellent', bg: '#dcfce7', fg: '#166534' }
      : accuracy >= 65
      ? { label: 'Good Progress', bg: '#dbeafe', fg: '#1e40af' }
      : { label: 'Needs Review', bg: '#fef3c7', fg: '#92400e' };

  // Build subject rows
  const subjectCardsHtml = academicSubjects
    .map((subj) => {
      const s = rec.subjects[subj];
      const meta = SUBJECT_META[subj];
      const active = s.activeSeconds > 0 || s.questionsSolved > 0 || s.topicsTouched.length > 0;
      const pctOfTime =
        rec.totalActiveSeconds > 0
          ? Math.min(100, Math.round((s.activeSeconds / rec.totalActiveSeconds) * 100))
          : 0;
      const subjAcc =
        s.questionsSolved > 0 ? Math.round((s.questionsCorrect / s.questionsSolved) * 100) : null;

      const topicsHtml =
        s.topicsTouched.length > 0
          ? `<div style="margin-top:10px;">${s.topicsTouched
              .slice(0, 6)
              .map(
                (t) =>
                  `<span style="display:inline-block;margin:0 6px 6px 0;padding:4px 10px;border-radius:999px;background:#ffffff;border:1px solid ${meta.border};color:#334155;font-size:11px;font-weight:600;">${escapeHtml(
                    t
                  )}</span>`
              )
              .join('')}</div>`
          : `<div style="margin-top:8px;font-size:12px;color:#64748b;">${
              active ? 'General subject practice' : 'Not practiced today'
            }</div>`;

      return `
        <tr>
          <td style="padding:0 0 12px 0;">
            <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:${
              active ? meta.softBg : '#f8fafc'
            };border:1px solid ${
        active ? meta.border : '#e2e8f0'
      };border-radius:14px;overflow:hidden;">
              <tr>
                <td style="padding:14px 16px;">
                  <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                    <tr>
                      <td style="font-size:14px;font-weight:800;color:${
                        active ? meta.text : '#64748b'
                      };">
                        ${meta.emoji} ${meta.label}
                      </td>
                      <td align="right" style="font-size:12px;font-weight:700;color:#0f172a;">
                        <span style="color:${active ? meta.accent : '#94a3b8'};">${escapeHtml(
        formatDurationLabel(s.activeSeconds)
      )}</span>
                        <span style="color:#cbd5e1;padding:0 6px;">|</span>
                        <span>${s.questionsSolved} Qs${
        subjAcc !== null ? ` (${s.questionsCorrect}/${s.questionsSolved} • ${subjAcc}%)` : ''
      }</span>
                      </td>
                    </tr>
                  </table>
                  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:10px;background:#ffffff;border-radius:999px;overflow:hidden;border:1px solid #e2e8f0;">
                    <tr>
                      <td style="height:7px;width:${Math.max(
                        active ? 6 : 0,
                        pctOfTime
                      )}%;background:${meta.accent};font-size:0;line-height:0;">&nbsp;</td>
                      <td style="height:7px;font-size:0;line-height:0;">&nbsp;</td>
                    </tr>
                  </table>
                  ${topicsHtml}
                </td>
              </tr>
            </table>
          </td>
        </tr>`;
    })
    .join('');

  // Build activity timeline rows
  const eventsHtml =
    rec.events.length > 0
      ? `
        <tr>
          <td style="padding:20px 28px 8px 28px;">
            <div style="font-size:12px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#64748b;margin-bottom:12px;">
              Completed Activities (${rec.events.length})
            </div>
            <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;border-collapse:separate;">
              ${[...rec.events]
                .reverse()
                .slice(-10)
                .map((ev, idx) => {
                  const meta = SUBJECT_META[ev.subject] || SUBJECT_META.GENERAL;
                  const typeLabel =
                    ev.type === 'QUIZ'
                      ? 'Quiz'
                      : ev.type === 'UNIT_TEST'
                      ? 'Unit Test'
                      : ev.type === 'WEEKLY_EXAM'
                      ? 'Weekly Exam'
                      : ev.type === 'ENGLISH_CHECK'
                      ? 'Quick Check'
                      : ev.type === 'ENGLISH_WRITTEN'
                      ? 'Written'
                      : 'Lesson';
                  return `
                    <tr style="background:${idx % 2 === 0 ? '#ffffff' : '#f8fafc'};">
                      <td style="padding:11px 14px;border-bottom:1px solid #f1f5f9;font-size:12px;color:#64748b;white-space:nowrap;width:72px;">
                        ${escapeHtml(ev.timeLabel)}
                      </td>
                      <td style="padding:11px 8px;border-bottom:1px solid #f1f5f9;">
                        <span style="display:inline-block;padding:2px 8px;border-radius:6px;background:${meta.softBg};color:${meta.text};font-size:10px;font-weight:800;text-transform:uppercase;margin-right:6px;">
                          ${meta.label} · ${typeLabel}
                        </span>
                        <div style="font-size:13px;font-weight:700;color:#0f172a;margin-top:3px;">
                          ${escapeHtml(ev.title)}
                        </div>
                      </td>
                      <td align="right" style="padding:11px 14px;border-bottom:1px solid #f1f5f9;white-space:nowrap;">
                        ${
                          ev.scoreLabel
                            ? `<span style="display:inline-block;padding:4px 10px;border-radius:999px;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;font-size:11px;font-weight:800;">${escapeHtml(
                                ev.scoreLabel
                              )}</span>`
                            : `<span style="font-size:11px;color:#64748b;font-weight:600;">Completed</span>`
                        }
                      </td>
                    </tr>`;
                })
                .join('')}
            </table>
          </td>
        </tr>`
      : '';

  // Parent summary insight
  let insightTitle = 'Daily Parent Takeaway';
  let insightBody = '';
  let insightBg = '#f0f9ff';
  let insightBorder = '#bae6fd';
  let insightText = '#0c4a6e';

  if (!hasActivity) {
    insightTitle = 'Attention: No Study Logged Today';
    insightBody =
      'Swastik did not log any study session on Study Pilot today. A quick 15–20 minute revision session tomorrow will help keep his Stage 7 concepts sharp.';
    insightBg = '#fffbeb';
    insightBorder = '#fde68a';
    insightText = '#92400e';
  } else {
    const topSubj = [...studiedSubjects].sort(
      (a, b) => rec.subjects[b].activeSeconds - rec.subjects[a].activeSeconds
    )[0];
    const topName = topSubj ? SUBJECT_META[topSubj].label : 'General Study';
    const nextHint =
      notStudiedSubjects.length > 0
        ? ` Tomorrow is a good day to spend 15 mins on ${notStudiedSubjects
            .map((s) => SUBJECT_META[s].label)
            .join(' & ')}.`
        : ' Fantastic balance across Mathematics, Science, and English today!';
    insightBody = `Swastik spent ${formatDurationLabel(
      rec.totalActiveSeconds
    )} actively studying today (most time in ${topName}) and solved ${
      rec.totalQuestionsSolved
    } question${rec.totalQuestionsSolved === 1 ? '' : 's'}${
      rec.totalQuestionsSolved > 0 ? ` with ${accuracy}% accuracy` : ''
    }.${nextHint}`;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Swastik's Daily Study Report — ${escapeHtml(readableDate)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#f1f5f9;padding:24px 12px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:620px;background-color:#ffffff;border-radius:24px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 8px 30px rgba(15,23,42,0.06);">
          
          <!-- Header Banner -->
          <tr>
            <td style="background:linear-gradient(135deg,#0b2149 0%,#14387d 55%,#1865f2 100%);background-color:#0b2149;padding:28px 28px 24px 28px;color:#ffffff;">
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td>
                    <span style="display:inline-block;padding:4px 11px;border-radius:999px;background:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.22);font-size:10px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#bfdbfe;">
                      Study Pilot · Cambridge Stage 7${isSample ? ' · Sample Preview' : ''}
                    </span>
                  </td>
                  <td align="right">
                    <span style="display:inline-block;padding:4px 10px;border-radius:999px;background:${
                      hasActivity ? '#10b981' : '#f59e0b'
                    };color:#052e16;font-size:10px;font-weight:900;text-transform:uppercase;letter-spacing:0.05em;">
                      ${hasActivity ? 'Active Day' : 'No Activity'}
                    </span>
                  </td>
                </tr>
              </table>
              <h1 style="margin:14px 0 4px 0;font-size:24px;line-height:1.2;font-weight:900;color:#ffffff;letter-spacing:-0.02em;">
                Swastik's Daily Study Report
              </h1>
              <p style="margin:0;font-size:13px;color:#dbeafe;font-weight:500;">
                📅 ${escapeHtml(readableDate)}${
    rec.firstActiveAt && rec.lastActiveAt
      ? ` &nbsp;•&nbsp; 🕐 ${escapeHtml(formatTimeClockLabel(rec.firstActiveAt))} – ${escapeHtml(
          formatTimeClockLabel(rec.lastActiveAt)
        )}`
      : ''
  }
              </p>
            </td>
          </tr>

          <!-- 4 KPI Stat Cards (2x2 Grid) -->
          <tr>
            <td style="padding:24px 28px 8px 28px;">
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td width="48%" style="padding:14px 16px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:16px;vertical-align:top;">
                    <div style="font-size:10px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#1d4ed8;">
                      ⏱️ Total App Time
                    </div>
                    <div style="font-size:24px;font-weight:900;color:#0f172a;margin-top:6px;line-height:1.1;">
                      ${escapeHtml(formatDurationLabel(rec.totalActiveSeconds))}
                    </div>
                    <div style="font-size:11px;color:#475569;margin-top:4px;">
                      Active focused study
                    </div>
                  </td>
                  <td width="4%">&nbsp;</td>
                  <td width="48%" style="padding:14px 16px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:16px;vertical-align:top;">
                    <div style="font-size:10px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#047857;">
                      ✅ Questions Solved
                    </div>
                    <div style="font-size:24px;font-weight:900;color:#0f172a;margin-top:6px;line-height:1.1;">
                      ${rec.totalQuestionsSolved}
                    </div>
                    <div style="font-size:11px;color:#065f46;margin-top:4px;font-weight:600;">
                      ${rec.totalQuestionsCorrect} answered correctly
                    </div>
                  </td>
                </tr>
                <tr><td colspan="3" style="height:12px;font-size:0;line-height:0;">&nbsp;</td></tr>
                <tr>
                  <td width="48%" style="padding:14px 16px;background:#f5f3ff;border:1px solid #ddd6fe;border-radius:16px;vertical-align:top;">
                    <div style="font-size:10px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#6d28d9;">
                      🎯 Accuracy Rate
                    </div>
                    <div style="font-size:24px;font-weight:900;color:#0f172a;margin-top:6px;line-height:1.1;">
                      ${rec.totalQuestionsSolved > 0 ? `${accuracy}%` : '--'}
                    </div>
                    <div style="margin-top:5px;">
                      <span style="display:inline-block;padding:2px 8px;border-radius:999px;background:${accuracyBadge.bg};color:${accuracyBadge.fg};font-size:10px;font-weight:800;">
                        ${accuracyBadge.label}
                      </span>
                    </div>
                  </td>
                  <td width="4%">&nbsp;</td>
                  <td width="48%" style="padding:14px 16px;background:#fffbeb;border:1px solid #fde68a;border-radius:16px;vertical-align:top;">
                    <div style="font-size:10px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#b45309;">
                      🔥 Study Streak
                    </div>
                    <div style="font-size:24px;font-weight:900;color:#0f172a;margin-top:6px;line-height:1.1;">
                      ${streakDays} ${streakDays === 1 ? 'Day' : 'Days'}
                    </div>
                    <div style="font-size:11px;color:#92400e;margin-top:4px;">
                      ${studiedSubjects.length} of 3 subjects touched
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Subject-wise Breakdown -->
          <tr>
            <td style="padding:18px 28px 4px 28px;">
              <div style="font-size:12px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#64748b;margin-bottom:12px;">
                Subject-wise Breakdown
              </div>
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                ${subjectCardsHtml}
              </table>
            </td>
          </tr>

          <!-- Activity Timeline -->
          ${eventsHtml}

          <!-- Parent Insight Box -->
          <tr>
            <td style="padding:18px 28px 24px 28px;">
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:${insightBg};border:1px solid ${insightBorder};border-radius:14px;">
                <tr>
                  <td style="padding:14px 16px;">
                    <div style="font-size:12px;font-weight:800;color:${insightText};margin-bottom:4px;">
                      💡 ${escapeHtml(insightTitle)}
                    </div>
                    <div style="font-size:13px;line-height:1.55;color:#1e293b;">
                      ${escapeHtml(insightBody)}
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:18px 28px;text-align:center;">
              <div style="font-size:12px;font-weight:800;color:#0b2149;">
                Study Pilot · Swastik's Daily Learning Tracker
              </div>
              <div style="font-size:11px;color:#64748b;margin-top:4px;line-height:1.5;">
                Automated daily report scheduled for 11:00 PM IST<br />
                Delivered to: ${escapeHtml(recipients.join(', '))}
              </div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
