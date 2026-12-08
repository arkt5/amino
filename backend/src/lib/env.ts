import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  PORT: z.coerce.number().int().positive().default(8080),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(300),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(10),
  RATE_LIMIT_DISABLED: z.enum(['true', 'false']).default('false').transform((value) => value === 'true'),
  SESSION_COOKIE_NAME: z.string().min(1).default('amino_session'),
  SESSION_ACCESS_TTL_MINUTES: z.coerce.number().int().positive().default(60),
  SESSION_REFRESH_TTL_DAYS: z.coerce.number().int().positive().default(30),
  REFRESH_REUSE_GRACE_SECONDS: z.coerce.number().int().min(0).max(60).default(10),
  // منفذ npm run dev بالواجهة موثَّق بـCLAUDE.md — الكوكيز تحتاج CORS
  // بـcredentials:true وorigin محدَّد صراحة (لا `*`، غير متوافق مع الكوكيز أصلاً).
  CORS_ORIGIN: z.string().min(1).default('http://localhost:3000'),
  // فارغة افتراضياً — يُتحقَّق من وجودها عند أول استخدام فعلي لمسار Google
  // OAuth فقط، لا عند إقلاع الخادم، بحيث تعمل بقية الميزات بلا تهيئتها.
  GOOGLE_CLIENT_ID: z.string().default(''),
  GOOGLE_CLIENT_SECRET: z.string().default(''),
  GOOGLE_REDIRECT_URI: z.string().default(''),
  SMTP_HOST: z.string().min(1).default('localhost'),
  SMTP_PORT: z.coerce.number().int().positive().default(1025),
  SMTP_FROM: z.string().min(1).default('no-reply@amino.local'),
  // اختيارية — فارغة افتراضياً (يطابق إعداد Mailpit المحلي الحالي بلا auth). أي
  // مزوّد SMTP حقيقي (SendGrid/Mailgun/SES) يحتاج SMTP_USER/SMTP_PASS، وغالباً
  // SMTP_SECURE=true على المنفذ 465 (انظر backend/.env.example، P3.4).
  SMTP_USER: z.string().default(''),
  SMTP_PASS: z.string().default(''),
  SMTP_SECURE: z.enum(['true', 'false']).default('false').transform((value) => value === 'true'),
  PASSWORD_RESET_BASE_URL: z.string().min(1).default('http://localhost:3000/reset-password'),
}).refine(
  (config) => !(config.NODE_ENV === 'production' && config.RATE_LIMIT_DISABLED),
  {
    message: 'RATE_LIMIT_DISABLED cannot be enabled in production',
    path: ['RATE_LIMIT_DISABLED'],
  },
);

export const env = envSchema.parse(process.env);
