# shots.sh "[at],[to],fov[,weather,dt,n]" ... -> /tmp/sakp_m.jpg   heights above the ground
S=$(date +%s | tail -c 5); i=0; L=""; for q in "$@"; do i=$((i+1)); bash /home/user/game/test/saku_party/run.sh q$S$i "return __at($q)"; L="$L q$S$i"; done
python3 - $L <<'P'
import sys,os
from PIL import Image
n=sys.argv[1:];I=[Image.open(f'/tmp/sakp_{k}.jpg') for k in n if os.path.exists(f'/tmp/sakp_{k}.jpg')];c=1 if len(I)==1 else 2;w,h=I[0].size;W=Image.new('RGB',(w*c+5*(c-1),(h+5)*((len(I)+c-1)//c)))
for i,m in enumerate(I):W.paste(m,(i%c*(w+5),i//c*(h+5)))
W.save('/tmp/sakp_m.jpg')
P
