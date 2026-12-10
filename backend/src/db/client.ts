import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema/index.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL غير معرَّف — راجع backend/.env.example');
}

// مُصدَّرة أيضاً (لا داخلية فقط) ليستخدمها server.ts لفحص اتصال حقيقي بـ/health
// ولإغلاق pool الاتصالات بإغلاق تدريجي عند SIGTERM/SIGINT (P3.3).
export const queryClient = postgres(connectionString);
export const db = drizzle(queryClient, { schema });
