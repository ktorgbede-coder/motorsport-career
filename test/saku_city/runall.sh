# all race tests of the circuit, one after another; results in *_out.txt beside this file
cd /home/user/game/test/saku_city; O=/home/user/game/test/saku_city
nice -n 5 node form.mjs car9a 1 > $O/form_out.txt 2>&1
nice -n 5 node pit.mjs 1 force > $O/pit_out.txt 2>&1
(cd ../cars; DIR=car9a nice -n 5 node after.mjs sakurano 1 3) > $O/after_out.txt 2>&1
(cd ../cars; nice -n 5 node wall.mjs car9a sakurano 1-2) > $O/wall_out.txt 2>&1
(cd ../cars; nice -n 5 node wall.mjs car9a sakurano 3 1) > $O/wall_wet_out.txt 2>&1
DIR=car9a nice -n 5 node scooter.mjs sakurano 1 1000,1900 > $O/scooter1_out.txt 2>&1
(cd ../cars; T=sakurano DIR=car9a nice -n 5 node passes.mjs 1 3) > $O/passes_out.txt 2>&1
(cd ../cars; T=auerwald DIR=car9a nice -n 5 node passes.mjs 1 2) > $O/auer_new.txt 2>&1
(cd ../cars; T=kingsmere DIR=car9a nice -n 5 node passes.mjs 1 1; T=kingsmere DIR=car9base nice -n 5 node passes.mjs 1 1) > $O/kings.txt 2>&1
echo ALLTESTS > $O/run_done.txt
