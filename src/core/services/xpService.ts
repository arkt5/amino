import { apiFetch } from '../config/api.ts';

// Progressive XP thresholds for 20 levels.
// At Level 20, ~48,800 cumulative XP is required.
// With 12 XP daily login as the only source, level 20 takes ~4,000 days (~11 years).
export const LEVEL_THRESHOLDS: number[] = [
  0,       // Level 1 (starts at 0)
  50,      // Level 2
  150,     // Level 3
  350,     // Level 4
  700,     // Level 5
  1200,    // Level 6
  1900,    // Level 7
  2800,    // Level 8
  3900,    // Level 9
  5300,    // Level 10
  7000,    // Level 11
  9100,    // Level 12
  11600,   // Level 13
  14600,   // Level 14
  18200,   // Level 15
  22500,   // Level 16
  27600,   // Level 17
  33600,   // Level 18
  40600,   // Level 19
  48800,   // Level 20 (Max Level)
];

export const MAX_LEVEL = 20;
export const DAILY_LOGIN_XP = 12; // 10-15 XP points range

export interface LevelProgress {
  level: number;
  currentXp: number;
  currentLevelMinXp: number;
  nextLevelXp: number;
  progressPercent: number; // 0 to 100
  isMaxLevel: boolean;
}

/**
 * Calculates level and progress percentage from total accumulated XP.
 */
export function getLevelProgress(xp: number = 0): LevelProgress {
  const currentXp = Math.max(0, xp || 0);

  let level = 1;
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (currentXp >= LEVEL_THRESHOLDS[i]) {
      level = i + 1;
      break;
    }
  }

  if (level >= MAX_LEVEL) {
    return {
      level: MAX_LEVEL,
      currentXp,
      currentLevelMinXp: LEVEL_THRESHOLDS[MAX_LEVEL - 1],
      nextLevelXp: LEVEL_THRESHOLDS[MAX_LEVEL - 1],
      progressPercent: 100,
      isMaxLevel: true,
    };
  }

  const currentLevelMinXp = LEVEL_THRESHOLDS[level - 1];
  const nextLevelXp = LEVEL_THRESHOLDS[level];
  const xpInCurrentLevel = currentXp - currentLevelMinXp;
  const xpNeededForNextLevel = nextLevelXp - currentLevelMinXp;

  const rawPercent = (xpInCurrentLevel / xpNeededForNextLevel) * 100;
  const progressPercent = Math.min(100, Math.max(0, Math.round(rawPercent)));

  return {
    level,
    currentXp,
    currentLevelMinXp,
    nextLevelXp,
    progressPercent,
    isMaxLevel: false,
  };
}

export const xpService = {
  /**
   * يطابق checkDailyLoginXP — مرة واحدة لكل يوم UTC، الآن نداء خادم بدل
   * قراءة/كتابة Firestore مباشرة (المنطق نفسه نُقل بالكامل للباكند).
   * addXP العام حُذف — بلا أي مستهلك فعلي بالمشروع (تحقّقت بمسح شامل)،
   * إبقاؤه كان سيعني دالة ميتة بلا استخدام، يخالف "ممنوع تكرار كود" ضمناً.
   */
  async checkDailyLoginXP(
    userId: string
  ): Promise<{ awarded: boolean; xpAwarded: number; newXp: number; newLevel: number } | null> {
    if (!userId) return null;
    try {
      return await apiFetch('/me/xp/daily-login', { method: 'POST' });
    } catch (err) {
      console.error('Error checking daily login XP:', err);
      return null;
    }
  },
};
