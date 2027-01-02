#!/bin/bash
# Run every test script from the repo folder: bash tests/run-all.sh
# OCR tests need the local server on port 8766 (started here). pdfpw2 needs the file pdfpw1 makes, so they run in name order.
cd "$(dirname "$0")/.." || exit 1
export NODE_PATH=$(npm root -g)
python3 -m http.server 8766 >/dev/null 2>&1 & SRV=$!
sleep 1; fail=0
for f in tests/*.mjs; do n=$(basename $f .mjs)
  case $n in ocr*) A=http://localhost:8766/index.html;; *) A=;; esac
  APP=$A timeout 300 node $f > /tmp/test-$n.out 2>&1; rc=$?
  if [ $rc -ne 0 ]; then echo "FAIL $n (exit $rc)"; fail=$((fail+1)); else echo "ok   $n"; fi
done
kill $SRV 2>/dev/null
echo "$fail failed"; exit $fail
