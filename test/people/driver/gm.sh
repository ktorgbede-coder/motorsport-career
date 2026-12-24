export NODE_PATH=$(npm root -g);cd /home/user/game/test/people/driver; timeout 1700 bash ../../render.sh timeout 1500 node gm.cjs "$@"
