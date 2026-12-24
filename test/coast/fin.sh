cd /home/user/game/test/coast
W=960 H=540 Q=high SKY=day TRACK=brisa CAMS="Turn 3 exit@gold,Main straight@gold" bash ../render.sh timeout 2400 node t.cjs six_brisa_ '[]' > fin.log 2>&1
GL=1 W=960 H=540 Q=high SKY=day TRACK=brisa bash ../render.sh timeout 2400 node t.cjs gl_brisa_ '[{"name":"grid","w":"day","go":0.4,"s":[-24,5,2.0],"l":[20,0,0.7],"fov":42},{"name":"air","p":[-60,110,-190],"t":[50,-5,110],"fov":60}]' > gl.log 2>&1
