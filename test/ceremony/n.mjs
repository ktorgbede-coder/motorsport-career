import * as C from '../../site/js/ceremony.js';import {Vector3,Quaternion} from 'three/webgpu';
const crew={bone(row,A,b,q,a,to){this.B[b]={q:q.toArray().map(v=>+v.toFixed(3)),to:to.toArray().map(v=>+v.toFixed(3))}},eye(){},B:[]};
const a=new C.Actor(crew,0,{});a.place(0,0,0);for(let i=0;i<30;i++)a.update(1/60);crew.B.forEach((b,i)=>console.log(i,JSON.stringify(b)));console.log(a.f);
