# three seeds, contacts over 2 m/s with a short trace of the pair
for s in ${@:-1 2 3}; do node cx.mjs $s 2 2 >/tmp/c$s & done; wait
for s in ${@:-1 2 3}; do echo "== $s"; cut -c1-70 /tmp/c$s | head -${H:-9}; done
