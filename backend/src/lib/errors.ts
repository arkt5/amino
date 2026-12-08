/**
 * خطأ API موحَّد — status code + رمز آلي مستقر (لا نص حر) يقرّره العميل
 * ليقرّر السلوك (مثل isSessionExpiredErrorCode بـauthService.ts الحالي)،
 * ورسالة بشرية بالإنجليزية فقط — الترجمة تخص الواجهة، لا الباكند (نفس مبدأ
 * "البيانات المخزَّنة محايدة لغوياً" بـdocs/decisions.md #22 مطبَّقاً هنا
 * على استجابات API أيضاً).
 */
export class ApiError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function unauthorized(code: string, message = 'Unauthorized'): ApiError {
  return new ApiError(401, code, message);
}

export function badRequest(code: string, message: string): ApiError {
  return new ApiError(400, code, message);
}

export function conflict(code: string, message: string): ApiError {
  return new ApiError(409, code, message);
}

export function notFound(code: string, message = 'Not found'): ApiError {
  return new ApiError(404, code, message);
}

export function forbidden(code: string, message = 'Forbidden'): ApiError {
  return new ApiError(403, code, message);
}
