/* Small Web Crypto helpers for the accounts hub. Everything here runs the
   same in a Worker and in Node 22, which is what lets the tests exercise the
   real code instead of a copy. */

const enc = new TextEncoder();
const dec = new TextDecoder();

export function b64url(bytes) {
  let s = '';
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function b64urlBytes(str) {
  const s = String(str).replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(s + '==='.slice((s.length + 3) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function hex(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = '';
  for (let i = 0; i < b.length; i++) s += b[i].toString(16).padStart(2, '0');
  return s;
}

/** n random bytes as base64url: 32 bytes gives 43 characters. */
export function randomToken(n = 32) {
  return b64url(crypto.getRandomValues(new Uint8Array(n)));
}

export async function sha256(str) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(str)));
}

export async function sha256hex(str) {
  return hex(await sha256(str));
}

/** PKCE S256: base64url(SHA-256(verifier)) without padding. */
export async function pkceChallenge(verifier) {
  return b64url(await sha256(verifier));
}

async function hmacKey(secret) {
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
}

export async function hmacHex(secret, message) {
  const key = await hmacKey(secret);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(message)));
}

/** Compares two strings without returning early on the first difference. */
export function safeEqual(a, b) {
  a = String(a); b = String(b);
  let diff = a.length ^ b.length;
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

/* Every derived secret comes from HUB_SECRET with a label, so one value in
   the dashboard covers cookie signing, CSRF tokens and token encryption
   without any of them being usable as another. */
export async function derive(hubSecret, label) {
  return hmacHex(hubSecret, 'derive.' + label);
}

/** A tamper-evident value for a cookie: base64url(JSON).hmac. */
export async function seal(hubSecret, label, obj) {
  const body = b64url(enc.encode(JSON.stringify(obj)));
  const sig = await hmacHex(await derive(hubSecret, label), body);
  return body + '.' + sig;
}

export async function unseal(hubSecret, label, value) {
  if (!value || typeof value !== 'string') return null;
  const i = value.lastIndexOf('.');
  if (i < 1) return null;
  const body = value.slice(0, i);
  const sig = value.slice(i + 1);
  const want = await hmacHex(await derive(hubSecret, label), body);
  if (!safeEqual(sig, want)) return null;
  try { return JSON.parse(dec.decode(b64urlBytes(body))); } catch { return null; }
}

async function aesKey(hubSecret) {
  const raw = await crypto.subtle.importKey('raw', enc.encode(hubSecret), 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt: enc.encode('7donuts-accounts'), info: enc.encode('provider-token') },
    raw, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'],
  );
}

/** AES-GCM with a fresh 12-byte IV, stored as iv.ciphertext in base64url. */
export async function encrypt(hubSecret, plaintext) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(hubSecret), enc.encode(plaintext));
  return b64url(iv) + '.' + b64url(ct);
}

export async function decrypt(hubSecret, sealed) {
  try {
    const [iv, ct] = String(sealed).split('.');
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64urlBytes(iv) }, await aesKey(hubSecret), b64urlBytes(ct));
    return dec.decode(pt);
  } catch {
    return null;
  }
}

/* The signatures the hub and the sites exchange. Both sides of each live
   here so the reference client and the tests use the same definition. */

export async function logoutHint(clientSecret, clientId, t) {
  return t + '.' + await hmacHex(clientSecret, 'logout.' + clientId + '.' + t);
}

export async function checkLogoutHint(clientSecret, clientId, hint, now, maxAge = 300) {
  const m = /^(\d{9,12})\.([0-9a-f]{64})$/.exec(String(hint || ''));
  if (!m) return false;
  const t = Number(m[1]);
  if (Math.abs(now - t) > maxAge) return false;
  return safeEqual(m[2], await hmacHex(clientSecret, 'logout.' + clientId + '.' + t));
}

export async function signBody(clientSecret, t, body) {
  return 't=' + t + ',v1=' + await hmacHex(clientSecret, t + '.' + body);
}

export async function checkBodySignature(clientSecret, header, body, now, maxAge = 300) {
  const m = /^t=(\d{9,12}),v1=([0-9a-f]{64})$/.exec(String(header || ''));
  if (!m) return false;
  const t = Number(m[1]);
  if (Math.abs(now - t) > maxAge) return false;
  return safeEqual(m[2], await hmacHex(clientSecret, t + '.' + body));
}
