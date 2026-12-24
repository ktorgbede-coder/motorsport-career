#!/bin/bash
# shot.sh "d.html?..." w h json
export NODE_PATH=$(npm root -g);cd /home/user/game/test/people/driver; timeout 900 bash ../../render.sh timeout 800 node s.cjs "test/people/driver/$1" $2 $3 "$4"
