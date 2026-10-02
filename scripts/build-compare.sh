#!/bin/bash
# Собирает dist/: v1 (первый коммит) в корне, v2 (индиго) в /v2/, v3 (сине-голубая) в /v3/. Для сравнения на Vercel.
set -e
cd "$(dirname "$0")/.."
V1=${V1:-8183324}
LINK=$(mktemp -d); [ -d dist/.vercel ] && cp -R dist/.vercel "$LINK/"
rm -rf dist && mkdir -p dist/v2
[ -d "$LINK/.vercel" ] && cp -R "$LINK/.vercel" dist/
git archive "$V1" | tar -x -C dist --exclude=package.json
python3 scripts/make-v1.py
OUT="$PWD/dist" V1=1 node scripts/gen-pages.mjs
for f in index.html app.js content.js inner.js inner.css styles.css about blog contacts doctors documents prices promo services public; do cp -R "$f" dist/v2/; done
python3 - <<'PY'
import re,glob
for f in glob.glob('dist/v2/**/*',recursive=True):
    if not f.endswith(('.html','.js','.css')): continue
    s=open(f).read()
    s=re.sub(r'(href|src)="/(?!/)',r'\1="/v2/',s)
    s=re.sub(r'(href|src)="(styles\.css|app\.js|content\.js|public/)',r'\1="/v2/\2',s)
    s=s.replace("'/public/","'/v2/public/")
    if f.endswith('.html'): s=s.replace('<meta charset="UTF-8"','<meta name="robots" content="noindex"><meta charset="UTF-8"',1)
    open(f,'w').write(s)
PY
python3 scripts/make-v3.py
echo '{"outputDirectory":".","buildCommand":"","framework":null,"redirects":[{"source":"/v2","destination":"/v2/"},{"source":"/v3","destination":"/v3/"}]}' > dist/vercel.json
