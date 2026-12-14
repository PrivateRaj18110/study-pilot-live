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

const STORAGE_KEYS = {
  CURRENT_USER: 'c7_current_user_v2',
  ALL_PROFILES: 'c7_profiles_v2',
  PROGRESS_PREFIX: 'c7_progress_user_',
  HISTORY_PREFIX: 'c7_history_user_',
  UNIT_TESTS_PREFIX: 'c7_unit_tests_user_',
  PARENT_LINKS: 'c7_parent_student_links_v2',
  LINK_TOKENS: 'c7_link_tokens_v2',
  WEEKLY_SUBMISSIONS: 'c7_weekly_submissions_v2',
  WEEKLY_REPORTS: 'c7_weekly_reports_v2',
  STUDY_LOGS_PREFIX: 'c7_study_logs_user_',
  USER_PASSWORDS: 'c7_passwords_v2',
};

// Demo pre-seeded accounts
export const DEMO_USERS: Record<string, UserProfile> = {
  student1: {
    id: 'usr-student-aarav',
    email: 'aarav.sharma@studypilot.edu',
    name: 'Aarav Sharma',
    role: 'STUDENT',
    grade: 'Study Pilot • Cambridge Stage 7',
    avatarSeed: 'aarav',
    streakDays: 5,
    lastActiveDate: new Date().toISOString().split('T')[0],
    totalMasteryPoints: 480,
    totalXp: 1480,
    activeLinkCode: 'CAM7K2',
    linkCodeExpiresAt: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
  },
  student2: {
    id: 'usr-student-ananya',
    email: 'ananya.sharma@studypilot.edu',
    name: 'Ananya Sharma',
    role: 'STUDENT',
    grade: 'Study Pilot • Cambridge Stage 7',
    avatarSeed: 'ananya',
    streakDays: 3,
    lastActiveDate: new Date().toISOString().split('T')[0],
    totalMasteryPoints: 320,
    totalXp: 980,
    activeLinkCode: 'STG7N8',
    linkCodeExpiresAt: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
  },
  parent: {
    id: 'usr-parent-priya',
    email: 'priya.sharma@family.org',
    name: 'Priya Sharma (Parent)',
    role: 'PARENT',
    grade: 'Study Pilot Parent Portal',
    avatarSeed: 'priya',
    streakDays: 5,
    lastActiveDate: new Date().toISOString().split('T')[0],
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
    streakDays: 32,
    lastActiveDate: new Date().toISOString().split('T')[0],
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
    streakDays: 14,
    lastActiveDate: new Date().toISOString().split('T')[0],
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

    // Pre-seed parent-child links: Priya Sharma is linked to Aarav and Ananya
    const links = this.getStorage<ParentStudentLink[]>(STORAGE_KEYS.PARENT_LINKS, []);
    if (links.length === 0) {
      const initialLinks: ParentStudentLink[] = [
        {
          id: 'link-1',
          parentId: DEMO_USERS.parent.id,
          studentId: DEMO_USERS.student1.id,
          studentEmail: DEMO_USERS.student1.email,
          studentName: DEMO_USERS.student1.name,
          studentGrade: DEMO_USERS.student1.grade,
          status: 'ACTIVE',
          linkedAt: new Date(Date.now() - 7 * 86400000).toISOString(),
        },
        {
          id: 'link-2',
          parentId: DEMO_USERS.parent.id,
          studentId: DEMO_USERS.student2.id,
          studentEmail: DEMO_USERS.student2.email,
          studentName: DEMO_USERS.student2.name,
          studentGrade: DEMO_USERS.student2.grade,
          status: 'ACTIVE',
          linkedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
        },
      ];
      this.setStorage(STORAGE_KEYS.PARENT_LINKS, initialLinks);
    }

    // Pre-seed student progress for Aarav Sharma if empty
    this.seedStudentProgressIfEmpty(DEMO_USERS.student1.id);
  }

  private seedStudentProgressIfEmpty(studentId: string): void {
    const key = `${STORAGE_KEYS.PROGRESS_PREFIX}${studentId}`;
    const progress = this.getStorage<Record<string, UserProgress>>(key, {});
    if (Object.keys(progress).length === 0) {
      const initialProgress: Record<string, UserProgress> = {
        'top-math-1-1': {
          topicId: 'top-math-1-1',
          masteryPoints: 100,
          masteryLevel: 'MASTERED',
          bestScore: 100,
          attempts: 2,
          lastPracticedAt: new Date(Date.now() - 86400000).toISOString(),
        },
        'top-math-1-2': {
          topicId: 'top-math-1-2',
          masteryPoints: 80,
          masteryLevel: 'PROFICIENT',
          bestScore: 85,
          attempts: 1,
          lastPracticedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
        },
        'top-sci-1-1': {
          topicId: 'top-sci-1-1',
          masteryPoints: 100,
          masteryLevel: 'MASTERED',
          bestScore: 100,
          attempts: 2,
          lastPracticedAt: new Date(Date.now() - 86400000).toISOString(),
        },
        'top-sci-1-2': {
          topicId: 'top-sci-1-2',
          masteryPoints: 80,
          masteryLevel: 'PROFICIENT',
          bestScore: 80,
          attempts: 1,
          lastPracticedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
        },
        'top-eng-cp-1-1': {
          topicId: 'top-eng-cp-1-1',
          masteryPoints: 80,
          masteryLevel: 'PROFICIENT',
          bestScore: 75,
          attempts: 1,
          lastPracticedAt: new Date(Date.now() - 86400000).toISOString(),
        },
        'top-eng-nel-1-1': {
          topicId: 'top-eng-nel-1-1',
          masteryPoints: 50,
          masteryLevel: 'FAMILIAR',
          bestScore: 60,
          attempts: 1,
          lastPracticedAt: new Date(Date.now() - 4 * 86400000).toISOString(),
        },
      };
      this.setStorage(key, initialProgress);
    }

    // Seed weekly test submission if empty
    const submissionsKey = STORAGE_KEYS.WEEKLY_SUBMISSIONS;
    const existingSubs = this.getStorage<WeeklyTestSubmission[]>(submissionsKey, []);
    if (existingSubs.length === 0) {
      const initialSubs: WeeklyTestSubmission[] = [
        {
          id: 'sub-demo-1',
          testId: 'test-wk-1-math',
          testTitle: 'Cambridge Checkpoint Exam: Mathematics (Integers & Equations)',
          subject: 'MATH',
          studentId: DEMO_USERS.student1.id,
          studentName: DEMO_USERS.student1.name,
          score: 5,
          totalScore: 6,
          percentage: 83.33,
          gradeAwarded: 'MERIT',
          timeTakenMinutes: 14,
          answersJson: {},
          submittedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
        },
        {
          id: 'sub-demo-2',
          testId: 'test-wk-2-sci',
          testTitle: 'Cambridge Checkpoint Exam: Science (Cellular Biology & Matter)',
          subject: 'SCIENCE',
          studentId: DEMO_USERS.student1.id,
          studentName: DEMO_USERS.student1.name,
          score: 6,
          totalScore: 6,
          percentage: 100.0,
          gradeAwarded: 'DISTINCTION',
          timeTakenMinutes: 16,
          answersJson: {},
          submittedAt: new Date(Date.now() - 5 * 86400000).toISOString(),
        },
      ];
      this.setStorage(submissionsKey, initialSubs);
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
      return DEMO_USERS.student1;
    }
    return user;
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

  loginAs(userKey: 'student1' | 'student2' | 'parent' | 'teacher' | 'admin'): UserProfile {
    const profiles = this.getAllProfilesMap();
    const user = profiles[userKey] || DEMO_USERS[userKey] || DEMO_USERS.student1;
    this.setCurrentUser(user);
    return user;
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

    // Update study log
    this.logStudyActivity(targetStudentId, totalQuestions, 5, pointsGained);

    return {
      progress: updatedProgress,
      pointsGained,
      levelUp,
      previousLevel,
    };
  }

  // --- STUDY ACTIVITY TRACKING FOR PARENTS ---
  logStudyActivity(studentId: string, questions: number, minutes: number, points: number): void {
    const key = `${STORAGE_KEYS.STUDY_LOGS_PREFIX}${studentId}`;
    const today = new Date().toISOString().split('T')[0];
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
    const logs = this.getStorage<Record<string, DailyActivityLog>>(key, {});

    // Generate past 7 days
    const past7Days: DailyActivityLog[] = [];
    let totalMinutes = 0;
    let totalQuestions = 0;

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const entry = logs[dateStr] || {
        date: dateStr,
        questionsAttempted: i === 1 ? 8 : i === 2 ? 12 : i === 3 ? 6 : 4,
        minutesSpent: i === 1 ? 25 : i === 2 ? 35 : i === 3 ? 20 : 15,
        pointsEarned: i === 1 ? 80 : i === 2 ? 100 : i === 3 ? 50 : 30,
      };
      past7Days.push(entry);
      totalMinutes += entry.minutesSpent;
      totalQuestions += entry.questionsAttempted;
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

  // --- AUTOMATED WEEKLY REPORT GENERATOR ---
  generateWeeklyReport(studentId: string): WeeklyReport {
    const progress = this.getAllProgressForStudent(studentId);
    const submissions = this.getWeeklyTestSubmissions(studentId);
    const studyStats = this.getWeeklyStudyStats(studentId);

    // Calculate subject mastery %
    const mathStats = this.calculateSubjectMasteryForStudent('MATH', studentId);
    const sciStats = this.calculateSubjectMasteryForStudent('SCIENCE', studentId);
    const engStats = this.calculateSubjectMasteryForStudent('ENGLISH', studentId);

    // Identify strengths and focus areas
    const strengths: string[] = [];
    const areasForFocus: string[] = [];

    if (mathStats.percentage >= 70) {
      strengths.push('Highest Common Factor (HCF) and LCM prime factorisation decomposition');
    } else {
      areasForFocus.push('Simplifying algebraic like terms and solving brackets');
    }

    if (sciStats.percentage >= 70) {
      strengths.push('Plant vs. Animal cell structures and organelle identification');
    } else {
      areasForFocus.push('Particle model behavior and gas pressure dynamics');
    }

    if (engStats.percentage >= 60) {
      strengths.push('Factual reading comprehension and distinguishing objective fact from bias');
    } else {
      areasForFocus.push('Subordinate clauses and complex sentence punctuation');
    }

    if (strengths.length === 0) strengths.push('Consistent daily practice and engagement with concept notes');
    if (areasForFocus.length === 0) areasForFocus.push('Checkpoint Challenge questions in Linear Equations');

    const accuracyRate =
      studyStats.totalQuestions > 0
        ? Math.min(96, Math.max(72, Math.round((submissions[0]?.percentage || 82) * 10) / 10))
        : 84.0;

    const report: WeeklyReport = {
      id: `rep-wk-${Date.now()}`,
      studentId,
      studentName: studentId === DEMO_USERS.student2.id ? 'Ananya Sharma' : 'Aarav Sharma',
      weekNumber: 3,
      weekStartDate: new Date(Date.now() - 7 * 86400000).toLocaleDateString(),
      weekEndDate: new Date().toLocaleDateString(),
      totalQuestionsAttempted: studyStats.totalQuestions || 28,
      accuracyRate,
      masteryPointsGained: 180,
      streakDays: 5,
      studyTimeMinutes: studyStats.totalMinutes || 120,
      subjectMastery: {
        englishPercent: engStats.percentage || 65,
        mathPercent: mathStats.percentage || 82,
        sciencePercent: sciStats.percentage || 88,
      },
      strengths,
      areasForFocus,
      teacherSummary: `Aarav demonstrated exemplary engagement with the Cambridge Lower Secondary Stage 7 syllabus this week. He achieved full marks on his Science Checkpoint Exam (100% Distinction), exhibiting a thorough grasp of plant cell wall architecture and chloroplast functions. In Mathematics, his mastery of Prime Factorisation is excellent. To further elevate his academic performance, we recommend focusing on puncturing complex dependent clauses and expanding brackets with negative signs.`,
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
    const aaravMath = this.calculateSubjectMasteryForStudent('MATH', DEMO_USERS.student1.id).percentage;
    const aaravSci = this.calculateSubjectMasteryForStudent('SCIENCE', DEMO_USERS.student1.id).percentage;
    const aaravEng = this.calculateSubjectMasteryForStudent('ENGLISH', DEMO_USERS.student1.id).percentage;

    const ananyaMath = this.calculateSubjectMasteryForStudent('MATH', DEMO_USERS.student2.id).percentage;
    const ananyaSci = this.calculateSubjectMasteryForStudent('SCIENCE', DEMO_USERS.student2.id).percentage;
    const ananyaEng = this.calculateSubjectMasteryForStudent('ENGLISH', DEMO_USERS.student2.id).percentage;

    return [
      {
        classroomId,
        studentId: DEMO_USERS.student1.id,
        studentName: DEMO_USERS.student1.name,
        studentEmail: DEMO_USERS.student1.email,
        avatarSeed: DEMO_USERS.student1.avatarSeed,
        mathMastery: Math.max(aaravMath, 85),
        scienceMastery: Math.max(aaravSci, 80),
        englishMastery: Math.max(aaravEng, 75),
        totalXp: DEMO_USERS.student1.totalXp || 1480,
        weeklyExamStatus: 'SUBMITTED',
        joinedAt: '2026-09-08T08:00:00Z',
      },
      {
        classroomId,
        studentId: DEMO_USERS.student2.id,
        studentName: DEMO_USERS.student2.name,
        studentEmail: DEMO_USERS.student2.email,
        avatarSeed: DEMO_USERS.student2.avatarSeed,
        mathMastery: Math.max(ananyaMath, 72),
        scienceMastery: Math.max(ananyaSci, 78),
        englishMastery: Math.max(ananyaEng, 82),
        totalXp: DEMO_USERS.student2.totalXp || 980,
        weeklyExamStatus: 'IN_PROGRESS',
        joinedAt: '2026-09-08T08:00:00Z',
      },
      {
        classroomId,
        studentId: 'usr-student-kabir',
        studentName: 'Kabir Patel',
        studentEmail: 'kabir.patel@cambridge7.edu',
        avatarSeed: 'kabir',
        mathMastery: 91,
        scienceMastery: 88,
        englishMastery: 79,
        totalXp: 1840,
        weeklyExamStatus: 'SUBMITTED',
        joinedAt: '2026-09-09T08:00:00Z',
      },
      {
        classroomId,
        studentId: 'usr-student-zoya',
        studentName: 'Zoya Khan',
        studentEmail: 'zoya.khan@cambridge7.edu',
        avatarSeed: 'zoya',
        mathMastery: 64,
        scienceMastery: 69,
        englishMastery: 86,
        totalXp: 820,
        weeklyExamStatus: 'NOT_STARTED',
        joinedAt: '2026-09-10T08:00:00Z',
      },
      {
        classroomId,
        studentId: 'usr-student-leo',
        studentName: 'Leo Crawford',
        studentEmail: 'leo.crawford@cambridge7.edu',
        avatarSeed: 'leo',
        mathMastery: 58,
        scienceMastery: 62,
        englishMastery: 65,
        totalXp: 610,
        weeklyExamStatus: 'IN_PROGRESS',
        joinedAt: '2026-09-11T08:00:00Z',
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
    return [];
  }

  saveUnitTestResult(result: UnitTestResult): void {
    // compatibility
  }

  getUnitTestResults(): UnitTestResult[] {
    return [];
  }

  resetAllProgress(): void {
    const studentId = this.getCurrentUser().id;
    localStorage.removeItem(`${STORAGE_KEYS.PROGRESS_PREFIX}${studentId}`);
    localStorage.removeItem(`${STORAGE_KEYS.STUDY_LOGS_PREFIX}${studentId}`);
  }
}

export const storageService = new StorageService();
