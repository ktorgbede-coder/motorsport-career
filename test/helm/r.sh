#!/bin/bash
# bash r.sh <out> <query> <views.cjs>
cd /home/user/game/test/helm; export NODE_PATH=$(npm root -g); bash ../render.sh timeout 235 node ${S:-stand.cjs} "$@"
