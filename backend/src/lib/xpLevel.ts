// منقول حرفياً من core/services/xpService.ts بالواجهة (الجزء النقي فقط —
// LEVEL_THRESHOLDS وgetLevelProgress، بلا اتصال Firestore). مستخدَم من كل
// من مستوى المستخدم العام ومستوى العضوية المحلي بكل منتدى — نفس الصيغة.

export const LEVEL_THRESHOLDS: number[] = [
  0, 50, 150, 350, 700, 1200, 1900, 2800, 3900, 5300, 7000, 9100, 11600, 14600, 18200, 22500, 27600,
  33600, 40600, 48800,
];

export const MAX_LEVEL = 20;
export const DAILY_LOGIN_XP = 12;

export interface LevelProgress {
  level: number;
  currentXp: number;
  currentLevelMinXp: number;
  nextLevelXp: number;
  progressPercent: number;
  isMaxLevel: boolean;
}

export function getLevelProgress(xp = 0): LevelProgress {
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

  return { level, currentXp, currentLevelMinXp, nextLevelXp, progressPercent, isMaxLevel: false };
}
