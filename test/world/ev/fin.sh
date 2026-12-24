cd /home/user/game/test/world
GL=1 W=640 H=360 TRACK=akamori SKY=day bash ../render.sh timeout 2500 node t.cjs ev/gl_ '[{"name":"crew","go":0.4,"s":[-3,8.6,1.5],"l":[-9,14,1.0],"fov":40},{"name":"blo","s":[278,3,1.5],"l":[312,0,1.6],"fov":50}]' > ev/gl.log 2>&1
for t in brisa sorrel; do W=480 H=270 TRACK=$t SKY=day CAMS="Turn 1 ,Turn 2 ,Turn 4 ,Turn 6 " bash ../render.sh timeout 2500 node t.cjs ev/tv_${t}_ '[{"name":"crew","go":0.4,"s":[-3,8.6,1.5],"l":[-9,14,1.0],"fov":40}]' > ev/tv_$t.log 2>&1; done
