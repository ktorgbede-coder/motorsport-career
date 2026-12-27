# Trees of Castelnuovo, grown here: python3 castel_tree.py cyp|oli : cyp the tall dark column of a Mediterranean cypress, oli an old olive tree with a split, twisted trunk and silver leaves.
# Two plants a picture, four views each. Own shapes and colours, no scan. Builds on kings_tree.py / forest_tree.py
import sys
K=sys.argv[1];S=open('/home/user/game/build/kings_tree.py').read()
def r_(a,b):
    global S
    assert S.count(a)>=1,a[:70];S=S.replace(a,b,1)
r_(" hdg=dict("," cyp=dict(H=14,px=(256,1024),bark=[(.16,.13,.10),(.09,.075,.06)],lf=[(.016,.030,.012),(.032,.052,.018),(.062,.082,.030)],lz=.055),\n oli=dict(H=6.4,px=(512,512),bark=[(.20,.185,.155),(.10,.092,.078)],lf=[(.058,.072,.040),(.115,.132,.082),(.235,.255,.185)],lz=.050),\n hdg=dict(")
r_("{'oak':0,'ash':50,'hdg':90}","{'oak':0,'ash':50,'hdg':90,'cyp':130,'oli':170}")
r_("    else:\n        oak=K=='oak'","""    elif K=='cyp':
        prof=lambda t:(.30+1.02*math.sin(min(1,t*1.55)*math.pi/2))*(1-max(0,t-.42)/.58)**.62*(1+.06*math.sin(t*17+seed))
        for i in range(330):
            t=(i+.5)/330;z=.55+t*12.9;a=i*2.39996+r.random();q=prof(t);d=q*(.55+.45*r.random()**.5)*(1+.13*math.sin(a*3+t*9+seed));P.append(np.array([math.cos(a)*d,math.sin(a)*d,z]));S.append(max(.13,.42*min(1,q+.15))*(.8+.5*r.random()))
        tube([np.array([.03*math.sin(k),.03*math.cos(k*2),-.2+k*1.35]) for k in range(10)],[.17*(1-.09*k) for k in range(10)],14,0);top=np.array([0,0,1.])
    elif K=='oli':
        C=np.array([0,0,3.75]);A=np.array([2.75,2.75,2.05]);lob=r.random(4)*6
        def f():
            v=un(r.normal(size=3));v[2]=v[2] if v[2]>-.55 else -v[2];an=math.atan2(v[1],v[0]);w=1+.22*math.sin(an*3+lob[0])*math.cos(v[2]*2+lob[1])+.12*math.sin(an*5+lob[2]);q=(.70+.26*r.random()) if r.random()<.85 else .3+.3*r.random();p=C+v*A*w*q;p[2]=max(p[2],1.75+r.random()*.4);return p,.42+r.random()*.38
        fill(80,f,.98);mains=[]
        for k in range(3):
            a=k*2.1+seed+r.random()*.5;ba=np.array([math.cos(a)*.20,math.sin(a)*.20,-.15]);tw=[ba*(1-j/7*.5)+np.array([math.sin(j*.9+a)*.11,math.cos(j*.8+a)*.11,0])+np.array([math.cos(a),math.sin(a),0])*.42*(j/7)**2+np.array([0,0,1.65*j/7]) for j in range(8)];tube(tw,[.29*(1-.45*j/7) for j in range(8)],14,0)
            for q in range(3):
                b=a+(q-1)*.75;e=C+A*np.array([math.cos(b)*.6,math.sin(b)*.6,-.05+.45*r.random()]);p=bend(tw[-1]-np.array([0,0,.08]),e,8,.25,.22);tube(p,[.13*(1-.75*t/8) for t in range(9)],8,0);mains.append(p)
        for p,s in zip(P,S):
            b=min((np.linalg.norm(q-p)+max(0,(q[2]-p[2]))*1.2,i,j) for i,m in enumerate(mains) for j,q in enumerate(m) if j>1);q=mains[b[1]][b[2]];l=np.linalg.norm(q-p);w=bend(q,p,6,.10*l,.08*l);tube(w,[max(.008,.030*l**.75*(1-.75*t/6)) for t in range(7)],5,1)
        top=np.array([0,0,1.6])
    else:
        oak=K=='oak'""")
r_("n=int((26 if K!='hdg' else 20)*(1 if K!='ash' else .82))","n=dict(cyp=15,oli=24,hdg=20,ash=21).get(K,26)")
r_("c=p+v*s*(.62+.42*r.random())*np.array([1,1,.80])","c=p+v*s*(.62+.42*r.random())*np.array([1,1,2.1 if K=='cyp' else .80])")
r_("if K!='hdg' and k%3==0","if K not in('hdg','cyp') and k%3==0")
r_("dict(oak=230000,ash=190000,hdg=120000)","dict(oak=230000,ash=190000,hdg=120000,cyp=210000,oli=105000)")
r_("np.array([1.05,1.05,.72])","np.array([1.05,1.05,2.3 if K=='cyp' else .75])")
r_("h=r.normal(size=(N,3))+o_-np.array([0,0,.45 if K=='ash' else .1])","h=r.normal(size=(N,3))*(.45 if K=='cyp' else 1)+o_*(.5 if K=='cyp' else 1)-np.array([0,0,-1.5 if K=='cyp' else .45 if K=='ash' else .1])")
r_("wd=.36 if K=='ash' else .62","wd=dict(ash=.36,cyp=.50,oli=.24).get(K,.62)")
r_("c=np.where((r.random((N,1))<.010),[.20,.15,.035],c)","c=np.where((r.random((N,1))<(.004 if K=='cyp' else .010)),[.20,.15,.035],c)\n    if K=='oli':c=np.where((nz[:,2:3]<.10),c*1.0+np.array([.10,.105,.085]),c)")
r_("w_=CFG['H']/2","w_=CFG['H']/2")
r_("'/kings_'+K","'/castel_'+K");r_("'/ki_'+K","'/ca_'+K")
r_("3.0 if K!='hdg' else .8","dict(cyp=.9,oli=1.1,hdg=.8).get(K,3.0)")
exec(compile(S,'castel_tree','exec'))
