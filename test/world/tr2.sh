cd /home/user/game/test/world; while pgrep -f "bash tr.sh" >/dev/null; do sleep 3; done
TRACK=karrvik W=800 H=450 Q=medium PX=.8 CAMS="Turn 3,Turn 12,Turn 18" bash ../render.sh timeout 900 node t.cjs out/K_ '[]' > out/K_.log 2>&1
TRACK=akamori GL=1 SKY=rain W=800 H=450 Q=medium PX=.8 CAMS="Turn 9,Main" bash ../render.sh timeout 900 node t.cjs out/G_ "$(cat c5.json)" > out/G_.log 2>&1
