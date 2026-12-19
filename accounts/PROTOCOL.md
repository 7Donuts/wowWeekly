# 7donuts Accounts: the protocol a site speaks

One sign-in for The Azeroth Agenda, Campfire and Tabard. The accounts
service at `https://accounts.7donuts.dev` (the "hub") knows who a person is
and which Battle.net and Discord logins are theirs. Each site keeps its own
session, its own host-only cookie and its own account tables; the hub only
answers "who is this", once, and then the site signs the person in its own
way.

It is a deliberately small authorization-code flow with PKCE, in the shape
of OpenID Connect but without JWTs: the site learns who signed in from a
server-to-server call authenticated with a shared secret, so there is no
token for a browser to carry or forge.

Why not a shared `.7donuts.dev` cookie: Campfire and Tabard use `__Host-`
cookies on purpose, so no sibling site can set a session on them. A parent
domain cookie would undo that. With the hub, every site's cookie stays
host-only.

## Clients

| client_id | redirect_uri | back-channel logout URL |
|---|---|---|
| `agenda`   | `https://agenda.7donuts.dev/auth/callback`              | `https://agenda.7donuts.dev/auth/hub/logout` |
| `campfire` | `https://campfire.7donuts.dev/auth/hub/callback`        | `https://campfire.7donuts.dev/auth/hub/logout` |
| `tabard`   | `https://tabard.7donuts.dev/account/auth/hub/callback`  | `https://tabard.7donuts.dev/account/auth/hub/logout` |

Each client has one secret, held twice: on the hub as
`CLIENT_SECRET_<ID>` (upper case) and on the site as
`ACCOUNTS_CLIENT_SECRET`. The site also has `ACCOUNTS_URL`
(`https://accounts.7donuts.dev`). A site uses the hub only when both are set;
without them it keeps signing people in the way it always has, so a site can
ship this code before the hub is live.

The registry is `accounts/src/clients.js`. Redirect URIs are matched
exactly; the logout return address must be on the client's origin.

## 1. Sending someone to sign in

The site makes a state (16 to 256 characters of `A-Z a-z 0-9 - _ .`) and a
PKCE verifier (43 to 128 characters of the same), keeps both in a short-lived
HttpOnly cookie on its own host (10 minutes), and redirects the browser to:

```
GET {hub}/authorize
  ?client_id=agenda
  &redirect_uri=https://agenda.7donuts.dev/auth/callback
  &state=<state>
  &code_challenge=<base64url(SHA-256(verifier)), no padding>
  &code_challenge_method=S256
  [&prompt=none]          // answer at once: signed in or not, no pages
  [&prompt=login]         // ask again even if signed in at the hub
  [&need=battlenet]       // the site needs a Battle.net login and a live token
  [&region=us|eu|kr|tw]   // which Battle.net API region the site will call
```

The hub answers by redirecting to `redirect_uri` with either

```
?code=<43 characters>&state=<state>
```

or

```
?error=<code>&state=<state>
```

where the error is one of:

- `access_denied`: the person cancelled at Battle.net or Discord.
- `login_required`: `prompt=none` and nobody is signed in at the hub.
- `interaction_required`: `prompt=none`, signed in, but `need` is not met
  (no Battle.net login, or its token has lapsed).
- `server_error`: something on the hub failed.

A wrong `client_id`, a `redirect_uri` not registered for it, or a missing or
malformed state or challenge is never redirected anywhere: the hub shows an
error page, because redirecting would make it an open redirect.

If the person is already signed in at the hub (and `need` is met), the hub
redirects straight back without showing anything. That is the single sign-on.

## 2. Exchanging the code

On its callback the site checks `state` against its cookie, then, server to
server:

```
POST {hub}/token
Authorization: Basic base64(client_id + ":" + client_secret)
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code&code=<code>&redirect_uri=<same as above>&code_verifier=<verifier>
```

`200`:

```jsonc
{
  "account": { "id": "acc_3f9k2m...", "display": "Kael#1234" },
  "auth_time": 1766100000,          // when this person last signed in at the hub
  "sid": "9f3c0a...",               // 32 hex: the hub session (one browser) this sign-in came from
  "logins": {
    "battlenet": {                  // absent if the account has no Battle.net login
      "id": "123456789",            // the Battle.net account id (userinfo `id`/`sub`), as a string
      "battletag": "Kael#1234",
      "region": "us",
      "access_token": "EU...",      // only while the hub holds a live one
      "expires_at": 1766186400      // unix seconds
    },
    "discord": { "id": "218510314835148800", "username": "kael" }   // absent if none
  }
}
```

Errors are JSON `{ "error": ... }`: `401 invalid_client` (unknown client or
wrong secret), `400 invalid_grant` (unknown, used, expired code, or the
redirect_uri or verifier does not match), `400 invalid_request`.

A code works once, for 60 seconds, for the client and redirect_uri it was
issued to, with the verifier it was issued for.

The Battle.net access token is a bearer token for Blizzard's APIs with the
`openid wow.profile` scopes. Treat it as the site always treated its own:
use it, keep it no longer than `expires_at`, never send it to a browser.

### Mapping a hub person onto a site account

Sites keep their own accounts keyed by provider ids. On a hub sign-in the
site:

1. finds its local account by the Battle.net id, else by the Discord id,
   else makes one;
2. links whichever of the two logins the local account lacks, if no other
   local account holds it; if another one does, it signs in to the first and
   says so, rather than merging silently;
3. starts its own session.

`account.id` is stable and may be stored, but the provider ids remain the
key: they are what the sites already share.

## 3. Signing out

### From a site

The site ends its own session, then redirects to:

```
GET {hub}/logout?client_id=<id>&return=<absolute URL on the client's origin>&hint=<t>.<sig>
```

where `t` is the current unix time and `sig` is lowercase hex
`HMAC-SHA256(client_secret, "logout." + client_id + "." + t)`. With a valid
hint (at most 5 minutes old) the hub ends its own session for that browser,
tells every other site the person used (below), and redirects to `return`.
Without one it asks the person to confirm first, so a link on some other page
cannot sign anyone out.

### Back-channel: the hub telling a site

When a person signs out (from any site, or "Sign out everywhere" on the
hub), the hub POSTs to the logout URL of every other client they have used:

```
POST <logout URL>
Content-Type: application/json
X-Accounts-Signature: t=<unix seconds>,v1=<hex HMAC-SHA256(client_secret, t + "." + raw body)>

{"event":"signout","account":"acc_...","sid":"9f3c0a...","logins":{"battlenet":"123456789","discord":"2185..."},"iat":1766100000}
```

The site checks the signature in constant time and refuses anything more
than 5 minutes old, then answers `204` after ending sessions:

- with `sid`: the person signed out in one browser. End only the local
  sessions that were started from a token response carrying that `sid`
  (so a site stores the `sid` next to each session it starts from the hub).
- without `sid`: the person chose "Sign out everywhere". End every session
  the site holds for the person named by those logins that started at or
  before `iat`. It is best
effort: the hub does not retry, so a site that was down keeps its session
until it expires.

## 4. The account page

`{hub}/account` is where a person sees and links their Battle.net and
Discord logins and signs out everywhere. Sites with the hub configured link
there instead of running their own link flows.

## Security notes

- The hub's own session is a random 32-byte token in a `__Host-` cookie
  (HttpOnly, Secure, SameSite=Lax); only its SHA-256 is stored.
- Codes, sessions and states are random; codes and sessions are stored hashed.
- PKCE (S256 only) binds a code to the browser that started the sign-in, so a
  code that leaks from a URL is useless on its own.
- Battle.net tokens are stored encrypted (AES-GCM, key derived from
  `HUB_SECRET`) and handed only to registered clients over the token call.
- Forms on the hub carry a CSRF token tied to the session and check `Origin`.
- Linking a login that already belongs to another hub account merges the two
  only when they hold different providers (each provider at most once per
  account) and the person has just proved control of both; otherwise it is
  refused.
