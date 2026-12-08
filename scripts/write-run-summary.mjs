#!/usr/bin/env node
// تسجيل موحَّد لنتائج التشغيل (P3.5) — بديل للممارسة اليدوية السابقة
// (TEST-LOG.md/UI-TEST-LOG.md مُحدَّثة يدوياً بعد كل تشغيل، بلا بنية ثابتة).
// الاستخدام: node scripts/write-run-summary.mjs <اسم الفحص> <pass|fail> ["ملاحظة اختيارية"]
// مثال: node scripts/write-run-summary.mjs test:api pass
//       node scripts/write-run-summary.mjs test:ui fail "2 إخفاق — rate-limit 429"
//
// يُلحق سطر JSON واحد لكل تشغيل بـrun-log.jsonl (مُستثنى من Git — سجل محلي
// للمطوّر، لا للنشر؛ نظيره بـCI هو ناتج الـworkflow نفسه بـGitHub Actions).
import { appendFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(fileURLToPath(import.meta.url), '../..');
const logDir = path.join(root, 'test-results');
const logFile = path.join(logDir, 'run-log.jsonl');

const [checkName, status, note] = process.argv.slice(2);

if (!checkName || !['pass', 'fail'].includes(status)) {
  console.error('الاستخدام: node scripts/write-run-summary.mjs <اسم الفحص> <pass|fail> ["ملاحظة"]');
  process.exit(1);
}

if (!existsSync(logDir)) mkdirSync(logDir, { recursive: true });

const entry = {
  timestamp: new Date().toISOString(),
  check: checkName,
  status,
  note: note ?? null,
  nodeVersion: process.version,
};

appendFileSync(logFile, JSON.stringify(entry) + '\n', 'utf8');
console.log(`سُجِّل: ${checkName} = ${status}${note ? ` (${note})` : ''} → ${path.relative(root, logFile)}`);
