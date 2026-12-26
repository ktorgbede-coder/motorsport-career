globalThis.VKR_TRACK=process.argv[2];globalThis.VKR_CLASS=process.argv[3];const P=await import(`/home/user/game/${process.argv[4]||'car8'}/js/physics.js`);
const g=(P.muRoad?.(0)||1.72)*.94,b=P.BRK.bk,q=P.profile(P.LINES[1],+(process.argv[5]||g),b);let mx=0;q.real.forEach(v=>mx=Math.max(mx,v));
let v=1,t=0,x=0,o={};while(v<92&&t<60){v+=P.driveForce(v)/(P.M)*.005;t+=.005;x+=v*.005;for(const k of[27.78,55.56])if(v>=k&&!o[k])o[k]=t.toFixed(2)}
console.log(process.argv[2],process.argv[3],'lap',q.time.toFixed(2),'top on lap',(mx*3.6).toFixed(0),'0-100',o[27.78],'0-200',o[55.56],'vmax',(v*3.6).toFixed(0),'g at 200',((1+P.AERO*55.6**2/9.81)*g).toFixed(2));
