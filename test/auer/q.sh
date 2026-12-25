cd /home/user/game/test/auer; while pgrep -f "sess.sh n4_" >/dev/null; do sleep 2; done
bash sess.sh n3_ '[{"name":"grid","p":[-58,2.4,-52],"t":[-20,0.8,-46],"fov":60,"cnt":14},{"name":"aisle","p":[-40,2.0,-110],"t":[10,1.4,-107],"fov":55},{"name":"east","p":[118,3,-124],"t":[106,1.0,-138],"fov":60}]'
SIZE=1280x720 bash ../render.sh timeout 420 node pod.cjs out/pod 'q=medium&track=auerwald' race '[24,34]' > out/pod.log 2>&1
