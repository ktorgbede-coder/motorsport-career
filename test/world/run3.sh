# run3.sh prefix names1 names2 names3
p=$1;shift;for a in "$@";do (W=${W:-640} H=${H:-360} NEW=1 CAMS="$a" timeout 1500 bash ../render.sh node t.cjs out/$p >out/$p$(echo $a|tr -dc 'A-Za-z0-9'|head -c 12).log 2>&1)& done;wait;echo done
