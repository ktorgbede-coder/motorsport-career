# writes shared.patch: what the Auerwald scenery changes in shared files (js only), against car1; new files are listed at the top
cd /home/user/game; { echo "# New files, copy as they are: auer1/js/carworld.js pitroad.js pitgear.js pitdata.js venues/auerwald.js, auer1/a/auer_* , build/auer_tree.py"
echo "# js/pitdata.js exports PITS (plain numbers, metres, heading PI/2 = +x): PITS.bays[0..27] {i, team (index into TEAMS, two bays each), x, z, y, heading, lat (left of the lane's centre line), box, stop (x of the nose tip),"
echo "#   crew[4] [x,z,heading] = front right, front left, rear right, rear left; jack; nose = where one takes a nose from the rack; garage {x,z,heading,door}}, PITS.lane {z,w,fast,working,apron,speed,lIn(x),lOut(x)},"
echo "#   PITS.limit, PITS.penalty {x,z,y,heading,lat,box,stop,marshal}, PITS.podium {x,z,y = deck, heading 0 = towards the pit lane, deck, steps [x,z,height] for 1,2,3, step, door, crowd}. world.kit.penLamps = three lamps of the penalty box."
for f in world.js tracks.js paddock.js; do diff -u car1/js/$f auer1/js/$f; done; } > test/auer/shared.patch; wc test/auer/shared.patch
