import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript/lib/typescript.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function walk(directory) {
  const { readdir } = await import('node:fs/promises');
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(absolute));
    else if (/\.(?:ts|tsx)$/.test(entry.name)) files.push(absolute);
  }
  return files;
}

function getLiteralPath(expression, source) {
  if (ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression)) return expression.text;
  if (ts.isTemplateExpression(expression)) {
    const spans = [...expression.templateSpans];
    const last = spans.at(-1);
    // Query strings are sometimes appended through a `qs` variable whose value starts with `?`.
    // It is not part of the route path and must not be treated as a path parameter.
    if (last && /^(?:qs|queryString|queryParams|searchParams)$/.test(last.expression.getText(source).trim())) spans.pop();
    return expression.head.text + spans.map((span) => `:param${span.literal.text}`).join('');
  }
  return null;
}

function normalizePath(value) {
  const withoutQuery = value.split('?', 1)[0] ?? value;
  return withoutQuery.replace(/\/{2,}/g, '/').replace(/\/$/, '') || '/';
}

function routeMatches(template, actual) {
  const expectedParts = normalizePath(template).split('/').filter(Boolean);
  const actualParts = normalizePath(actual).split('/').filter(Boolean);
  if (expectedParts.length !== actualParts.length) return false;
  return expectedParts.every((part, index) => part.startsWith(':') || part === actualParts[index]);
}

function methodForCall(node) {
  const options = node.arguments[1];
  if (!options || !ts.isObjectLiteralExpression(options)) return 'GET';
  const methodProperty = options.properties.find((property) =>
    ts.isPropertyAssignment(property)
    && ((ts.isIdentifier(property.name) && property.name.text === 'method')
      || (ts.isStringLiteral(property.name) && property.name.text === 'method')),
  );
  if (!methodProperty || !ts.isPropertyAssignment(methodProperty)) return 'GET';
  const initializer = methodProperty.initializer;
  if (ts.isStringLiteral(initializer)) return initializer.text.toUpperCase();
  return null;
}

const frontendFiles = [
  ...await walk(path.join(root, 'src/features')),
  ...await walk(path.join(root, 'src/core/services')),
];
const frontendCalls = [];
const unsupported = [];

for (const absolute of frontendFiles) {
  const sourceText = await readFile(absolute, 'utf8');
  const source = ts.createSourceFile(absolute, sourceText, ts.ScriptTarget.Latest, true, absolute.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  function visit(node) {
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      const name = ts.isIdentifier(expression) ? expression.text
        : ts.isPropertyAccessExpression(expression) ? expression.name.text : '';
      if (name === 'apiFetch' || name === 'subscribeSSE') {
        const arg = node.arguments[0];
        const route = arg ? getLiteralPath(arg, source) : null;
        const method = name === 'subscribeSSE' ? 'GET' : methodForCall(node);
        const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
        const relative = path.relative(root, absolute).split(path.sep).join('/');
        if (!route || !method) unsupported.push(`${relative}:${line} (${name})`);
        else frontendCalls.push({ method, route: normalizePath(route), file: relative, line, caller: name });
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}

const backendFiles = await walk(path.join(root, 'backend/src/modules'));
const registrations = [];
const pattern = /app\.(get|post|put|patch|delete)\(\s*(['"])([^'"]+)\2/g;
for (const absolute of backendFiles.filter((file) => file.endsWith('/routes.ts'))) {
  const contents = await readFile(absolute, 'utf8');
  for (const match of contents.matchAll(pattern)) {
    registrations.push({ method: match[1].toUpperCase(), route: normalizePath(match[3]), file: path.relative(root, absolute).split(path.sep).join('/') });
  }
}

const unmatched = frontendCalls.filter((call) => !registrations.some((route) =>
  route.method === call.method && routeMatches(route.route, call.route),
));

// P2.8 (خطة الجاهزية للـOpen Source): الاتجاه المعاكس — مسارات باكند مسجَّلة
// بلا أي استدعاء واجهة مطابق إطلاقاً. إعلامي فقط، لا يُفشل الفحص: مسار كهذا
// قد يكون مستهلكاً مستقبلاً (تطبيق أندرويد مخطَّط بـCLAUDE.md) أو من مستهلك
// خارجي غير هذه الواجهة، لا بالضرورة كوداً ميتاً — يحتاج حكماً بشرياً، لا حذفاً
// آلياً.
const calledRouteKeys = new Set(frontendCalls.map((call) => `${call.method} ${call.route}`));
const orphanedBackendRoutes = registrations.filter((route) => {
  // تطابق نفس منطق routeMatches (معاملات :param) بدل مطابقة نصية حرفية.
  return ![...calledRouteKeys].some((key) => {
    const [method, callRoute] = key.split(' ', 2);
    return method === route.method && routeMatches(route.route, callRoute);
  });
});

if (unsupported.length) {
  console.error('API calls whose path/method could not be statically resolved:');
  for (const call of unsupported) console.error(`- ${call}`);
}
if (unmatched.length) {
  console.error('Frontend API calls without a matching registered backend route:');
  for (const call of unmatched) console.error(`- ${call.method} ${call.route} — ${call.file}:${call.line}`);
}
if (orphanedBackendRoutes.length) {
  console.log(`\nBackend routes with no matching frontend caller found (informational — not a failure, review manually, ${orphanedBackendRoutes.length} found):`);
  for (const route of orphanedBackendRoutes) console.log(`- ${route.method} ${route.route} — ${route.file}`);
}
if (unsupported.length || unmatched.length) process.exitCode = 1;
else console.log(`\nAPI contract route check passed: ${frontendCalls.length} frontend calls matched ${registrations.length} backend route registrations.`);
