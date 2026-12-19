#!/usr/bin/env bash
# Sets up 7donuts Accounts: the hub's secrets, one shared secret per site,
# and (with --enable) the switch that moves each site's sign-in to the hub.
#
# Nothing is written to disk. Generated secrets go straight from openssl into
# `wrangler secret put` over stdin; the Battle.net and Discord credentials are
# read from the terminal without echo. Run it from a machine where
# `npx wrangler whoami` shows the 7donuts Cloudflare account.
#
#   tools/accounts-setup.sh                hub + site secrets (sites stay on their old sign-in)
#   tools/accounts-setup.sh --enable-only  point the three sites at the hub
#   tools/accounts-setup.sh --enable       both of the above in one go
#   tools/accounts-setup.sh --disable      point the sites back at their own sign-in
#
# Order of a first run (see accounts/README.md):
#   1. the hub is deployed (the deploy workflow does this on a push to main)
#   2. register the hub's redirect URIs with Battle.net and Discord
#   3. this script, without --enable
#   4. try https://accounts.7donuts.dev/account
#   5. this script with --enable-only
#
# Re-running without --enable rotates every site secret, which signs nobody
# out (sessions are each site's own) but breaks hub sign-in until the run
# finishes, so do it at a quiet moment.

set -euo pipefail

HUB=7donuts-accounts
AGENDA=azerothagenda
CAMPFIRE=campfire
TABARD=guild-identity
HUB_URL=https://accounts.7donuts.dev

WRANGLER=(npx --yes wrangler@4)

put() { # put <worker> <name>   (value on stdin)
  "${WRANGLER[@]}" secret put "$2" --name "$1" >/dev/null
  echo "  set $2 on $1"
}

ask() { # ask <prompt> -> stdout, no echo
  local v
  read -r -s -p "$1: " v </dev/tty
  echo >&2
  [ -n "$v" ] || { echo "nothing entered, stopping" >&2; exit 1; }
  printf '%s' "$v"
}

mode=${1:-}

if [ "$mode" = "--disable" ]; then
  for w in $AGENDA $CAMPFIRE $TABARD; do
    "${WRANGLER[@]}" secret delete ACCOUNTS_URL --name "$w" --force >/dev/null || true
    echo "  $w: back on its own sign-in"
  done
  exit 0
fi

if [ "$mode" != "--enable-only" ]; then
  echo "Hub secret"
  openssl rand -hex 32 | tr -d '\n' | put $HUB HUB_SECRET

  echo "Battle.net app (the Agenda's; https://develop.battle.net/access/clients)"
  ask "Battle.net client id" | put $HUB BNET_CLIENT_ID
  ask "Battle.net client secret" | put $HUB BNET_CLIENT_SECRET

  echo "Discord app (Campfire's; https://discord.com/developers/applications)"
  ask "Discord client id" | put $HUB DISCORD_CLIENT_ID
  ask "Discord client secret" | put $HUB DISCORD_CLIENT_SECRET

  echo "Site secrets: the same value on the hub and on the site"
  for pair in "AGENDA:$AGENDA" "CAMPFIRE:$CAMPFIRE" "TABARD:$TABARD"; do
    id=${pair%%:*}; worker=${pair#*:}
    s=$(openssl rand -hex 32)
    printf '%s' "$s" | put $HUB "CLIENT_SECRET_$id"
    printf '%s' "$s" | put "$worker" ACCOUNTS_CLIENT_SECRET
    unset s
  done
fi

if [ "$mode" = "--enable" ] || [ "$mode" = "--enable-only" ]; then
  echo "Switching the sites to the hub"
  for w in $AGENDA $CAMPFIRE $TABARD; do
    printf '%s' "$HUB_URL" | put "$w" ACCOUNTS_URL
  done
fi

echo "Done."
