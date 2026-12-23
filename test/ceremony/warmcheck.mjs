import {mk,data,cam} from './smoke.mjs';
const c=await mk(),snap=()=>{const L=[];c.root.traverse(o=>L.push([o.visible,o.frustumCulled,o.count,o.geometry?.instanceCount].join()));return L.join('|')};
const a=snap();c.warm(true);let hid=0;c.root.traverse(o=>{if(!o.visible||o.count===0||o.geometry?.instanceCount===0)hid++});c.warm(false);console.log('warm: hidden left',hid,'restored',a===snap());
c.start('final',data());for(let i=0;i<150;i++)c.update(1/30,cam);const n=c.events.length;c.skip();for(let i=0;i<1500;i++)c.update(1/30,cam);console.log('events after skip',c.events.slice(n).map(e=>e.type),'caption',c.caption,'on',c.on,'fizz drops',c.drops.filter(d=>d.l>0).length);c.stop();console.log('stopped visible',c.root.visible,c.on);
