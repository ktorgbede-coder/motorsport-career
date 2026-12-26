# merge.sh : test/saku_party/m = snapshot of the city's copy (car9a) with the party put in, only for pictures and for the integration test; car9a itself is only read
set -e; G=/home/user/game; M=$G/test/saku_party/m; mkdir -p $M/a; rm -f $M/a/* ; rm -rf $M/js; cp -r $G/car9a/js $M/js; cp $G/car9a/index.html $G/car9a/package.json $M/; ln -sfn $G/car8/lib $M/lib
ln -s $G/car9a/a/* $M/a/; for f in $G/car9b/a/sakp_*; do ln -sf $f $M/a/; done; cp $G/car9b/js/venues/sakurano_party*.js $M/js/venues/
git merge-file -p $G/car9a/js/main.js $G/car9base/js/main.js $G/car9b/js/main.js > $M/js/main.js
python3 - $M/js/venues/sakurano.js <<'P'
import sys
p=sys.argv[1];s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,a;s=s.replace(a,b)
sub("import {canal} from './sakurano_canal.js';","import {canal} from './sakurano_canal.js';\nimport {partyTextures,partyModels} from './sakurano_party.js';")
sub("textures:[[","textures:[...partyTextures,[");sub("models:[","models:[...partyModels,")
sub("else H.party=r}","else globalThis.__party=H.party=r}")
open(p,'w').write(s)
P
echo merged
