#!/bin/bash
# WebGL2 pictures, then the gala inside the game, one after the other
cd /home/user/game; export NODE_PATH=$(npm root -g); T=test/gala/tmp; : > $T/G.log; : > $T/game.log
bash test/gala/wait.sh; GL=1 LIVE=5 CMD=$PWD/$T/G.cmd bash test/render.sh timeout -s KILL 600 node test/gala/shot.cjs $T/s '[{"ev":"(__r.info.autoReset=false,1)"},{"t":4.5,"n":"gl1"},{"act":-1,"dt":57,"n":"gl2"},{"act":7,"dt":3.5,"n":"gl3"}]' > $T/G.log 2>&1
bash test/gala/wait.sh; bash test/render.sh timeout -s KILL 900 node test/gala/game.cjs $T/s > $T/game.log 2>&1
