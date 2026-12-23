# copies the current game into test/ceremony/site and applies the integration patches there
import shutil,glob,os
S='/home/user/game/site/js/';D='/home/user/game/test/ceremony/site/js/';os.makedirs(D,exist_ok=True)
for f in glob.glob(S+'*'):
    if not f.endswith('ceremony.js') and os.path.isfile(f):shutil.copy(f,D)
shutil.copytree(S+'venues',D+'venues',dirs_exist_ok=True)
if not os.path.exists(D+'ceremony.js'):os.symlink('../../../../site/js/ceremony.js',D+'ceremony.js')
def patch(f,L):
    s=open(D+f).read()
    for a,b in L:
        if b in s:continue
        assert s.count(a)==1,(f,a,s.count(a));s=s.replace(a,b)
    open(D+f,'w').write(s)
patch('main.js',[
("import {Sound,prepare} from './audio.js';","import {Sound,prepare} from './audio.js';import {Ceremony} from './ceremony.js';"),
("fx=buildFX(scene);","fx=buildFX(scene);cer=new Ceremony({scene,world,A,karts,sun,on:e=>{hud.ceremony?.(e);snd?.ceremony?.(e)}});await cer.build().catch(e=>{console.warn(e);cer=null});"),
("world,karts,fx,post,","world,karts,fx,cer=null,post,"),
("dir.update(dt,race);lap('dir')","const cs=!!cer?.on,D=cs?cer:dir,rv=cs&&cer.raceView||race;if(cs)cer.update(still?1e-4:dt,camera);else dir.update(dt,race);lap('dir')"),
("const s=dir.subject||camera.position;const tx=68/sun.shadow.mapSize.x","const s=D.subject||camera.position;const tx=(sc.right-sc.left)/sun.shadow.mapSize.x"),
("if(dd<30)c.lerp(cam,.25)","if(dd<30&&!cs)c.lerp(cam,.25)"),
("karts.update(still?0:dt*S.speed,race,camera,{hide:dir.hideHelmet","karts.update(still?0:dt*S.speed,rv,camera,{bare:cs,hide:!cs&&dir.hideHelmet"),
("fx.update(still?0:dt*S.speed,race,","fx.update(still?0:dt*S.speed,rv,"),
("post.u.focus.value=dir.focusDist||20;post.u.range.value=Math.max(2.5,(dir.focusDist||20)*","post.u.focus.value=D.focusDist||20;post.u.range.value=Math.max(cs?1.6:2.5,(D.focusDist||20)*"),
("async function warm(){const off=[];","async function warm(){cer?.warm(true);const off=[];"),
("for(const o of off)o.frustumCulled=true;warming=false;","for(const o of off)o.frustumCulled=true;cer?.warm(false);warming=false;"),
("race=new Race(","cer?.stop();race=new Race("),
("get dir(){return dir}","get cer(){return cer},get dir(){return dir}"),
])
patch('kart.js',[
("s.body.setMatrixAt(q,M);s.suit.setMatrixAt(q,M);","s.body.setMatrixAt(q,M);s.suit.setMatrixAt(q,hide==='all'?Z:M);"),
("const hide=opt.hide===i;","const hide=opt.bare?'all':opt.hide===i;"),
("put(S[1].cast,i,i,false)}","put(S[1].cast,i,i,opt.bare?'all':false)}"),
("if(o===2&&h.off!==2)","if(o===2&&h.off!==2&&!race.parked)"),
])
