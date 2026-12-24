cd /home/user/game/test/world
W=800 H=450 TRACK=valdoro NEW=new CAMS="Turn 1 kerb@day,Turn 3 tower@gold,Turn 6 head-on@rain" bash ../render.sh timeout 2500 node t.cjs ev/six_valdoro_ "$(cat ev/six.json)" > ev/six_valdoro.log 2>&1
W=800 H=450 TRACK=akamori NEW=new CAMS="Turn 1 kerb@day,Turn 3 tower@gold,Flyover@day,Flyover, over the top@rain" bash ../render.sh timeout 2500 node t.cjs ev/six_akamori_ '[{"name":"crew","w":"day","go":0.4,"s":[-3,8.6,1.5],"l":[-9,14,1.0],"fov":40},{"name":"stand","s":[50,12,2.2],"l":[56,22,3.4],"fov":34}]' > ev/six_akamori2.log 2>&1
