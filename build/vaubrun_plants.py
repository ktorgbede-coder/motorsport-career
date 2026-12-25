# Plants of the arena venue (Vaubrun), built with the tools of dunes_plants.py from the same Poly Haven scans (CC0): slim Lombardy poplars, sunflowers, stubble, meadow grass, lavender and box hedge.
# python3 vaubrun_plants.py <veg|pop> <folder with the models> <folder for the results>
import sys
K0=sys.argv[1];sys.argv[1]='pop' if K0=='pop' else 'veg'
exec(open('/home/user/game/build/dunes_plants.py').read().split("if KIND=='veg':")[0].replace("'/du_'","'/va_'").replace('/dunes_','/arena_'));sc.render.threads=2
def poplar(B,H,spread,seed):   # Populus nigra 'Italica': all branches run up close to the stem
    path=lambda t:np.array([.25*math.sin(t*5+seed)*t,.22*math.sin(t*4+seed*2)*t,t*H]);T=np.linspace(0,1,40);tube(B,[path(t) for t in T],[.23*(1-.97*t)+.10*math.exp(-t*H/.8) for t in T],12,'brk',(.62,.60,.55),1.1);pts=[]
    n=185
    for i in range(n):
        t=.125+.865*((i+r.random())/n)**.95;a=i*2.4+r.random();f=(t-.12)/.88;prof=min(1,.40+f*2.2)*(1-f**1.7*.97)*(1+.24*math.sin(f*13+a*2+seed*3));L=spread*prof*(.55+.75*r.random()**1.3)+.05;W=.28+.72*(1-f)**.8;P=walk(path(t),[math.cos(a),math.sin(a),2.6+2.2*f],L*3.0+.5*(1-f),10,.06,[-math.cos(a)*.10,-math.sin(a)*.10,.08]);tube(B,P,np.linspace(.050*(1-.75*t),.007,11),5,'brk',(.5,.48,.44))
        for j in range(int(5+L*8*W)):
            p2,d2=along(P,.12+.88*r.random());b=r.random()*6.283;Q=walk(p2,d2*1.1+np.array([math.cos(b),math.sin(b),.5])*.42,(.42+.6*r.random())*W,5,.10,[0,0,.10]);tube(B,Q,np.linspace(.008,.003,6),3,'brk',(.45,.43,.4))
            for t2 in r.random(int(12+16*W)):q,_=along(Q,.1+.9*t2);pts.append(q+r.normal(size=3)*np.array([.075,.075,.14])*W)
    p=np.array(pts);k=len(p);c=np.c_[np.interp(p[:,2]/H,T,[path(t)[0] for t in T]),np.interp(p[:,2]/H,T,[path(t)[1] for t in T]),p[:,2]-.7];rr=np.linalg.norm((p-c)[:,:2],axis=1,keepdims=True);out=nrm(p-c);v=r.random((k,1));clump=(.72+.45*np.sin(p[:,2:]*1.7+np.arctan2(p[:,1:2],p[:,:1])*3+seed)**2)
    leaves(B,p,out*.4+r.normal(size=(k,3))*.6+[0,0,-.4],out+r.normal(size=(k,3))*.6,.088*(.7+.6*r.random(k)),.95,np.array([.52,.61,.47])*(.62+.6*v)*clump*np.clip(.45+rr*.8,.4,1.1),'hrt',nrm(out*1.4+[0,0,.25]+r.normal(size=(k,3))*.3));print('poplar leaves',k)
def disc(B,c,n,R,col,m='ber',k=20):
    n=nrm(np.array(n,float));u=nrm(np.cross(n,[.1,.2,.97]));v=np.cross(n,u);a=np.linspace(0,6.283,k+1)
    for r0,r1,f in((0,.45,.75),(.45,.8,1.2),(.8,1,.7)):
        g=lambda q,e:c+(u*math.cos(q)+v*math.sin(q))*R*e+n*R*.22*(1-e*e);B.add(np.array([[g(a[i],r0),g(a[i+1],r0),g(a[i+1],r1),g(a[i],r1)] for i in range(k)]),np.zeros((4,2)),np.array(col)*f*(.7+.6*r.random((k,1))),n,m)
def sunflower(B,x,y,H,face,s=1.):
    P=walk([x,y,-.02],[r.normal()*.05,r.normal()*.05,1],H*.92,10,.03,[0,0,.05]);f=np.array([*face,0.]);P=np.vstack([P,P[-1]+f*.06*s+[0,0,.05],P[-1]+f*.15*s+[0,0,.02]]);tube(B,P,np.linspace(.016,.010,len(P))*s,7,'ber',(.10,.15,.035))
    for i in range(int(13*H/1.6)):   # big heart-shaped leaves, drooping
        t=.10+.80*i/(13*H/1.6);p,_=along(P[:-2],t);a=i*2.4+r.random();o=np.array([math.cos(a),math.sin(a),.35]);S=.12*s*(.7+.5*r.random());tube(B,[p,p+o*S],[.004,.003],3,'ber',(.12,.17,.05));L=(.17+.13*math.sin(min(1,t*1.25)*3.0))*s*(.8+.4*r.random());leaves(B,(p+o*S)[None],(o+[0,0,-.55])[None],np.array([[0,0,1.]])+o*.2,np.array([L*1.25]),.92,np.array([[.50,.72,.40]])*(.55+.55*t)*(.8+.4*r.random()),'hrt',nrm(np.array([[0,0,1.]])+o*.5))
    c=P[-1];n=nrm(f+[0,0,-.18+r.normal()*.12]);R=.085*s*(.85+.3*r.random());u=nrm(np.cross(n,[0,0,1.]));v=np.cross(n,u)
    for ring,(k,L,w) in enumerate(((22,.105,.036),(20,.085,.034))):
        for j in range(k):
            a=6.283*(j+.5*ring+r.normal()*.15)/k;d=u*math.cos(a)+v*math.sin(a);t=np.cross(n,d);l=L*s*(.8+.35*r.random());z=n*(.015-.03*r.random())*s;q=[c+d*R*.85-t*w*.35*s,c+d*R*.85+t*w*.35*s,c+d*(R+l*.6)+t*w*.5*s+z,c+d*(R+l*.6)-t*w*.5*s+z];e=[q[3],q[2],c+d*(R+l)+z*1.6+t*.003,c+d*(R+l)+z*1.6-t*.003]
            C=np.array([.86,.50,.018])*(.75+.4*r.random());B.add(np.array([q]),np.zeros((4,2)),C*.9,n,'ber');B.add(np.array([e]),np.zeros((4,2)),C,n,'ber')
    disc(B,c+n*.004,n,R*1.02,(.075,.040,.014))
    for j in range(14):a=6.283*j/14;d=u*math.cos(a)+v*math.sin(a);t=np.cross(n,d);b=c-n*.012*s;B.add(np.array([[b+d*R*.2-t*.02*s,b+d*R*.2+t*.02*s,b+d*R*1.25+t*.012*s,b+d*R*1.25-t*.012*s]]),np.zeros((4,2)),np.array([.11,.17,.04]),-n,'ber')
def dots(B,pts,s,col,tall=1.):   # small round things: two squares turned against each other, from two sides
    for ax in((1,0,0),(0,1,0)):
        a=np.array(ax,float);b=np.array([0,0,1.]);k=len(pts);z=s*(.7+.6*r.random((k,1)));c=np.array(col)*(.6+.6*r.random((k,1)))
        for q in range(3):
            t=q*.524;u=(a*math.cos(t)+b*math.sin(t)*tall)*z;v=(-a*math.sin(t)+b*math.cos(t)*tall)*z;B.add(np.stack([pts-u-v,pts+u-v,pts+u+v,pts-u+v],1),np.zeros((4,2)),c,np.array([0,0,1.]),'ber')
if K0=='pop':
    P=[];S=12.6
    for v in(0,1):B=Bag();poplar(B,(24.0,22.6)[v],(1.7,1.95)[v],v+1);o=B.build()[0];o.scale=(1,1,.462);P.append([o])
    AOD[0]=1.3
    for k in'cn':
        A=Image.new('RGBA',(2048,1024));sc.view_settings.view_transform='Standard' if k=='c' else 'Raw';shade(k)
        for v,ob in enumerate(P):
            for w,q in enumerate(P):
                for o in q:o.hide_render=w!=v
            for i in range(4):A.paste(shot(f'{TMP}_{v}{k}{i}.png',0,2*math.pi*i/4,S),(i*512,v*512))
        save(A,k,'pop_imp' if k=='c' else 'pop_impn',82)
else:
    A=Image.new('RGBA',(2048,1024));sc.view_settings.view_transform='Standard'
    # facing: -y is towards the camera
    def s0(B):sunflower(B,0,0,1.62,(.12,-1),1.15);sunflower(B,-.42,.2,1.45,(.3,-.95),1.05);sunflower(B,.42,.15,1.54,(-.2,-1),1.1);return 2.0
    def s1(B):sunflower(B,-.24,0,1.66,(.75,-.66),1.15);sunflower(B,.30,.15,1.50,(.8,-.6),1.1);sunflower(B,.62,-.1,1.35,(.6,-.8),1.0);sunflower(B,-.62,.1,1.40,(.7,-.7),1.);return 2.0
    def s2(B):sunflower(B,-.24,0,1.60,(.2,1),1.15);sunflower(B,.32,.15,1.52,(-.2,1),1.1);sunflower(B,.66,.0,1.38,(0,1),1.0);sunflower(B,-.64,.1,1.45,(.1,1),1.);return 2.0
    def s3(B):
        for q in range(26):tuft(B,(r.random()-.5)*.85,(r.random()-.5)*.25,.035,26,.17+.07*r.random(),1.,(0,0),W=.0065)
        for q in range(5):tuft(B,(r.random()-.5)*.85,(r.random()-.5)*.25,.05,22,.12,.2,(0,0),W=.006)
        return 1.0
    def s4(B):
        for q in range(9):tuft(B,(r.random()-.5)*.8,(r.random()-.5)*.25,.10,70,.42+.22*r.random(),.48,(.15,.0),4,W=.0048)
        return 1.0
    def s5(B):
        for q in range(9):tuft(B,(r.random()-.5)*.8,(r.random()-.5)*.25,.10,62,.30+.16*r.random(),.25,(.1,.0),1,W=.0052)
        k=26;p=np.c_[(r.random(k)-.5)*.9,(r.random(k)-.5)*.3,.28+.26*r.random(k)];dots(B,p[:7],.016,(.60,.030,.012),.7);dots(B,p[8:],.0085,(.70,.68,.60),.6);[tube(B,[q-[0,0,q[2]],q],[.0016,.0012],3,'ber',(.16,.2,.07)) for q in p]
        return 1.0
    def s6(B):   # lavender: grey-green cushion, violet spikes
        bush(B,.42,.95,(0,0),'sil',(.035,.20,170),1.5,col=(1.2,1.35,1.25),stems=20);k=230;a=r.random(k)*6.283;q=np.sqrt(r.random(k))*.40;b=np.c_[np.cos(a)*q,np.sin(a)*q*.8,.22+.12*(1-q/.4)];d=nrm(np.c_[np.cos(a)*q*1.6,np.sin(a)*q*1.6,np.full(k,1.)]+r.normal(size=(k,3))*.10);L=.26+.14*r.random(k)
        for q,e in zip(b,b+d*L[:,None]):tube(B,[q,e],[.0017,.0014],3,'ber',(.15,.19,.10))
        for t in np.linspace(.64,1,8):dots(B,b+d*(L*t)[:,None],.0046*(1.25-.6*(t-.64)/.36),(.17,.105,.36),1.35)
        return .85
    def s7(B):bush(B,1.0,1.18,(0,0),'hrt',(.032,.78,210),2.2,col=(.50,.72,.50),stems=20,bark=(.35,.3,.26));return 1.22
    for i,f in enumerate((s0,s1,s2,s3,s4,s5,s6,s7)):
        if ONLY and str(i) not in ONLY:continue
        B=Bag();S=f(B);o,_=B.build();AOD[0]=S*.10;shade('c');A.paste(shot(f'{TMP}{i}.png',0,0,S,elev=.10),((i%4)*512,(i//4)*512));bpy.data.objects.remove(o);print('cell',i,S,flush=True)
    save(A,'c','veg',84)
