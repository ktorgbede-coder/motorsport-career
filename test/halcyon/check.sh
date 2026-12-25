cd /home/user/game/test/halcyon;rm -rf w/site/js;cp -r ../../halcyon1/js w/site/;VKR_TRACK=halcyon node w/test/check.mjs pl_h.json 2>&1;python3 ../world/plan.py pl_h.json check.png
