p='new/world.js';s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
r("t=new THREE.TorusGeometry(.2,.085,7,14,Math.PI);t.rotateY","t=new THREE.TorusGeometry(.2,.085,7,14,Math.PI);if(T.dist(x,z)<HALF+2.2)continue;t.rotateY")
r("solid(Math.min(...X),Math.max(...X),Math.min(...Z),Math.max(...Z),2.9)}","if(Math.abs(Math.sin(2*ry))<.02)solid(Math.min(...X),Math.max(...X),Math.min(...Z),Math.max(...Z),2.9);else for(let k=0;k<9;k++){const[a,b]=W2(-len/2+(k+.5)*len/9,-dz/2);solid(a-2.2,a+2.2,b-2.2,b+2.2,2.9)}}")
open(p,'w').write(s)
p='new/director.js';s=open(p).read()
r("import {PIT} from './surface.js';","import {PIT,CORNERS} from './surface.js';")
r("const PLAN=[ // 1,379 m lap, corner numbers as on the boards at the track\n","// Valdoro is planned by hand; planFor() below draws up the same kind of plan for any other circuit from its corners.\nconst VALDORO=[ // 1,379 m lap, corner numbers as on the boards at the track\n")
r("const TREE={jac","""// the first four belong to the main straight, which is the same everywhere
function planFor(){const P=[{...VALDORO[0],win:[L-83,L-7]},{...VALDORO[1],win:[L-57,L+23]},{...VALDORO[2]},{...VALDORO[3]}],C=CORNERS.filter(c=>c.no),R=Math.round,ds=T.ds,add=(name,type,win,at,d,h,view,o)=>P.push({name,type,win:win.map(R),at:at.map(R),d,h,view,shake:type==='tower'?.5:type==='crane'?.35:type==='kerb'?1.1:1,...o});
  C.forEach((c,k)=>{const a=c.a*ds,b=c.b*ds,n='Turn '+c.no,run=Math.min(c.run,95),o=-c.s,len=b-a;
    if(run>21)add(n+(run>30?' head-on':' long lens'),'long',[a-run*.95,a+Math.min(len,18)],[a+6,b+16],[o*16.2,o*17,o*12,o*9,-o*9,-o*12],run>30?2.8:2,run>30?4.7:4.6,{far:run>55?150:130});
    else if(k%3===2)add(n+' long lens','long',[a-46,b-4],[b+3,b+24],[9,-9,12,-12,15.6,-15.6],2,4.6);
    if(k%4===0||c.run>60)add(n+' crane','crane',[a-24,b+30],[a-2,b+12],[-12,12,-15,15,-10,10,-18,18],7,6.5);else add(n+' tower','tower',[a-34,b+40],[a-6,b+16],[o*12,o*15,-o*12,-o*15,16,-16],6,6);
    if(c.r<17&&(c.run>40||k%2===0))add(n+' kerb','kerb',[a-26,b-2],[b-3,b+9],[c.s*5.9,c.s*6.5,c.s*7.2],.42,3.4);
    if(c.next>30&&k<C.length-1)add(n+' exit','fence',[b-4,b+Math.min(c.next,70)],[b+Math.min(c.next,70)*.6,b+Math.min(c.next,84)],[8,-8,10,-10],1.6,4.4)});
  return P}
const PLAN=T.info&&T.info.id!=='valdoro'?planFor():VALDORO;
const TREE={jac""")
r("this.cams=PLAN.map((c,n)=>this.place({...c,n,kind:'fixed'})).filter(c=>c.score>0);","""this.cams=PLAN.map((c,n)=>this.place({...c,n,kind:'fixed'})).filter(c=>c.score>(PLAN===VALDORO?0:c.n<4?.2:.42));
    if(PLAN!==VALDORO)this.fill();""")
r("  // seconds a fixed camera keeps","""  // every metre of the lap needs a camera of its own: stretch the window of one that sees the gap, or put up another tower
  fill(){for(let t=0;t<30;t++){let g=0,w=0;for(let i=0,run=0;i<NS*2;i++){const j=i%NS,s=(j+.5)*SD;run=this.cams.some(c=>c.q[j]>.25&&mod(s-c.win[0],L)<c.win[1]-c.win[0])?0:run+1;if(run>w&&run<=NS){w=run;g=i-(run-1)/2}}if(!w)return;
      const s=mod((g+.5)*SD,L),h=w*SD/2;let e=null,eg=1e9;if(w<9)for(const c of this.cams){let ok=true;for(let u=-h+SD/2;u<h;u+=SD)if(!(c.q[ix(s+u)]>.25))ok=false;if(!ok)continue;const l=c.win[1]-c.win[0],a=mod(s-c.win[0],L)-l,b=mod(c.win[0]-s,L),v=Math.min(Math.abs(a),b);if(v<eg&&v<40){eg=v;e=[c,Math.abs(a)<b]}}
      if(e){const c=e[0],l=c.win[1]-c.win[0];if(e[1])c.win=[c.win[0],c.win[0]+mod(s-c.win[0],L)+h+1];else c.win=[c.win[0]-mod(c.win[0]-s,L)-h-1,c.win[1]];if(c.win[1]-c.win[0]<=l)return;continue}
      const H=Math.max(18,h+10),c=this.place({name:'Tower at '+Math.round(s)+' m',type:'tower',win:[s-H,s+H],at:[s-20,s+34],d:[12,-12,15,-15,18,-18,9,-9,22,-22],h:6,view:6,shake:.5,n:this.cams.length,kind:'fixed'});if(!(c.score>.1&&c.q[ix(s)]>.25))return;this.cams.push(c)}}
  // seconds a fixed camera keeps""")
r("const gx=this.gx=400,gz=this.gz=300,","const OX=this.ox=GX,OZ=this.oz=GZ,gx=this.gx=2*GX,gz=this.gz=2*GZ,")
r("const LE=LINES","const GX=Math.max(200,Math.ceil(Math.max(...T.X.map(Math.abs)))+44),GZ=Math.max(150,Math.ceil(Math.max(...T.Z))+44); // half size of the survey grid\nconst LE=LINES")
s=s.replace("i-200,j-150","i-OX,j-OZ").replace("x=i+a-200,z=j+b-150","x=i+a-OX,z=j+b-OZ").replace("Math.round(x+200),j=Math.round(z+150)","Math.round(x+this.ox),j=Math.round(z+this.oz)").replace("ax+dx*t+200,z=az+dz*t+150","ax+dx*t+this.ox,z=az+dz*t+this.oz").replace("Math.round(o.z+150)*this.gx+Math.round(o.x+200)","Math.round(o.z+this.oz)*this.gx+Math.round(o.x+this.ox)").replace("Math.round(z+150)*this.gx+Math.round(x+200)","Math.round(z+this.oz)*this.gx+Math.round(x+this.ox)")
import re
print([s[m.start()-30:m.end()+5] for m in re.finditer(r"[+-](200|150)\b",s)])
# odd/even: the survey loops step by two, so keep the sizes even
s=s.replace("Math.abs)))+44),GZ","Math.abs))/2)*2+44),GZ").replace("...T.Z))+44); //","...T.Z)/2)*2+44); //")
open(p,'w').write(s)
