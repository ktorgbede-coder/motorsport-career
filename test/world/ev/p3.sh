cd /home/user/game/test/world
until grep -q "wide draws" ev/po.log; do sleep 5; done; unset EVAL
W=960 H=540 TRACK=valdoro SKY=day bash ../render.sh timeout 1500 node t.cjs ev/po_ '[{"name":"fence","fen":1,"at":[-107.94717939426407, 72.72338740603529],"p":[0,0,0],"t":[0,0,0],"fov":40}]' > ev/po2.log 2>&1
GL=1 NEW=1 W=960 H=540 TRACK=akamori SKY=day bash ../render.sh timeout 1500 node t.cjs ev/pa_ '[{"name":"pit2","go":0.4,"p":[-3,1.6,-69.5],"t":[-9,1.0,-74],"fov":34},{"name":"post","p":[0,0,0],"t":[0,0,0],"fov":30,"post":2}]' > ev/pa.log 2>&1
