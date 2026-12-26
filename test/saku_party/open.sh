# open.sh : closes my page if there is one and opens a new one in the background, waits until ready
[ -f /tmp/sakp.pid ] && kill -0 $(cat /tmp/sakp.pid) 2>/dev/null && { printf q > /tmp/sakp.cmd; for i in $(seq 25); do kill -0 $(cat /tmp/sakp.pid) 2>/dev/null || break; sleep 1; done; kill $(cat /tmp/sakp.pid) 2>/dev/null; }
rm -f /tmp/sakp.log /tmp/sakp.cmd; cd /home/user/game; nohup node test/saku_party/live.cjs > /tmp/sakp.log 2>&1 & echo $! > /tmp/sakp.pid
for i in $(seq 400); do grep -q "^ready\|FAIL" /tmp/sakp.log 2>/dev/null && break; sleep 1; done; cut -c1-600 /tmp/sakp.log
grep -q "^ready" /tmp/sakp.log && bash /home/user/game/test/saku_party/run.sh f1 'const F=__party.F;for(let i=0;i<600&&!F.done();i++){F.step();await new Promise(r=>setTimeout(r,10))}return [F.done(),F.P.length]'
