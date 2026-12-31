# writes the name lists (build/names/lists.txt) into js/families.js of the given folder
import sys,re
p=sys.argv[1]+'/families.js';s=open(p,encoding='utf8').read()
rows=[l.strip() for l in open('/home/user/game/build/names/lists.txt',encoding='utf8') if l.strip()]
for r in rows:
    c,f,l=r.split('|');assert len(f.split())%2==0,c
new="const MORE=`"+"\n".join(rows)+"`;"
if 'const MORE=`' in s: s=re.sub(r"const MORE=`[^`]*`;",lambda m:new,s)
else:
    s=s.rstrip('\n')+"\n\n// ---- names. The lists: country, then first names (a boy's, a girl's, in turn), then surnames. Made by build/names/make.py\n"+new+open('/home/user/game/build/names/code.js',encoding='utf8').read()
open(p,'w',encoding='utf8').write(s)
