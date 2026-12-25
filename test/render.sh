#!/bin/bash
# at most two browser renders at once on this machine: bash /home/user/game/test/render.sh <command...>
curl -s -o /dev/null -m 3 localhost:8124/ || { (timeout 7200 python3 -m http.server 8124 --directory /home/user/game >/dev/null 2>&1 &) ; sleep 1.5; }  # page server, ends by itself
[ -n "$PRIO" ] && { touch /tmp/render.prio; trap 'rm -f /tmp/render.prio' EXIT; }
while :; do [ -z "$PRIO" ] && [ -n "$(find /tmp/render.prio -mmin -10 2>/dev/null)" ] && { sleep 1; continue; }; for n in 1 2; do exec 9>/tmp/render$n.lock; if flock -n 9; then [ -n "$PRIO" ] && rm -f /tmp/render.prio; "$@"; exit $?; fi; done; sleep 1; done
