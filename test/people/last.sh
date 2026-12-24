cd /home/user/game/test/people
bash cn.sh s5 w=day season '[16,40]' 'window.champs=r.order.slice(0,8).map((k,i)=>({league:"League "+(i+1),driver:k.drv,points:100-i}))' > s5.log
SITE=test/people/oldsite bash cn.sh fo w=day final '[8.9,11.8,14.2,24.5,26.8]' >fo.log
timeout 1400 bash ../render.sh node mp.cjs /home/user/game/test/people/p2 w=day pod >p2.log 2>&1
SIZE=1280x720 timeout 1400 bash ../render.sh node mp.cjs /home/user/game/test/people/m2 w=day mar >m2.log 2>&1
