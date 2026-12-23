# copy of the live js in which race.js already has the slow lift that was agreed on; everything else is linked
import os,shutil,glob
S='/home/user/game/site/';D='/home/user/game/test/marshals/site/';shutil.rmtree(D,ignore_errors=True);os.makedirs(D+'js')
for n in('a','lib','index.html','css'):
    if os.path.exists(S+n):(os.symlink if n!='index.html' else shutil.copy)(S+n,D+n)
for f in glob.glob(S+'js/*'):
    n=os.path.basename(f)
    if n!='race.js':os.symlink(f,D+'js/'+n)
s=open(S+'js/race.js').read();a="p=cl(this.wt/2.6,0,1),e=cl((p-.3)/.4,0,1)"
if a in s:
    s=s.replace(a,"p=cl(this.wt/6.5,0,1),e=cl((p-.2)/.6,0,1)").replace("p<.3?p/.3:p>.7?1-(p-.7)/.3:1","p<.2?p/.2:p>.8?1-(p-.8)/.2:1").replace("T.pos(best.s,best.side*(best.w-.35),o);best.bar","T.pos(best.s,best.side*(best.w-1.0),o);best.bar").replace("d=Math.max(w+1.9,HALF+7.5)","d=Math.max(w+3.3,HALF+7.5)");print('race.js: lift slowed')
open(D+'package.json','w').write('{"type":"module"}');open(D+'js/race.js','w').write(s)
