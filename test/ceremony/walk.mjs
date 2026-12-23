import {mk,data,cam} from './smoke.mjs';
const c=await mk();c.start('final',data());for(let i=0;i<30*29;i++){c.update(1/30,cam);if(i>24*30&&i%9===0)console.log(c.t.toFixed(2),c.shotName,c.off[0].pos.x.toFixed(2),c.off[0].pos.z.toFixed(2),c.cups[0].p.y.toFixed(2))}
