export interface ProfileStats {
  followersCount: number;
  followingCount: number;
}

export interface UserProfileData {
  id: string;
  username: string;
  aminoId: string;
  avatarUrl: string;
  bannerUrl: string;
  bio: string;
  level: number;
  xp: number;
  lastDailyXpDate?: string;
  coins: number;
  stats: ProfileStats;
  createdAt?: number;
  updatedAt?: number;
}
