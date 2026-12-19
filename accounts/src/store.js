/* The hub's tables and every query against them. `db` is a thin interface
   ({ all, first, run, tx }) so the same code runs on a Durable Object's
   SQLite and on node:sqlite in the tests. Every call here is synchronous:
   inside a Durable Object that means a read and the write that follows it
   cannot be interleaved with another request. */

import { randomToken, sha256hex } from './crypto.js';

export const SESSION_DAYS = 30;
export const CODE_SECONDS = 60;
export const PROVIDERS = ['battlenet', 'discord'];

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS account (
     id TEXT PRIMARY KEY,
     display TEXT NOT NULL DEFAULT '',
     created_at INTEGER NOT NULL,
     last_seen_at INTEGER NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS login (
     provider TEXT NOT NULL,
     subject TEXT NOT NULL,
     account_id TEXT NOT NULL,
     display TEXT NOT NULL DEFAULT '',
     region TEXT,
     token_enc TEXT,
     token_expires_at INTEGER,
     linked_at INTEGER NOT NULL,
     PRIMARY KEY (provider, subject),
     UNIQUE (account_id, provider)
   )`,
  `CREATE TABLE IF NOT EXISTS session (
     token_hash TEXT PRIMARY KEY,
     account_id TEXT NOT NULL,
     created_at INTEGER NOT NULL,
     expires_at INTEGER NOT NULL,
     auth_time INTEGER NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS session_account ON session (account_id)`,
  `CREATE TABLE IF NOT EXISTS code (
     code_hash TEXT PRIMARY KEY,
     client_id TEXT NOT NULL,
     redirect_uri TEXT NOT NULL,
     challenge TEXT NOT NULL,
     account_id TEXT NOT NULL,
     auth_time INTEGER NOT NULL,
     sid TEXT NOT NULL,
     expires_at INTEGER NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS grant_ (
     account_id TEXT NOT NULL,
     client_id TEXT NOT NULL,
     first_at INTEGER NOT NULL,
     last_at INTEGER NOT NULL,
     PRIMARY KEY (account_id, client_id)
   )`,
];

export function migrate(db) {
  for (const s of SCHEMA) db.run(s);
}

/* ── Accounts and logins ─────────────────────────────────────────────── */

export function newAccountId() {
  return 'acc_' + randomToken(12).replace(/[-_]/g, 'x');
}

export function getAccount(db, id) {
  return db.first('SELECT id, display, created_at, last_seen_at FROM account WHERE id = ?', id);
}

export function findLogin(db, provider, subject) {
  return db.first('SELECT * FROM login WHERE provider = ? AND subject = ?', provider, String(subject));
}

export function loginsOf(db, accountId) {
  return db.all('SELECT * FROM login WHERE account_id = ? ORDER BY provider', accountId);
}

export function createAccount(db, display, now) {
  const id = newAccountId();
  db.run('INSERT INTO account (id, display, created_at, last_seen_at) VALUES (?, ?, ?, ?)', id, display || '', now, now);
  return id;
}

/** Keeps a login's display name and token current. */
export function refreshLogin(db, provider, subject, fields) {
  const { display, region, token_enc, token_expires_at } = fields;
  db.run(
    `UPDATE login SET display = COALESCE(?, display), region = COALESCE(?, region),
       token_enc = COALESCE(?, token_enc), token_expires_at = COALESCE(?, token_expires_at)
     WHERE provider = ? AND subject = ?`,
    display ?? null, region ?? null, token_enc ?? null, token_expires_at ?? null, provider, String(subject),
  );
}

export function addLogin(db, accountId, provider, subject, fields, now) {
  db.run(
    `INSERT INTO login (provider, subject, account_id, display, region, token_enc, token_expires_at, linked_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    provider, String(subject), accountId, fields.display || '', fields.region ?? null,
    fields.token_enc ?? null, fields.token_expires_at ?? null, now,
  );
}

/** The person-facing name: the BattleTag when there is one, else Discord. */
export function settleDisplay(db, accountId) {
  const ls = loginsOf(db, accountId);
  const pick = ls.find((l) => l.provider === 'battlenet') || ls[0];
  const display = pick ? pick.display : '';
  db.run('UPDATE account SET display = ? WHERE id = ?', display, accountId);
  return display;
}

/**
 * Signs someone in with a provider login: the account that holds it, or a
 * new one. Returns the account id.
 */
export function accountForLogin(db, provider, subject, fields, now) {
  return db.tx(() => {
    const found = findLogin(db, provider, subject);
    if (found) {
      refreshLogin(db, provider, subject, fields);
      db.run('UPDATE account SET last_seen_at = ? WHERE id = ?', now, found.account_id);
      settleDisplay(db, found.account_id);
      return found.account_id;
    }
    const id = createAccount(db, fields.display, now);
    addLogin(db, id, provider, subject, fields, now);
    return id;
  });
}

/**
 * Adds a login to a signed-in account. Results:
 *   'linked'   added
 *   'already'  it was already this account's
 *   'merged'   it belonged to another account with no provider in common;
 *              that account was folded into this one
 *   'conflict' it belongs to another account that shares a provider with
 *              this one, so the two cannot be combined
 *   'has-one'  this account already has a different login of that provider
 */
export function linkLogin(db, accountId, provider, subject, fields, now) {
  return db.tx(() => {
    const found = findLogin(db, provider, subject);
    if (found && found.account_id === accountId) {
      refreshLogin(db, provider, subject, fields);
      return 'already';
    }
    const mine = loginsOf(db, accountId);
    if (mine.some((l) => l.provider === provider)) return 'has-one';
    if (!found) {
      addLogin(db, accountId, provider, subject, fields, now);
      settleDisplay(db, accountId);
      return 'linked';
    }
    const theirs = loginsOf(db, found.account_id);
    const overlap = theirs.some((t) => mine.some((m) => m.provider === t.provider));
    if (overlap) return 'conflict';
    mergeInto(db, found.account_id, accountId);
    refreshLogin(db, provider, subject, fields);
    settleDisplay(db, accountId);
    return 'merged';
  });
}

function mergeInto(db, from, into) {
  db.run('UPDATE login SET account_id = ? WHERE account_id = ?', into, from);
  db.run(
    `INSERT INTO grant_ (account_id, client_id, first_at, last_at)
       SELECT ?, client_id, first_at, last_at FROM grant_ WHERE account_id = ?
       ON CONFLICT (account_id, client_id) DO UPDATE SET
         first_at = MIN(grant_.first_at, excluded.first_at),
         last_at = MAX(grant_.last_at, excluded.last_at)`,
    into, from,
  );
  db.run('DELETE FROM grant_ WHERE account_id = ?', from);
  db.run('UPDATE session SET account_id = ? WHERE account_id = ?', into, from);
  db.run('DELETE FROM code WHERE account_id = ?', from);
  db.run('DELETE FROM account WHERE id = ?', from);
}

/** Removes a login, keeping at least one. 'unlinked' | 'last' | 'missing'. */
export function unlinkLogin(db, accountId, provider) {
  return db.tx(() => {
    const mine = loginsOf(db, accountId);
    if (!mine.some((l) => l.provider === provider)) return 'missing';
    if (mine.length < 2) return 'last';
    db.run('DELETE FROM login WHERE account_id = ? AND provider = ?', accountId, provider);
    settleDisplay(db, accountId);
    return 'unlinked';
  });
}

/* ── Sessions ────────────────────────────────────────────────────────── */

export async function createSession(db, accountId, now, authTime = now) {
  const token = randomToken(32);
  const hash = await sha256hex(token);
  db.run('DELETE FROM session WHERE expires_at <= ?', now);
  db.run(
    'INSERT INTO session (token_hash, account_id, created_at, expires_at, auth_time) VALUES (?, ?, ?, ?, ?)',
    hash, accountId, now, now + SESSION_DAYS * 86400, authTime,
  );
  return { token, hash };
}

export async function readSession(db, token, now) {
  if (!token || token.length > 128) return null;
  const hash = await sha256hex(token);
  const s = db.first('SELECT * FROM session WHERE token_hash = ?', hash);
  if (!s || s.expires_at <= now) return null;
  const account = getAccount(db, s.account_id);
  if (!account) return null;
  return { ...s, account, sid: await sessionSid(hash) };
}

/** The id a site is told for one hub session: opaque, and not the session's hash. */
export async function sessionSid(hash) {
  return (await sha256hex('sid:' + hash)).slice(0, 32);
}

export function endSession(db, hash) {
  db.run('DELETE FROM session WHERE token_hash = ?', hash);
}

export function endAllSessions(db, accountId) {
  db.run('DELETE FROM session WHERE account_id = ?', accountId);
}

/* ── Authorization codes ─────────────────────────────────────────────── */

export async function issueCode(db, { clientId, redirectUri, challenge, accountId, authTime, sid }, now) {
  const code = randomToken(32);
  db.run('DELETE FROM code WHERE expires_at <= ?', now);
  db.run(
    `INSERT INTO code (code_hash, client_id, redirect_uri, challenge, account_id, auth_time, sid, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    await sha256hex(code), clientId, redirectUri, challenge, accountId, authTime, sid, now + CODE_SECONDS,
  );
  return code;
}

/** Reads and deletes in one step, so a code can be spent only once. */
export async function takeCode(db, code, now) {
  if (!code || code.length > 128) return null;
  const hash = await sha256hex(code);
  return db.tx(() => {
    const row = db.first('SELECT * FROM code WHERE code_hash = ?', hash);
    if (!row) return null;
    db.run('DELETE FROM code WHERE code_hash = ?', hash);
    return row.expires_at > now ? row : null;
  });
}

/* ── Which sites an account has used ─────────────────────────────────── */

export function touchGrant(db, accountId, clientId, now) {
  db.run(
    `INSERT INTO grant_ (account_id, client_id, first_at, last_at) VALUES (?, ?, ?, ?)
     ON CONFLICT (account_id, client_id) DO UPDATE SET last_at = excluded.last_at`,
    accountId, clientId, now, now,
  );
}

export function grantsOf(db, accountId) {
  return db.all('SELECT client_id, first_at, last_at FROM grant_ WHERE account_id = ? ORDER BY first_at', accountId);
}
