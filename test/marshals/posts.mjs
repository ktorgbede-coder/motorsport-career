import {track as T} from '../../site/js/track.js';import * as S from '../../site/js/surface.js';
const {POSTS,WALLD}=S;console.log(T.info.id,'posts',POSTS.length,'N',T.N,'ds',T.ds,'HALF',S.HALF);
let h={};for(const w of WALLD)for(const v of w){const k=(v-S.HALF).toFixed(0);h[k]=(h[k]||0)+1}console.log(h);
