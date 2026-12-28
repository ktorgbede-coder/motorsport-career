// The paddock of the Grand Prix class: the street behind the garages with the ten team houses (gphouse.js), the technical hall, tyre ground, stage of the broadcasters and, where the calendar stays on one
// continent, the transporters parked behind the houses. Called by paddocklife.js.
import * as THREE from 'three/webgpu';
import {houses,FRONT,PITCH,placeX,DP} from './gphouse.js';
const PI=Math.PI;
export function gpPaddock(H,K,S){const{W,h,R,box,strut,P3,group,solid}=H,{c3,LT,cast,put,put2,man,at,lathe,tyre,rack,CK,AL,DK,WH,YEL,GR}=K,{TC,crew,trucks,buggy,fence,truck,buffet,cases,fork}=S;
  houses(H,K,S);
  // trucks of the teams nose to tail behind the houses; at the circuits overseas the teams come by air and live in the houses alone
  if(!H.V.guests&&!H.V.look.air)for(let i=0;i<10;i++){const x=placeX(i),z=FRONT-DP-6.5;if(H.T.dist(x,z)<34)continue;const t=trucks[i];truck(x+.6,z,PI,i,{});trucks[i]=t}
  // tyre ground in the west: the sets of each team in rows behind a fence
  {const x0=-206,x1=-149,z0=-160,z1=-131;fence(x0,z1,x0+24,z1);fence(x0+29,z1,x1,z1);fence(x1,z1,x1,z0);fence(x0,z0,x0,z1);const s=group();for(let i=0;i<10;i++){const x=-23+i*5.1;for(let k=0;k<3;k++)rack(s,x,-8-k*4.3,12,3,PI/2);box(s,1.6,.62,.05,x,2.05,-4.6,TC(i,.9),.4);for(const e of[-.7,.7])strut(s,P3(x+e,0,-4.6),P3(x+e,2.3,-4.6),.022,6,0x8a8f93)}put(s,-178,-131,0,true);
   for(const[a,b,r,k]of[[-178,-129.6,0,'clip'],[-176.6,-129.9,-1.2,'chin'],[-166,-134.4,2.2,'clip'],[-190,-134.2,-2.4,'hips']])man(k,a,b,r,{top:[.62,.45,.03],leg:DK,near:'g'})}
  // hall of the scrutineers: scales, gauge frames, screens
  {const x=-176,z=-111,w=20,d=10,l=group(),s=group();CK.tent(l,w,d,4.2,{c:[.80,.80,.79]});box(l,w-.3,.05,d-.3,0,.02,-d/2,[.10,.103,.108],.35);box(l,w+.1,.80,.06,0,4.22,.30,[.02,.022,.026],.3);for(const q of[-5,5]){box(l,2.6,.10,6.0,q,.08,-4.8,AL,.3);for(const e of[-1,1])for(const f of[-1.7,1.7])box(l,.50,.05,.46,q+e*.82,.155,-4.8+f,DK,.5)}for(const c of[-8.4,0,8.4]){box(s,2.0,.05,.7,c,.76,-8.2,WH,.35);for(const e of[-.9,.9])strut(s,P3(c+e,0,-8.2),P3(c+e,.74,-8.2),.02,6,0x8a8f93);box(s,.60,.36,.04,c,1.05,-8.35,[.05,.16,.26],.15)}put2(l,x,z,0,false);put2(s,x,z,0,true);cast(x-w/2,x+w/2,z-d,z,h(x,z)+3.9,h(x,z)+4.9);for(const e of[-6,0,6])LT.push(H.bx(3.2,.05,.16,x+e,h(x,z)+4.2,z-4.8));
   for(const[a,b,r,k]of[[-7,-3.4,1.4,'clip'],[-3,-5.2,-1.5,'hips'],[0,-7.3,.1,'chin'],[7,-4,-1.4,'clip'],[1.2,-.6,.3,'pocket']])man(k,x+a,z+b,r,{top:[.02,.022,.026],leg:[.10,.10,.105],near:'g'})}
  // three small stages of the broadcasters along the street: lit desk, camera on a tripod, lamps
  for(const[x,z,c]of[[-46,-104.2,[.02,.10,.30]],[19,-104.4,[.30,.02,.05]],[70,-104.2,[.02,.16,.14]]]){const l=group();box(l,4.6,.22,2.8,0,.11,0,DK,.4);box(l,4.7,.03,2.9,0,.235,0,[.16,.165,.17],.3);box(l,2.4,.95,.5,0,.72,.5,c,.25);box(l,2.6,.05,.66,0,1.22,.5,WH,.2);box(l,4.4,2.3,.12,0,1.5,-1.3,c,.3);box(l,3.6,1.4,.02,0,1.75,-1.23,c.map(v=>v*2.4+.05),.2);for(const e of[-1,1]){strut(l,P3(e*2.9,0,2.4),P3(e*2.9,3.0,2.4),.03,8,0x2a2d30);box(l,.55,.40,.10,e*2.9,3.05,2.35,WH,.2)}for(const a of[0,2.1,4.2])strut(l,P3(1.0+Math.sin(a)*.5,0,3.4+Math.cos(a)*.5),P3(1.0,1.45,3.4),.02,6,0x15171a);box(l,.22,.26,.60,1.0,1.60,3.35,DK,.4);put(l,x,z,0,true);const y=h(x,z)+.25;for(const e of[-.8,0,.8])man(['stand','point','chin'][(e*2+4|0)%3],x+e,z-.1,.05,{top:[[.62,.61,.58],[.04,.06,.12],[.35,.03,.05]][(e*2+2|0)%3],leg:DK,near:'g',y});man('photo',x+1.0,z+4.0,PI,{top:DK,leg:DK,near:'g'})}
  buffet(-196,-112,0,4.2);for(const[a,b,r,i,q]of[[-30,-109.2,1.45,3,1],[-120,-128,1.7,8,1],[158,-119.5,-1.2,1,0],[100,-126,2.9,9,0],[48,-108.6,-1.62,2,0]])buggy(a,b,r,i%3===2?WH:TC(i),q);fork(-152.5,-127.5,-1.8);fence(104,-122.5,152,-122.5);fence(181,-116,181,-150);fence(-210,-103,-146,-103);
  // guests on their way along the street
  for(let i=0;i<34;i++){const x=-92+R()*184,z=-106.2-R()*4.6;man(['stand','cross','photo','pocket','drink','chin','point'][i%7],x,z,R()*6.3,i%4===0?{...crew(i%10)}:{top:[[.62,.61,.57],[.05,.07,.13],[.42,.30,.19],[.12,.12,.13],[.35,.05,.06]][i%5],leg:[[.05,.06,.09],[.44,.41,.35]][i%2],near:'g'})}
  H.V.guests?.(H,K,S);
}
