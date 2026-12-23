export type SubjectType = 'ENGLISH' | 'MATH' | 'SCIENCE';
export type MasteryLevel = 'NOT_STARTED' | 'ATTEMPTED' | 'FAMILIAR' | 'PROFICIENT' | 'MASTERED';
export type QuestionType = 'MCQ' | 'NUMERIC_INPUT' | 'FILL_IN_THE_BLANK';
export type UserRole = 'STUDENT' | 'PARENT' | 'TEACHER' | 'ADMIN';
export type GradeAwarded = 'DISTINCTION' | 'MERIT' | 'PASS' | 'DEVELOPING';
export type AdaptiveDifficultyMode = 'EASY' | 'MEDIUM' | 'CHALLENGE';
export type CurriculumDomain = 'CAMBRIDGE_STAGE_7' | 'IGCSE_CORE' | 'NATIONAL_GRADE_7';

export interface DomainInfo {
  id: CurriculumDomain;
  name: string;
  badge: string;
  subtitle: string;
  description: string;
}

export interface Book {
  id: string;
  subject: SubjectType;
  title: string;
  authors: string[];
  edition: string;
  coverColor: string;
  description: string;
  chapters: Chapter[];
}

export interface Chapter {
  id: string;
  bookId: string;
  chapterNumber: number;
  title: string;
  description: string;
  topics: Topic[];
}

export interface Topic {
  id: string;
  chapterId: string;
  topicNumber: string; // e.g., "1.1"
  title: string;
  lessonMarkdown: string; // Supports Markdown + KaTeX math
  videoUrl?: string;
  questions: Question[];
}

export interface Question {
  id: string;
  topicId: string;
  type: QuestionType;
  passageText?: string; // Optional reading passage for English comprehension
  questionText: string; // Supports KaTeX
  imageUrl?: string; // Optional diagram for Science/Geometry
  options?: string[]; // Used if type === 'MCQ'
  correctAnswer: string;
  acceptedAnswers?: string[]; // Alternative variations for fill-in-the-blank
  hints: string[]; // Progressive step-by-step hints (Hint 1, Hint 2, Final Solution)
  explanation: string; // Shown after submitting answer
  difficulty: 'EASY' | 'MEDIUM' | 'CHECKPOINT_CHALLENGE';
}

export interface UserProgress {
  topicId: string;
  masteryPoints: number; // 0 to 100
  masteryLevel: MasteryLevel;
  bestScore: number;
  attempts: number;
  lastPracticedAt: string;
}

export interface QuizResult {
  topicId: string;
  totalQuestions: number;
  correctCount: number;
  hintsUsedCount: number;
  pointsEarned: number;
  newLevel: MasteryLevel;
  previousLevel: MasteryLevel;
  date: string;
}

export interface UnitTestResult {
  id: string;
  chapterId: string;
  chapterTitle: string;
  score: number;
  total: number;
  percentage: number;
  gradeBand: string;
  completedAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  grade: string;
  avatarSeed: string;
  streakDays: number;
  lastActiveDate: string;
  totalMasteryPoints: number;
  totalXp?: number;
  activeLinkCode?: string;
  linkCodeExpiresAt?: string;
}

export interface ParentStudentLink {
  id: string;
  parentId: string;
  studentId: string;
  studentEmail: string;
  studentName: string;
  studentGrade: string;
  status: 'ACTIVE' | 'PENDING' | 'REVOKED';
  linkedAt: string;
}

export interface WeeklyTest {
  id: string;
  title: string;
  subject: SubjectType;
  weekNumber: number;
  totalQuestions: number;
  timeLimitMinutes: number;
  isActive: boolean;
  instructions: string;
  questions: Question[];
}

export interface WeeklyTestSubmission {
  id: string;
  testId: string;
  testTitle: string;
  subject: SubjectType;
  studentId: string;
  studentName: string;
  score: number;
  totalScore: number;
  percentage: number;
  gradeAwarded: GradeAwarded;
  timeTakenMinutes: number;
  answersJson: Record<string, string>;
  submittedAt: string;
}

export interface WeeklyReport {
  id: string;
  studentId: string;
  studentName: string;
  weekNumber: number;
  weekStartDate: string;
  weekEndDate: string;
  totalQuestionsAttempted: number;
  accuracyRate: number; // e.g. 84.5
  masteryPointsGained: number;
  streakDays: number;
  studyTimeMinutes: number;
  subjectMastery: {
    englishPercent: number;
    mathPercent: number;
    sciencePercent: number;
  };
  strengths: string[];
  areasForFocus: string[];
  teacherSummary: string;
  createdAt: string;
}

export interface DailyActivityLog {
  date: string; // YYYY-MM-DD (local date)
  questionsAttempted: number;
  questionsCorrect?: number;
  minutesSpent: number;
  activeSeconds?: number;
  pointsEarned: number;
}

export type TrackedSubject = SubjectType | 'GENERAL';

export interface SubjectDailyStats {
  subject: TrackedSubject;
  activeSeconds: number;
  questionsSolved: number;
  questionsCorrect: number;
  quizzesCompleted: number;
  testsCompleted: number;
  lessonsCompleted: number;
  topicsTouched: string[];
}

export type DailyActivityEventType =
  | 'QUIZ'
  | 'UNIT_TEST'
  | 'WEEKLY_EXAM'
  | 'ENGLISH_CHECK'
  | 'ENGLISH_WRITTEN'
  | 'LESSON';

export interface DailyActivityEvent {
  id: string;
  timestamp: string;
  timeLabel: string;
  subject: TrackedSubject;
  type: DailyActivityEventType;
  title: string;
  questionsSolved: number;
  questionsCorrect?: number;
  scoreLabel?: string;
}

export interface DailyStudyRecord {
  date: string; // YYYY-MM-DD (local date)
  firstActiveAt?: string;
  lastActiveAt?: string;
  totalActiveSeconds: number;
  totalQuestionsSolved: number;
  totalQuestionsCorrect: number;
  subjects: Record<TrackedSubject, SubjectDailyStats>;
  events: DailyActivityEvent[];
  reportSentAt?: string;
  reportSentVia?: 'APPS_SCRIPT_EMAIL' | 'MAILTO' | 'WEBHOOK';
}

export type EmailAutoMode = 'APPS_SCRIPT_11PM' | 'MANUAL' | 'WEBHOOK';

export interface EmailReportSettings {
  recipientName: string;
  recipientEmails: string[]; // e.g. ['rajydv141@gmail.com', 'saritaydv1849@gmail.com']
  autoMode: EmailAutoMode;
  appsScriptUrl: string; // Google Apps Script Web App URL for 11:00 PM IST automated email
  syncSecret: string; // Optional shared token
  webhookUrl: string;
  dailySendTime: string; // 'HH:MM', default '23:00' (11:00 PM IST)
  autoSendOnExamComplete: boolean;
}

export interface EmailDeliveryLog {
  id: string;
  date: string;
  sentAt: string;
  recipients: string[];
  subject: string;
  method: 'APPS_SCRIPT_EMAIL' | 'MAILTO' | 'WEBHOOK';
  status: 'SENT' | 'OPENED_MAIL' | 'FAILED';
  errorDetail?: string;
}

// --- PHASE 3: GAMIFICATION, NOTIFICATIONS, AI & PWA ---
export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'MASTERY' | 'STREAK' | 'EXAM' | 'EXPLORER';
  criteria: string;
  xpReward: number;
  isUnlocked: boolean;
  unlockedAt?: string;
}

export interface GamificationStats {
  totalXp: number;
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  levelProgressPercent: number;
  currentStreak: number;
  longestStreak: number;
  rank: number;
  unlockedBadges: Badge[];
}

export interface LeaderboardEntry {
  rank: number;
  studentId: string;
  studentName: string;
  avatarSeed: string;
  totalXp: number;
  level: number;
  streakDays: number;
  badgeCount: number;
  isCurrentUser: boolean;
}

export interface NotificationPreferences {
  parentId: string;
  emailAlerts: boolean;
  smsAlerts: boolean;
  weeklyDigest: boolean;
  phoneNumber: string;
}

export interface NotificationLog {
  id: string;
  parentId: string;
  studentName: string;
  channel: 'EMAIL' | 'SMS';
  type: 'EXAM_COMPLETED' | 'STREAK_ALERT' | 'WEEKLY_DIGEST' | 'MASTERY_UPGRADE';
  title: string;
  previewText: string;
  fullBody: string;
  timestamp: string;
  status: 'DELIVERED' | 'PENDING';
}

export interface AdaptiveState {
  consecutiveCorrect: number;
  consecutiveIncorrect: number;
  currentMode: AdaptiveDifficultyMode;
  notice?: {
    type: 'PROMOTED' | 'REINFORCE';
    message: string;
  };
  microExplanation?: string;
}

export interface OfflineSyncItem {
  id: string;
  userId: string;
  type: 'QUIZ_ATTEMPT' | 'EXAM_SUBMISSION';
  payload: any;
  timestamp: string;
  status: 'PENDING' | 'SYNCED';
}

// --- PHASE 4: ENTERPRISE, TEACHER DASHBOARD, AI SOCRATIC TUTOR & STRIPE BILLING ---

export interface School {
  id: string;
  name: string;
  country: string;
  subscriptionTier: 'STANDARD' | 'ENTERPRISE_DISTRICT';
  totalSeatsAllocated: number;
  seatsUsed: number;
  createdAt: string;
}

export interface Classroom {
  id: string;
  schoolId?: string;
  teacherId: string;
  teacherName: string;
  name: string; // e.g. "Stage 7 Mathematics - Section 7A"
  subject: SubjectType;
  gradeLevel: number; // 7
  studentCount: number;
  averageMasteryScore: number;
  classCode: string; // e.g. "CAM-7A"
  createdAt: string;
}

export interface ClassroomStudent {
  classroomId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  avatarSeed: string;
  mathMastery: number;
  scienceMastery: number;
  englishMastery: number;
  totalXp: number;
  weeklyExamStatus: 'SUBMITTED' | 'IN_PROGRESS' | 'NOT_STARTED';
  joinedAt: string;
}

export interface ClassroomAssignment {
  id: string;
  classroomId: string;
  title: string;
  type: 'TOPIC_PRACTICE' | 'UNIT_TEST' | 'WEEKLY_CHECKPOINT';
  targetId: string;
  dueDate: string;
  completedCount: number;
  totalStudents: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  katexMath?: boolean;
  suggestedReplies?: string[];
}

export interface AITutorSession {
  id: string;
  studentId: string;
  topicId?: string;
  topicTitle?: string;
  subject?: SubjectType;
  messages: ChatMessage[];
  startedAt: string;
}

export type SubscriptionPlanId = 'FREE_EXPLORER' | 'FAMILY_PASS' | 'SCHOOL_DISTRICT';

export interface SubscriptionPlan {
  id: SubscriptionPlanId;
  name: string;
  priceMonthly: number;
  priceAnnual: number;
  description: string;
  features: string[];
  isPopular?: boolean;
  badgeText?: string;
}

export interface Subscription {
  id: string;
  userId: string;
  stripeCustomerId: string;
  stripeSubscriptionId: string;
  planName: SubscriptionPlanId;
  status: 'ACTIVE' | 'TRIALING' | 'CANCELED' | 'PAST_DUE';
  currentPeriodEnd: string;
  seatsTotal?: number;
  seatsUsed?: number;
  createdAt: string;
}

export interface BillingInvoice {
  id: string;
  number: string;
  date: string;
  amount: number;
  status: 'PAID' | 'PENDING';
  pdfUrl?: string;
  planDescription: string;
}

export interface WhiteboardParticipant {
  id: string;
  name: string;
  role: 'TEACHER' | 'STUDENT';
  color: string;
  cursor?: { x: number; y: number };
  isSpeaking?: boolean;
}

export interface WhiteboardElement {
  id: string;
  type: 'stroke' | 'text' | 'formula' | 'sticky';
  points?: { x: number; y: number }[];
  text?: string;
  color: string;
  lineWidth?: number;
  x?: number;
  y?: number;
}

export interface CollaborativeRoom {
  id: string;
  name: string;
  code: string; // e.g. "ROOM-7A"
  hostTeacherName: string;
  participants: WhiteboardParticipant[];
  elements: WhiteboardElement[];
  activeTopicTitle: string;
}
