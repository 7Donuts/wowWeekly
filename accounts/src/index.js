/* Entry point for accounts.7donuts.dev. Every request goes to one Durable
   Object, whose SQLite database is the directory of accounts, logins and
   sessions. One instance is plenty for three hobby sites, and it makes each
   read-then-write (spending a code, merging two accounts) atomic without any
   locking. */

import { DurableObject } from 'cloudflare:workers';
import { createHub } from './app.js';

export class Directory extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    const sql = ctx.storage.sql;
    const db = {
      all: (q, ...p) => sql.exec(q, ...p).toArray(),
      first: (q, ...p) => sql.exec(q, ...p).toArray()[0] ?? null,
      run: (q, ...p) => { const c = sql.exec(q, ...p); c.toArray(); return c.rowsWritten; },
      tx: (fn) => ctx.storage.transactionSync(fn),
    };
    this.hub = createHub({ db, env });
  }

  fetch(request) {
    return this.hub.handle(request);
  }
}

export default {
  async fetch(request, env) {
    const stub = env.DIRECTORY.get(env.DIRECTORY.idFromName('main'));
    return stub.fetch(request);
  },
};
