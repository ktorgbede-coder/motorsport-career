D=/home/user/src
for x in "nature-3/jacaranda_tree jac .13" "nature-2/island_tree_01 isl .15" "nature-5/tree_small_02 sml .17"; do set -- $x; n=${1#*/}; (timeout 100 python3 tree.py $D/polyhaven-models-$1/1k/${n}_1k.gltf $2 800 $3 >t_$2.log 2>&1) & done; wait; for i in jac isl sml; do grep -E 'Error|rror:|cards|cover|SIZE' t_$i.log | tail -9; done
