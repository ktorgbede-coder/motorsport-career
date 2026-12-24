#!/bin/bash
# cn.sh out query kind times [js]
cd /home/user/game/test/people; SIZE=${S:-1280x720} SITE=${SITE:-site} timeout 595 bash ../render.sh timeout 570 node cer.cjs /home/user/game/test/people/$1 "$2" "$3" "$4" "$5" 2>&1 | cut -c1-900
