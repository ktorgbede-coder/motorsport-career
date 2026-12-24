#!/bin/bash
# pictures: bash shot.sh <page?options> <w> <h> <json list>
export NODE_PATH=$(npm root -g);cd /home/user/game/test/kz; timeout 1500 bash ../render.sh timeout 560 node s.cjs "test/kz/$1" $2 $3 "$4"
