#!/bin/bash
# run.sh <name> <shots json>: one page that stays open for more shots (write them to tmp/<name>.cmd). Only one at a time, after the release tests
cd /home/user/game; export NODE_PATH=$(npm root -g) CMD=/home/user/game/test/gala/tmp/${1}.cmd LIVE=${LIVE:-60}; mkdir -p test/gala/tmp/s; : > test/gala/tmp/$1.log
nohup bash -c 'bash test/gala/wait.sh; exec bash test/render.sh timeout -s KILL ${MAX:-600} node test/gala/shot.cjs test/gala/tmp/s "$0"' "$2" > test/gala/tmp/$1.log 2>&1 &
