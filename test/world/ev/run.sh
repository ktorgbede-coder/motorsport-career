# run.sh prefix sky views.json : one page, waits its turn at render.sh
cd /home/user/game/test/world; W=${W:-800} H=${H:-450} TRACK=akamori NEW=1 SKY=$2 bash ../render.sh timeout 1500 node t.cjs ev/$1_ "$(cat ev/$3)" > ev/$1.log 2>&1; echo "exit $?" >> ev/$1.log
