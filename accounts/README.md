# 7donuts Accounts

One sign-in for The Azeroth Agenda, Campfire and Tabard, served at
`https://accounts.7donuts.dev`. A person signs in once with Battle.net or
Discord, links the other if they like, and every site after that signs them
in without asking. Signing out on one site signs them out of the others in
that browser; "Sign out everywhere" on the account page does it on every
device.

The sites keep their own accounts, sessions and cookies. The hub only answers
"who is this" when a site asks, which is why each site can turn it on and off
with one setting and nothing about its own data changes.

- [PROTOCOL.md](PROTOCOL.md): what a site sends and receives. Start here.
- `src/app.js`: every route. `src/store.js`: the tables. `src/crypto.js`:
  PKCE, signatures, token encryption (shared with the Agenda's client in
  `../worker/hub.js`).
- `src/index.js`: the Worker and its one Durable Object, whose SQLite is the
  directory.
- Tests: `../tests/accounts-hub.test.js` (the hub through a simulated
  browser) and `../tests/agenda-hub.test.js` (the Agenda and the hub
  together). `npm test` at the repository root runs both.

## Why it is built this way

- **Its own worker, not inside a site.** Each site already owns a session
  model and a database; putting the directory in one of them would make the
  other two depend on it for every sign-in. A separate worker can be deployed,
  rotated or switched off on its own.
- **A Durable Object with SQLite.** One small database with strict
  read-then-write steps (spend a code once, merge two accounts) and no D1
  provisioning step in the deploy. A single instance is far more than three
  hobby sites need.
- **Authorization code with PKCE, no JWTs.** The site learns who signed in
  from a server-to-server call it authenticates with its own secret, so there
  is no token in a browser to steal or forge, and a code that leaks from a URL
  is useless without the verifier the browser kept.
- **Host-only cookies everywhere.** Campfire and Tabard use `__Host-`
  cookies so no sibling site can set a session on them. A shared
  `.7donuts.dev` cookie would have undone that.
- **Battle.net id stays the key.** The hub returns the same Battle.net account
  id each site already stores, so no site migrates any data. The hub's own
  `account.id` is informational.

## Setting it up

### 1. Deploy the hub

A push to `main` runs the `deploy-accounts` job in
`.github/workflows/deploy.yml`, which deploys this folder as the
`7donuts-accounts` worker on the `accounts.7donuts.dev` custom domain.

The Cloudflare API token in the repository's `CLOUDFLARE_API_TOKEN` secret
needs, beyond what the Agenda's deploy already uses, the right to create a
Workers custom domain on the `7donuts.dev` zone (in the token editor: Zone,
Workers Routes, Edit, and Zone, DNS, Edit, for that zone). If the job fails
on the domain, add those and re-run it. The job is separate, so the Agenda
deploys regardless.

To deploy by hand instead: `npx wrangler deploy --config accounts/wrangler.jsonc`.

Until its secret is set the hub answers 503 on every page, and nothing uses it.

### 2. Tell Battle.net and Discord about the hub

The hub reuses the Agenda's Battle.net app and Campfire's Discord app, so the
same people see the same app names they already approved. Each needs one more
redirect URI:

| Where | Add this redirect URI |
|---|---|
| https://develop.battle.net/access/clients, the Agenda's client | `https://accounts.7donuts.dev/callback/battlenet` |
| https://discord.com/developers/applications, Campfire's app, OAuth2 | `https://accounts.7donuts.dev/callback/discord` |

Keep the existing URIs: the sites still use them while the hub is off.

### 3. Secrets

`tools/accounts-setup.sh` (run from a machine logged in with
`npx wrangler login`) does all of it without writing anything to disk:

- `HUB_SECRET` on the hub: 32 random bytes. It signs the hub's cookies and
  CSRF tokens and derives the key that encrypts stored Battle.net tokens.
  Rotating it signs everyone out of the hub (not out of the sites) and
  discards stored Battle.net tokens, which Battle.net reissues on next sign-in.
- `BNET_CLIENT_ID`, `BNET_CLIENT_SECRET`, `DISCORD_CLIENT_ID`,
  `DISCORD_CLIENT_SECRET` on the hub: the script asks for them.
- One shared secret per site: `CLIENT_SECRET_AGENDA` / `_CAMPFIRE` /
  `_TABARD` on the hub, and the same value as `ACCOUNTS_CLIENT_SECRET` on
  that site's worker.

Then visit `https://accounts.7donuts.dev/account` and sign in once to check.

### 4. Switch the sites over

`tools/accounts-setup.sh --enable-only` sets `ACCOUNTS_URL` on the three
site workers. It is set as a secret rather than a `vars` entry so that it
needs no commit and survives deploys (all three use `keep_vars`); don't also
add it to a `wrangler.jsonc`, or the deploy will refuse the duplicate name.
`--disable` removes it again and every site goes back to its own sign-in
immediately, with nobody's data affected.

What changes on each site when it is on:

- **Agenda:** "Connect Battle.net" and the Forever page's sign-in go through
  the hub (always asking for Battle.net, because the Agenda reads characters).
  Sign-out goes on to the hub. `POST /auth/hub/logout` receives sign-outs.
- **Campfire:** a single "Sign in with 7donuts Accounts" button; linking and
  unlinking move to the hub's account page.
- **Tabard:** the site sign-in goes through the hub; the Discord bot's own
  `/link` flows are unchanged.

## Data the hub keeps

| Table | What | How long |
|---|---|---|
| `account` | id, display name, created and last-seen times | until deleted |
| `login` | provider, provider user id, display name, Battle.net region and token (AES-GCM encrypted, about 24 hours) | until unlinked |
| `session` | SHA-256 of the session token, account, times | 30 days |
| `code` | SHA-256 of a sign-in code | 60 seconds, single use |
| `grant_` | which sites an account has signed in to, first and last time | until deleted |

The Discord token is used once to read the user id and name, and dropped.

## Known gaps

- No account deletion page yet; delete by hand from the Durable Object if
  asked (the sites have their own deletion flows for their own data).
- Back-channel sign-out is best effort, not retried: a site that is down when
  someone signs out keeps its session until that session expires.
- Battle.net issues no refresh tokens, so a site that needs a live token and
  finds the stored one under 15 minutes from expiry sends the person through
  Battle.net again, which normally completes without a prompt.
