#!/bin/bash
# kzpad_patch.sh <base>: patch of kzpad3 against that base (js only), tried on a fresh copy
B=${1:-car4}; cd /home/user/game; D=test/kzpad/kzpad.patch; diff -ruN -x '*.orig' -x '*.rej' $B kzpad3 > $D; T=$(mktemp -d); cp -r $B $T/x; (cd $T/x && patch -p1 --dry-run < /home/user/game/$D && patch -s -p1 < /home/user/game/$D); diff -rq $T/x kzpad3 && echo same; grep -c '^diff' $D; ls -la $D; rm -rf $T
