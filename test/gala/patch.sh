#!/bin/bash
# shared.patch: every change to files that car1 also has. Use: cd car1 && patch -p1 < ../test/gala/shared.patch
W=$(mktemp -d); cd $W; ln -s /home/user/game/car1 a; ln -s /home/user/game/gala1 b
for f in js/people.js js/hud.js js/main.js js/menu.js; do diff -u a/$f b/$f; done > /home/user/game/test/gala/shared.patch
cd /home/user/game/car1 && patch -p1 --dry-run < ../test/gala/shared.patch
mkdir -p $W/t/js; cp js/{people,hud,main,menu}.js $W/t/js; cd $W/t && patch -s -p1 < /home/user/game/test/gala/shared.patch && for f in people hud main menu; do cmp js/$f.js /home/user/game/gala1/js/$f.js && echo same $f; done; rm -rf $W
