#!/bin/bash
# cam.sh t x y z lx ly lz f png : a free camera in the space of the stage at time t
./o.sh "(async()=>{go($1);const c=__g.cer,o=c.shots;c.shots=[{t:0,name:'free',f:()=>({p:[$2,$3,$4],l:[$5,$6,$7],f:$8})}];c.update(1e-4,__g.camera);const r=await shot(null,3);c.shots=o;return r})()" $9
