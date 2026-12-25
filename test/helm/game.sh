#!/bin/bash
# real game from helm1: bash game.sh <track> <prefix> <shots json>
cd /home/user/game; export NODE_PATH=$(npm root -g) TR=$1; bash test/render.sh timeout ${T:-238} node test/helm/ingame.cjs helm1 test/helm/out/$2 "$3"
