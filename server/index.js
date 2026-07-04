import express from 'express';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from './db.js';
import { sign, verify } from './token.js';
import { hashPassword, verifyPassword } from './passwords.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.API_PORT || 3001;
const OTP_TTL_MS = 10 * 60 * 1000;
const RESET_TTL_MS = 60 * 60 * 1000;

const ENTITY_NAMES = ['InsuranceDeal', 'InvestmentDeal', 'Lead', 'Clause', 'SalesCode', 'CalendarEvent', 'Task'];

const app = express();
app.use(express.json());

// ---- SSE (real-time entity change notifications) ----
const sseClients = new Set();
function broadcast(entity) {
  const payload = `event: change\ndata: ${JSON.stringify({ entity })}\n\n`;
  for (const res of sseClients) res.write(payload);
}

app.get('/api/events', (req, res) => {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });
  res.flushHeaders();
  res.write(': connected\n\n');
  sseClients.add(res);
  req.on('close', () => sseClients.delete(res));
});

// ---- Auth helpers ----
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const payload = token && verify(token);
  if (!payload) return res.status(401).json({ message: 'Authentification requise' });
  req.userId = payload.sub;
  next();
}

function getUserById(id) {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
}

function publicUser(user) {
  return { id: user.id, email: user.email, role: user.role };
}

// ---- Auth routes ----
app.post('/api/auth/register', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: 'Courriel et mot de passe requis' });

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  const otpCode = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  const otpHash = hashPassword(otpCode);
  const otpExpires = Date.now() + OTP_TTL_MS;

  if (existing) {
    if (existing.verified) return res.status(409).json({ message: 'Un compte existe déjà avec ce courriel' });
    db.prepare('UPDATE users SET password_hash = ?, otp_hash = ?, otp_expires = ? WHERE id = ?')
      .run(hashPassword(password), otpHash, otpExpires, existing.id);
  } else {
    db.prepare(
      'INSERT INTO users (id, email, password_hash, role, verified, otp_hash, otp_expires, created_date) VALUES (?, ?, ?, ?, 0, ?, ?, ?)'
    ).run(crypto.randomUUID(), email, hashPassword(password), 'user', otpHash, otpExpires, new Date().toISOString());
  }

  console.log(`[auth] Code de vérification pour ${email} : ${otpCode}`);
  res.json({ success: true });
});

app.post('/api/auth/verify-otp', (req, res) => {
  const { email, otpCode } = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !user.otp_hash || !user.otp_expires) return res.status(400).json({ message: 'Code invalide' });
  if (user.otp_expires < Date.now()) return res.status(400).json({ message: 'Code expiré' });
  if (!verifyPassword(otpCode, user.otp_hash)) return res.status(400).json({ message: 'Code invalide' });

  db.prepare('UPDATE users SET verified = 1, otp_hash = NULL, otp_expires = NULL WHERE id = ?').run(user.id);
  const access_token = sign({ sub: user.id });
  res.json({ access_token });
});

app.post('/api/auth/resend-otp', (req, res) => {
  const email = typeof req.body === 'string' ? req.body : req.body?.email;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) return res.json({ success: true });
  const otpCode = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  db.prepare('UPDATE users SET otp_hash = ?, otp_expires = ? WHERE id = ?')
    .run(hashPassword(otpCode), Date.now() + OTP_TTL_MS, user.id);
  console.log(`[auth] Nouveau code de vérification pour ${email} : ${otpCode}`);
  res.json({ success: true });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !user.verified || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ message: 'Identifiants invalides' });
  }
  const access_token = sign({ sub: user.id });
  res.json({ access_token });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const user = getUserById(req.userId);
  if (!user) return res.status(401).json({ message: 'Authentification requise' });
  res.json(publicUser(user));
});

app.post('/api/auth/forgot-password', (req, res) => {
  const { email } = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    db.prepare('INSERT INTO reset_tokens (token, user_id, expires) VALUES (?, ?, ?)')
      .run(token, user.id, Date.now() + RESET_TTL_MS);
    console.log(`[auth] Lien de réinitialisation pour ${email} : http://localhost:5173/reset-password?token=${token}`);
  }
  res.json({ success: true });
});

app.post('/api/auth/reset-password', (req, res) => {
  const { resetToken, newPassword } = req.body || {};
  const row = db.prepare('SELECT * FROM reset_tokens WHERE token = ?').get(resetToken);
  if (!row || row.expires < Date.now()) return res.status(400).json({ message: 'Lien invalide ou expiré' });
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(newPassword), row.user_id);
  db.prepare('DELETE FROM reset_tokens WHERE token = ?').run(resetToken);
  res.json({ success: true });
});

// ---- Generic entity CRUD ----
function rowToObject(row) {
  return { id: row.id, ...JSON.parse(row.data), created_date: row.created_date, updated_date: row.updated_date };
}

function checkEntity(req, res, next) {
  if (!ENTITY_NAMES.includes(req.params.entity)) return res.status(404).json({ message: 'Entité inconnue' });
  next();
}

app.get('/api/entities/:entity', requireAuth, checkEntity, (req, res) => {
  const sort = req.query.sort || '-created_date';
  const desc = sort.startsWith('-');
  const field = desc ? sort.slice(1) : sort;
  const direction = field === 'created_date' ? (desc ? 'DESC' : 'ASC') : 'DESC';
  const rows = db
    .prepare(`SELECT * FROM entity_rows WHERE entity = ? ORDER BY created_date ${direction}`)
    .all(req.params.entity);
  res.json(rows.map(rowToObject));
});

app.post('/api/entities/:entity', requireAuth, checkEntity, (req, res) => {
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  db.prepare('INSERT INTO entity_rows (entity, id, data, created_date, updated_date) VALUES (?, ?, ?, ?, ?)')
    .run(req.params.entity, id, JSON.stringify(req.body || {}), now, now);
  broadcast(req.params.entity);
  res.json(rowToObject({ id, data: JSON.stringify(req.body || {}), created_date: now, updated_date: now }));
});

app.put('/api/entities/:entity/:id', requireAuth, checkEntity, (req, res) => {
  const existing = db.prepare('SELECT * FROM entity_rows WHERE entity = ? AND id = ?').get(req.params.entity, req.params.id);
  if (!existing) return res.status(404).json({ message: 'Introuvable' });
  const merged = { ...JSON.parse(existing.data), ...req.body };
  const now = new Date().toISOString();
  db.prepare('UPDATE entity_rows SET data = ?, updated_date = ? WHERE entity = ? AND id = ?')
    .run(JSON.stringify(merged), now, req.params.entity, req.params.id);
  broadcast(req.params.entity);
  res.json(rowToObject({ id: req.params.id, data: JSON.stringify(merged), created_date: existing.created_date, updated_date: now }));
});

app.delete('/api/entities/:entity/:id', requireAuth, checkEntity, (req, res) => {
  db.prepare('DELETE FROM entity_rows WHERE entity = ? AND id = ?').run(req.params.entity, req.params.id);
  broadcast(req.params.entity);
  res.json({ success: true });
});

// ---- Static production build (optional: `npm run build` then `node server/index.js`) ----
const distPath = path.join(__dirname, '..', 'dist');
app.use(express.static(distPath));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(distPath, 'index.html'), (err) => { if (err) next(); });
});

app.listen(PORT, () => {
  console.log(`[server] API locale démarrée sur http://localhost:${PORT}`);
});
