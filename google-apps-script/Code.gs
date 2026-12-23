/**
 * ============================================================================
 * Study Pilot — Swastik's Automated 11:00 PM IST Daily Study Email Engine
 * ============================================================================
 * Free forever on Google Apps Script (sends rich HTML emails straight from Gmail).
 *
 * ONE-TIME SETUP (2 minutes):
 * 1. Go to https://script.google.com → New Project → paste this entire file.
 * 2. In Project Settings (gear icon), set Time Zone to "(GMT+05:30) India Standard Time".
 * 3. Select function `setupDaily11PMTrigger` from the top dropdown → click Run (grant Gmail permission once).
 * 4. Optional test: Select `sendSampleEmailTest` → click Run to receive a sample report in your inbox!
 * 5. Click Deploy → New deployment → Type: Web app
 *      - Execute as: Me
 *      - Who has access: Anyone
 *    Copy the Web App URL (ends with /exec) and paste it into Study Pilot → Daily Report → 11 PM Auto-Email Setup
 *    (and optionally add it as GitHub Actions Variable `VITE_EMAIL_SYNC_URL` for all devices).
 */

var CONFIG = {
  STUDENT_NAME: 'Swastik',
  RECIPIENTS: ['rajydv141@gmail.com', 'saritaydv1849@gmail.com'],
  SENDER_NAME: "Study Pilot • Swastik's Daily Tracker",
  TIMEZONE: 'Asia/Kolkata',
  // Optional: set a secret string here and the same string in Study Pilot settings to lock /sync
  SYNC_SECRET: '',
};

var SUBJECT_META = {
  MATH: { label: 'Mathematics', emoji: '🧮', accent: '#059669', softBg: '#ecfdf5', border: '#a7f3d0', text: '#065f46' },
  SCIENCE: { label: 'Science', emoji: '🔬', accent: '#7c3aed', softBg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
  ENGLISH: { label: 'English', emoji: '📖', accent: '#2563eb', softBg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  GENERAL: { label: 'General / Dashboard', emoji: '🧭', accent: '#475569', softBg: '#f8fafc', border: '#cbd5e1', text: '#334155' },
};

// ============================================================================
// 1. TRIGGER SETUP & TEST FUNCTIONS (Run once from Apps Script toolbar)
// ============================================================================

function setupDaily11PMTrigger() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'sendDaily11PMReport') {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }

  // Fires every single day at 11:00 PM IST (23:00 in script timezone Asia/Kolkata)
  ScriptApp.newTrigger('sendDaily11PMReport')
    .timeBased()
    .everyDays(1)
    .atHour(23)
    .nearMinute(0)
    .inTimezone(CONFIG.TIMEZONE)
    .create();

  Logger.log('✅ Daily 11:00 PM IST trigger created for: ' + CONFIG.RECIPIENTS.join(', '));
}

function sendSampleEmailTest() {
  var todayKey = getISTDateKey_(new Date());
  var sampleRec = buildSampleRecord_(todayKey);
  var recipients = getActiveRecipients_();
  var subject = buildSubject_(sampleRec, true);
  var plainText = buildPlainText_(sampleRec, 3, true);
  var htmlBody = buildHtmlEmail_(sampleRec, 3, recipients, true);

  MailApp.sendEmail({
    to: recipients.join(','),
    subject: subject,
    body: plainText,
    htmlBody: htmlBody,
    name: CONFIG.SENDER_NAME,
  });

  Logger.log('✅ Sample HTML report emailed to: ' + recipients.join(', '));
}

// ============================================================================
// 2. AUTOMATIC 11:00 PM IST DAILY REPORT JOB
// ============================================================================

function sendDaily11PMReport() {
  var todayKey = getISTDateKey_(new Date());
  var props = PropertiesService.getScriptProperties();
  var raw = props.getProperty('daily:' + todayKey);
  var rec = raw ? JSON.parse(raw) : emptyRecord_(todayKey);
  var streak = Number(props.getProperty('meta:streak') || rec.streakDays || 0);
  var recipients = getActiveRecipients_();

  var subject = buildSubject_(rec, false);
  var plainText = buildPlainText_(rec, streak, false);
  var htmlBody = buildHtmlEmail_(rec, streak, recipients, false);

  MailApp.sendEmail({
    to: recipients.join(','),
    subject: subject,
    body: plainText,
    htmlBody: htmlBody,
    name: CONFIG.SENDER_NAME,
  });

  props.setProperty(
    'sent:' + todayKey,
    JSON.stringify({
      date: todayKey,
      sentAt: new Date().toISOString(),
      recipients: recipients,
      trigger: 'CRON_11PM_IST',
    })
  );

  pruneOldRecords_(props, 45);
}

// ============================================================================
// 3. WEB APP ENDPOINTS (Called silently by Study Pilot website)
// ============================================================================

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || 'health';
  var props = PropertiesService.getScriptProperties();
  var todayKey = getISTDateKey_(new Date());

  if (action === 'report') {
    var dateKey = (e.parameter && e.parameter.date) || todayKey;
    var raw = props.getProperty('daily:' + dateKey);
    var rec = raw ? JSON.parse(raw) : emptyRecord_(dateKey);
    return jsonOut_({
      ok: true,
      date: dateKey,
      record: rec,
      lastSent: JSON.parse(props.getProperty('sent:' + dateKey) || 'null'),
    });
  }

  return jsonOut_({
    ok: true,
    service: 'swastik-daily-email-apps-script',
    student: CONFIG.STUDENT_NAME,
    recipients: getActiveRecipients_(),
    schedule: 'Every day at 11:00 PM IST',
    todayIST: todayKey,
    lastSentToday: JSON.parse(props.getProperty('sent:' + todayKey) || 'null'),
  });
}

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    if (CONFIG.SYNC_SECRET && body.secret !== CONFIG.SYNC_SECRET) {
      return jsonOut_({ ok: false, error: 'Unauthorized (invalid secret)' });
    }

    var props = PropertiesService.getScriptProperties();

    if (Array.isArray(body.recipients) && body.recipients.length > 0) {
      var cleanRecipients = body.recipients
        .map(function (r) { return String(r || '').trim().toLowerCase(); })
        .filter(function (r) { return r.indexOf('@') > 0; });
      if (cleanRecipients.length > 0) {
        props.setProperty('meta:recipients', JSON.stringify(cleanRecipients));
      }
    }

    var action = body.action || 'sync';

    if (action === 'sync') {
      var incoming = body.record;
      if (!incoming || !incoming.date) {
        return jsonOut_({ ok: false, error: 'Missing record.date' });
      }
      var existingRaw = props.getProperty('daily:' + incoming.date);
      var existing = existingRaw ? JSON.parse(existingRaw) : null;
      var merged = mergeRecords_(existing, incoming);
      merged.streakDays = Math.max(Number(merged.streakDays || 0), Number(body.streakDays || 0));

      props.setProperty('daily:' + incoming.date, JSON.stringify(merged));
      if (typeof body.streakDays === 'number') {
        props.setProperty('meta:streak', String(body.streakDays));
      }

      return jsonOut_({
        ok: true,
        date: merged.date,
        totalActiveSeconds: merged.totalActiveSeconds,
        totalQuestionsSolved: merged.totalQuestionsSolved,
      });
    }

    if (action === 'sendNow') {
      var dateKey = body.date || getISTDateKey_(new Date());
      var isSample = Boolean(body.sample);
      var recipients =
        Array.isArray(body.recipients) && body.recipients.length > 0
          ? body.recipients
          : getActiveRecipients_();

      var rec;
      if (isSample) {
        rec = buildSampleRecord_(dateKey);
      } else if (body.record && body.record.date) {
        var prevRaw = props.getProperty('daily:' + dateKey);
        rec = mergeRecords_(prevRaw ? JSON.parse(prevRaw) : null, body.record);
        props.setProperty('daily:' + dateKey, JSON.stringify(rec));
      } else {
        var storedRaw = props.getProperty('daily:' + dateKey);
        rec = storedRaw ? JSON.parse(storedRaw) : emptyRecord_(dateKey);
      }

      var streak = Number(body.streakDays || props.getProperty('meta:streak') || 0);
      var subject = body.subject || buildSubject_(rec, isSample);
      var plainText = body.plainText || buildPlainText_(rec, streak, isSample);
      var htmlBody = body.html || buildHtmlEmail_(rec, streak, recipients, isSample);

      MailApp.sendEmail({
        to: recipients.join(','),
        subject: subject,
        body: plainText,
        htmlBody: htmlBody,
        name: CONFIG.SENDER_NAME,
      });

      if (!isSample) {
        props.setProperty(
          'sent:' + dateKey,
          JSON.stringify({
            date: dateKey,
            sentAt: new Date().toISOString(),
            recipients: recipients,
            trigger: 'MANUAL_SEND_NOW',
          })
        );
      }

      return jsonOut_({ ok: true, date: dateKey, recipients: recipients });
    }

    return jsonOut_({ ok: false, error: 'Unknown action: ' + action });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

// ============================================================================
// 4. HELPERS & RICH HTML EMAIL BUILDER
// ============================================================================

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function getActiveRecipients_() {
  var saved = PropertiesService.getScriptProperties().getProperty('meta:recipients');
  if (saved) {
    try {
      var parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (e) {}
  }
  return CONFIG.RECIPIENTS;
}

function getISTDateKey_(date) {
  return Utilities.formatDate(date, CONFIG.TIMEZONE, 'yyyy-MM-dd');
}

function formatReadableDate_(dateKey) {
  var parts = dateKey.split('-');
  var dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12, 0, 0);
  return Utilities.formatDate(dt, CONFIG.TIMEZONE, 'EEEE, d MMM yyyy');
}

function formatTimeIST_(isoStr) {
  if (!isoStr) return '--';
  var dt = new Date(isoStr);
  if (isNaN(dt.getTime())) return '--';
  return Utilities.formatDate(dt, CONFIG.TIMEZONE, 'h:mm a');
}

function formatDuration_(totalSeconds) {
  var safe = Math.max(0, Math.round(Number(totalSeconds) || 0));
  if (safe === 0) return '0 mins';
  if (safe < 60) return safe + (safe === 1 ? ' sec' : ' secs');
  var hours = Math.floor(safe / 3600);
  var mins = Math.floor((safe % 3600) / 60);
  var secs = safe % 60;
  if (hours > 0) return mins > 0 ? hours + 'h ' + mins + 'm' : hours + 'h';
  if (mins < 5 && secs >= 15) return mins + 'm ' + secs + 's';
  return mins + (mins === 1 ? ' min' : ' mins');
}

function escapeHtml_(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function emptySubject_(subj) {
  return {
    subject: subj,
    activeSeconds: 0,
    questionsSolved: 0,
    questionsCorrect: 0,
    quizzesCompleted: 0,
    testsCompleted: 0,
    lessonsCompleted: 0,
    topicsTouched: [],
  };
}

function emptyRecord_(dateKey) {
  return {
    date: dateKey,
    totalActiveSeconds: 0,
    totalQuestionsSolved: 0,
    totalQuestionsCorrect: 0,
    subjects: {
      MATH: emptySubject_('MATH'),
      SCIENCE: emptySubject_('SCIENCE'),
      ENGLISH: emptySubject_('ENGLISH'),
      GENERAL: emptySubject_('GENERAL'),
    },
    events: [],
    streakDays: 0,
  };
}

function mergeRecords_(existing, incoming) {
  if (!existing) return incoming;
  var keys = ['MATH', 'SCIENCE', 'ENGLISH', 'GENERAL'];
  var mergedSubjects = {};
  var sumSec = 0;
  var sumQ = 0;
  var sumC = 0;

  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    var a = (existing.subjects && existing.subjects[k]) || emptySubject_(k);
    var b = (incoming.subjects && incoming.subjects[k]) || emptySubject_(k);
    var topicSet = {};
    var topics = [];
    var combined = (a.topicsTouched || []).concat(b.topicsTouched || []);
    for (var t = 0; t < combined.length; t++) {
      if (!topicSet[combined[t]]) {
        topicSet[combined[t]] = true;
        topics.push(combined[t]);
      }
    }
    mergedSubjects[k] = {
      subject: k,
      activeSeconds: Math.max(a.activeSeconds || 0, b.activeSeconds || 0),
      questionsSolved: Math.max(a.questionsSolved || 0, b.questionsSolved || 0),
      questionsCorrect: Math.max(a.questionsCorrect || 0, b.questionsCorrect || 0),
      quizzesCompleted: Math.max(a.quizzesCompleted || 0, b.quizzesCompleted || 0),
      testsCompleted: Math.max(a.testsCompleted || 0, b.testsCompleted || 0),
      lessonsCompleted: Math.max(a.lessonsCompleted || 0, b.lessonsCompleted || 0),
      topicsTouched: topics.slice(0, 20),
    };
    sumSec += mergedSubjects[k].activeSeconds;
    sumQ += mergedSubjects[k].questionsSolved;
    sumC += mergedSubjects[k].questionsCorrect;
  }

  var evMap = {};
  var allEvents = (existing.events || []).concat(incoming.events || []);
  var mergedEvents = [];
  for (var e = 0; e < allEvents.length; e++) {
    if (allEvents[e] && allEvents[e].id && !evMap[allEvents[e].id]) {
      evMap[allEvents[e].id] = true;
      mergedEvents.push(allEvents[e]);
    }
  }
  mergedEvents.sort(function (x, y) {
    return String(y.timestamp || '').localeCompare(String(x.timestamp || ''));
  });

  return {
    date: incoming.date,
    firstActiveAt: existing.firstActiveAt || incoming.firstActiveAt,
    lastActiveAt: incoming.lastActiveAt || existing.lastActiveAt,
    totalActiveSeconds: Math.max(existing.totalActiveSeconds || 0, incoming.totalActiveSeconds || 0, sumSec),
    totalQuestionsSolved: Math.max(existing.totalQuestionsSolved || 0, incoming.totalQuestionsSolved || 0, sumQ),
    totalQuestionsCorrect: Math.max(existing.totalQuestionsCorrect || 0, incoming.totalQuestionsCorrect || 0, sumC),
    subjects: mergedSubjects,
    events: mergedEvents.slice(0, 50),
    streakDays: Math.max(existing.streakDays || 0, incoming.streakDays || 0),
  };
}

function pruneOldRecords_(props, keepDays) {
  var cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - keepDays);
  var cutoffKey = getISTDateKey_(cutoff);
  var allKeys = props.getKeys();
  for (var i = 0; i < allKeys.length; i++) {
    var key = allKeys[i];
    if (key.indexOf('daily:') === 0 || key.indexOf('sent:') === 0) {
      var datePart = key.split(':')[1];
      if (datePart && datePart < cutoffKey) {
        props.deleteProperty(key);
      }
    }
  }
}

function buildSampleRecord_(dateKey) {
  var rec = emptyRecord_(dateKey);
  rec.firstActiveAt = dateKey + 'T13:45:00.000Z';
  rec.lastActiveAt = dateKey + 'T14:35:00.000Z';
  rec.totalActiveSeconds = 45 * 60;
  rec.totalQuestionsSolved = 18;
  rec.totalQuestionsCorrect = 15;
  rec.subjects.MATH = {
    subject: 'MATH',
    activeSeconds: 20 * 60,
    questionsSolved: 8,
    questionsCorrect: 7,
    quizzesCompleted: 1,
    testsCompleted: 0,
    lessonsCompleted: 1,
    topicsTouched: ['1.1 Integers, Factors & Multiples', '1.2 Prime Factorisation'],
  };
  rec.subjects.SCIENCE = {
    subject: 'SCIENCE',
    activeSeconds: 15 * 60,
    questionsSolved: 6,
    questionsCorrect: 5,
    quizzesCompleted: 1,
    testsCompleted: 0,
    lessonsCompleted: 1,
    topicsTouched: ['1.1 Plant & Animal Cells'],
  };
  rec.subjects.ENGLISH = {
    subject: 'ENGLISH',
    activeSeconds: 10 * 60,
    questionsSolved: 4,
    questionsCorrect: 3,
    quizzesCompleted: 0,
    testsCompleted: 0,
    lessonsCompleted: 1,
    topicsTouched: ['Sentence Structure & Clauses'],
  };
  rec.events = [
    { id: 's3', timestamp: dateKey + 'T14:33:00.000Z', timeLabel: '8:03 PM', subject: 'ENGLISH', type: 'ENGLISH_CHECK', title: 'Sentence Structure & Clauses', questionsSolved: 4, questionsCorrect: 3, scoreLabel: '3/4 (75%)' },
    { id: 's2', timestamp: dateKey + 'T14:19:00.000Z', timeLabel: '7:49 PM', subject: 'SCIENCE', type: 'QUIZ', title: '1.1 Plant & Animal Cells', questionsSolved: 6, questionsCorrect: 5, scoreLabel: '5/6 (83%)' },
    { id: 's1', timestamp: dateKey + 'T14:02:00.000Z', timeLabel: '7:32 PM', subject: 'MATH', type: 'QUIZ', title: '1.1 Integers, Factors & Multiples', questionsSolved: 4, questionsCorrect: 4, scoreLabel: '4/4 (100%)' },
  ];
  return rec;
}

function buildSubject_(rec, isSample) {
  var dateStr = formatReadableDate_(rec.date);
  var prefix = isSample ? '[Sample] ' : '';
  if (!rec.totalActiveSeconds && !rec.totalQuestionsSolved) {
    return prefix + CONFIG.STUDENT_NAME + "'s Daily Study Report — No Study Logged (" + dateStr + ')';
  }
  return (
    prefix +
    CONFIG.STUDENT_NAME +
    "'s Daily Study Report — " +
    formatDuration_(rec.totalActiveSeconds) +
    ', ' +
    rec.totalQuestionsSolved +
    ' Qs Solved (' +
    dateStr +
    ')'
  );
}

function buildPlainText_(rec, streak, isSample) {
  var readableDate = formatReadableDate_(rec.date);
  var acc = rec.totalQuestionsSolved > 0 ? Math.round((rec.totalQuestionsCorrect / rec.totalQuestionsSolved) * 100) : 0;
  var lines = [
    CONFIG.STUDENT_NAME.toUpperCase() + "'S DAILY STUDY REPORT" + (isSample ? ' (SAMPLE)' : ''),
    'Date: ' + readableDate,
    'App Usage: ' + formatDuration_(rec.totalActiveSeconds),
    'Questions Solved: ' + rec.totalQuestionsSolved + ' (' + rec.totalQuestionsCorrect + ' correct, ' + acc + '%)',
    'Streak: ' + streak + ' day(s)',
    '',
    'Subject Breakdown:',
  ];
  var subjs = ['MATH', 'SCIENCE', 'ENGLISH'];
  for (var i = 0; i < subjs.length; i++) {
    var s = (rec.subjects && rec.subjects[subjs[i]]) || emptySubject_(subjs[i]);
    lines.push('- ' + SUBJECT_META[subjs[i]].label + ': ' + formatDuration_(s.activeSeconds) + ' | ' + s.questionsSolved + ' Qs');
  }
  lines.push('', '— Study Pilot Automated 11:00 PM IST Report');
  return lines.join('\n');
}

function buildHtmlEmail_(rec, streak, recipients, isSample) {
  var readableDate = formatReadableDate_(rec.date);
  var hasActivity = rec.totalActiveSeconds > 0 || rec.totalQuestionsSolved > 0 || (rec.events && rec.events.length > 0);
  var accuracy = rec.totalQuestionsSolved > 0 ? Math.round((rec.totalQuestionsCorrect / rec.totalQuestionsSolved) * 100) : 0;
  var academic = ['MATH', 'SCIENCE', 'ENGLISH'];
  var studied = [];
  var notStudied = [];

  for (var i = 0; i < academic.length; i++) {
    var k = academic[i];
    var st = (rec.subjects && rec.subjects[k]) || emptySubject_(k);
    if (st.activeSeconds > 0 || st.questionsSolved > 0 || (st.topicsTouched && st.topicsTouched.length > 0)) {
      studied.push(k);
    } else {
      notStudied.push(k);
    }
  }

  var accBadge =
    rec.totalQuestionsSolved === 0
      ? { label: 'Reading Day', bg: '#f1f5f9', fg: '#475569' }
      : accuracy >= 85
      ? { label: 'Excellent', bg: '#dcfce7', fg: '#166534' }
      : accuracy >= 65
      ? { label: 'Good Progress', bg: '#dbeafe', fg: '#1e40af' }
      : { label: 'Needs Review', bg: '#fef3c7', fg: '#92400e' };

  var subjectCards = '';
  for (var j = 0; j < academic.length; j++) {
    var sk = academic[j];
    var s = (rec.subjects && rec.subjects[sk]) || emptySubject_(sk);
    var m = SUBJECT_META[sk];
    var active = s.activeSeconds > 0 || s.questionsSolved > 0 || (s.topicsTouched && s.topicsTouched.length > 0);
    var pct = rec.totalActiveSeconds > 0 ? Math.min(100, Math.round((s.activeSeconds / rec.totalActiveSeconds) * 100)) : 0;
    var sAcc = s.questionsSolved > 0 ? Math.round((s.questionsCorrect / s.questionsSolved) * 100) : null;
    var topicsHtml = '';
    if (s.topicsTouched && s.topicsTouched.length > 0) {
      topicsHtml = '<div style="margin-top:10px;">';
      for (var t = 0; t < Math.min(6, s.topicsTouched.length); t++) {
        topicsHtml +=
          '<span style="display:inline-block;margin:0 6px 6px 0;padding:4px 10px;border-radius:999px;background:#ffffff;border:1px solid ' +
          m.border +
          ';color:#334155;font-size:11px;font-weight:600;">' +
          escapeHtml_(s.topicsTouched[t]) +
          '</span>';
      }
      topicsHtml += '</div>';
    } else {
      topicsHtml =
        '<div style="margin-top:8px;font-size:12px;color:#64748b;">' +
        (active ? 'General subject practice' : 'Not practiced today') +
        '</div>';
    }

    subjectCards +=
      '<tr><td style="padding:0 0 12px 0;">' +
      '<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:' +
      (active ? m.softBg : '#f8fafc') +
      ';border:1px solid ' +
      (active ? m.border : '#e2e8f0') +
      ';border-radius:14px;"><tr><td style="padding:14px 16px;">' +
      '<table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr>' +
      '<td style="font-size:14px;font-weight:800;color:' + (active ? m.text : '#64748b') + ';">' + m.emoji + ' ' + m.label + '</td>' +
      '<td align="right" style="font-size:12px;font-weight:700;color:#0f172a;"><span style="color:' + (active ? m.accent : '#94a3b8') + ';">' +
      escapeHtml_(formatDuration_(s.activeSeconds)) +
      '</span><span style="color:#cbd5e1;padding:0 6px;">|</span><span>' +
      s.questionsSolved + ' Qs' + (sAcc !== null ? ' (' + s.questionsCorrect + '/' + s.questionsSolved + ' • ' + sAcc + '%)' : '') +
      '</span></td></tr></table>' +
      '<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:10px;background:#ffffff;border-radius:999px;overflow:hidden;border:1px solid #e2e8f0;"><tr>' +
      '<td style="height:7px;width:' + Math.max(active ? 6 : 0, pct) + '%;background:' + m.accent + ';font-size:0;line-height:0;">&nbsp;</td>' +
      '<td style="height:7px;font-size:0;line-height:0;">&nbsp;</td></tr></table>' +
      topicsHtml +
      '</td></tr></table></td></tr>';
  }

  var eventsHtml = '';
  if (rec.events && rec.events.length > 0) {
    var rows = '';
    var list = rec.events.slice().reverse().slice(-10);
    for (var e = 0; e < list.length; e++) {
      var ev = list[e];
      var em = SUBJECT_META[ev.subject] || SUBJECT_META.GENERAL;
      rows +=
        '<tr style="background:' + (e % 2 === 0 ? '#ffffff' : '#f8fafc') + ';">' +
        '<td style="padding:11px 14px;border-bottom:1px solid #f1f5f9;font-size:12px;color:#64748b;white-space:nowrap;width:72px;">' +
        escapeHtml_(ev.timeLabel) + '</td>' +
        '<td style="padding:11px 8px;border-bottom:1px solid #f1f5f9;">' +
        '<span style="display:inline-block;padding:2px 8px;border-radius:6px;background:' + em.softBg + ';color:' + em.text + ';font-size:10px;font-weight:800;text-transform:uppercase;">' +
        em.label + '</span><div style="font-size:13px;font-weight:700;color:#0f172a;margin-top:3px;">' + escapeHtml_(ev.title) + '</div></td>' +
        '<td align="right" style="padding:11px 14px;border-bottom:1px solid #f1f5f9;white-space:nowrap;">' +
        (ev.scoreLabel
          ? '<span style="display:inline-block;padding:4px 10px;border-radius:999px;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;font-size:11px;font-weight:800;">' + escapeHtml_(ev.scoreLabel) + '</span>'
          : '<span style="font-size:11px;color:#64748b;">Completed</span>') +
        '</td></tr>';
    }
    eventsHtml =
      '<tr><td style="padding:20px 28px 8px 28px;">' +
      '<div style="font-size:12px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#64748b;margin-bottom:12px;">Completed Activities (' + rec.events.length + ')</div>' +
      '<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;">' +
      rows + '</table></td></tr>';
  }

  var insightBg = hasActivity ? '#f0f9ff' : '#fffbeb';
  var insightBorder = hasActivity ? '#bae6fd' : '#fde68a';
  var insightText = hasActivity ? '#0c4a6e' : '#92400e';
  var insightTitle = hasActivity ? 'Daily Parent Takeaway' : 'Attention: No Study Logged Today';
  var insightBody = hasActivity
    ? CONFIG.STUDENT_NAME +
      ' spent ' + formatDuration_(rec.totalActiveSeconds) + ' actively studying today and solved ' +
      rec.totalQuestionsSolved + ' question' + (rec.totalQuestionsSolved === 1 ? '' : 's') +
      (rec.totalQuestionsSolved > 0 ? ' with ' + accuracy + '% accuracy.' : '.') +
      (notStudied.length > 0
        ? ' Tomorrow is a good day to practice ' +
          notStudied.map(function (x) { return SUBJECT_META[x].label; }).join(' & ') + '.'
        : ' Great balance across all 3 subjects today!')
    : CONFIG.STUDENT_NAME + ' did not log any study session on Study Pilot today. A quick 15–20 minute revision session tomorrow will keep his Stage 7 concepts sharp.';

  var timeWindow =
    rec.firstActiveAt && rec.lastActiveAt
      ? ' &nbsp;•&nbsp; 🕐 ' + escapeHtml_(formatTimeIST_(rec.firstActiveAt)) + ' – ' + escapeHtml_(formatTimeIST_(rec.lastActiveAt))
      : '';

  return (
    '<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>' +
    '<body style="margin:0;padding:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">' +
    '<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f1f5f9;padding:24px 12px;"><tr><td align="center">' +
    '<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:620px;background:#ffffff;border-radius:24px;overflow:hidden;border:1px solid #e2e8f0;">' +
    '<tr><td style="background:linear-gradient(135deg,#0b2149 0%,#14387d 55%,#1865f2 100%);background-color:#0b2149;padding:28px 28px 24px 28px;color:#ffffff;">' +
    '<table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr>' +
    '<td><span style="display:inline-block;padding:4px 11px;border-radius:999px;background:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.22);font-size:10px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#bfdbfe;">Study Pilot · Cambridge Stage 7' + (isSample ? ' · Sample' : '') + '</span></td>' +
    '<td align="right"><span style="display:inline-block;padding:4px 10px;border-radius:999px;background:' + (hasActivity ? '#10b981' : '#f59e0b') + ';color:#052e16;font-size:10px;font-weight:900;text-transform:uppercase;">' + (hasActivity ? 'Active Day' : 'No Activity') + '</span></td>' +
    '</tr></table>' +
    '<h1 style="margin:14px 0 4px 0;font-size:24px;font-weight:900;color:#ffffff;">' + escapeHtml_(CONFIG.STUDENT_NAME) + "'s Daily Study Report</h1>" +
    '<p style="margin:0;font-size:13px;color:#dbeafe;">📅 ' + escapeHtml_(readableDate) + timeWindow + '</p></td></tr>' +
    '<tr><td style="padding:24px 28px 8px 28px;"><table width="100%" cellpadding="0" cellspacing="0" role="presentation">' +
    '<tr><td width="48%" style="padding:14px 16px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:16px;"><div style="font-size:10px;font-weight:800;text-transform:uppercase;color:#1d4ed8;">⏱️ Total App Time</div><div style="font-size:24px;font-weight:900;color:#0f172a;margin-top:6px;">' + escapeHtml_(formatDuration_(rec.totalActiveSeconds)) + '</div><div style="font-size:11px;color:#475569;margin-top:4px;">Active focused study</div></td>' +
    '<td width="4%">&nbsp;</td>' +
    '<td width="48%" style="padding:14px 16px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:16px;"><div style="font-size:10px;font-weight:800;text-transform:uppercase;color:#047857;">✅ Questions Solved</div><div style="font-size:24px;font-weight:900;color:#0f172a;margin-top:6px;">' + rec.totalQuestionsSolved + '</div><div style="font-size:11px;color:#065f46;margin-top:4px;font-weight:600;">' + rec.totalQuestionsCorrect + ' answered correctly</div></td></tr>' +
    '<tr><td colspan="3" style="height:12px;">&nbsp;</td></tr>' +
    '<tr><td width="48%" style="padding:14px 16px;background:#f5f3ff;border:1px solid #ddd6fe;border-radius:16px;"><div style="font-size:10px;font-weight:800;text-transform:uppercase;color:#6d28d9;">🎯 Accuracy Rate</div><div style="font-size:24px;font-weight:900;color:#0f172a;margin-top:6px;">' + (rec.totalQuestionsSolved > 0 ? accuracy + '%' : '--') + '</div><div style="margin-top:5px;"><span style="display:inline-block;padding:2px 8px;border-radius:999px;background:' + accBadge.bg + ';color:' + accBadge.fg + ';font-size:10px;font-weight:800;">' + accBadge.label + '</span></div></td>' +
    '<td width="4%">&nbsp;</td>' +
    '<td width="48%" style="padding:14px 16px;background:#fffbeb;border:1px solid #fde68a;border-radius:16px;"><div style="font-size:10px;font-weight:800;text-transform:uppercase;color:#b45309;">🔥 Study Streak</div><div style="font-size:24px;font-weight:900;color:#0f172a;margin-top:6px;">' + streak + (streak === 1 ? ' Day' : ' Days') + '</div><div style="font-size:11px;color:#92400e;margin-top:4px;">' + studied.length + ' of 3 subjects touched</div></td></tr>' +
    '</table></td></tr>' +
    '<tr><td style="padding:18px 28px 4px 28px;"><div style="font-size:12px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#64748b;margin-bottom:12px;">Subject-wise Breakdown</div><table width="100%" cellpadding="0" cellspacing="0" role="presentation">' + subjectCards + '</table></td></tr>' +
    eventsHtml +
    '<tr><td style="padding:18px 28px 24px 28px;"><table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:' + insightBg + ';border:1px solid ' + insightBorder + ';border-radius:14px;"><tr><td style="padding:14px 16px;"><div style="font-size:12px;font-weight:800;color:' + insightText + ';margin-bottom:4px;">💡 ' + escapeHtml_(insightTitle) + '</div><div style="font-size:13px;line-height:1.55;color:#1e293b;">' + escapeHtml_(insightBody) + '</div></td></tr></table></td></tr>' +
    '<tr><td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:18px 28px;text-align:center;"><div style="font-size:12px;font-weight:800;color:#0b2149;">Study Pilot · Swastik\'s Daily Learning Tracker</div><div style="font-size:11px;color:#64748b;margin-top:4px;">Automated daily report scheduled for 11:00 PM IST<br>Delivered to: ' + escapeHtml_(recipients.join(', ')) + '</div></td></tr>' +
    '</table></td></tr></table></body></html>'
  );
}
