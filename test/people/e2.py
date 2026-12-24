def ed(p,L):
    s=open(p).read()
    for a,b in L:
        assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
    open(p,'w').write(s)
ed('/home/user/game/site/js/people.js',[
("smoothstep(1.560,1.530,P.y)),neck","smoothstep(1.560,1.530,P.y)).mul(.45),neck"),
("ao.mul(chin.mul(-.45).add(1))","mix(ao,float(1),smoothstep(1.55,1.53,P.y).mul(.55)).mul(chin.mul(-.35).add(1))"),
("hr.rgb.mul(.62),.90)","hr.rgb.mul(.80),.92)"),
("mul(scalp.mul(.94))","x") if 0 else ("scalp.mul(.94));","scalp.mul(.94).mul(ears.mul(1.6).oneMinus().clamp(0,1)));"),
])
s=open('/home/user/game/build/people/head.py').read()
i=s.index("smile=[");j=s.index("],teeth=[");s=s[:i]+"smile=[(.78,'mouth-corner-puller'),(.12,'!mouth/mouth-angles-up'),(.16,'mouth-compression'),(.34,'eye-@-slit'),(.12,'nose-@-dilatation'),(.55,'!cheek/l-cheek-trans-up'),(.55,'!cheek/r-cheek-trans-up'),(.22,'!cheek/l-cheek-volume-incr'),(.22,'!cheek/r-cheek-volume-incr')"+s[j:]
open('/home/user/game/build/people/head.py','w').write(s)
