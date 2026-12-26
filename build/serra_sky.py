# Skies of Serra Alta, 1536 wide, from Poly Haven (CC0), turned so that the sun lights the rock wall behind the pits. serra_sky.py [preview]
import numpy as np,sys
src=open('forest_sky.py').read().split("D='/home/user/src/ph/'")[0];exec(src)
D='/home/user/src/ph/'
def go(n,dst,cl,grade,u,k=.6,out=None):
    a=hdr(D+n+'.hdr');L=a.mean(-1);v,w=np.unravel_index(L.argmax(),L.shape);a=np.minimum(a,cl)*np.array(grade)
    if u is not None:a=np.roll(a,int(round((u-(w+.5)/L.shape[1])*L.shape[1])),1)
    s=ground_half(shrink(a));L=s.mean(-1);v,w=np.unravel_index(L.argmax(),L.shape);print(n,dst,'u',round((w+.5)/1536,3),'el',round(90-(v+.5)/768*180,1),'mean',s[:384].mean((0,1)).round(2));return s
if __name__=='__main__':
    if len(sys.argv)>1:
        for n in('pizzo_pernice_puresky','rocky_ridge_puresky','quarry_01_puresky','scythian_tombs_puresky','lonely_road_afternoon_puresky','drakensberg_solitary_mountain_puresky','overcast_soil_puresky','qwantani_morning_puresky','citrus_orchard_road_puresky'):
            s=go(n,'-',14,(1,1,1),.614);k=.45/s[:384].mean();preview(s,n,k)
    else:
        for n,dst,u,ref in(('drakensberg_solitary_mountain_puresky','day',.861,'forest_day'),('rocky_ridge_puresky','gold',.944,'forest_gold'),('overcast_soil_puresky','rain',.6,'forest_rain')):
            m=hdr('/home/user/game/car8/a/'+ref+'.hdr')[:384].mean();q=go(n,dst,14,(1,1,1),u)[:384].mean();print('scale',m/q)
            s=go(n,dst,14*max(1,q/m),(m/q,)*3,u);wr(s.astype(np.float32),f'/home/user/game/car8/a/serra_{dst}.hdr')
