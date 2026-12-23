# run.sh prefix sky cams views
cd /home/user/game/test/world; TRACK=${TRACK:-karrvik} SKY=$2 timeout 1500 bash go.sh $1 "$3" fo/$4.json; python3 fo/sheet.py $1
cut -c1-300 out/$1.log | tail -22
