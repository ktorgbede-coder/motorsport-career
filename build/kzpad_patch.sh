#!/bin/bash
# kzpad_patch.sh <base>: patch of kzpad4 against that base, only the 14 files of the paddock, tried on a fresh copy
B=${1:-car5}; cd /home/user/game; D=test/kzpad/kzpad.patch; F="helmets.js hud.css hud.js kart.js kzart.js kzfolk.js kzpaddock.js kzpen.js main.js marshals.js paddock.js teams.js whereabouts.js world.js"
T=$(mktemp -d); mkdir -p $T/a/js $T/b/js; for f in $F; do [ -f $B/js/$f ] && cp -p $B/js/$f $T/a/js/; cp -p kzpad4/js/$f $T/b/js/; done; (cd $T && diff -ruN a b) > $D
cp -r $B $T/x; (cd $T/x && patch -s -p1 < /home/user/game/$D && echo applies); diff -rq $T/x kzpad4 && echo same; grep -c '^diff' $D; ls -la $D; rm -rf $T
