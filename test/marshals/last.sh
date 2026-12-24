#!/bin/bash
# one slot, one after the other: over the foam both ways, WebGL2, then the full game (WebGPU and ?gl)
S='['; for q in -0.7 -0.25 -0.1 0.05 0.2 0.35 0.5 0.62 0.75 0.95; do S="$S[\"vault\",[$q,7,1],\"over\",[3.0,1.5,2.4],38,0.9],"; done; S="${S%,}]"
SIZE=640x360 timeout 400 node stage.cjs p "track=valdoro&seed=3&pos=9" "$S" >p.log 2>&1
S='['; for q in -1.0 -0.75 -0.4 -0.1 0.2 0.4 0.6 0.85; do S="$S[\"vault\",[$q,3,-1],\"over\",[3.0,1.5,2.4],38,0.9],"; done; S="${S%,}]"
SIZE=640x360 timeout 400 node stage.cjs q "track=valdoro&seed=3&pos=9" "$S" >q.log 2>&1
python3 ../ceremony/sheet.py p.png 4 p_*.png q_*.png
timeout 300 node stage.cjs l 'gl&track=valdoro' '[["climb",0.5,"kart",[2.6,1.3,2.8],32,0.6],["come",13.75,"crew",[1.2,1.4,4.4],30,1.2],["lift",3,"kart",[1.2,1.9,4.6],40,0.9]]' >l.log 2>&1
python3 ../ceremony/sheet.py l.png 3 l_0?.png; touch last1.done
timeout 1500 node game.cjs g 'q=high&w=day&track=valdoro' '[["come",9,"crew",[3.0,1.6,3.6],32,1.0],["push",8.5,"kart",[4.6,1.7,-3.0],28,0.6],["lift",3.2,"kart",[5,2.2,7],24,0.8],["home",3,"crew1",[2.2,1.5,3.4],34,0.9]]' >g.log 2>&1
python3 ../ceremony/sheet.py g.png 2 g_0[0-3].png; touch last2.done
