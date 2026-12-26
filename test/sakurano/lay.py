import math,json,sys
L={'canal':[[400,-62,20],[400,64,16],[60,40,140],[-240,84,120],[-560,58,13],[-560,112,13],[-240,136,120],[60,92,140],[270,112,16],[290,270,18],[40,290,15],[40,400,16],[-420,420,60],[-680,300,40],[-680,-62,24]],
'express':[[420,-62,20],[420,70,18],[600,70,45],[650,420,150],[400,700,170],[60,560,150],[-260,650,120],[-500,560,60],[-500,330,16],[-300,330,16],[-300,170,15],[-640,170,16],[-640,-62,22]]}
def fil(P):
    n=len(P);seg=[];out=[]
    for i in range(n):
        a,b,c=P[i-1],P[i],P[(i+1)%n];u=[a[0]-b[0],a[1]-b[1]];v=[c[0]-b[0],c[1]-b[1]];lu=math.hypot(*u);lv=math.hypot(*v);u=[x/lu for x in u];v=[x/lv for x in v]
        th=math.acos(max(-1,min(1,u[0]*v[0]+u[1]*v[1])));t=b[2]/math.tan(th/2);out.append((b,u,v,th,t,lu,lv))
    pts=[]
    for i,(b,u,v,th,t,lu,lv) in enumerate(out):
        nt=out[(i+1)%n][4]
        if t+nt>lv:print('  tight',i,b,round(t+nt-lv))
        bis=[u[0]+v[0],u[1]+v[1]];lb=math.hypot(*bis);d=b[2]/math.sin(th/2);cx,cz=b[0]+bis[0]/lb*d,b[1]+bis[1]/lb*d
        p=(b[0]+u[0]*t,b[1]+u[1]*t);q=(b[0]+v[0]*t,b[1]+v[1]*t);a0=math.atan2(p[1]-cz,p[0]-cx);a1=math.atan2(q[1]-cz,q[0]-cx);da=(a1-a0+math.pi)%(2*math.pi)-math.pi;k=max(2,int(abs(da)*b[2]/4)+1)
        pts+=[(cx+b[2]*math.cos(a0+da*j/k),cz+b[2]*math.sin(a0+da*j/k)) for j in range(k+1)]
    # resample 5m
    r=[];
    for i in range(len(pts)):
        a,b=pts[i],pts[(i+1)%len(pts)];l=math.dist(a,b);m=max(1,round(l/5));r+=[(a[0]+(b[0]-a[0])*j/m,a[1]+(b[1]-a[1])*j/m) for j in range(m)]
    straights=sorted([(round(o[6]-o[4]-out[(i+1)%n][4]),i) for i,o in enumerate(out)],reverse=True)[:4]
    return pts,r,straights
for k,P in L.items():
    p,r,s=fil(P);N=len(r);ln=sum(math.dist(r[i],r[(i+1)%N]) for i in range(N))
    m=min((math.dist(r[i],r[j]),i,j) for i in range(0,N,2) for j in range(i+20,N,2) if N-(j-i)>20)
    print(k,round(ln),len(P),'straights',s,'closest',round(m[0]),r[m[1]])
    f=lambda q:f"{round((q[0]+720)/4)} {round((q[1]+110)/4)}"
    print('M'+'L'.join(f(q) for q in p)+'Z')
print('----')
for k,P in L.items():
    p,r,s=fil(P);o=4 if k=='canal' else 212;S=[r[i] for i in range(0,len(r),3)]
    print(k,'M'+'L'.join(f"{round((q[0]+720)/7.9+o)} {round((q[1]+62)/7.9+48)}" for q in r[::4])+'Z')
