cd /home/user/game/test/people
for h in '#podium' '#awards'; do timeout 1000 bash ../render.sh node hash.cjs h_${h#?}.png $h > h_${h#?}.log 2>&1; done
bash cn.sh s6 'w=day&gl' season '[16,40]' 'window.champs=r.order.slice(0,8).map((k,i)=>({league:"League "+(i+1),driver:k.drv,points:100-i}))' > s6.log
