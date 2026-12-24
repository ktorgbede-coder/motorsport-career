#!/bin/bash
# r.sh prefix setup.js views.json [cols]
cd /home/user/game/test/people; rm -f $1?.png; SIZE=${S:-1280x720} timeout 1500 bash ../render.sh timeout 1200 node pp.cjs /home/user/game/test/people/$1 $2 "$(cat $3)"|cut -c1-600; python3 sheet.py q.png $1?.png; python3 -c "
from PIL import Image
i=Image.open('q.png');k=min(1,1900/i.width);i.resize((int(i.width*k),int(i.height*k))).save('q.png')"
