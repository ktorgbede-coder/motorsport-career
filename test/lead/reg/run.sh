# bash run.sh: career regression on car1, each with a time limit; output in /tmp/reg_*.txt
cd /home/user/game/test/lead/reg
r(){ n=$1; shift; timeout 900 "$@" > /tmp/reg_$n.txt 2>&1; echo "$n exit $?" >> /tmp/reg.txt; }
r follow node follow.mjs; r followkz node followkz.mjs; r serag node serag.mjs; r midsign node midsign.mjs; r appeal node appeal.mjs; r gp16 node gp16.mjs 3 6; r w16 node w16.mjs 3 6
cd ..; r wkend node wkend.mjs /home/user/game/car1; r kzs node kzs.mjs car1
echo ALL >> /tmp/reg.txt
