/* The sites allowed to sign people in through the hub. A client is usable
   only once its secret is set on the hub (CLIENT_SECRET_<ID>), so a site can
   be listed here before it is ready without anything being able to act as
   it. Redirect URIs are matched exactly; logout returns must be on the
   client's origin. */

export const CLIENTS = {
  agenda: {
    name: 'The Azeroth Agenda',
    origin: 'https://agenda.7donuts.dev',
    redirects: ['https://agenda.7donuts.dev/auth/callback'],
    logout: 'https://agenda.7donuts.dev/auth/hub/logout',
    secretVar: 'CLIENT_SECRET_AGENDA',
  },
  campfire: {
    name: 'Campfire',
    origin: 'https://campfire.7donuts.dev',
    redirects: ['https://campfire.7donuts.dev/auth/hub/callback'],
    logout: 'https://campfire.7donuts.dev/auth/hub/logout',
    secretVar: 'CLIENT_SECRET_CAMPFIRE',
  },
  tabard: {
    name: 'Tabard',
    origin: 'https://tabard.7donuts.dev',
    redirects: ['https://tabard.7donuts.dev/account/auth/hub/callback'],
    logout: 'https://tabard.7donuts.dev/account/auth/hub/logout',
    secretVar: 'CLIENT_SECRET_TABARD',
  },
};

export function getClient(env, id, registry = CLIENTS) {
  if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(registry, id)) return null;
  const c = registry[id];
  const secret = env && env[c.secretVar];
  if (!secret || String(secret).length < 32) return null;
  return { id, ...c, secret: String(secret) };
}

export function allClients(env, registry = CLIENTS) {
  return Object.keys(registry).map((id) => getClient(env, id, registry)).filter(Boolean);
}

/** An absolute URL on the client's own origin, or null. */
export function clientReturn(client, value) {
  if (!client || typeof value !== 'string' || value.length > 2048) return null;
  try {
    const u = new URL(value);
    return u.origin === client.origin ? u.href : null;
  } catch {
    return null;
  }
}
