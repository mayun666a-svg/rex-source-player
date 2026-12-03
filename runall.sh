#!/bin/bash
cd /var/minis/workspace/rexlike
: > /tmp/regress.log
for f in modules_bundle/*.js; do
  n=$(basename "$f" .js)
  out=$(timeout 60 node harness.js "$f" 2>&1)
  if echo "$out" | grep -q '^count [1-9]'; then
    c=$(echo "$out" | grep '^count' | head -1)
    ep=$(echo "$out" | grep '^episodes' | head -1)
    echo "OK   $n  $c $ep" >> /tmp/regress.log
  else
    err=$(echo "$out" | grep -E 'ERROR|count 0' | head -1 | cut -c1-110)
    echo "FAIL $n  $err" >> /tmp/regress.log
  fi
done
echo DONE >> /tmp/regress.log
