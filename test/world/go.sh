# go.sh prefix cams views.json  (queued, one page)
cd /home/user/game/test/world;W=${W:-800} H=${H:-450} Q=${Q:-medium} CAMS="$2" bash ../render.sh timeout 1700 node t.cjs out/$1 "$(cat ${3:-none.json})" > out/$1.log 2>&1
