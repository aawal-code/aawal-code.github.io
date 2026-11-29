#!/usr/bin/env bash
# Re-shoot a project's landing page screenshot when the live page changed.
# "Changed" = hash of the live index.html plus the local JS/CSS files it loads.
# Portfolio shows these shots in the Projects cylinder (assets/projects/<name>-home.png).
set -u
cd "$(dirname "$0")/.."
PROJECTS="zorp|https://aawal-code.github.io/zorp/
chanceclub|https://aawal-code.github.io/chanceclub/"
STATE=assets/projects/shots.json
[ -f "$STATE" ] || echo '{}' > "$STATE"
CHROME=$(command -v google-chrome || command -v chromium || command -v chromium-browser)
changed=0
while IFS='|' read -r name url; do
  [ -z "$name" ] && continue
  html=$(curl -fsSL "$url") || { echo "skip $name: page not reachable"; continue; }
  sum=$(printf '%s' "$html" | sha256sum | cut -c1-16)
  for ref in $(printf '%s' "$html" | grep -oE '(src|href)="[^"]+\.(js|css)[^"]*"' | sed -E 's/^(src|href)="//; s/"$//' | grep -vE '^(https?:)?//'); do
    sum="$sum$(curl -fsSL "${url%/}/${ref#/}" 2>/dev/null | sha256sum | cut -c1-16)"
  done
  sum=$(printf '%s' "$sum" | sha256sum | cut -c1-24)
  old=$(jq -r --arg n "$name" '.[$n] // ""' "$STATE")
  if [ "$sum" = "$old" ]; then echo "$name: unchanged"; continue; fi
  out="assets/projects/$name-home.png"; tmpf="assets/projects/.$name-new.png"
  "$CHROME" --headless=new --no-sandbox --hide-scrollbars --window-size=1440,810 --virtual-time-budget=9000 --screenshot="$tmpf" "${url}?shot" >/dev/null 2>&1
  if [ -s "$tmpf" ]; then mv "$tmpf" "$out"; jq --arg n "$name" --arg s "$sum" '.[$n]=$s' "$STATE" > "$STATE.tmp" && mv "$STATE.tmp" "$STATE"; echo "$name: screenshot updated"; changed=1
  else rm -f "$tmpf"; echo "$name: screenshot failed, kept the old one"; fi
done <<< "$PROJECTS"
exit 0
