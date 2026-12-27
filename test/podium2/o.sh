#!/bin/bash
# o.sh 'js' [png] : order for the open page (live.cjs)
curl -s -m 118 -X POST --data-binary "$1" "http://localhost:${P:-8177}/${2:+?png=$2}"; echo
