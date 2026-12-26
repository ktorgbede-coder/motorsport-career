# v4.sh "[at],[to],fov" ... -> /tmp/claude-0/-home-user/a3d241c9-dfcb-580d-a80a-578c31aef3db/scratchpad/live/m.jpg, rewritten after each picture
S=$(date +%s | tail -c 5); i=0; L=""; for q in "$@"; do i=$((i+1)); bash /home/user/game/test/kings/v.sh q$S$i "return __at($q)" | cut -c1-200; L="$L q$S$i"; python3 /home/user/game/test/kings/mm.py $L; done
