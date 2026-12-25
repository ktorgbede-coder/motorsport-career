const {D,show}=require('./common.cjs');
const K=[[D('v-29','Leo','Varga',46,11,'ESP',1),'own:0'],[D('v-25','Milla','Lind',8,12,'SWE',1),'own:1'],[D('v-21','Noah','Keller',31,11,'GER',1),'own:2'],[D('v-39','Aya','Mori',19,12,'JPN',1),'own:0']];
const P=[[D('v-49','Hugo','Marchand',22,16,'FRA',2),'brook:0'],[D('v-101','Isla','Brandt',5,16,'GER',2),'delmas:0'],[D('v-126','Kofi','Mensah',11,17,'GHA',3,'car'),'morrow:0'],[D('v-66','Rafael','Duarte',77,19,'BRA',3,'car'),'aurum:0']];
module.exports=[[show(...K.map(([d,k],i)=>[d,k,'jr',.54-i*.36,-60,.22]),...P.map(([d,k],i)=>[d,k,'car',.60-i*.40,-60,-.24])),''],[`shot([0,.62,2.35],[0,.13,.02],30)`,'line'],
[`shot([0,.62,-2.35],[0,.13,.02],30)`,'lineback']];
module.exports.K=K;module.exports.P=P;
