/**
 * عميل الباكند الخاص — نقطة الاتصال الوحيدة بالخادم الجديد (يستبدل
 * core/config/firebase.ts). كل خدمة تستورد apiFetch/apiStream من هنا فقط،
 * محصور بطبقة الخدمات تماماً كما كان firebase.ts (القسم ١ من CLAUDE.md).
 */

const _env = (import.meta as unknown as {
  env?: Record<string, string | undefined> & { PROD?: boolean };
}).env;

// في بناء إنتاجي (PROD=true) بلا VITE_API_URL، نرفض الرجوع الصامت لـlocalhost
// (كان هذا OSP-05 بخطة الجاهزية للـOpen Source: بناء إنتاج قد يشير لـlocalhost
// بدل API المنشور فعلياً دون أي خطأ يُنبّه لذلك). في التطوير المحلي (PROD=false
// أو غير معرَّف) يبقى localhost:8080 افتراضياً مريحاً كما كان.
if (_env?.PROD && !_env.VITE_API_URL) {
  throw new Error(
    'VITE_API_URL غير مضبوط لبناء إنتاجي. عرّفه في بيئة البناء قبل `npm run build` ' +
      '(راجع .env.example) — لا يوجد قيمة احتياطية آمنة لإنتاج حقيقي.'
  );
}

export const API_BASE_URL: string = _env?.VITE_API_URL || 'http://localhost:8080';

/** خطأ API موحَّد — يحمل `code` بنفس شكل أخطاء Firebase السابقة (`err.code`)
 * حتى تبقى دوال تصنيف الأخطاء الحالية بالواجهة (مثل mapAuthError) تعمل بأقل
 * تعديل ممكن، فقط بقيم رمز جديدة. */
export class ApiClientError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

let refreshInFlight: Promise<boolean> | null = null;

/** يحاول تجديد الجلسة مرة واحدة مع مشاركة الطلب المتزامن بين المستدعين. */
async function tryRefresh(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = fetch(`${API_BASE_URL}/auth/refresh`, { method: 'POST', credentials: 'include' })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

export function refreshSession(): Promise<boolean> {
  return tryRefresh();
}

export interface ApiFetchOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  /** لا يحاول تجديد الجلسة عند 401 — لمسارات المصادقة نفسها (تفادي حلقة). */
  skipRefresh?: boolean;
}

/**
 * نداء REST عادي بكوكيز الجلسة (credentials:'include'). عند 401 برمز
 * auth/invalid-access-token أو auth/missing-access-token يحاول تجديد الجلسة مرة واحدة صامتة عبر
 * /auth/refresh ثم يعيد الطلب الأصلي مرة واحدة فقط — يطابق تجربة SDK
 * فيربيز الذي كان يجدّد التوكن تلقائياً خلف الكواليس.
 */
export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const doFetch = async (): Promise<Response> =>
    fetch(`${API_BASE_URL}${path}`, {
      method: options.method || 'GET',
      credentials: 'include',
      headers: options.body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });

  let response = await doFetch();

  if (response.status === 401 && !options.skipRefresh) {
    let code: string | undefined;
    try {
      code = (await response.clone().json())?.error?.code;
    } catch {
      // لا جسم JSON صالح — تابع بلا رمز، سيُعامَل كخطأ 401 عادي أدناه.
    }
    if (code === 'auth/invalid-access-token' || code === 'auth/missing-access-token') {
      const refreshed = await tryRefresh();
      if (refreshed) {
        response = await doFetch();
      }
    }
  }

  if (!response.ok) {
    let code = 'unknown-error';
    let message = `Request failed with status ${response.status}`;
    try {
      const data = await response.json();
      if (data?.error?.code) code = data.error.code;
      if (data?.error?.message) message = data.error.message;
    } catch {
      // لا جسم JSON — استخدم الافتراضي أعلاه.
    }
    throw new ApiClientError(response.status, code, message);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
