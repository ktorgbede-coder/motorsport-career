# near.sh name i [dist] [fov] [turn]: one person i, from in front at eye height
timeout 100 bash /home/user/game/test/saku_party/run.sh $1 "const F=__party.F,p=F.P[$2],d=${3:-2},a=p.r+${5:-.35},r=[p.x+Math.sin(a)*d,p.y+${6:-1.5}*p.s,p.z+Math.cos(a)*d,1];const k=await __at(r,[p.x,p.y+${6:-1.42}*p.s,p.z,1],${4:-30});return [k,p.act,p.body,p.d,p.slot,p.face,F.st]"
