# go.sh '<json>' : sends shots to the open page and waits for the last one
cd /home/user/game/test/gala; n=$(grep -c "^DONE" tmp/Y.log); echo "$1" > tmp/Y.cmd; for i in $(seq ${T:-110});do [ $(grep -c "^DONE" tmp/Y.log) -gt $n ] && break;sleep 1;done;grep -v "Vertex\|^$" tmp/Y.log|tail -${2:-3}|cut -c1-260
