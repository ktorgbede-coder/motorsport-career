# the gala's four insertions into main.js of a newer base: mainjs.py <in> <out>
import sys,re
s=open(sys.argv[1]).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a);s=s.replace(a,b)
r("function frame(dt,still){","let ev=null; // the season gala: a hall of its own (js/gala.js), the circuit waits meanwhile\nfunction frame(dt,still){if(ev){ev.frame(dt);return}")
g=open('/home/user/game/gala1/js/main.js').read();i=g.index("evening:(data,done)=>");j=g.index("visit:id=>",i)
r("ceremonySkip:()=>cer?.skip(),","ceremonySkip:()=>cer?.skip(),"+g[i:j])
r("tune(Math.min(raw,.6));","if(!ev)tune(Math.min(raw,.6));")
open(sys.argv[2],'w').write(s)
