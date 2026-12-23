# runc.sh prefix sky "cams" views.json [gl]
cd /home/user/game/test/world; [ -n "$5" ] && export GL=1; CAMS="$3" W=${W:-800} H=${H:-450} TRACK=akamori NEW=1 SKY=$2 bash ../render.sh timeout 1700 node t.cjs ev/$1_ "$(cat ev/$4)" > ev/$1.log 2>&1; echo "exit $?" >> ev/$1.log
