import nodemailer from 'nodemailer';
import { env } from './env.js';

const transport = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_SECURE,
  // بلا SMTP_USER معرَّف، لا نرسل كائن auth أصلاً — يطابق سلوك Mailpit المحلي
  // الحالي حرفياً (كان بلا auth مطلقاً). بوجوده، auth حقيقي لأي مزوّد خارجي.
  ...(env.SMTP_USER ? { auth: { user: env.SMTP_USER, pass: env.SMTP_PASS } } : {}),
});

export async function sendMail(to: string, subject: string, text: string, html: string): Promise<void> {
  await transport.sendMail({ from: env.SMTP_FROM, to, subject, text, html });
}
