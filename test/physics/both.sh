#!/bin/sh
# both.sh seeds : closeness and passes, dry and wet, and what touches
cd "$(dirname "$0")/../..";O=$(mktemp -d)
V=$V node test/physics/close.mjs new $1 0 >$O/a & V=$V node test/physics/close.mjs new ${2:-$1} 1 >$O/b & node test/physics/hits.mjs 6 0 ${3:-0} >$O/c & wait;echo DRY;cat $O/a;echo WET;cat $O/b;head -${4:-12} $O/c
