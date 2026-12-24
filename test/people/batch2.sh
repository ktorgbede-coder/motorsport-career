cd /home/user/game/test/people
SITE=test/people/oldsite bash cn.sh fo w=day final '[8.9,14.2,24.5,26.8]' >fo.log
SITE=test/people/oldsite bash cn.sh so w=day season '[6,16,40]' 'window.champs=r.order.slice(0,8).map((k,i)=>({league:"League "+(i+1),driver:k.drv,points:100-i}))' > so.log
bash cn.sh n4 w=day final '[8.9,11.8,14.2,24.5,26.8,33]' > n4.log
bash cn.sh s4 w=day season '[6,16,40]' 'window.champs=r.order.slice(0,8).map((k,i)=>({league:"League "+(i+1),driver:k.drv,points:100-i}))' > s4.log
