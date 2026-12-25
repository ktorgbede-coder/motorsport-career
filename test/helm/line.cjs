const {D,show}=require('./common.cjs');
const K=[[D('v-29','Leo','Varga',46,11,'ESP',1),'own:0'],[D('v-25','Milla','Lind',8,12,'SWE',1),'own:1'],[D('v-21','Noah','Keller',31,11,'GER',1),'own:2'],[D('v-39','Aya','Mori',19,12,'JPN',1),'own:0']];
const P=[[D('v-49','Hugo','Marchand',22,16,'FRA',2),'brook:0'],[D('v-101','Isla','Brandt',5,16,'GER',2),'delmas:0'],[D('v-126','Kofi','Mensah',11,17,'GHA',3,'car'),'morrow:0'],[D('v-66','Rafael','Duarte',77,19,'BRA',3,'car'),'aurum:0']];
module.exports=[['shelf(true)',''],[show(...K.map(([d,k],i)=>[d,k,'jr',.525-i*.35,[-62,-50,-62,-40][i],.14]),...P.map(([d,k],i)=>[d,k,'car',.54-i*.36,[-62,-50,-66,-56][i],-.30,.24+.139])),''],[`shot([0,.52,1.95],[0,.255,0],29)`,'line']];
module.exports.K=K;module.exports.P=P;
