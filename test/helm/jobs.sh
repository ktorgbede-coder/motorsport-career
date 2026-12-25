cd /home/user/game/test/helm; export NODE_PATH=$(npm root -g); R="bash ../render.sh timeout 238"
$R node gcer.cjs out/hp 'q=medium' heat '[5]' > out/hp.log 2>&1
$R node gmar.cjs out/hm 'q=medium' '[["climb",0.6,"driver",[1.5,1.3,2.2],30],["walk",0.3,"driver",[1.4,1.4,2.2],30]]' > out/hm.log 2>&1
W=960 H=540 bash game.sh auerwald C2_ '[{"n":"car","t":"grid","k":1,"cam":[1.5,1.35,3.4],"look":[0,0.65,1.2],"fov":26}]' > out/C2.log 2>&1
S=1 bash ../render.sh timeout 1 true
W=960 H=540 bash game.sh montesarra Z_ '[{"n":"kz","t":"grid","k":2,"cam":[0.8,1.15,2.3],"look":[0,0.76,0.2],"fov":28}]' > out/Z.log 2>&1
