/* Battle.net and Discord, the two ways to prove who you are. Each provider
   knows how to start its OAuth flow and how to turn a callback code into
   { subject, display, region?, token?, expiresIn? }. */

export const REGIONS = ['us', 'eu', 'kr', 'tw'];

export function bnetBase(region) {
  return region === 'us' || !REGIONS.includes(region) ? 'https://oauth.battle.net' : `https://${region}.battle.net/oauth`;
}

export const PROVIDER_INFO = {
  battlenet: { name: 'Battle.net', envId: 'BNET_CLIENT_ID', envSecret: 'BNET_CLIENT_SECRET' },
  discord: { name: 'Discord', envId: 'DISCORD_CLIENT_ID', envSecret: 'DISCORD_CLIENT_SECRET' },
};

export function providerReady(env, provider) {
  const p = PROVIDER_INFO[provider];
  return !!(p && env[p.envId] && env[p.envSecret]);
}

export function authorizeUrl(env, provider, { redirectUri, state, region }) {
  if (provider === 'battlenet') {
    const q = new URLSearchParams({
      client_id: env.BNET_CLIENT_ID,
      scope: 'openid wow.profile',
      redirect_uri: redirectUri,
      response_type: 'code',
      state,
    });
    return `${bnetBase(region)}/authorize?${q}`;
  }
  if (provider === 'discord') {
    const q = new URLSearchParams({
      client_id: env.DISCORD_CLIENT_ID,
      scope: 'identify',
      redirect_uri: redirectUri,
      response_type: 'code',
      state,
      prompt: 'none',
    });
    return `https://discord.com/oauth2/authorize?${q}`;
  }
  throw new Error('unknown provider');
}

async function postForm(fetchFn, url, form, basic) {
  const headers = { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' };
  if (basic) headers.Authorization = 'Basic ' + btoa(basic);
  const res = await fetchFn(url, { method: 'POST', headers, body: new URLSearchParams(form) });
  if (!res.ok) throw new Error(`token exchange failed (${res.status})`);
  return res.json();
}

async function getJson(fetchFn, url, token) {
  const res = await fetchFn(url, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } });
  if (!res.ok) throw new Error(`profile read failed (${res.status})`);
  return res.json();
}

export async function exchange(env, provider, { code, redirectUri, region }, fetchFn = fetch) {
  if (provider === 'battlenet') {
    const base = bnetBase(region);
    const tok = await postForm(fetchFn, `${base}/token`, {
      grant_type: 'authorization_code', code, redirect_uri: redirectUri,
    }, `${env.BNET_CLIENT_ID}:${env.BNET_CLIENT_SECRET}`);
    if (!tok.access_token) throw new Error('no access token');
    const me = await getJson(fetchFn, `${base}/userinfo`, tok.access_token);
    const subject = String(me.id ?? me.sub ?? '');
    if (!/^\d{1,20}$/.test(subject)) throw new Error('unexpected Battle.net user id');
    return {
      subject,
      display: String(me.battletag || '').slice(0, 64),
      region: REGIONS.includes(region) ? region : 'us',
      token: tok.access_token,
      expiresIn: Number(tok.expires_in) || 86400,
    };
  }
  if (provider === 'discord') {
    const tok = await postForm(fetchFn, 'https://discord.com/api/oauth2/token', {
      grant_type: 'authorization_code', code, redirect_uri: redirectUri,
      client_id: env.DISCORD_CLIENT_ID, client_secret: env.DISCORD_CLIENT_SECRET,
    });
    if (!tok.access_token) throw new Error('no access token');
    const me = await getJson(fetchFn, 'https://discord.com/api/users/@me', tok.access_token);
    const subject = String(me.id || '');
    if (!/^\d{1,20}$/.test(subject)) throw new Error('unexpected Discord user id');
    // The Discord token is not kept: no site needs to call Discord as the person.
    return { subject, display: String(me.global_name || me.username || '').slice(0, 64), username: String(me.username || '') };
  }
  throw new Error('unknown provider');
}
