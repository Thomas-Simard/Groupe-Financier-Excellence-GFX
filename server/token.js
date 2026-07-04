import crypto from 'crypto';
import { getOrCreateSecret } from './secret.js';

const SECRET = getOrCreateSecret();
const ONE_WEEK = 7 * 24 * 60 * 60 * 1000;

function base64url(input) {
  return Buffer.from(input).toString('base64url');
}

export function sign(payload, ttlMs = ONE_WEEK) {
  const body = { ...payload, exp: Date.now() + ttlMs };
  const encoded = base64url(JSON.stringify(body));
  const signature = crypto.createHmac('sha256', SECRET).update(encoded).digest('base64url');
  return `${encoded}.${signature}`;
}

export function verify(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [encoded, signature] = token.split('.');
  const expected = crypto.createHmac('sha256', SECRET).update(encoded).digest('base64url');
  if (signature !== expected) return null;
  try {
    const body = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (body.exp && body.exp < Date.now()) return null;
    return body;
  } catch {
    return null;
  }
}
