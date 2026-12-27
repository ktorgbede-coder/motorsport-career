#!/bin/bash
# s.sh tag t1 t2 ... : pictures of the open page at those times, sheet out/<tag>.png
tag=$1; shift; L=(); for t in "$@"; do timeout 60 ./o.sh "(async()=>{go($t);return await shot(null,${NF:-4})})()" out/${tag}_$t.png; L+=(out/${tag}_$t.png); done
