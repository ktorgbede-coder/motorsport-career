# bash check.sh : clearances and cameras of Vaubrun in the copy vaubrun1 (node only), draws check.png
cd /home/user/game/test/vaubrun;rm -rf w/site/js;cp -r ../../vaubrun1/js w/site/;VKR_TRACK=vaubrun node w/test/check.mjs pl_va.json 2>&1;python3 ../world/plan.py pl_va.json check.png
