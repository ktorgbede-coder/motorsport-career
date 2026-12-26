#!/bin/bash
# brings gala1 up to a newer base: bash sync.sh car4 . Copies the base's files and puts the gala changes of shared.patch on top of them
B=/home/user/game/${1:?base}; G=/home/user/game/gala1; T=/home/user/game/test/gala; set -e
# first take today's edits of gala1 into the patch (stops here if the old base has moved: then fix patch.sh's base by hand)
bash $T/patch.sh >/dev/null
W=$(mktemp -d); mkdir $W/js; cp $B/js/{people,hud,main,menu}.js $W/js/; python3 $T/build/mainjs.py $B/js/main.js $W/js/main.js; (cd $W; python3 -c "s=open('$T/shared.patch').read();import re;print(''.join('--- '+x for x in re.split(r'^--- ',s,flags=re.M)[1:] if 'js/main.js' not in x.split(chr(10))[0]),end='')" | patch -p1); for f in $W/js/*.js; do node --check $f; done
for f in $(cd $B && find . -type f); do cmp -s $B/$f $G/$f || case $f in ./js/people.js|./js/hud.js|./js/main.js|./js/menu.js) cp $W/$f $G/$f;; *) mkdir -p $G/$(dirname $f); cp $B/$f $G/$f; echo "from base: $f";; esac; done
sed -i -E "s#game/car[0-9]+#game/$1#g" $T/patch.sh; md5sum $B/js/{people,hud,main,menu}.js > $T/base.md5; rm -rf $W; bash $T/patch.sh
