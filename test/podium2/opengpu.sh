#!/bin/bash
# open.sh track class weather hash : opens the page once the machine has 5 GB free, waits until it answers (or call again)
cd /home/user/game/test/podium2; if [ -n "$1" ]; then ./o.sh quit >/dev/null 2>&1; for i in $(seq 20); do [ $(free -m | awk 'NR==2{print $7}') -gt 5500 ] && break; sleep 2; done; nohup node livegpu.cjs "$@" > live.log 2>&1 & fi
for i in $(seq 33); do sleep 2; r=$(./o.sh 1 2>/dev/null); [ "$r" = 1 ] && { echo open; exit; }; done; echo "waiting: $r"; tail -c 200 live.log; free -m | sed -n 2p
