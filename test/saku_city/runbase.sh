cd /home/user/game/test/saku_city; until [ -f run_done.txt ]; do sleep 5; done; O=$PWD
nice -n 5 node pit_base.mjs 1 force > $O/pit_base.txt 2>&1
(cd ../cars; nice -n 5 node wall.mjs car9base sakurano 1-2;nice -n 5 node wall.mjs car9base sakurano 3 1) > $O/wall_base.txt 2>&1
echo x > base_done.txt
