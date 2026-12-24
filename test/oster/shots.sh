# the final pictures, 1920 x 1080 (queued, two pages one after the other)
cd /home/user/game/test/oster;export W=1920 H=1080
bash go.sh F1_ '[{"name":"drone","p":[-165,52,-40],"t":[30,-4,130],"fov":50},{"name":"saw","p":[-128,13,178],"t":[-20,1,95],"fov":38},{"name":"grid","s":[-32,-5.6,1.9],"l":[30,1,1],"go":0,"fov":46}]' "Main,Turn 6 l"
bash go.sh F2_ '[{"name":"rain","w":"rain","s":[-32,-5.6,1.9],"l":[30,1,1],"go":0,"fov":46},{"name":"rainsaw","p":[-128,13,178],"t":[-20,1,95],"fov":38},{"name":"gold","w":"gold","p":[-20,7,45],"t":[-10,3,200],"fov":50}]' "Turn 6 t,Turn 5 k"
bash go.sh F3_ '[{"name":"onboard","mode":"onboard","go":9,"at":505},{"name":"helmet","mode":"helmet","at":300},{"name":"sea","p":[30,15,186],"t":[74,3,420],"fov":50},{"name":"club","p":[56,2.2,-112],"t":[70,2.6,-129],"fov":60}]'
GL=1 W=960 H=540 bash go.sh gl_ '[{"name":"saw","p":[-128,13,178],"t":[-20,1,95],"fov":38},{"name":"rain","w":"rain","s":[-32,-5.6,1.9],"l":[30,1,1],"go":0,"fov":46},{"name":"gold","w":"gold","p":[-20,7,45],"t":[-10,3,200],"fov":50}]'
