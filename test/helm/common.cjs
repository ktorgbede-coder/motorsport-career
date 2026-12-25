const D=(uid,first,last,num,age,nation,level,cls,badge=null)=>({uid,first,last,num,age,nation,cls,gear:{level,team:level>1?'Kestrel Racing':'',sponsor:level?['NORDEN','PULSAR']:[],badge,wear:[.7,.3,.15,.05][level]}});
module.exports={D,s:JSON.stringify,a:D('v-0','Mateo','Varga',7,12,'HUN',1),b:D('v-2','Isla','Brandt',22,14,'GER',2),c:D('v-9','Kofi','Mensah',11,17,'GHA',3,'car'),
show:(...L)=>`show(${JSON.stringify(L.map(([d,design,shape,x,yaw,z,y])=>({d,design,shape,x,yaw,z,y})))})`};
