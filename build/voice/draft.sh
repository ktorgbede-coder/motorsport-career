# commentary.js without clips, for tests of the lines: draft.sh <game dir>
python3 - "$1" <<'P'
import sys,os
H='/home/user/game/build/voice/';s=open(H+'commentary.src.js').read().replace('/*BOOK*/``','`'+open(H+'book.txt').read()+'`');p='/home/user/game/'+sys.argv[1]+'/js/commentary.js'
open(p+'.n','w').write(s);os.replace(p+'.n',p)
P
