import { desc, eq, sql } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { communities, communityMemberships, communityRoles } from '../../db/schema/index.js';
import { detectTextLocale } from '../../lib/detectTextLocale.js';
import { generateId } from '../../lib/ids.js';
import type { CreateCommunityInput } from './schema.js';

export interface CommunityResponse {
  id: string;
  name: string;
  nameLower: string;
  typeId: string;
  iconUrl: string;
  coverUrl: string | null;
  description: string;
  rules: string;
  membersCount: number;
  createdBy: string;
  createdAt: number;
  updatedAt: number;
  language: string;
  /** نفس قيمة language — عمود واحد فقط بقاعدة البيانات، القيمة تُكرَّر هنا
   * حصراً لمطابقة CommunityEntity الحالي بالواجهة (language+locale منفصلان
   * هناك)، لا تخزين مكرَّر. راجع تعليق عمود communities.language. */
  locale: string;
}

type CommunityRow = typeof communities.$inferSelect;

export function toCommunityResponse(row: CommunityRow): CommunityResponse {
  return {
    id: row.id,
    name: row.name,
    nameLower: row.nameLower,
    typeId: row.typeId,
    iconUrl: row.iconUrl ?? '',
    coverUrl: row.coverUrl,
    description: row.description,
    rules: row.rules,
    membersCount: row.membersCount,
    createdBy: row.createdBy,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    language: row.language,
    locale: row.language,
  };
}

/**
 * ينشئ المنتدى + عضوية المالك + دوره بمعاملة واحدة — يستبدل writeBatch
 * ثلاثي المستندات بالواجهة (communitiesService.createCommunity) بمعاملة
 * SQL حقيقية، أقوى ذرياً (فيرستور كان يضمن الكتابة الذرية بلا شرط قراءة
 * مسبق، وهنا نفس الضمان + إمكانية شرط قراءة لو احتجناها لاحقاً).
 */
export async function createCommunity(userId: string, input: CreateCommunityInput): Promise<CommunityResponse> {
  const id = generateId();
  const now = Date.now();
  const nameLower = input.name.toLowerCase();
  const language = detectTextLocale(input.name);

  const row = await db.transaction(async (tx) => {
    const [community] = await tx
      .insert(communities)
      .values({
        id,
        name: input.name,
        nameLower,
        typeId: input.typeId,
        iconUrl: input.iconUrl,
        coverUrl: input.coverUrl ?? input.iconUrl,
        description: input.description,
        rules: input.rules ?? '',
        language,
        createdBy: userId,
        membersCount: 1,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    await tx.insert(communityMemberships).values({
      userId,
      communityId: id,
      xp: 0,
      level: 1,
      joinedAt: now,
    });

    await tx.insert(communityRoles).values({
      communityId: id,
      userId,
      role: 'owner',
    });

    return community;
  });

  return toCommunityResponse(row);
}

export async function getCommunityById(id: string): Promise<CommunityResponse | null> {
  const [row] = await db.select().from(communities).where(eq(communities.id, id)).limit(1);
  return row ? toCommunityResponse(row) : null;
}

/** يطابق globalCommunitiesService.getAllCommunities — أحدث ١٠٠، بلا كاش
 * بالخادم (Postgres سريع كفاية، والكاش كان تخفيفاً لحمل Firestore تحديداً). */
export async function listCommunities(): Promise<CommunityResponse[]> {
  const rows = await db.select().from(communities).orderBy(desc(communities.createdAt)).limit(100);
  return rows.map(toCommunityResponse);
}

/**
 * بحث بادئة حقيقي عبر LIKE — بديل خدعة يونيكود `` الخاصة بفيرستور
 * (docs/backend-migration.md قسم ٣). escape لـ%/_/\ لأن هذه رموز LIKE خاصة
 * قد ترد ضمن مدخل المستخدم الحر فتُكسِر النمط أو تُوسِّعه بغير قصد.
 */
export async function searchCommunities(queryText: string): Promise<CommunityResponse[]> {
  const clean = queryText.trim().toLowerCase();
  if (!clean) return [];

  const escaped = clean.replace(/[%_\\]/g, (c) => `\\${c}`);
  const rows = await db
    .select()
    .from(communities)
    .where(sql`${communities.nameLower} LIKE ${escaped + '%'} ESCAPE '\\'`)
    .orderBy(desc(communities.createdAt))
    .limit(20);
  return rows.map(toCommunityResponse);
}
