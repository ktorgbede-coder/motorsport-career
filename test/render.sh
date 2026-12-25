#!/bin/bash
# at most two browser renders at once on this machine: bash /home/user/game/test/render.sh <command...>
# PRIO=1 goes next: the waiting process renews the mark until it has a slot
curl -s -o /dev/null -m 3 localhost:8124/ || { (timeout 7200 python3 -m http.server 8124 --directory /home/user/game >/dev/null 2>&1 &) ; sleep 1.5; }  # page server, ends by itself
while :; do if [ -n "$PRIO" ]; then touch /tmp/render.prio; elif [ -n "$(find /tmp/render.prio -mmin -0.1 2>/dev/null)" ]; then sleep 1; continue; fi; for n in 1 2; do exec 9>/tmp/render$n.lock; if flock -n 9; then "$@"; exit $?; fi; done; sleep 1; done
