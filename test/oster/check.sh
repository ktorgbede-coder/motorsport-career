# bash check.sh : clearances and cameras of Ostervelde in the copy oster9 (node only), draws check.png
cd /home/user/game/test/oster;rm -rf w/site/js;cp -r ../../oster9/js w/site/;ln -sfn ../../../../oster9/a w/site/a;ln -sfn ../../../../oster9/lib w/site/lib;VKR_TRACK=ostervelde node w/test/check.mjs pl_ostervelde.json;python3 ../world/plan.py pl_ostervelde.json check.png
