S='/tmp/claude-0/-home-user/a3d241c9-dfcb-580d-a80a-578c31aef3db/scratchpad/parts.txt'
wood,gc,fld,sc,lm=open(S).read().split('\n#####\n')
def rep(t,a,b,n=1):
    assert t.count(a)==n,(t.count(a),a[:80]);return t.replace(a,b)
wood='    const '+wood.replace('\n  const keep','\n    const keep')
gc=gc.strip('\n');fld=fld.strip('\n')
fld=rep(fld,",far=smoothstep(200,250,length(vec2(p.x.div(1.35),p.y)))","")
fld=rep(fld,"const field=","return ").rstrip();assert fld.endswith("add(1));");fld=fld[:-1]+".mul(scrub);"
sc=sc.strip('\n').strip();assert sc[0]=='{' and sc[-1]=='}';sc=sc[1:-1].rstrip()
sc=rep(sc,"put(R()<.6?'isl':'sml',a,b,s,0,.8+R()*.4);placed.at(-1).dy=","put(R()<.6?'isl':'sml',a,b,s,0,.8+R()*.4).dy=")
i=lm.index("house=(");j=lm.index("   const WL=")
lm="const g=group(),house=(...a)=>H.house(g,...a);\n"+lm[j:]
lm=lm.rstrip();assert lm.endswith("flush(g,false)}");lm=lm[:-1]
lm=rep(lm,"H=34,a=q=>[1.0,.0];","HH=34;")
k=lm.index("let pp=null");t=lm[k:]
t=t.replace("y+H*","y+HH*").replace("y+H,","y+HH,");lm=lm[:k]+t
open('new/venues/valley.js','w').write("""// Valdoro: a wide green valley with mixed woods, farmland and a village. The model for the other venues; the interface is described in CONTRACT.md.
import {vec2,vec3,texture,floor,sin,mix,smoothstep,dot} from 'three/tsl';
export default {id:'valley',
  // u: turns the sky so that its sun stands where the light comes from (0..1), el: height of the sun in degrees, I and c: its strength and colour, exp: exposure, env: light from the sky,
  // haze and hd: colour and density of the haze, wet: 0..1, warm: grade over the whole picture, fx: light on dust and spray, lamp: how brightly electric lamps glow, wind: sway of flags and leaves
  weather:{
    day:{sky:'day.hdr',u:.595,el:46,I:7.6,c:0xfff1dc,exp:.64,env:.9,haze:[.46,.54,.68],hd:.0006,wet:0,warm:[1.01,1,.985],fx:[1.35,1.3,1.22],lamp:0,wind:1},
    gold:{sky:'gold.hdr',u:.613,el:11,I:9,c:0xffbe82,exp:.78,env:.62,haze:[.98,.82,.65],hd:.0008,wet:0,warm:[1.04,1,.93],fx:[1.25,.98,.72],lamp:.55,wind:.6},
    rain:{sky:'rain.hdr',u:.582,el:42,I:.45,c:0xdfe8f2,exp:.84,env:.86,haze:[.64,.69,.76],hd:.0022,wet:1,warm:[.965,1,1.03],fx:[.8,.84,.9],lamp:.8,wind:1.5}},
  odds:{day:.55,gold:.2,rain:.25},
  // [name in A, file in a/, is it a colour picture, does it repeat]
  textures:[['gr_c','gr_c.jpg',1,1],['gr_n','gr_n.jpg',0,1],['gr2_c','gr2_c.jpg',1,1],['grv_c','grv_c.jpg',1,1],['grv_n','grv_n.jpg',0,1]],
  // tree kinds. Full set (stands in the open and in the distance): <k>.glb/.json, <k>_bark.jpg, <k>_cl.webp, <k>_imp.webp, <k>_impn.jpg. far: only the last two, `height` metres tall.
  // size: scale that makes a normal tree, hue and leaf: colour of distant and near foliage, crown: [radius, radius, from, to, trunk radius] for the cameras' line of sight
  species:{
    jac:{size:.62,hue:[.62,1.0,.95],leaf:[.52,.76,.60],crown:[11.6,10.2,1.6,19.8,.42]},
    isl:{size:2.6,hue:[.42,.68,.58],leaf:[.52,.76,.60],crown:[2.6,2.6,.62,5.1,.09]},
    sml:{size:2.7,hue:[.48,.58,.42],leaf:[.62,.70,.50],crown:[2.2,2.2,1.3,4.8,.09]},
    fir:{size:.92,hue:[.27,.35,.42],far:true,height:19.28,crown:[4.2,4.2,1.5,20,.3]}},
  // sites.js asks for 'isl' and 'sml' trees in the open: which kinds of this venue they are. null: none
  near:{isl:'isl',sml:'sml'},
  clear:[[46,94,-141,-110]],   // [x0, x1, z0, z1] no far trees here: the clubhouse
  look:{kerb:[[.43,.020,.016],[.60,.59,.56]],barrier:[[.42,.02,.018],[.58,.57,.54],[.03,.09,.33],[.58,.57,.54]],seats:[[.045,.12,.33],[.40,.03,.03]],roof:[.50,.52,.53],fascia:['#0c1730'],wall:0xe1e0da,
    tents:[0xa81222,0xe8e8e6,0x17407c,0xe8e8e6,0x2a2f36,0xd06a10,0xe8e8e6],
    crowd:[[.44,.03,.04],[.03,.06,.22],[.56,.55,.52],[.05,.05,.055],[.26,.27,.29],[.50,.34,.06],[.06,.18,.10],[.28,.09,.20],[.08,.26,.40],[.60,.58,.50],[.12,.13,.15]]},
  ground:{
    road:[.079,.0785,.0775],                        // asphalt
    skyline:.135,                                   // how high the surroundings stand in what a flat road mirrors (sine of the angle)
    mow:.13,rough:[1.22,1.06,.86],                  // strength of the mown stripes; tint of the unmown ground further than 12-20 m from the track
    floor:[.024,.032,.012],earth:[.128,.098,.062],  // under the woods; worn verge beside the asphalt
    gravel:[[1.32,1.32,1.32],[1.05,.92,.74]],       // two tints of the gravel traps
    blades:1,blade:[.17,.145,.075],                 // height of the grass blades near the camera (0: none), and the dry ones among them
    // colour of the ground up to 200 m away. p: world x and z in metres
    near({A,nz},p){"""+gc.lstrip()+"""},
    // farmland beyond; n2: noise with a scale of 11 m
    far({A,nz},p,n2){"""+fld.lstrip()+"""}},
  // density of the woods, 0..1, at x, z. ell: 100 is about the edge of the circuit
  woods({ell,ss,T,HALF,site}){
"""+wood+"""},
  // where the distant trees go. put(kind, x, z, size, 0, stretch)
  scatter({R,T,HALF,EXTENT,ell,pad,forest,put}){const WX=EXTENT.woods,"""+sc.replace('const ','',1)+"""},
  // everything beyond the fence that belongs to this place
  landmarks(H){const{THREE,R,P3,gy,h,ground,group,flush,box,strut,cyl,paintG,solid}=H;
    """+lm+"""}};
""")
