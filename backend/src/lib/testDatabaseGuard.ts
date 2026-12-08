/**
 * يستخرج اسم قاعدة البيانات فقط من connection string (مسار الـURL، لا كامل
 * النص) ليقرر هل يحتوي "test" — لا يفحص المستخدم أو كلمة المرور أو المضيف.
 * إصلاح لثغرة منطقية حقيقية: الفحص السابق كان `/test/i.test(fullUrl)`، فكان
 * يقبل خطأً رابطاً إنتاجياً فيه مستخدم اسمه مثلاً `app_test_reader` مع قاعدة
 * `amino_prod` الفعلية. دالة نقية بلا أي استيراد خارجي — قابلة للاختبار بمعزل
 * تام (`tests/unit/testDatabaseGuard.test.mjs`).
 */
export function extractDatabaseName(connectionString: string): string | null {
  try {
    const url = new URL(connectionString);
    // pathname بصيغة "/اسم_القاعدة" أو "/اسم_القاعدة?params" — new URL تفصل
    // الـquery تلقائياً عن pathname، فلا حاجة لفصلها يدوياً.
    const name = url.pathname.replace(/^\/+/, '');
    return name || null;
  } catch {
    return null;
  }
}

/** true فقط إن احتوى *اسم القاعدة نفسه* (لا الرابط كاملاً) على "test". */
export function isTestDatabaseName(connectionString: string): boolean {
  const dbName = extractDatabaseName(connectionString);
  return dbName !== null && /test/i.test(dbName);
}
