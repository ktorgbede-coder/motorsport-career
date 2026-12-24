p='/home/user/game/site/js/people.js';s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]);s=s.replace(a,b)
r("if(k==='pore')t.wrapS","if(k==='pore'||k==='str')t.wrapS")
r("(e<.40?0:e<.58?1:e<.78?2:e<.88?3:e<.96?4:5)","(e<.62?0:e<.74?1:e<.86?2:e<.92?3:e<.97?4:5)")
# hairline: single short hairs that get rarer towards the forehead, in the colour of the hair above
r("scalp=smoothstep(.30,.95,cov.add(fine.mul(.30)));s=mix(s,mix(s.mul(.72),hr.rgb.mul(.50),.72),scalp.mul(mi.w.mul(.0).add(1)));",
"az=P.x.atan(P.z.add(.02)),st1=texture(TX.str,vec2(az.mul(2.3),P.y.mul(-31).add(az.mul(1.7)))).a,st2=texture(TX.str,vec2(az.mul(3.1).add(.37),P.y.mul(-43).sub(az.mul(2.3)))).a,scalp=smoothstep(.62,1.0,cov.add(fine.mul(.10))).max(max(st1,st2).mul(smoothstep(.12,.75,cov.add(fine.mul(.12))))).clamp(0,1);s=mix(s,mix(s.mul(.5),hr.rgb.mul(.62),.90),scalp.mul(.94));")
# neck: one soft shadow from the jaw down into the collar
r("under=smoothstep(.15,-.45,nL.y).mul(smoothstep(1.560,1.535,P.y)),neck=smoothstep(1.522,1.490,P.y).mul(smoothstep(-.035,.012,P.z)).mul(smoothstep(1.440,1.505,P.y).mul(.55).add(.25))",
"under=smoothstep(.05,-.75,nL.y).mul(smoothstep(1.560,1.530,P.y)),neck=smoothstep(1.536,1.512,P.y).mul(smoothstep(-.050,.012,P.z)).mul(smoothstep(.076,.052,P.z)).mul(.80)")
r("m.visNode=mix(float(1),chin.mul(-.86).add(1),isS)","m.visNode=mix(float(1),chin.mul(-.80).add(1),isS)")
r("hr.rgb.mul(bits?mix(float(1.0),.20,lash)","hr.rgb.mul(bits?mix(float(.55),.20,lash)")
r("p[o+1]=cl(sm*.95,0,1);p[o+2]=t*.55;p[o+3]=t*.10","p[o+1]=cl(sm*.52,0,.62);p[o+2]=t*.30;p[o+3]=t*.06")
r("g.d['head-fat-']=","for(const[q,w]of[['nose-point-width-',.30],['nose-volume-',.22],['nose-width3-',.20]])g.d[q]=(g.d[q]||0)+w*(1-.6*g.race[2]);g.d['head-fat-']=")
open(p,'w').write(s)
