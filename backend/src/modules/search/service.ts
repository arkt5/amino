import { or, sql } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { users } from '../../db/schema/users.js';
import { searchCommunities as searchCommunitiesService } from '../communities/service.js';

export interface SearchResultItem {
  id: string;
  type: 'community' | 'user' | 'chat' | 'other';
  title: string;
  subtitle: string;
  extraInfo?: string;
  description?: string;
  photoURL?: string;
  bgColor?: string;
  badgeColor?: string;
  badgeBorder?: string;
}

/**
 * يطابق searchService.searchCommunities حرفياً — بما فيها القيم الثابتة
 * (نص عربي بطبقة الخدمة، تدرّج زخرفي احتياطي) الموثَّقة كبند مؤجَّل بقرار
 * صريح بـdocs/deferred.md #٩: "لا تعالجها إلا بطلب صريح". tag دائماً غائب
 * بمخطّطنا (لم يكن له مسار كتابة فعلي أصلاً حتى بالنظام القديم، راجع تعليق
 * الدفعة ٦ب)، فالاحتياطي id.slice(0,10) يُطبَّق دائماً لا احتمالاً.
 */
export async function searchCommunities(queryText: string): Promise<SearchResultItem[]> {
  const clean = queryText.trim().toLowerCase();
  if (!clean) return [];

  const results = await searchCommunitiesService(clean);
  return results.map((c) => ({
    id: c.id,
    type: 'community' as const,
    title: c.name,
    subtitle: `Amino ID: ${c.id.slice(0, 10)}`,
    extraInfo: `${c.membersCount.toLocaleString()} أعضاء | ${c.language === 'en' ? 'English' : c.language === 'ru' ? 'Русский' : 'العربية'}`,
    description: c.description,
    photoURL: c.coverUrl || c.iconUrl,
    bgColor: 'linear-gradient(180deg, #183359 0%, #0d1e38 100%)',
    badgeColor: '#2b52a8',
    badgeBorder: '#60a5fa',
  }));
}

/**
 * يطابق searchService.searchUsers — بحث بادئة حقيقي (LIKE) على aminoIdLower
 * وusernameLower معاً، دمج بلا تكرار بمعرّف المستخدم. escape لـ%/_/\ نفس
 * نمط بحث المنتديات بالدفعة ٦ب.
 */
export async function searchUsers(queryText: string): Promise<SearchResultItem[]> {
  const clean = queryText.trim().replace(/^@/, '').toLowerCase();
  if (!clean) return [];

  const escaped = clean.replace(/[%_\\]/g, (c) => `\\${c}`);
  const pattern = `${escaped}%`;

  const rows = await db
    .select()
    .from(users)
    .where(
      or(
        sql`${users.aminoIdLower} LIKE ${pattern} ESCAPE '\\'`,
        sql`${users.usernameLower} LIKE ${pattern} ESCAPE '\\'`,
      ),
    )
    .limit(40);

  const seen = new Set<string>();
  const items: SearchResultItem[] = [];
  for (const row of rows) {
    if (seen.has(row.id)) continue;
    seen.add(row.id);
    const handle = row.aminoId || row.id.slice(0, 8);
    items.push({
      id: row.id,
      type: 'user',
      title: row.username || 'مستخدم',
      subtitle: handle.startsWith('@') ? handle : `@${handle}`,
      extraInfo: `${row.followersCount.toLocaleString()} متابعين`,
      description: row.bio,
      photoURL: row.avatarUrl ?? undefined,
    });
  }
  return items;
}

export type SearchTab = 'communities' | 'users' | 'chats' | 'others';

/** يطابق searchService.performSearch — chats/others بلا تنفيذ بالنظام الأصلي أيضاً، تُعاد [] بنفس السلوك. */
export async function performSearch(tab: SearchTab, queryText: string): Promise<SearchResultItem[]> {
  const trimmed = queryText.trim();
  if (!trimmed) return [];

  switch (tab) {
    case 'communities':
      return searchCommunities(trimmed);
    case 'users':
      return searchUsers(trimmed);
    case 'chats':
    case 'others':
    default:
      return [];
  }
}
