# bash job.sh <id> <prefix> '<views>' [reload 0|1] [cams] : hand a job to the open session and wait
cd /home/user/game/test/auer; python3 -c "
import json,sys
a=sys.argv
json.dump(dict(id=int(a[1]),pre=a[2],views=json.loads(a[3] or '[]'),reload=int(a[4] or 0),cams=a[5]),open('out/c.tmp','w'))" "$1" "$2" "$3" "${4:-0}" "$5"; mv out/c.tmp out/cmd.json
for i in $(seq 110); do [ "$(cat out/done 2>/dev/null)" = "$1" ] && break; sleep 1; done; cat out/done
