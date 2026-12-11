/**
 * Reset the isolated test database between runs (P2.3).
 *
 * Truncates every table in the `public` schema so `tests/api-smoke.mjs` and
 * the Playwright suite start from an empty database without dropping the
 * schema or re-running migrations.
 *
 * Safety (mirrors the boot guard in src/lib/testDatabaseGuard.ts): refuses
 * to run unless the DATABASE_URL's database name itself contains "test",
 * and refuses outright when NODE_ENV=production. A reset against a
 * development/production database would destroy real data — this script
 * must never be pointed at one.
 *
 * Usage:
 *   DATABASE_URL=postgres://amino:amino@localhost:5432/amino_test \
 *     npm --prefix backend run db:reset-test
 */
import 'dotenv/config';
import postgres from 'postgres';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL غير معرَّف — مرّره صراحةً (مثال: .../amino_test). انظر backend/.env.test.example.');
  process.exit(1);
}
if (process.env.NODE_ENV === 'production') {
  console.error('NODE_ENV=production — رُفض التفريغ منعاً لتدمير بيانات حقيقية بالخطأ.');
  process.exit(1);
}

let databaseName;
try {
  databaseName = decodeURIComponent(new URL(connectionString).pathname.replace(/^\//, ''));
} catch {
  console.error('DATABASE_URL غير صالح كرابط — تعذر استخراج اسم القاعدة للتحقق من الحارس.');
  process.exit(1);
}
if (!databaseName.toLowerCase().includes('test')) {
  console.error(
    `اسم القاعدة "${databaseName}" لا يحتوي على "test" — رُفض التفريغ. ` +
      'استخدم قاعدة اختبار معزولة (مثال: amino_test) — انظر docs/testing.md (P2.3).',
  );
  process.exit(1);
}

const sql = postgres(connectionString, { max: 1 });
try {
  const tables = await sql`
    select tablename from pg_tables where schemaname = 'public' order by tablename
  `;
  if (tables.length === 0) {
    console.log(`لا جداول في "${databaseName}" — لا شيء لتفريغه (شغّل db:migrate أولاً على الأرجح).`);
  } else {
    const names = tables.map(({ tablename }) => `"public"."${tablename.replaceAll('"', '""')}"`).join(', ');
    await sql.unsafe(`truncate table ${names} restart identity cascade`);
    console.log(`فُرّغت ${tables.length} جدول في قاعدة الاختبار "${databaseName}" (restart identity cascade).`);
  }
} finally {
  await sql.end();
}
