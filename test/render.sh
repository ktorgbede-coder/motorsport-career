#!/bin/bash
# at most two browser renders at once on this machine: bash /home/user/game/test/render.sh <command...>
# first come, first served; PRIO=1 goes before the others. Each waiting process keeps a ticket in /tmp/rq
curl -s -o /dev/null -m 3 localhost:8124/ || { (timeout 21600 python3 -m http.server 8124 --directory /home/user/game >/dev/null 2>&1 &) ; sleep 1.5; }  # page server, ends by itself
mkdir -p /tmp/rq; [ -n "$PRIO" ] && me=/tmp/rq/0_$(date +%s%N)_$$; [ -z "$PRIO" ] && me=/tmp/rq/1_$(date +%s%N)_$$
touch $me; trap 'rm -f $me' EXIT
while :; do
  for t in $(ls /tmp/rq | sort); do kill -0 ${t##*_} 2>/dev/null && break; rm -f /tmp/rq/$t; done   # tickets of processes that ended
  if [ "/tmp/rq/$(ls /tmp/rq | sort | head -1)" = "$me" ]; then for n in 1 2; do exec 9>/tmp/render$n.lock; if flock -n 9; then rm -f $me; "$@"; exit $?; fi; done; fi
  sleep 1
done
