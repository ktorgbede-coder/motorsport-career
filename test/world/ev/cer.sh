cd /home/user/game/test/world
until grep -q "wide draws" ev/po.log 2>/dev/null; do sleep 5; done
export EVAL="(()=>{const g=__g,race=g.race;while(race.state!=='done'&&race.t<900)race.step(1/60);const P=race.order.slice(0,3).map(k=>({id:k.id,driver:k.drv,time:k.ft,gap:k.ft-race.order[0].ft,points:0}));window.CS=n=>{for(let i=0;i<n*20;i++)g.cer.update(.05,g.camera)};g.cer.start('final',{race,series:'Veltro Junior Cup',podium:P,champions:[]});return race.state})()"
NEW=1 W=640 H=360 TRACK=valdoro SKY=day bash ../render.sh timeout 1500 node t.cjs ev/cer_ '[{"name":"a","cs":2,"p":[0,5,0],"t":[1,1,1]},{"name":"b","cs":5,"p":[0,5,0],"t":[1,1,1]},{"name":"c","cs":6,"p":[0,5,0],"t":[1,1,1]},{"name":"d","cs":8,"p":[0,5,0],"t":[1,1,1]}]' > ev/cer.log 2>&1
