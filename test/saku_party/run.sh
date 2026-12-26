# run.sh name 'js'
printf '//%s\n%s' "$1" "$2" > /tmp/sakp.tmp; mv /tmp/sakp.tmp /tmp/sakp.cmd; for i in $(seq 220); do sleep .5; grep -q "^$1 " /tmp/sakp.log 2>/dev/null && { grep "^$1 \|ERR\|CON" /tmp/sakp.log | tail -4 | cut -c1-3000; exit; }; done; tail -3 /tmp/sakp.log
