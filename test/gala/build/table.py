# one round table laid for eight with its gilt chairs, and a plain one for the far rows. The open side faces the stage (-z). python3 table.py
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from geo import *
T='/home/user/game/test/gala/tmp/'
look('linen',(.62,.57,.48),.85,0,9);look('runner',(.115,.010,.020),.6,0,2);look('china',(.72,.70,.66),.16);look('gold',(.86,.60,.24),.30,1,6);look('silver',(.72,.71,.69),.22,1);look('glass',(.55,.56,.55),.03,0,8);look('wine',(.10,.004,.010),.06,0,8);look('rose',(.52,.035,.05),.62,0,10);look('rose2',(.72,.55,.42),.62,0,10);look('leaf',(.035,.075,.022),.55,0,10);look('wax',(.75,.66,.50),.5,0,0);look('flame',(1,.62,.25),.5,0,7);look('shade',(1,.66,.36),.8,0,12);look('chair',(.80,.55,.22),.34,1,6);look('seat',(.100,.007,.014),.85,0,2)
SEATS=[(math.radians(a),1.30) for a in(-126,-90,-54,-18,18,54,90,126)]     # angle from +z, distance of the hips
R=.90;TY=.75
def cloth(M,hi):
    n=160 if hi else 48;th=np.linspace(0,2*pi,n+1)[:-1];r=np.random.default_rng(4);k=np.cumsum(r.uniform(.7,1.3,17));k=np.r_[0,k]/k[-1]*2*pi;ph=np.interp(th,k,np.arange(18)*2*pi);am=np.interp(th,k,r.uniform(.6,1.2,18));rows=[]
    for rr in(.02,.45,.86):rows.append((rr,TY,0))
    for a in np.linspace(0,pi/2,6 if hi else 3):rows.append((R-.03+.03*math.sin(a),TY-.03+.03*math.cos(a),0))
    for t in np.linspace(.08,1,14 if hi else 5):rows.append((R+.045*t,TY-.03-(TY-.055)*t,t))
    G=[]
    for rr,y,t in rows:q=rr+.075*am*t**.7*(np.cos(ph)*.6-.1)+.02*t*np.sin(ph*2+t*2);G.append(np.stack([q*np.sin(th+.03*t*np.sin(2*ph)*.4),np.full(n,y),q*np.cos(th+.03*t*np.sin(2*ph)*.4)],1))
    M.sheet(G,'linen',close_j=True)
GL=lambda k,h,w:[(.034*k,.0),(.034*k,.003),(.006,.008),(.004,.02),(.0038,h*.45),(.008,h*.50),(w*.8,h*.60),(w,h*.74),(w*.94,h*.88),(w*.80,h)]
def setting(M,a,hi):
    q=move(math.sin(a)*.665,TY+.001,math.cos(a)*.665,a);seg=30 if hi else 10
    M.lathe([(0,.004),(.105,.004),(.150,.012),(.152,.010),(.10,.0)],'gold',seg,T=q);M.lathe([(0,.010),(.080,.010),(.128,.021),(.130,.019),(.09,.007)],'china',seg,T=q)
    if hi:
        # napkin folded to a fan, cutlery, place card
        # laid flat on the plate: a thick folded napkin in two layers, held by a gilt ring
        for y0,hw,hl,th_,dz in((.021,.050,.088,.0085,0),(.034,.046,.080,.0075,.004)):
            G=[]
            for v in np.linspace(-1,1,11):
                e=max(0,1-abs(v)**7)**.35;G.append([[hw*(.96+.04*e)*np.sign(np.cos(a_))*abs(np.cos(a_))**.35,y0+th_*e*np.sign(np.sin(a_))*abs(np.sin(a_))**.6+.0016*math.cos(v*3+a_),dz+hl*v] for a_ in np.linspace(0,2*pi,17)[:-1]])
            M.sheet(G,'linen',close_j=True,T=q)
        G=[[[.053*np.sign(np.cos(a_))*abs(np.cos(a_))**.45*k,.029+.0205*np.sign(np.sin(a_))*abs(np.sin(a_))**.6*k,z_] for a_ in np.linspace(0,2*pi,17)[:-1]] for z_,k in((-.010,1),(-.008,1.05),(.012,1.05),(.014,1))];M.sheet(G,'gold',close_j=True,T=q)
        for i,(x,l) in enumerate([(-.185,.19),(-.205,.18),(.18,.20),(.20,.19),(.22,.16)]):
            M.box((x,.004,.01),(.009,.003,l),'silver',9,T=q);M.ball((x,.005,-.10 if i<2 else -.095),.013,'silver',8,5,(1,.22,1.9),T=q)
        M.box((0,.030,-.17),(.085,.045,.002),'china',9,T=q)
    for x,z,h,w,l in((.15,-.165,.215,.040,'glass'),(.215,-.115,.19,.034,'glass'),(.085,-.21,.225,.026,'glass')):M.lathe(GL(1,h,w),l,16 if hi else 7,at=(x,0,z),T=q,hard=60)
    if hi:M.lathe([(0,.108),(.030,.112),(.0372,.145),(.0365,.150),(0,.150)],'wine',14,at=(.15,0,-.165),T=q,hard=40)
def rose(M,c,r,l,rg,hi):
    for k,(rr,op) in enumerate([(.35,.25),(.62,.55),(.90,.95)] if hi else [(.9,.8)]):
        n=3+k*2 if hi else 5
        for i in range(n):
            a=i*2*pi/n+k*.7+rg.uniform(-.2,.2);G=[]
            for v in np.linspace(0,1,4 if hi else 2):
                row=[]
                for u in np.linspace(-1,1,4 if hi else 2):b=a+u*1.05*pi/n*1.25;q=r*rr*(.35+.65*math.sin(v*1.35)*(1+op*v*.35));row.append((math.cos(b)*q,r*(-.35+v*(1.05-.35*k*.5)+.06*(1-u*u)),math.sin(b)*q))
                G.append(row)
            M.sheet(A(G)+A(c),l)
def flowers(M,hi):
    r=np.random.default_rng(7);n=30 if hi else 12
    M.lathe([(0,.0),(.10,.0),(.11,.02),(.05,.05),(.045,.10),(.13,.16),(.15,.19),(.14,.19)],'gold',28 if hi else 10,at=(0,TY,0))
    g=(1+5**.5)/2
    for i in range(n):
        t=(i+.5)/n;el=math.acos(1-t*1.05);a=2*pi*i/g;d=nrm(A([math.sin(el)*math.cos(a),math.cos(el)*.8+.05,math.sin(el)*math.sin(a)]));rose(M,(A([0,TY+.19,0])+d*A([.215,.17,.215])*r.uniform(.92,1.08)).tolist(),r.uniform(.038,.056)*(1 if hi else 1.5),['rose','rose2','rose2','rose'][i%4],r,hi)
    for i in range(40 if hi else 10):
        a=r.uniform(0,2*pi);e=r.uniform(-.25,1.0);d=A([math.cos(a)*math.cos(e),math.sin(e),math.sin(a)*math.cos(e)]);p=A([0,TY+.18,0])+d*.15;t=nrm(np.cross(d,[0,1,.1]));L=r.uniform(.09,.15);w=.022;G=[[p+d*L*u+A([0,-.05*u*u,0])+t*w*s*math.sin(pi*min(.97,u*.9+.08)) for s in(-1,0,1)] for u in np.linspace(0,1,4)];M.sheet(G,'leaf')
def candles(M,hi):
    for i in range(3):
        a=i*2*pi/3+.5;x,z=.36*math.sin(a),.36*math.cos(a);q=move(x,TY,z);M.lathe([(0,.002),(.038,.002),(.042,.02),(.042,.105),(.040,.105),(.040,.004)],'glass',16 if hi else 8,T=q);M.lathe([(.030,.004),(.030,.055),(0,.056)],'wax',12 if hi else 6,T=q);M.lathe([(.0,.058),(.0045,.066),(.0035,.080),(0,.094)],'flame',8 if hi else 5,T=q,hard=90)
def chair(M,a,hi):
    q=move(math.sin(a)*1.30,0,math.cos(a)*1.30,a);s=7 if hi else 4   # sitter looks along -z of this frame, the back at +z
    for x in(-.195,.195):
        M.tube([(x,.0,-.20),(x*.98,.44,-.19)],[.011,.016],'chair',s,T=q);M.tube([(x*1.02,.0,.25),(x*.97,.44,.20),(x*.93,.70,.235),(x*.90,.93,.285)],.014,'chair',s,T=q)
        if hi:M.tube([(x,.15,-.198),(x,.16,.225)],.008,'chair',5,T=q);M.ball((x*.90,.945,.288),.02,'chair',8,6,T=q)
    for y,z in((.90,.278),(.80,.255),(.58,.216)):M.tube([(-.185,y,z),(0,y+.012,z+.018),(.185,y,z)],.011,'chair',s-1,T=q)
    if hi:
        for x in(-.11,-.055,0,.055,.11):M.tube([(x,.58,.222),(x,.80,.266)],.006,'chair',5,T=q)
        M.tube([(-.195,.16,-.198),(.195,.16,-.198)],.008,'chair',5,T=q)
    M.sheet([[[.205*np.sign(u)*abs(u)**.8*(1-.0*v),.445+.045*(1-u**4)*(1-v**4),.205*v+.0] for u in np.linspace(-1,1,9 if hi else 4)] for v in np.linspace(-1,1,9 if hi else 4)],'seat',flip=True,T=q);M.box((0,.43,0),(.43,.035,.43),'chair',9,T=q)
def build(hi):
    M=Mesh();cloth(M,hi)
    for a,_ in SEATS:setting(M,a,hi);chair(M,a,hi)
    flowers(M,hi);candles(M,hi);m=M.done();V=[A([math.cos(a)*r,y,math.sin(a)*r]) for r,y in((2.4,.5),(2.2,1.3),(1.2,2.0),(1.1,.4)) for a in np.arange(8)*pi/4+.2]+[A([0,3,0])];return face_views(m,V,10)
if __name__=='__main__':
    for i,hi in enumerate((True,False)):
        m=build(hi);np.savez(T+f'table{i}.npz',**m,look=A([[*c,r,me,k] for _,c,r,me,k in LOOK.values()]),names=list(LOOK));print(len(m['v']),len(m['f']),flush=True);l=m['l'][m['f'][:,0]]
        print({n:int((l==q[0]).sum()) for n,q in LOOK.items()})
