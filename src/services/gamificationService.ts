import { Badge, GamificationStats, LeaderboardEntry } from '../types';
import { DEMO_USERS } from './storageService';
import { dailyReportService } from './dailyReportService';

const STORAGE_KEYS = {
  XP_PREFIX: 'c7_user_xp_',
  UNLOCKED_BADGES_PREFIX: 'c7_user_badges_',
};

export const OFFICIAL_BADGES: Badge[] = [
  {
    id: 'badge-prime-master',
    title: 'Prime Factor Master',
    description: 'Achieve 100% mastery on Highest Common Factor (HCF) and LCM decomposition.',
    icon: '⚡',
    category: 'MASTERY',
    criteria: 'Master Topic 1.1 in Cambridge Mathematics 7',
    xpReward: 100,
    isUnlocked: true,
  },
  {
    id: 'badge-cell-architect',
    title: 'Cellular Architect',
    description: 'Perfect score identifying plant cell walls, chloroplasts, and specialised red blood cells.',
    icon: '🧬',
    category: 'MASTERY',
    criteria: 'Master Topic 1.1 & 1.2 in Lower Secondary Science 7',
    xpReward: 100,
    isUnlocked: true,
  },
  {
    id: 'badge-grammar-virtuoso',
    title: 'Grammar Virtuoso',
    description: 'Successfully construct complex sentences with subordinate clauses and fronted commas.',
    icon: '✍️',
    category: 'MASTERY',
    criteria: 'Master Topic 2.1 in Nelson English 7',
    xpReward: 80,
    isUnlocked: true,
  },
  {
    id: 'badge-week-warrior',
    title: '5-Day Streak Warrior',
    description: 'Maintain an active daily Cambridge study streak for 5 consecutive days.',
    icon: '🔥',
    category: 'STREAK',
    criteria: 'Reach 5 consecutive daily practice days',
    xpReward: 150,
    isUnlocked: true,
  },
  {
    id: 'badge-checkpoint-distinction',
    title: 'Checkpoint Distinction',
    description: 'Awarded for scoring 85% or higher on an official Cambridge Checkpoint Paper.',
    icon: '🏆',
    category: 'EXAM',
    criteria: 'Score >= 85% on any Weekly Checkpoint Examination',
    xpReward: 200,
    isUnlocked: true,
  },
  {
    id: 'badge-polymath',
    title: 'Stage 7 Polymath',
    description: 'Actively practice lessons across Mathematics, Science, and English in a single week.',
    icon: '🌟',
    category: 'EXPLORER',
    criteria: 'Practice in all 3 Cambridge Stage 7 subjects',
    xpReward: 120,
    isUnlocked: true,
  },
  {
    id: 'badge-adaptive-master',
    title: 'Challenge Conqueror',
    description: 'Successfully answer 3 consecutive Checkpoint Challenge questions in Adaptive Mode.',
    icon: '🚀',
    category: 'MASTERY',
    criteria: 'Complete an Adaptive Challenge session without errors',
    xpReward: 180,
    isUnlocked: false,
  },
  {
    id: 'badge-streak-14',
    title: 'Fortnight Champion',
    description: 'Maintain a 14-day uninterrupted learning streak.',
    icon: '👑',
    category: 'STREAK',
    criteria: 'Maintain a 14-day study streak',
    xpReward: 300,
    isUnlocked: false,
  },
];

class GamificationService {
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

  getUserXp(studentId: string): number {
    const key = `${STORAGE_KEYS.XP_PREFIX}${studentId}`;
    return this.getStorage<number>(key, 0);
  }

  addXp(studentId: string, points: number): { newTotal: number; levelUp: boolean; newLevel: number } {
    const current = this.getUserXp(studentId);
    const prevLevel = Math.floor(current / 250) + 1;
    const newTotal = current + points;
    const newLevel = Math.floor(newTotal / 250) + 1;

    const key = `${STORAGE_KEYS.XP_PREFIX}${studentId}`;
    this.setStorage(key, newTotal);

    return {
      newTotal,
      levelUp: newLevel > prevLevel,
      newLevel,
    };
  }

  getGamificationStats(studentId: string): GamificationStats {
    const totalXp = this.getUserXp(studentId);
    const level = Math.floor(totalXp / 250) + 1;
    const currentLevelXp = totalXp % 250;
    const nextLevelXp = 250;
    const levelProgressPercent = Math.round((currentLevelXp / nextLevelXp) * 100);
    const streak = dailyReportService.getActiveStreakDays();

    const unlocked = OFFICIAL_BADGES.filter((b) => b.isUnlocked);

    return {
      totalXp,
      level,
      currentLevelXp,
      nextLevelXp,
      levelProgressPercent,
      currentStreak: streak,
      longestStreak: streak,
      rank: 1,
      unlockedBadges: unlocked,
    };
  }

  getLeaderboard(currentUserStudentId: string): LeaderboardEntry[] {
    const xp = this.getUserXp(DEMO_USERS.student1.id);
    const streak = dailyReportService.getActiveStreakDays();
    return [
      {
        rank: 1,
        studentId: DEMO_USERS.student1.id,
        studentName: DEMO_USERS.student1.name,
        avatarSeed: DEMO_USERS.student1.avatarSeed,
        totalXp: xp,
        level: Math.floor(xp / 250) + 1,
        streakDays: streak,
        badgeCount: OFFICIAL_BADGES.filter((b) => b.isUnlocked).length,
        isCurrentUser: currentUserStudentId === DEMO_USERS.student1.id,
      },
    ];
  }
}

export const gamificationService = new GamificationService();
