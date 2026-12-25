const D=(uid,first,last,num,age,nation,level,cls)=>({uid,first,last,num,age,nation,cls,gear:{level,team:level>1?'Kestrel Racing':'',sponsor:level?['NORDEN','PULSAR']:[],badge:null,wear:[.7,.3,.15,.05][level]}});
const a=D('v-0','Mateo','Varga',7,12,'HUN',1),b=D('v-2','Isla','Brandt',22,14,'GER',2),c=D('v-9','Kofi','Mensah',11,17,'GHA',3,'car');
const s=JSON.stringify;module.exports=[
[`show([{d:${s(a)},design:'own:0',shape:'jr',x:.34,yaw:-38},{d:${s(b)},design:'kvant:0',shape:'jr',x:0,yaw:35},{d:${s(c)},design:'aurum:0',shape:'car',x:-.36,yaw:48}])`,''],
[`shot([0,.32,1.55],[0,.135,0],33)`,'a'],
[`shot([0,.30,-1.55],[0,.135,0],33)`,'b'],
[`sheet(${s(b)},'kvant:0')`,'sheet'],
[`portraits([[${s(a)},'own:0'],[${s(b)},'kvant:0'],[${s(b)},'morrow:0'],[${s(c)},'aurum:0'],[${s(c)},'nove:0'],[${s(b)},'brook:0'],[${s(b)},'delmas:0'],[${s(c)},'morrow:1']].map(([d,design])=>({d,design})),400,360,4)`,'port']];
