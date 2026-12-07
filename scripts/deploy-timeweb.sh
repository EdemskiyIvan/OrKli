#!/usr/bin/env bash
# Выкладка на сервер Timeweb (31.130.151.5): сборка из чистой копии HEAD у себя,
# на сервер уходят только .next, public и package*.json. Контент и заявки лежат
# на сервере в /srv/orkli/data, загрузки CMS — в /srv/orkli/uploads, их не трогаем.
set -euo pipefail
HOST=root@31.130.151.5
KEY="$HOME/.ssh/orkli_timeweb"
B=$(mktemp -d)
trap 'rm -rf "$B"' EXIT
git -C "$(dirname "$0")/.." archive HEAD | tar -x -C "$B"
cd "$B"
npm ci --no-audit --no-fund >/dev/null
NEXT_TELEMETRY_DISABLED=1 npx next build
rsync -az --delete -e "ssh -i $KEY" --exclude '.next/cache' --exclude 'public/uploads' \
  .next public package.json package-lock.json next.config.ts "$HOST:/srv/orkli/app/"
ssh -i "$KEY" "$HOST" 'cd /srv/orkli/app && ln -sfn /srv/orkli/data .data && ln -sfn /srv/orkli/uploads public/uploads \
  && chown -R orkli:orkli /srv/orkli/app && sudo -u orkli -H npm ci --omit=dev --no-audit --no-fund >/dev/null \
  && systemctl restart orkli && sleep 4 && systemctl is-active orkli'
