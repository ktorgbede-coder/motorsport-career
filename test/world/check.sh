# bash check.sh [track ...] : for each circuit, what stands too close to the asphalt or in the pit lane, and what the cameras miss (node only, no browser). Draws check/<id>.png
cd /home/user/game/test/world;bash sync.sh $S;R=0;for t in ${@:-valdoro karrvik brisa sorrel akamori};do VKR_TRACK=$t node w/test/check.mjs pl_$t.json||R=1;python3 plan.py pl_$t.json check/$t.png;done;exit $R
