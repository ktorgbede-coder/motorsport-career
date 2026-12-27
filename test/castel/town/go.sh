#!/bin/bash
# go.sh < lines ; waits for done
cd /home/user/game/test/castel/town; n=$(grep -c ^done sv.log); cat > out/t.js; mv out/t.js out/cmd.js; for i in $(seq 1 220); do [ $(grep -c ^done sv.log) -gt $n ] && break; sleep .5; done; tail -n ${1:-8} sv.log
