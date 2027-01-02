#!/bin/sh
# Builds the separate Clinic demo into clinic/dist. The pilot index.html is never changed.
set -e
cd "$(dirname "$0")/.."
rm -rf clinic/dist && mkdir -p clinic/dist
cp -r index.html manifest.webmanifest icons ocr sw.js clinic/dist/ 2>/dev/null || true
cp clinic/clinic.js clinic/dist/clinic.js
python3 - <<'PY'
p='clinic/dist/index.html';h=open(p).read();assert h.count('</body>')==1
open(p,'w').write(h.replace('</body>','<script src="clinic.js" defer></script>\n</body>'))
PY
echo built clinic/dist
