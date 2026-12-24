cd /home/user/game/test/world
NEW=1 W=960 H=540 TRACK=valdoro SKY=day bash ../render.sh timeout 1500 node t.cjs ev/pn_ "$(cat ev/ppl.json)" > ev/pn.log 2>&1
[ "$1" = 1 ] || W=960 H=540 TRACK=valdoro SKY=day bash ../render.sh timeout 1500 node t.cjs ev/po_ "$(cat ev/ppl.json)" > ev/po.log 2>&1
