/**
 * Minimal local SMTP sink + Mailpit-shaped HTTP API (test double, P2.6).
 *
 * Lets the Playwright suite's real password-reset flow (8ب) run end-to-end
 * on machines without Docker/Mailpit: captures outgoing mail on SMTP 1025
 * and serves it over the subset of the Mailpit HTTP API the suite probes
 * (GET /api/v1/info, /api/v1/messages, /api/v1/message/:id) on 8025.
 *
 * This is a local development convenience only — not a mail server, no
 * persistence, no auth. Prefer real Mailpit (see docs/testing.md) for
 * anything beyond local runs.
 *
 * Usage: node scripts/mailpit-stub.mjs   (then npm run test:ui)
 */
import { createServer as createSmtpServer } from 'node:net';
import { createServer as createHttpServer } from 'node:http';

const messages = [];
let counter = 0;

function handleSmtp(socket) {
  socket.write('220 stub ESMTP ready\r\n');
  let buffer = '';
  let inData = false;
  let dataBuf = '';
  let mailFrom = '';
  let rcpts = [];
  socket.setEncoding('utf8');
  socket.on('data', (chunk) => {
    buffer += chunk;
    for (;;) {
      const idx = buffer.indexOf('\n');
      if (idx === -1) break;
      const line = buffer.slice(0, idx).replace(/\r$/, '');
      buffer = buffer.slice(idx + 1);
      if (inData) {
        if (line === '.') {
          inData = false;
          counter += 1;
          const id = `stub-${counter}`;
          messages.push({ ID: id, From: mailFrom, To: [...rcpts], Raw: dataBuf });
          console.log(`[stub] captured message ${id} -> ${rcpts.join(',')}`);
          dataBuf = '';
          socket.write('250 OK queued\r\n');
        } else {
          dataBuf += `${line}\n`;
        }
        continue;
      }
      const cmd = line.toUpperCase();
      if (cmd.startsWith('EHLO') || cmd.startsWith('HELO')) socket.write('250-stub greets\r\n250 OK\r\n');
      else if (cmd.startsWith('MAIL FROM')) { mailFrom = line; socket.write('250 OK\r\n'); }
      else if (cmd.startsWith('RCPT TO')) { rcpts.push(line); socket.write('250 OK\r\n'); }
      else if (cmd === 'DATA') { inData = true; dataBuf = ''; socket.write('354 End data with <CR><LF>.<CR><LF>\r\n'); }
      else if (cmd === 'RSET') { mailFrom = ''; rcpts = []; socket.write('250 OK\r\n'); }
      else if (cmd === 'NOOP') socket.write('250 OK\r\n');
      else if (cmd === 'QUIT') { socket.write('221 Bye\r\n'); socket.end(); return; }
      else socket.write('250 OK\r\n');
    }
  });
  socket.on('error', () => {});
}

const smtp = createSmtpServer(handleSmtp);
smtp.listen(1025, '127.0.0.1', () => console.log('[stub] SMTP on 1025'));

const http = createHttpServer((req, res) => {
  const url = new URL(req.url, 'http://localhost:8025');
  const json = (obj) => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
  if (url.pathname === '/api/v1/info') return json({ Version: 'stub-1.0', Messages: messages.length });
  if (url.pathname === '/api/v1/messages') {
    return json({ total: messages.length, messages: messages.map((m) => ({ ID: m.ID, From: m.From, To: m.To, Subject: (m.Raw.match(/^Subject: (.*)$/m) || [])[1] ?? '' })) });
  }
  const detail = url.pathname.match(/^\/api\/v1\/message\/(.+)$/);
  if (detail) {
    const msg = messages.find((m) => m.ID === decodeURIComponent(detail[1]));
    if (!msg) { res.writeHead(404); return res.end('{}'); }
    // Real Mailpit returns decoded MIME parts; our capture is raw SMTP data,
    // so serve it with quoted-printable decoding applied (=3D -> =, soft
    // line breaks removed) or URLs in the body break apart.
    const decoded = msg.Raw
      .replace(/=\n/g, '')
      .replace(/=([0-9A-Fa-f]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
    return json({ ID: msg.ID, From: msg.From, To: msg.To, Text: decoded, HTML: decoded });
  }
  res.writeHead(404); res.end('{}');
});
http.listen(8025, '127.0.0.1', () => console.log('[stub] HTTP API on 8025'));
