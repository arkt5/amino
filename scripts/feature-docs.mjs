import { readdir, readFile, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const generatedDir = path.join(root, 'docs/features/_generated');
const checkOnly = process.argv.includes('--check');
const writeMode = process.argv.includes('--write');

if (checkOnly && writeMode) {
  throw new Error('Use either --check or --write, not both.');
}

async function listFiles(directory) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch {
    return [];
  }
  const files = [];
  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await listFiles(absolute));
    else if (entry.isFile()) files.push(path.relative(root, absolute).split(path.sep).join('/'));
  }
  return files.sort();
}

async function listDirectories(directory) {
  try {
    return (await readdir(directory, { withFileTypes: true }))
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
  } catch {
    return [];
  }
}

function titleCase(value) {
  return value.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function classify(relativePath) {
  const parts = relativePath.split('/');
  const area = parts[2] ?? 'root';
  const filename = parts.at(-1) ?? relativePath;
  const category = parts[3] ?? '';
  if (filename === 'index.ts') return 'مدخل التصدير';
  if (category === 'components') return 'واجهة/مكوّن';
  if (category === 'hooks') return 'Hook';
  if (category === 'services') return 'خدمة';
  if (category === 'types') return 'أنواع';
  if (category === 'utils') return 'أداة مساعدة';
  if (category === 'constants') return 'ثوابت';
  return 'ملف';
}

const featureDirs = await listDirectories(path.join(root, 'src/features'));
const backendModules = await listDirectories(path.join(root, 'backend/src/modules'));
const frontendFiles = await listFiles(path.join(root, 'src/features'));
const backendFiles = await listFiles(path.join(root, 'backend/src/modules'));

const frontendGroups = new Map();
for (const feature of featureDirs) frontendGroups.set(feature, frontendFiles.filter((file) => file.startsWith(`src/features/${feature}/`)));

const inventory = [
  '# جرد مصادر الوظائف — مولّد آلياً',
  '',
  '> لا تعدّل هذا الملف يدوياً. يُولّد من شجرة `src/features/` و`backend/src/modules/` بالأمر `npm run docs:features:update`.',
  '',
  `- أقسام الواجهة: ${featureDirs.length}`,
  `- وحدات الباكند: ${backendModules.length}`,
  `- ملفات Feature: ${frontendFiles.length}`,
  `- ملفات وحدات Backend: ${backendFiles.length}`,
  '',
  '## ملفات الواجهة حسب القسم',
  '',
];

for (const [feature, files] of frontendGroups) {
  inventory.push(`### ${titleCase(feature)} (${files.length})`, '');
  for (const file of files) inventory.push(`- \`${file}\` — ${classify(file)}`);
  inventory.push('');
}

inventory.push('## ملفات وحدات الباكند', '');
for (const module of backendModules) {
  const files = backendFiles.filter((file) => file.startsWith(`backend/src/modules/${module}/`));
  inventory.push(`### ${titleCase(module)} (${files.length})`, '');
  for (const file of files) inventory.push(`- \`${file}\``);
  inventory.push('');
}

const routeRows = [];
const routePattern = /app\.(get|post|put|patch|delete)\(\s*(['"])([^'"]+)\2/g;
for (const file of backendFiles.filter((entry) => entry.endsWith('/routes.ts'))) {
  const source = await readFile(path.join(root, file), 'utf8');
  for (const match of source.matchAll(routePattern)) {
    routeRows.push({ method: match[1].toUpperCase(), route: match[3], module: file.split('/')[3], source: file });
  }
}
routeRows.sort((left, right) => left.module.localeCompare(right.module)
  || left.route.localeCompare(right.route)
  || left.method.localeCompare(right.method));

const api = [
  '# سجل مسارات API — مولّد من تسجيل Fastify',
  '',
  '> هذا الملف يحصي المسارات المسجلة نصياً في ملفات `routes.ts` فقط؛ لا يصف صلاحياتها أو حمولة الطلب/الرد. هذه التفاصيل تبقى في `backend/API.md` والمخططات والخدمات.',
  '',
  `- عدد المسارات المسجلة: ${routeRows.length}`,
  `- وحدات الباكند ذات المسارات: ${new Set(routeRows.map((row) => row.module)).size}`,
  '',
  '| الوحدة | الطريقة | المسار | ملف التسجيل |',
  '|---|---|---|---|',
  ...routeRows.map((row) => `| ${row.module} | ${row.method} | \`${row.route}\` | \`${row.source}\` |`),
  '',
].join('\n');

const generated = new Map([
  [path.join(generatedDir, 'source-inventory.md'), inventory.join('\n')],
  [path.join(generatedDir, 'api-routes.md'), api],
]);

if (writeMode) {
  for (const [file, content] of generated) await writeFile(file, content, 'utf8');
  console.log(`Updated ${generated.size} generated feature documents.`);
} else {
  const stale = [];
  for (const [file, expected] of generated) {
    let actual = '';
    try { actual = await readFile(file, 'utf8'); } catch {}
    if (actual !== expected) stale.push(path.relative(root, file).split(path.sep).join('/'));
  }
  if (stale.length) {
    console.error(`Generated feature documents are stale: ${stale.join(', ')}. Run npm run docs:features:update.`);
    process.exitCode = 1;
  } else {
    console.log('Generated feature inventory and API route registry are up to date.');
  }
}

// Validate file references in authored feature documents. Generated inventories are checked by exact regeneration above.
const featureDocs = (await listFiles(path.join(root, 'docs/features')))
  .filter((file) => file.endsWith('.md') && !file.includes('/_generated/'));
const missingReferences = [];
const pathPattern = /`((?:src|backend|tests|scripts|docs)\/[A-Za-z0-9_./-]+)`/g;
for (const file of featureDocs) {
  const content = await readFile(path.join(root, file), 'utf8');
  for (const match of content.matchAll(pathPattern)) {
    const reference = match[1];
    try { await access(path.join(root, reference)); }
    catch { missingReferences.push(`${file} -> ${reference}`); }
  }
}

const requiredFeatures = [...featureDirs, 'presence', 'core'];
for (const feature of requiredFeatures) {
  const overview = path.join(root, `docs/features/${feature}/overview.md`);
  try { await access(overview); }
  catch { missingReferences.push(`missing overview: docs/features/${feature}/overview.md`); }
}

if (missingReferences.length) {
  console.error('Feature documentation references are invalid:\n' + missingReferences.map((entry) => `- ${entry}`).join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Feature documentation references passed (${featureDocs.length} authored Markdown files).`);
}
