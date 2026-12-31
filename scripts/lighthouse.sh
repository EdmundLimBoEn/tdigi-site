#!/usr/bin/env bash
set -eu
export CHROME_PATH="${CHROME_PATH:-$(node -p "require('playwright').chromium.executablePath()")}"
output="${OUTPUT:-review}"
mkdir -p "$output"
for device in mobile desktop; do
  args=()
  if [ "$device" = desktop ]; then args+=(--preset=desktop); fi
  report="$output/lighthouse-$device.json"
  bunx lighthouse@13.9.1 "${URL:-http://127.0.0.1:4173/}" "${args[@]}" \
    --chrome-flags="--headless --enable-unsafe-swiftshader ${CHROME_FLAGS:-}" \
    --quiet --only-categories=performance,accessibility,best-practices,seo \
    --output=json --output-path="$report"
  node -e "const r=JSON.parse(require('node:fs').readFileSync(process.argv[1])); console.log(r.configSettings.formFactor,Object.values(r.categories).map(c=>Math.round(100*c.score)),r.audits['largest-contentful-paint'].displayValue)" "$report"
done
