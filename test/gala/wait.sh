#!/bin/bash
# lets the release tests (rc20) go first: returns when none of them waits for a render slot and no other gala render runs
while :; do w=0; for p in $(pgrep -f 'bash (/home/user/game/)?(test/|\.\./)render\.sh'); do a=$(tr '\0' ' ' </proc/$p/cmdline 2>/dev/null); case "$a" in *"bash -c"*) continue;; *rc20*) pgrep -P $p timeout >/dev/null || w=1;; *gala/shot*) w=1;; esac; done; [ $w = 0 ] && exit 0; sleep 3; done
