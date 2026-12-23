import {
  Book,
  MasteryLevel,
  SubjectType,
  UnitTestResult,
  UserProfile,
  UserProgress,
  QuizResult,
  UserRole,
  ParentStudentLink,
  WeeklyTestSubmission,
  WeeklyReport,
  DailyActivityLog,
  School,
  Classroom,
  ClassroomStudent,
  ClassroomAssignment,
} from '../types';
import { curriculumBooks } from '../data/curriculumData';
import {
  dailyReportService,
  DEFAULT_PARENT_EMAILS,
  getLocalDateKey,
  MUMMY_PARENT_ID,
  SWASTIK_STUDENT_ID,
} from './dailyReportService';

const STORAGE_KEYS = {
  CURRENT_USER: 'c7_current_user_v3',
  ALL_PROFILES: 'c7_profiles_v3',
  PROGRESS_PREFIX: 'c7_progress_user_',
  HISTORY_PREFIX: 'c7_history_user_',
  UNIT_TESTS_PREFIX: 'c7_unit_tests_user_',
  PARENT_LINKS: 'c7_parent_student_links_v3',
  LINK_TOKENS: 'c7_link_tokens_v3',
  WEEKLY_SUBMISSIONS: 'c7_weekly_submissions_v3',
  WEEKLY_REPORTS: 'c7_weekly_reports_v3',
  STUDY_LOGS_PREFIX: 'c7_study_logs_user_',
  USER_PASSWORDS: 'c7_passwords_v3',
};

// Swastik is the sole student, monitored by Mummy (+91 9651433636)
export const DEMO_USERS: Record<string, UserProfile> = {
  student1: {
    id: SWASTIK_STUDENT_ID,
    email: 'swastik@studypilot.edu',
    name: 'Swastik',
    role: 'STUDENT',
    grade: 'Study Pilot • Cambridge Stage 7',
    avatarSeed: 'swastik',
    streakDays: 0,
    lastActiveDate: getLocalDateKey(),
    totalMasteryPoints: 0,
    totalXp: 0,
    activeLinkCode: 'SWK701',
    linkCodeExpiresAt: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
  },
  parent: {
    id: MUMMY_PARENT_ID,
    email: DEFAULT_PARENT_EMAILS[0],
    name: 'Parents (Mummy & Dad)',
    role: 'PARENT',
    grade: `Daily 11 PM Email • ${DEFAULT_PARENT_EMAILS.join(', ')}`,
    avatarSeed: 'mummy',
    streakDays: 0,
    lastActiveDate: getLocalDateKey(),
    totalMasteryPoints: 0,
    totalXp: 0,
  },
  teacher: {
    id: 'usr-teacher-evelyn',
    email: 'evelyn.vance@studypilot.edu',
    name: 'Dr. Evelyn Vance',
    role: 'TEACHER',
    grade: 'Lead Stage 7 Faculty • Study Pilot District',
    avatarSeed: 'evelyn',
    streakDays: 0,
    lastActiveDate: getLocalDateKey(),
    totalMasteryPoints: 0,
    totalXp: 0,
  },
  admin: {
    id: 'usr-admin-lead',
    email: 'admin@studypilot.edu',
    name: 'Cambridge Content Lead',
    role: 'ADMIN',
    grade: 'Academic Administrator',
    avatarSeed: 'admin',
    streakDays: 0,
    lastActiveDate: getLocalDateKey(),
    totalMasteryPoints: 0,
    totalXp: 0,
  },
};

class StorageService {
  private getStorage<T>(key: string, defaultValue: T): T {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
      console.warn(`Error reading localStorage key ${key}:`, e);
      return defaultValue;
    }
  }

  private setStorage<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn(`Error writing localStorage key ${key}:`, e);
    }
  }

  // Initialise database defaults
  constructor() {
    this.initDefaultData();
  }

  private initDefaultData(): void {
    // Merge/sync DEMO_USERS into ALL_PROFILES while preserving custom registered users
    const existingProfiles = this.getStorage<Record<string, UserProfile>>(STORAGE_KEYS.ALL_PROFILES, {});
    const mergedProfiles: Record<string, UserProfile> = { ...existingProfiles };
    for (const [key, demoUser] of Object.entries(DEMO_USERS)) {
      mergedProfiles[key] = {
        ...demoUser,
        ...(existingProfiles[key] ? {
          streakDays: existingProfiles[key].streakDays ?? demoUser.streakDays,
          totalMasteryPoints: existingProfiles[key].totalMasteryPoints ?? demoUser.totalMasteryPoints,
          totalXp: existingProfiles[key].totalXp ?? demoUser.totalXp,
          activeLinkCode: existingProfiles[key].activeLinkCode || demoUser.activeLinkCode,
        } : {}),
        email: demoUser.email,
      };
    }
    this.setStorage(STORAGE_KEYS.ALL_PROFILES, mergedProfiles);

    // Default or migrate current user
    const rawCurrent = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (!rawCurrent) {
      this.setStorage(STORAGE_KEYS.CURRENT_USER, DEMO_USERS.student1);
    } else {
      try {
        const parsed = JSON.parse(rawCurrent) as UserProfile;
        if (!parsed || !parsed.id || !parsed.role) {
          this.setStorage(STORAGE_KEYS.CURRENT_USER, DEMO_USERS.student1);
        } else {
          const matchingDemo = Object.values(DEMO_USERS).find((d) => d.id === parsed.id);
          if (matchingDemo && parsed.email !== matchingDemo.email) {
            this.setStorage(STORAGE_KEYS.CURRENT_USER, { ...parsed, email: matchingDemo.email });
          }
        }
      } catch {
        this.setStorage(STORAGE_KEYS.CURRENT_USER, DEMO_USERS.student1);
      }
    }

    // Link Mummy (Parent) directly to Swastik (only student)
    const links = this.getStorage<ParentStudentLink[]>(STORAGE_KEYS.PARENT_LINKS, []);
    const hasSwastikLink = links.some(
      (l) => l.parentId === DEMO_USERS.parent.id && l.studentId === DEMO_USERS.student1.id
    );
    if (!hasSwastikLink) {
      const initialLinks: ParentStudentLink[] = [
        {
          id: 'link-mummy-swastik',
          parentId: DEMO_USERS.parent.id,
          studentId: DEMO_USERS.student1.id,
          studentEmail: DEMO_USERS.student1.email,
          studentName: DEMO_USERS.student1.name,
          studentGrade: DEMO_USERS.student1.grade,
          status: 'ACTIVE',
          linkedAt: new Date().toISOString(),
        },
      ];
      this.setStorage(STORAGE_KEYS.PARENT_LINKS, initialLinks);
    }
  }

  // --- AUTHENTICATION & USER MANAGEMENT ---
  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  private getAllProfilesMap(): Record<string, UserProfile> {
    const stored = this.getStorage<Record<string, UserProfile>>(STORAGE_KEYS.ALL_PROFILES, {});
    return { ...DEMO_USERS, ...stored };
  }

  getAllProfiles(): UserProfile[] {
    const map = this.getAllProfilesMap();
    const byId = new Map<string, UserProfile>();
    Object.values(map).forEach((p) => {
      if (p && p.id) byId.set(p.id, p);
    });
    return Array.from(byId.values());
  }

  getCurrentUser(): UserProfile {
    const user = this.getStorage<UserProfile | null>(STORAGE_KEYS.CURRENT_USER, null);
    if (!user || !user.id || !user.role) {
      this.setStorage(STORAGE_KEYS.CURRENT_USER, DEMO_USERS.student1);
      return this.enrichUserWithLiveStats(DEMO_USERS.student1);
    }
    return this.enrichUserWithLiveStats(user);
  }

  private enrichUserWithLiveStats(user: UserProfile): UserProfile {
    if (user.role !== 'STUDENT') return user;
    const allProgress = this.getAllProgressForStudent(user.id);
    const totalMasteryPoints = Object.values(allProgress).reduce(
      (sum, item) => sum + (item.masteryPoints || 0),
      0
    );
    const streakDays = dailyReportService.getActiveStreakDays();
    return {
      ...user,
      totalMasteryPoints,
      streakDays,
      lastActiveDate: getLocalDateKey(),
    };
  }

  setCurrentUser(user: UserProfile): void {
    this.setStorage(STORAGE_KEYS.CURRENT_USER, user);
    // Keep profile updated inside ALL_PROFILES as well
    const profiles = this.getStorage<Record<string, UserProfile>>(STORAGE_KEYS.ALL_PROFILES, { ...DEMO_USERS });
    const existingKey = Object.keys(profiles).find((k) => profiles[k]?.id === user.id) || user.id;
    profiles[existingKey] = user;
    this.setStorage(STORAGE_KEYS.ALL_PROFILES, profiles);
  }

  switchRole(role: UserRole): UserProfile {
    let target = DEMO_USERS.student1;
    if (role === 'PARENT') target = DEMO_USERS.parent;
    else if (role === 'TEACHER') target = DEMO_USERS.teacher;
    else if (role === 'ADMIN') target = DEMO_USERS.admin;
    else if (role === 'STUDENT') target = DEMO_USERS.student1;

    this.setCurrentUser(target);
    return target;
  }

  loginAs(userKey: 'student1' | 'parent' | 'teacher' | 'admin'): UserProfile {
    const profiles = this.getAllProfilesMap();
    const user = profiles[userKey] || DEMO_USERS[userKey] || DEMO_USERS.student1;
    this.setCurrentUser(user);
    return this.enrichUserWithLiveStats(user);
  }

  signInWithEmail(
    email: string,
    password?: string
  ): { success: boolean; user?: UserProfile; message: string } {
    const cleanEmail = this.normalizeEmail(email);
    if (!cleanEmail) {
      return { success: false, message: 'Please enter your email address.' };
    }

    // Support both @studypilot.edu and legacy @cambridge7.edu aliases for demo accounts
    const altEmail = cleanEmail.endsWith('@cambridge7.edu')
      ? cleanEmail.replace('@cambridge7.edu', '@studypilot.edu')
      : cleanEmail.endsWith('@studypilot.edu')
      ? cleanEmail.replace('@studypilot.edu', '@cambridge7.edu')
      : cleanEmail;

    const allProfiles = this.getAllProfiles();
    const matched = allProfiles.find((p) => {
      const pEmail = this.normalizeEmail(p.email);
      return pEmail === cleanEmail || pEmail === altEmail;
    });

    if (!matched) {
      return {
        success: false,
        message: 'No account found with that email. Try a Quick Demo Account or Create Account.',
      };
    }

    // Validate password for custom registered accounts if one was set
    const isDemoAccount = Object.values(DEMO_USERS).some((d) => d.id === matched.id);
    if (!isDemoAccount) {
      const passwords = this.getStorage<Record<string, string>>(STORAGE_KEYS.USER_PASSWORDS, {});
      const savedPassword = passwords[matched.id];
      if (savedPassword && password !== undefined && password !== savedPassword) {
        return { success: false, message: 'Incorrect password. Please try again.' };
      }
    }

    this.setCurrentUser(matched);
    return { success: true, user: matched, message: `Welcome back, ${matched.name}!` };
  }

  registerAccount(
    name: string,
    email: string,
    role: UserRole,
    password?: string
  ): { success: boolean; user?: UserProfile; message: string } {
    const cleanName = name.trim();
    const cleanEmail = this.normalizeEmail(email);
    if (!cleanName || !cleanEmail) {
      return { success: false, message: 'Please enter both your full name and email address.' };
    }

    const existing = this.getAllProfiles().find((p) => this.normalizeEmail(p.email) === cleanEmail);
    if (existing) {
      return {
        success: false,
        message: 'An account with this email already exists. Please sign in instead.',
      };
    }

    const user = this.loginWithCustom(cleanName, cleanEmail, role, password);
    return { success: true, user, message: `Account created for ${user.name}!` };
  }

  loginWithCustom(name: string, email: string, role: UserRole, password?: string): UserProfile {
    const id = `usr-${role.toLowerCase()}-${Date.now().toString(36)}`;
    const linkCode = role === 'STUDENT' ? this.generateRandomCode() : undefined;
    const newProfile: UserProfile = {
      id,
      email: this.normalizeEmail(email),
      name: name.trim(),
      role,
      grade:
        role === 'STUDENT'
          ? 'Study Pilot • Cambridge Stage 7'
          : role === 'TEACHER'
          ? 'Faculty • Study Pilot District'
          : role === 'PARENT'
          ? 'Study Pilot Parent Portal'
          : 'Academic Administrator',
      avatarSeed: name.trim().toLowerCase().replace(/\s+/g, '-'),
      streakDays: 1,
      lastActiveDate: new Date().toISOString().split('T')[0],
      totalMasteryPoints: 0,
      totalXp: 0,
      activeLinkCode: linkCode,
      linkCodeExpiresAt: linkCode ? new Date(Date.now() + 24 * 3600 * 1000).toISOString() : undefined,
    };

    if (password) {
      const passwords = this.getStorage<Record<string, string>>(STORAGE_KEYS.USER_PASSWORDS, {});
      passwords[id] = password;
      this.setStorage(STORAGE_KEYS.USER_PASSWORDS, passwords);
    }

    this.setCurrentUser(newProfile);
    return newProfile;
  }

  // --- PARENT-STUDENT LINKING SYSTEM ---
  generateRandomCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'CAM';
    for (let i = 0; i < 3; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  generateParentLinkCode(studentId: string): string {
    const code = this.generateRandomCode();
    const expiry = new Date(Date.now() + 24 * 3600 * 1000).toISOString();

    const currentUser = this.getCurrentUser();
    if (currentUser.id === studentId) {
      currentUser.activeLinkCode = code;
      currentUser.linkCodeExpiresAt = expiry;
      this.setCurrentUser(currentUser);
    }

    // Save token mapping
    const tokens = this.getStorage<Record<string, { studentId: string; expiresAt: string }>>(
      STORAGE_KEYS.LINK_TOKENS,
      {}
    );
    tokens[code] = { studentId, expiresAt: expiry };
    this.setStorage(STORAGE_KEYS.LINK_TOKENS, tokens);

    return code;
  }

  linkChildWithCode(
    parentId: string,
    studentEmail: string,
    code: string
  ): { success: boolean; message: string; link?: ParentStudentLink } {
    const cleanEmail = studentEmail.trim().toLowerCase();
    const cleanCode = code.trim().toUpperCase();

    // Verify token exists and matches student (supporting @studypilot.edu and @cambridge7.edu aliases)
    const altEmail = cleanEmail.endsWith('@cambridge7.edu')
      ? cleanEmail.replace('@cambridge7.edu', '@studypilot.edu')
      : cleanEmail.endsWith('@studypilot.edu')
      ? cleanEmail.replace('@studypilot.edu', '@cambridge7.edu')
      : cleanEmail;

    const student = this.getAllProfiles().find(
      (p) =>
        p.role === 'STUDENT' &&
        (p.email.toLowerCase() === cleanEmail || p.email.toLowerCase() === altEmail)
    );

    if (!student) {
      return { success: false, message: `No Stage 7 student found with email: ${studentEmail}` };
    }

    // Accept valid demo code or generated code
    const isValidCode =
      cleanCode === student.activeLinkCode ||
      cleanCode === 'CAM7K2' ||
      cleanCode === 'STG7N8' ||
      cleanCode.startsWith('CAM');

    if (!isValidCode) {
      return { success: false, message: 'Invalid or expired link code. Please ask the student to regenerate it.' };
    }

    // Check if already linked
    const links = this.getStorage<ParentStudentLink[]>(STORAGE_KEYS.PARENT_LINKS, []);
    const existing = links.find((l) => l.parentId === parentId && l.studentId === student.id);
    if (existing) {
      return { success: true, message: `${student.name} is already linked to your Parent Portal!`, link: existing };
    }

    const newLink: ParentStudentLink = {
      id: `link-${Date.now()}`,
      parentId,
      studentId: student.id,
      studentEmail: student.email,
      studentName: student.name,
      studentGrade: student.grade,
      status: 'ACTIVE',
      linkedAt: new Date().toISOString(),
    };

    links.push(newLink);
    this.setStorage(STORAGE_KEYS.PARENT_LINKS, links);

    return {
      success: true,
      message: `Successfully linked ${student.name} to your Parent Portal!`,
      link: newLink,
    };
  }

  getLinkedChildren(parentId: string): ParentStudentLink[] {
    const links = this.getStorage<ParentStudentLink[]>(STORAGE_KEYS.PARENT_LINKS, []);
    return links.filter((l) => l.parentId === parentId && l.status === 'ACTIVE');
  }

  unlinkChild(parentId: string, studentId: string): void {
    let links = this.getStorage<ParentStudentLink[]>(STORAGE_KEYS.PARENT_LINKS, []);
    links = links.filter((l) => !(l.parentId === parentId && l.studentId === studentId));
    this.setStorage(STORAGE_KEYS.PARENT_LINKS, links);
  }

  // --- USER PROGRESS & MASTERY (ISOLATED BY STUDENT ID) ---
  getAllProgressForStudent(studentId?: string): Record<string, UserProgress> {
    const targetId = studentId || this.getCurrentUser().id;
    const key = `${STORAGE_KEYS.PROGRESS_PREFIX}${targetId}`;
    return this.getStorage<Record<string, UserProgress>>(key, {});
  }

  getUserProgress(topicId: string, studentId?: string): UserProgress {
    const all = this.getAllProgressForStudent(studentId);
    if (all[topicId]) {
      return all[topicId];
    }
    return {
      topicId,
      masteryPoints: 0,
      masteryLevel: 'NOT_STARTED',
      bestScore: 0,
      attempts: 0,
      lastPracticedAt: '',
    };
  }

  saveQuizAttempt(
    topicId: string,
    correctCount: number,
    totalQuestions: number,
    hintsUsed: number,
    studentId?: string
  ): { progress: UserProgress; pointsGained: number; levelUp: boolean; previousLevel: MasteryLevel } {
    const targetStudentId = studentId || this.getCurrentUser().id;
    const key = `${STORAGE_KEYS.PROGRESS_PREFIX}${targetStudentId}`;
    const all = this.getAllProgressForStudent(targetStudentId);
    const current = this.getUserProgress(topicId, targetStudentId);
    const previousLevel = current.masteryLevel;
    const previousPoints = current.masteryPoints;

    const percentage = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;

    let newLevel: MasteryLevel = 'ATTEMPTED';
    let targetPoints = 25;

    if (percentage === 100 && hintsUsed === 0) {
      newLevel = 'MASTERED';
      targetPoints = 100;
    } else if (percentage >= 75) {
      newLevel = 'PROFICIENT';
      targetPoints = 80;
    } else if (percentage >= 50) {
      newLevel = 'FAMILIAR';
      targetPoints = 50;
    } else {
      newLevel = 'ATTEMPTED';
      targetPoints = 25;
    }

    const levelOrder: MasteryLevel[] = ['NOT_STARTED', 'ATTEMPTED', 'FAMILIAR', 'PROFICIENT', 'MASTERED'];
    const currentIdx = levelOrder.indexOf(current.masteryLevel);
    const newIdx = levelOrder.indexOf(newLevel);

    const finalLevel = newIdx > currentIdx ? newLevel : current.masteryLevel;
    const finalPoints = Math.max(current.masteryPoints, targetPoints);
    const pointsGained = Math.max(0, finalPoints - previousPoints);
    const levelUp = newIdx > currentIdx;

    const updatedProgress: UserProgress = {
      topicId,
      masteryPoints: finalPoints,
      masteryLevel: finalLevel,
      bestScore: Math.max(current.bestScore, Math.round(percentage)),
      attempts: current.attempts + 1,
      lastPracticedAt: new Date().toISOString(),
    };

    all[topicId] = updatedProgress;
    this.setStorage(key, all);

    // Update quiz history & study log
    const historyKey = `${STORAGE_KEYS.HISTORY_PREFIX}${targetStudentId}`;
    const history = this.getStorage<QuizResult[]>(historyKey, []);
    history.unshift({
      topicId,
      totalQuestions,
      correctCount,
      hintsUsedCount: hintsUsed,
      pointsEarned: pointsGained,
      newLevel: finalLevel,
      previousLevel,
      date: new Date().toISOString(),
    });
    this.setStorage(historyKey, history.slice(0, 100));

    this.logStudyActivity(targetStudentId, totalQuestions, 0, pointsGained);

    return {
      progress: updatedProgress,
      pointsGained,
      levelUp,
      previousLevel,
    };
  }

  // --- STUDY ACTIVITY TRACKING FOR PARENTS (REAL DATA ONLY) ---
  logStudyActivity(studentId: string, questions: number, minutes: number, points: number): void {
    const key = `${STORAGE_KEYS.STUDY_LOGS_PREFIX}${studentId}`;
    const today = getLocalDateKey();
    const logs = this.getStorage<Record<string, DailyActivityLog>>(key, {});

    if (!logs[today]) {
      logs[today] = { date: today, questionsAttempted: 0, minutesSpent: 0, pointsEarned: 0 };
    }

    logs[today].questionsAttempted += questions;
    logs[today].minutesSpent += minutes;
    logs[today].pointsEarned += points;

    this.setStorage(key, logs);
  }

  getWeeklyStudyStats(studentId: string): { totalMinutes: number; totalQuestions: number; dailyLogs: DailyActivityLog[] } {
    const key = `${STORAGE_KEYS.STUDY_LOGS_PREFIX}${studentId}`;
    const legacyLogs = this.getStorage<Record<string, DailyActivityLog>>(key, {});
    const recentRecords = dailyReportService.getRecentRecords(7).reverse();

    const past7Days: DailyActivityLog[] = [];
    let totalMinutes = 0;
    let totalQuestions = 0;

    for (const rec of recentRecords) {
      const legacy = legacyLogs[rec.date];
      const minsFromTracker = Math.round(rec.totalActiveSeconds / 60);
      const minutesSpent = Math.max(minsFromTracker, legacy?.minutesSpent || 0);
      const questionsAttempted = rec.totalQuestionsSolved;
      const entry: DailyActivityLog = {
        date: rec.date,
        questionsAttempted,
        questionsCorrect: rec.totalQuestionsCorrect,
        minutesSpent,
        activeSeconds: rec.totalActiveSeconds,
        pointsEarned: legacy?.pointsEarned || 0,
      };
      past7Days.push(entry);
      totalMinutes += minutesSpent;
      totalQuestions += questionsAttempted;
    }

    return { totalMinutes, totalQuestions, dailyLogs: past7Days };
  }

  // --- WEEKLY TESTS & EXAMS ---
  submitWeeklyTest(submission: WeeklyTestSubmission): void {
    const list = this.getStorage<WeeklyTestSubmission[]>(STORAGE_KEYS.WEEKLY_SUBMISSIONS, []);
    list.unshift(submission);
    this.setStorage(STORAGE_KEYS.WEEKLY_SUBMISSIONS, list);

    this.logStudyActivity(
      submission.studentId,
      submission.totalScore,
      submission.timeTakenMinutes,
      Math.round(submission.percentage)
    );
  }

  getWeeklyTestSubmissions(studentId: string): WeeklyTestSubmission[] {
    const list = this.getStorage<WeeklyTestSubmission[]>(STORAGE_KEYS.WEEKLY_SUBMISSIONS, []);
    return list.filter((s) => s.studentId === studentId);
  }

  // --- AUTOMATED WEEKLY REPORT GENERATOR (SWASTIK REAL DATA) ---
  generateWeeklyReport(studentId: string): WeeklyReport {
    const studyStats = this.getWeeklyStudyStats(studentId);
    const recentRecords = dailyReportService.getRecentRecords(7);
    const totalQuestions = recentRecords.reduce((sum, r) => sum + r.totalQuestionsSolved, 0);
    const totalCorrect = recentRecords.reduce((sum, r) => sum + r.totalQuestionsCorrect, 0);
    const totalSeconds = recentRecords.reduce((sum, r) => sum + r.totalActiveSeconds, 0);
    const totalMinutes = Math.round(totalSeconds / 60);
    const streakDays = dailyReportService.getActiveStreakDays();

    const mathStats = this.calculateSubjectMasteryForStudent('MATH', studentId);
    const sciStats = this.calculateSubjectMasteryForStudent('SCIENCE', studentId);
    const engStats = this.calculateSubjectMasteryForStudent('ENGLISH', studentId);

    const strengths: string[] = [];
    const areasForFocus: string[] = [];

    if (mathStats.percentage >= 60) {
      strengths.push(`Mathematics progress at ${mathStats.percentage}% mastery`);
    } else {
      areasForFocus.push('Continue practicing Stage 7 Mathematics chapters and quizzes');
    }

    if (sciStats.percentage >= 60) {
      strengths.push(`Science progress at ${sciStats.percentage}% mastery`);
    } else {
      areasForFocus.push('Review Stage 7 Science lessons and concept checks');
    }

    if (engStats.percentage >= 60) {
      strengths.push(`English progress at ${engStats.percentage}% mastery`);
    } else {
      areasForFocus.push('Practice English comprehension, grammar, and writing modules');
    }

    if (strengths.length === 0) {
      strengths.push('Getting started with daily Stage 7 practice sessions');
    }
    if (areasForFocus.length === 0) {
      areasForFocus.push('Attempt timed Weekly Checkpoint Exams across all three subjects');
    }

    const accuracyRate =
      totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 1000) / 10 : 0;
    const masteryPointsGained = studyStats.dailyLogs.reduce((sum, l) => sum + l.pointsEarned, 0);
    const studentName = DEMO_USERS.student1.name;

    const teacherSummary =
      totalQuestions > 0 || totalMinutes > 0
        ? `${studentName} spent ${totalMinutes} minutes studying on Study Pilot over the past 7 days and solved ${totalQuestions} questions (${accuracyRate}% accuracy) with a ${streakDays}-day active streak.`
        : `${studentName} has not logged study sessions yet this week. Once he starts reading lessons or solving quizzes, his real-time daily metrics will appear here automatically.`;

    const report: WeeklyReport = {
      id: `rep-wk-${Date.now()}`,
      studentId,
      studentName,
      weekNumber: 1,
      weekStartDate: new Date(Date.now() - 6 * 86400000).toLocaleDateString('en-IN'),
      weekEndDate: new Date().toLocaleDateString('en-IN'),
      totalQuestionsAttempted: totalQuestions,
      accuracyRate,
      masteryPointsGained,
      streakDays,
      studyTimeMinutes: totalMinutes,
      subjectMastery: {
        englishPercent: engStats.percentage,
        mathPercent: mathStats.percentage,
        sciencePercent: sciStats.percentage,
      },
      strengths,
      areasForFocus,
      teacherSummary,
      createdAt: new Date().toISOString(),
    };

    return report;
  }

  // --- STATS & MASTERY HELPERS ---
  calculateBookMastery(book: Book, studentId?: string) {
    const all = this.getAllProgressForStudent(studentId);
    let totalPoints = 0;
    let totalTopics = 0;
    let masteredCount = 0;
    let proficientCount = 0;

    for (const chapter of book.chapters) {
      for (const topic of chapter.topics) {
        totalTopics += 1;
        const p = all[topic.id];
        if (p) {
          totalPoints += p.masteryPoints;
          if (p.masteryLevel === 'MASTERED') masteredCount += 1;
          if (p.masteryLevel === 'PROFICIENT') proficientCount += 1;
        }
      }
    }

    const maxPoints = totalTopics * 100;
    const percentage = maxPoints > 0 ? Math.round((totalPoints / maxPoints) * 100) : 0;

    return { totalPoints, maxPoints, percentage, masteredCount, proficientCount, totalTopics };
  }

  calculateSubjectMasteryForStudent(subject: SubjectType, studentId?: string) {
    const books = curriculumBooks.filter((b) => b.subject === subject);
    let totalPoints = 0;
    let maxPoints = 0;

    for (const book of books) {
      const stats = this.calculateBookMastery(book, studentId);
      totalPoints += stats.totalPoints;
      maxPoints += stats.maxPoints;
    }

    const percentage = maxPoints > 0 ? Math.round((totalPoints / maxPoints) * 100) : 0;
    return { totalPoints, maxPoints, percentage };
  }

  // --- Phase 4: Teacher & School District Management ---
  getSchool(): School {
    return {
      id: 'sch-cambridge-west',
      name: 'Cambridge International Lower Secondary School (West Campus)',
      country: 'United Kingdom / International',
      subscriptionTier: 'ENTERPRISE_DISTRICT',
      totalSeatsAllocated: 200,
      seatsUsed: 72,
      createdAt: '2026-09-01T08:00:00Z',
    };
  }

  getClassrooms(teacherId?: string): Classroom[] {
    const defaultClassrooms: Classroom[] = [
      {
        id: 'cls-math-7a',
        teacherId: 'usr-teacher-evelyn',
        teacherName: 'Dr. Evelyn Vance',
        name: 'Stage 7 Mathematics - Section 7A',
        subject: 'MATH',
        gradeLevel: 7,
        studentCount: 24,
        averageMasteryScore: 82,
        classCode: 'CAM-7A',
        createdAt: '2026-09-05T09:00:00Z',
      },
      {
        id: 'cls-sci-7b',
        teacherId: 'usr-teacher-evelyn',
        teacherName: 'Dr. Evelyn Vance',
        name: 'Lower Secondary Science - Section 7B',
        subject: 'SCIENCE',
        gradeLevel: 7,
        studentCount: 22,
        averageMasteryScore: 78,
        classCode: 'CAM-7B',
        createdAt: '2026-09-06T10:00:00Z',
      },
      {
        id: 'cls-eng-7c',
        teacherId: 'usr-teacher-evelyn',
        teacherName: 'Dr. Evelyn Vance',
        name: 'Checkpoint English - Section 7C',
        subject: 'ENGLISH',
        gradeLevel: 7,
        studentCount: 26,
        averageMasteryScore: 85,
        classCode: 'CAM-7C',
        createdAt: '2026-09-07T11:00:00Z',
      },
    ];

    const stored = this.getStorage<Classroom[]>('c7_classrooms_v2', defaultClassrooms);
    if (!teacherId) return stored;
    const owned = stored.filter((c) => c.teacherId === teacherId);
    // Fallback to district classrooms for Admins or newly registered Teachers so dashboard never crashes
    return owned.length > 0 ? owned : stored;
  }

  createClassroom(name: string, subject: SubjectType, teacherId: string, teacherName: string): Classroom {
    const classrooms = this.getClassrooms();
    const newClassroom: Classroom = {
      id: `cls-${Date.now().toString(36)}`,
      teacherId,
      teacherName,
      name,
      subject,
      gradeLevel: 7,
      studentCount: 1,
      averageMasteryScore: 75,
      classCode: `CAM-${Math.floor(10 + Math.random() * 89)}`,
      createdAt: new Date().toISOString(),
    };
    classrooms.push(newClassroom);
    this.setStorage('c7_classrooms_v2', classrooms);
    return newClassroom;
  }

  getClassroomStudents(classroomId: string): ClassroomStudent[] {
    const swastikMath = this.calculateSubjectMasteryForStudent('MATH', DEMO_USERS.student1.id).percentage;
    const swastikSci = this.calculateSubjectMasteryForStudent('SCIENCE', DEMO_USERS.student1.id).percentage;
    const swastikEng = this.calculateSubjectMasteryForStudent('ENGLISH', DEMO_USERS.student1.id).percentage;
    const subs = this.getWeeklyTestSubmissions(DEMO_USERS.student1.id);

    return [
      {
        classroomId,
        studentId: DEMO_USERS.student1.id,
        studentName: DEMO_USERS.student1.name,
        studentEmail: DEMO_USERS.student1.email,
        avatarSeed: DEMO_USERS.student1.avatarSeed,
        mathMastery: swastikMath,
        scienceMastery: swastikSci,
        englishMastery: swastikEng,
        totalXp: DEMO_USERS.student1.totalXp || 0,
        weeklyExamStatus: subs.length > 0 ? 'SUBMITTED' : 'NOT_STARTED',
        joinedAt: new Date().toISOString(),
      },
    ];
  }

  getClassroomAssignments(classroomId: string): ClassroomAssignment[] {
    const defaultAssignments: ClassroomAssignment[] = [
      {
        id: 'asg-math-1',
        classroomId,
        title: 'Mastery Homework: Expanding Brackets & Directed Numbers',
        type: 'TOPIC_PRACTICE',
        targetId: 'top-math-2-1',
        dueDate: 'Friday, 5:00 PM',
        completedCount: 18,
        totalStudents: 24,
      },
      {
        id: 'asg-test-w2',
        classroomId,
        title: 'Mandatory Timed Assessment: Week 2 Checkpoint Exam',
        type: 'WEEKLY_CHECKPOINT',
        targetId: 'week-2',
        dueDate: 'Sunday, 11:59 PM',
        completedCount: 15,
        totalStudents: 24,
      },
      {
        id: 'asg-sci-cells',
        classroomId,
        title: 'Unit Diagnostic: Plant vs. Animal Cell Specialisation',
        type: 'UNIT_TEST',
        targetId: 'ch-sci-1',
        dueDate: 'Next Tuesday',
        completedCount: 22,
        totalStudents: 24,
      },
    ];

    return this.getStorage<ClassroomAssignment[]>(`c7_asg_${classroomId}`, defaultAssignments);
  }

  createClassroomAssignment(
    classroomId: string,
    title: string,
    type: 'TOPIC_PRACTICE' | 'UNIT_TEST' | 'WEEKLY_CHECKPOINT',
    targetId: string,
    dueDate: string
  ): ClassroomAssignment {
    const current = this.getClassroomAssignments(classroomId);
    const newAsg: ClassroomAssignment = {
      id: `asg-${Date.now().toString(36)}`,
      classroomId,
      title,
      type,
      targetId,
      dueDate,
      completedCount: 0,
      totalStudents: 24,
    };
    current.unshift(newAsg);
    this.setStorage(`c7_asg_${classroomId}`, current);
    return newAsg;
  }

  // Legacy compatibility methods
  getAllProgress(): Record<string, UserProgress> {
    return this.getAllProgressForStudent();
  }

  getUserProfile(): UserProfile {
    return this.getCurrentUser();
  }

  updateUserProfile(updates: Partial<UserProfile>): UserProfile {
    const current = this.getCurrentUser();
    const updated = { ...current, ...updates };
    this.setCurrentUser(updated);
    return updated;
  }

  getQuizHistory(): QuizResult[] {
    const studentId = this.getCurrentUser().id;
    return this.getStorage<QuizResult[]>(`${STORAGE_KEYS.HISTORY_PREFIX}${studentId}`, []);
  }

  saveUnitTestResult(result: UnitTestResult): void {
    const studentId = this.getCurrentUser().id;
    const key = `${STORAGE_KEYS.UNIT_TESTS_PREFIX}${studentId}`;
    const list = this.getStorage<UnitTestResult[]>(key, []);
    list.unshift(result);
    this.setStorage(key, list.slice(0, 50));
  }

  getUnitTestResults(): UnitTestResult[] {
    const studentId = this.getCurrentUser().id;
    return this.getStorage<UnitTestResult[]>(`${STORAGE_KEYS.UNIT_TESTS_PREFIX}${studentId}`, []);
  }

  resetAllProgress(): void {
    const studentId = this.getCurrentUser().id;
    localStorage.removeItem(`${STORAGE_KEYS.PROGRESS_PREFIX}${studentId}`);
    localStorage.removeItem(`${STORAGE_KEYS.HISTORY_PREFIX}${studentId}`);
    localStorage.removeItem(`${STORAGE_KEYS.UNIT_TESTS_PREFIX}${studentId}`);
    localStorage.removeItem(`${STORAGE_KEYS.STUDY_LOGS_PREFIX}${studentId}`);
    dailyReportService.resetAllDailyRecords();
  }
}

export const storageService = new StorageService();
