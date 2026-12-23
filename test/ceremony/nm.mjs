import {mk,data} from './smoke.mjs';import {track} from '../../site/js/track.js';
const c=await mk(),p=c.paint.bind(c);c.paint=(...a)=>{console.log(track.info.id,a);return p(...a)};const d=data();delete d.track;c.start('final',d);
