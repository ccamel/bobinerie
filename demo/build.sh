#!/bin/sh
set -eu

cd "$(dirname "$0")/.."
site=out/etabli
deps=demo/node_modules

npm ci --prefix demo
docker buildx build --platform linux/arm64 --file demo/Dockerfile \
    --output "type=local,dest=$site" .

mkdir -p "$site/vendor/unkernel" "$site/notices"
cp banner.webp demo/site/index.html demo/site/etabli.css demo/site/etabli.mjs "$site/"
cp demo/site/notices.html "$site/notices/index.html"
cp "$deps/@xterm/xterm/css/xterm.css" "$deps/@xterm/xterm/lib/xterm.mjs" \
    "$deps/@xterm/addon-fit/lib/addon-fit.mjs" "$site/vendor/"
cp -R "$deps/unkernel/dist/_chunks" "$site/vendor/unkernel/"
cp "$deps/unkernel/dist/web.mjs" "$deps/unkernel/dist/unkernel.wasm" "$site/vendor/unkernel/"
cp LICENSE "$site/notices/bobinerie.txt"
cp "$deps/@xterm/xterm/LICENSE" "$site/notices/xterm.txt"
cp "$deps/unkernel/LICENSE" "$site/notices/unkernel-gpl.txt"
cp "$deps/unkernel/LICENSE-MIT" "$site/notices/unkernel-mit.txt"
cp "$deps/unkernel/THIRD-PARTY.md" "$site/notices/unkernel-third-party.md"
