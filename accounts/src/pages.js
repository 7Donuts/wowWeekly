/* The hub's few pages, in the same warm vanilla look as Campfire, with no
   assets and no script: everything is a link or a form. */

export function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

const CSS = `
:root{color-scheme:dark;--ink:#eadfc5;--muted:#b6a58a;--gold:#e5bd69;--gold-bright:#ffe3a1;--edge:#70532a}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;background:radial-gradient(ellipse 85% 600px at 50% 0,rgba(176,100,36,.16),transparent 80%),#100d09;color:var(--ink);font:18px/1.55 Alegreya,Georgia,serif}
a{color:var(--gold);text-underline-offset:4px}a:hover{color:var(--gold-bright)}
:focus-visible{outline:2px solid var(--gold-bright);outline-offset:3px}
.wrap{max-width:640px;margin:0 auto;padding:40px 20px 64px}
.brand{display:flex;align-items:center;gap:12px;margin-bottom:28px;font:900 22px Cinzel,Georgia,serif;letter-spacing:.08em;color:#ebc57b;text-shadow:0 2px 2px #000;text-decoration:none}
.brand small{display:block;font:700 10px Cinzel,Georgia,serif;letter-spacing:.22em;color:#a88e62;text-transform:uppercase}
.mark{width:40px;height:44px;border:1px solid #826035;background:radial-gradient(ellipse at 50% 80%,#82401855,transparent 80%),#160f09;clip-path:polygon(0 0,100% 0,100% 80%,50% 100%,0 80%);display:grid;place-items:center;font-size:20px}
.frame{padding:28px;border:1px solid #886738;border-radius:3px;background:linear-gradient(rgba(25,19,12,.95),rgba(18,14,9,.98));box-shadow:inset 0 0 0 3px #080604,inset 0 0 0 4px #4e3b21,0 8px 24px #0004}
.frame+.frame{margin-top:20px}
h1,h2{margin:0 0 12px;font-family:Cinzel,Georgia,serif;color:#ebc57b;text-shadow:0 2px 2px #000;line-height:1.25}
h1{font-size:26px}h2{font-size:18px}
p{margin:0 0 14px}.muted{color:var(--muted)}
.label{font:700 11px/1.5 Cinzel,Georgia,serif;letter-spacing:.14em;text-transform:uppercase;color:#d3ad65}
.stack{display:flex;flex-direction:column;gap:12px}
.row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid #ba955026}
.row:last-child{border-bottom:0}
.btn,.btn2{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:10px 20px;font:700 13px/1.4 Cinzel,Georgia,serif;letter-spacing:.04em;color:#ffe3a1;text-shadow:0 1px 1px #000;text-decoration:none;border:1px solid #a1783d;border-radius:2px;background:linear-gradient(#8e271a,#641910 55%,#461109);box-shadow:inset 0 0 0 2px #210905,0 3px 6px #0005;cursor:pointer}
.btn:hover{background:linear-gradient(#ad3523,#7b2115 55%,#57150c);color:#fff0bd}
.btn2{color:#d6c097;border-color:#70532a;background:linear-gradient(#3b2b1b,#21180f)}
.btn2:hover{color:#ffe3a1;border-color:#b28a4e}
.bnet{background:linear-gradient(#1d4f8a,#123461 55%,#0b2142);border-color:#4f86c6;box-shadow:inset 0 0 0 2px #06142a,0 3px 6px #0005}
.bnet:hover{background:linear-gradient(#2763a8,#17427a 55%,#0e2a55)}
.discord{background:linear-gradient(#5865f2,#4049b8 55%,#2d3488);border-color:#8d96ff;box-shadow:inset 0 0 0 2px #151a4d,0 3px 6px #0005}
.discord:hover{background:linear-gradient(#6a76ff,#4a54cc 55%,#353d9a)}
.wide{width:100%}
form{margin:0}
.note{padding:12px 14px;border:1px solid #70532a;background:#1d140b;border-radius:2px}
.warn{border-color:#a1783d;background:#2b1a0c}
footer{margin-top:28px;font-size:14px;color:var(--muted);text-align:center}
footer a{color:var(--muted)}
`;

export function page(title, body, { status = 200, headers = {} } = {}) {
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>${esc(title)} · 7donuts Accounts</title>
<style>${CSS}</style></head><body><div class="wrap">
<a class="brand" href="/account"><span class="mark" aria-hidden="true">&#128273;</span><span>7donuts Accounts<small>One sign-in for every site</small></span></a>
${body}
<footer>The Azeroth Agenda · Campfire · Tabard</footer>
</div></body></html>`;
  return new Response(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      ...headers,
    },
  });
}

export function messagePage(title, text, { status = 200, link = '/account', linkText = 'Your account' } = {}) {
  return page(title, `<div class="frame"><h1>${esc(title)}</h1><p>${esc(text)}</p>
<p><a class="btn2" href="${esc(link)}">${esc(linkText)}</a></p></div>`, { status });
}

function listNames(names) {
  return names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
}

const PROVIDER_LABEL = { battlenet: 'Battle.net', discord: 'Discord' };

/** The sign-in choice. `ctx`: { clientName, need, region, ready, session, csrf, signedOut } */
export function signinPage(ctx) {
  const regionQ = ctx.region ? `?region=${encodeURIComponent(ctx.region)}` : '';
  const intro = ctx.clientName
    ? `<p>Sign in to continue to <strong>${esc(ctx.clientName)}</strong>. The same sign-in works on every 7donuts site.</p>`
    : `<p>One account for The Azeroth Agenda, Campfire and Tabard.</p>`;
  const notes = [];
  if (ctx.signedOut) notes.push(`<p class="note">You are signed out of 7donuts Accounts.</p>`);
  if (ctx.need === 'battlenet') notes.push(`<p class="note">${esc(ctx.clientName || 'This site')} reads your characters from Battle.net, so it needs a Battle.net sign-in.</p>`);

  let link = '';
  if (ctx.session && ctx.need === 'battlenet' && ctx.ready.battlenet) {
    link = `<div class="frame"><h2>Add Battle.net to your account</h2>
<p>You are signed in as <strong>${esc(ctx.session.account.display || 'your account')}</strong> without a Battle.net login.
Link one and you keep a single account.</p>
<form method="post" action="/link/battlenet${regionQ}"><input type="hidden" name="csrf" value="${esc(ctx.csrf)}">
<button class="btn bnet wide" type="submit">Link Battle.net to this account</button></form></div>`;
  }

  const buttons = [];
  if (ctx.ready.battlenet) buttons.push(`<a class="btn bnet wide" href="/signin/battlenet${regionQ}">Sign in with Battle.net</a>`);
  if (ctx.ready.discord && ctx.need !== 'battlenet') buttons.push(`<a class="btn discord wide" href="/signin/discord">Sign in with Discord</a>`);
  if (!buttons.length) buttons.push(`<p class="note warn">Sign-in is not available right now.</p>`);

  const heading = link ? 'Or use a different account' : 'Sign in';
  return page('Sign in', `${link}<div class="frame"><h1>${heading}</h1>${intro}${notes.join('')}
<div class="stack">${buttons.join('')}</div>
<p class="muted" style="margin-top:16px;font-size:15px">Sign in with either one; you can link the other from your account page so both lead to the same place.</p></div>`);
}

/** The signed-in account page. */
export function accountPage(ctx) {
  const { account, logins, grants, clients, csrf, ready, flash } = ctx;
  const has = Object.fromEntries(logins.map((l) => [l.provider, l]));
  const rows = ['battlenet', 'discord'].map((p) => {
    const l = has[p];
    if (l) {
      const unlink = logins.length > 1
        ? `<form method="post" action="/account/unlink"><input type="hidden" name="csrf" value="${esc(csrf)}"><input type="hidden" name="provider" value="${p}"><button class="btn2" type="submit">Unlink</button></form>`
        : `<span class="muted" style="font-size:14px">Your only sign-in</span>`;
      return `<div class="row"><div><div class="label">${PROVIDER_LABEL[p]}</div>${esc(l.display || l.subject)}</div>${unlink}</div>`;
    }
    const add = ready[p]
      ? `<form method="post" action="/link/${p}"><input type="hidden" name="csrf" value="${esc(csrf)}"><button class="btn ${p === 'battlenet' ? 'bnet' : 'discord'}" type="submit">Link ${PROVIDER_LABEL[p]}</button></form>`
      : `<span class="muted" style="font-size:14px">Not available</span>`;
    return `<div class="row"><div><div class="label">${PROVIDER_LABEL[p]}</div><span class="muted">Not linked</span></div>${add}</div>`;
  }).join('');

  const used = grants.map((g) => clients[g.client_id]).filter(Boolean);
  const sites = Object.entries(clients).map(([id, c]) => {
    const seen = grants.find((g) => g.client_id === id);
    return `<div class="row"><div><div class="label">${esc(c.name)}</div><span class="muted">${seen ? 'Signed in here before' : 'Not used yet'}</span></div><a class="btn2" href="${esc(c.origin)}/">Open</a></div>`;
  }).join('');

  return page('Your account', `${flash ? `<p class="note">${esc(flash)}</p>` : ''}
<div class="frame"><h1>${esc(account.display || 'Your account')}</h1>
<p class="muted">Either login below signs you in to every 7donuts site as the same person.</p>${rows}</div>
<div class="frame"><h2>Sites</h2>${sites}</div>
<div class="frame"><h2>Sign out</h2>
<p class="muted">Signing out here ends this browser's sign-in. Signing out everywhere also signs you out of ${used.length ? esc(listNames(used.map((c) => c.name))) : 'every site'} on all your devices.</p>
<div class="stack"><form method="post" action="/logout"><input type="hidden" name="csrf" value="${esc(csrf)}"><button class="btn2 wide" type="submit">Sign out</button></form>
<form method="post" action="/account/signout-all"><input type="hidden" name="csrf" value="${esc(csrf)}"><button class="btn wide" type="submit">Sign out everywhere</button></form></div></div>`);
}

export function confirmLogoutPage(ctx) {
  return page('Sign out', `<div class="frame"><h1>Sign out?</h1>
<p>You are signed in as <strong>${esc(ctx.display || 'your account')}</strong>. Sign out of 7donuts Accounts in this browser${ctx.clientName ? `, then go back to ${esc(ctx.clientName)}` : ''}?</p>
<div class="stack"><form method="post" action="/logout"><input type="hidden" name="csrf" value="${esc(ctx.csrf)}">
<input type="hidden" name="client_id" value="${esc(ctx.clientId || '')}"><input type="hidden" name="return" value="${esc(ctx.ret || '')}">
<button class="btn wide" type="submit">Sign out</button></form>
<a class="btn2 wide" href="${esc(ctx.ret || '/account')}">Stay signed in</a></div></div>`);
}
