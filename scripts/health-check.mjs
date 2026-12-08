#!/usr/bin/env node
// فحص صحة بيئة محلية سريع (P3.6) — لا يحتاج شبكة ولا قاعدة بيانات متصلة؛
// يتحقق فقط من وجود الإعدادات الأساسية قبل محاولة تشغيل المشروع، فيوفّر وقت
// تشخيص الأخطاء الشائعة ("نسيت .env"، "نسخة Node خاطئة"). لا يطبع أي قيمة من
// محتوى `.env` — فقط هل الملف موجود وهل المتغيرات المطلوبة فيه غير فارغة.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(fileURLToPath(import.meta.url), '../..');
let requiredFailures = 0;

// فحص إلزامي: يُحتسب بالـexit code. فشل أي فحص هنا = exit 1.
function check(label, ok, hint) {
  console.log(`${ok ? '✅' : '❌'} ${label}`);
  if (!ok) {
    requiredFailures++;
    if (hint) console.log(`   → ${hint}`);
  }
}

// معلومة/اختيارية فقط — لا تُحتسب بالـexit code مهما كانت نتيجتها، ولا تُعرض
// برمز ✅/❌ (قد يُقرأ كنجاح/فشل فحص خطأً)؛ إصلاح لثغرة سابقة فعلية كانت تكتب
// `existsSync(...) || true` فتنجح دوماً بلا قيمة تحقق حقيقية.
function info(label, detail) {
  console.log(`ℹ️  ${label}${detail ? ` — ${detail}` : ''}`);
}

function readEnvVar(envFilePath, key) {
  if (!existsSync(envFilePath)) return null;
  const content = readFileSync(envFilePath, 'utf8');
  const match = content.match(new RegExp(`^${key}=(.*)$`, 'm'));
  return match ? match[1].trim() : null;
}

// 1) إصدار Node مطابق لـ.nvmrc (إلزامي — عدم مطابقته سبب شائع لإخفاقات غامضة)
const nvmrc = readFileSync(path.join(root, '.nvmrc'), 'utf8').trim();
const currentMajor = process.version.replace('v', '').split('.')[0];
check(
  `Node ${process.version} يطابق .nvmrc (${nvmrc}+)`,
  Number(currentMajor) >= Number(nvmrc),
  `شغّل 'nvm use' أو ثبّت Node ${nvmrc} أو أحدث.`
);

// 2) backend/.env — إلزامي لتشغيل الباكند، ويجب أن يحوي DATABASE_URL فعلياً لا
// مجرد وجود الملف فارغاً أو بقالب غير معدَّل.
const backendEnvPath = path.join(root, 'backend/.env');
const backendEnvExists = existsSync(backendEnvPath);
check(
  'backend/.env موجود',
  backendEnvExists,
  'انسخه من backend/.env.example وعدّل DATABASE_URL على الأقل.'
);
if (backendEnvExists) {
  const dbUrl = readEnvVar(backendEnvPath, 'DATABASE_URL');
  check(
    'DATABASE_URL مضبوط فعلياً بـbackend/.env (غير فارغ)',
    Boolean(dbUrl && dbUrl.length > 0),
    'الباكند لن يقلع بلا DATABASE_URL — اضبطه بقاعدة PostgreSQL فعلية.'
  );
}

// 3) .env بالجذر (الواجهة) — اختياري حقاً بالتطوير المحلي (localhost:8080
// الافتراضي كافٍ)، فيُعرض كمعلومة فقط، لا كفحص ناجح/فاشل.
info(
  '.env بالجذر (الواجهة)',
  existsSync(path.join(root, '.env'))
    ? 'موجود'
    : 'غير موجود — مقبول بالتطوير المحلي (localhost:8080 افتراضي)، مطلوب لبناء إنتاجي (VITE_API_URL)'
);

// 4) node_modules مثبَّتة (الجذر والـbackend) — إلزامي
check('node_modules بالجذر مثبَّتة (npm ci)', existsSync(path.join(root, 'node_modules')), 'شغّل: npm ci');
check(
  'backend/node_modules مثبَّتة (npm --prefix backend ci)',
  existsSync(path.join(root, 'backend/node_modules')),
  'شغّل: npm --prefix backend ci'
);

console.log(
  requiredFailures === 0
    ? '\nكل الفحوص الإلزامية نظيفة.'
    : `\n${requiredFailures} فحصاً إلزامياً يحتاج انتباهاً أعلاه.`
);
// الـexit code يعكس الفحوص الإلزامية (check) فقط — لا المعلوماتية (info).
process.exit(requiredFailures === 0 ? 0 : 1);
