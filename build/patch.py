s=open('kart.py').read()
def rp(a,b,c=1):
    global s
    assert s.count(a)>=1,(a[:60],s.count(a));s=s.replace(a,b)
# rounded loft ends
rp("def loft(g,secs,uvf","""def ends(secs,n0,n1,ax):
    S=[np.array(q,float) for q in secs];m=len(S)
    def sh(i,k,n,sgn):
        t=(k+.0)/n;c=S[i].mean(0);q=math.sqrt(max(1-(1-t)**2,0))*.97+.03
        o=S[i]-c;S[i]=c+o*q
    for k in range(n0):sh(k,k,n0,1)
    for k in range(n1):sh(m-1-k,k,n1,1)
    return S
def loft(g,secs,uvf""")
rp("loft('body',secs,nuv,flip=True)","loft('body',ends(secs,5,5,0),nuv,flip=True)")
rp("np.linspace(-.60,.60,61)","np.r_[-.60,-.598,-.593,-.585,-.574,np.linspace(-.56,.56,57),.574,.585,.593,.598,.60]")
rp("[.262,.255,.222,.178,.172,.198,.20,.165]","[.262,.256,.226,.180,.170,.192,.196,.180]")
rp("np.linspace(.205,.835,46)","np.r_[.205,.207,.212,.22,.231,np.linspace(.245,.795,42),.809,.82,.828,.833,.835]")
rp("loft('body',secs,f,flip=s>0)","loft('body',ends(secs,5,5,2),f,flip=s>0)")
rp("np.linspace(-.69,.69,57)","np.r_[-.69,-.688,-.683,-.675,-.664,np.linspace(-.65,.65,53),.664,.675,.683,.688,.69]")
rp("loft('body',secs,lambda p:(.675","loft('body',ends(secs,5,5,0),lambda p:(.675")
# seat
rp("[.135,.175,.18,.185,.165]","[.135,.175,.178,.168,.115]");rp("[.01,.05,.14,.21,.17,.08,.02]","[.01,.05,.14,.20,.15,.055,.004]")
rp("(0,.30,.055),(0,.44,.0),(0,.55,-.04)","(0,.29,.065),(0,.40,.02),(0,.48,-.015)")
# wrinkles
for a,b in((".0042;","*KW;"),):pass
rp("return d-(fold+noise(p,24,11)*.0022 if wr else 0)","return d-(fold*1.75+noise(p,24,11)*.0028+noise(p,60,13)*.0012 if wr else 0)")
# decimate
rp("def ik(sh","""def decim(v,f,n):
    me=bpy.data.meshes.new('d');me.from_pydata(np.asarray(v).tolist(),[],np.asarray(f).tolist());o=bpy.data.objects.new('d',me);bpy.context.scene.collection.objects.link(o)
    m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,n/len(f));dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg).to_mesh()
    V_=np.array([q.co[:] for q in e.vertices]);F_=[list(p.vertices) for p in e.polygons];bpy.data.objects.remove(o);return V_,F_
LOD=int(sys.argv[1]) if len(sys.argv)>1 else 0
def ik(sh""")
rp("v,f=mc(suit,(-.40,.02,-.02),(.40,.70,1.13),.0082)","v,f=mc(suit,(-.40,.02,-.02),(.40,.70,1.13),.0062);v,f=decim(v,f,[26000,5000][LOD])")
rp("gv,gf=mc(glove,c-.12,c+.12,.0036)","gv,gf=mc(glove,c-.12,c+.12,.0034);gv,gf=decim(gv,gf,[4500,500][LOD])")
rp("1.26),.0055)","1.26),.005);bv,bf=decim(bv,bf,[3500,500][LOD])")
# masks as signed fields
i=s.index("m=np.zeros((len(v),3))\nfor s,n");j=s.index("add('suit',v,f")
s=s[:i]+'''MIN=lambda *a:np.minimum.reduce(np.broadcast_arrays(*a))
r_=np.full(len(v),-1.);g_=r_.copy();b_=r_.copy()
for s,n in((1,'L'),(-1,'R')):
    j=J[n];du,tu=cap(v,j['sh'],j['el'],.06,.05);df,tf=cap(v,j['el'],j['wr'],.05,.04);dl,tl=cap(v,j['hip'],j['knee'],.09,.06);ds,ts=cap(v,j['knee'],j['ank'],.06,.05)
    ia=MIN(.03-np.minimum(du,df),v[:,0]*s-.13);uu=(v-j['sh'])@nrm(j['el']-j['sh']);lf=np.linalg.norm(j['wr']-j['el']);ff_=(v-j['el'])@nrm(j['wr']-j['el']);up=(du<df)
    r_=np.maximum(r_,MIN(ia,uu-.045));g_=np.maximum(g_,MIN(ia,np.where(up,.016-np.abs(uu-.062),-1)));g_=np.maximum(g_,MIN(ia,np.where(up,-1,.011-np.abs(ff_-lf*.74))));b_=np.maximum(b_,MIN(ia,np.where(up,-1,ff_-lf*.80)))
    il=MIN(.035-np.minimum(dl,ds),v[:,2]-.34);th=dl<ds;c=np.where(th[:,None],j['hip']+(j['knee']-j['hip'])*tl[:,None],j['knee']+(j['ank']-j['knee'])*ts[:,None]);o=(v-c)[:,0]*s
    r_=np.maximum(r_,MIN(il,o-.034));g_=np.maximum(g_,MIN(il,.007-np.abs(o-.026)));b_=np.maximum(b_,MIN(il,np.where(th,-1,(v-j['knee'])@nrm(j['ank']-j['knee'])-.375)))
ax=np.abs(v[:,0]);ta=nrm(CH-PEL);tor=MIN(.36-v[:,2],.19-ax)
r_=np.maximum(r_,MIN(tor,ax-.112,.50-v[:,1]));g_=np.maximum(g_,MIN(tor,.006-np.abs(ax-.106),.50-v[:,1]))
g_=np.maximum(g_,MIN(tor,ax-.082,.030-np.abs(ax-.112),v[:,1]-.53));b_=np.maximum(b_,MIN(tor,.021-np.abs((v-(PEL*.75+CH*.25))@ta)));b_=np.maximum(b_,v[:,1]-.605)
m=np.clip(.5+np.stack([r_,g_,b_],1)*12,0,1)
'''+s[j:]
rp("gm=np.zeros((len(gv),3));t=(gv-wr)@nrm(palm-wr);gm[t<.018,1]=1;gm[((gv-palm)@SA)>.012,0]=1","t=(gv-wr)@nrm(palm-wr);gm=np.clip(.5+12*np.stack([((gv-palm)@SA)-.012,.018-t,t*0-1],1),0,1)")
rp("bm=np.zeros((len(bv),3));q=(bv-heel)@nrm(np.cross(V(1,0,0),d1));bm[q>.036,2]=1;bm[(bv[:,1]>a[1]+.045)&(bv[:,2]<a[2]+.03),1]=1","q=(bv-heel)@nrm(np.cross(V(1,0,0),d1));bm=np.clip(.5+12*np.stack([q*0-1,np.minimum(bv[:,1]-a[1]-.045,a[2]+.03-bv[:,2]),q-.036],1),0,1)")
rp("mk=np.concatenate(mk);ca","mk=np.concatenate(mk);ca")
rp("bpy.ops.wm.save_as_mainfile(filepath='/home/user/game/build/kart.blend')","""
# static decimation for the far version
if LOD:
    for g,o in objs.items():
        if g in('suit','glove','boot'):continue
        n=len(o.data.polygons);t={'body':1800,'helmet':700,'visor':120,'frame':500,'tyreF':260,'tyreR':260,'rimF':120,'rimR':120,'seat':200,'wheelgrip':120,'exhaust':150,'hose':60,'steel':250}.get(g,120)
        if n*2>t:
            mo=o.modifiers.new('d','DECIMATE');mo.ratio=min(1,t/(n*2));bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='d')
bpy.ops.wm.save_as_mainfile(filepath=f'/home/user/game/build/kart{LOD}.blend')""")
open('kart2.py','w').write(s)
p=open('prev.py').read().replace("filepath='kart.blend'","filepath='kart0.blend'")
p=p.replace("cur=None","cur=None;MR=lambda o:o").replace("m.node_tree.links.new(s.outputs[ch],x.inputs[0])","r=m.node_tree.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=.48;r.inputs[2].default_value=.52;m.node_tree.links.new(s.outputs[ch],r.inputs[0]);m.node_tree.links.new(r.outputs[0],x.inputs[0])")
open('prev.py','w').write(p)
