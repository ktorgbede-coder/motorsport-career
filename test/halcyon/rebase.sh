# bash rebase.sh : put halcyon1 on car2 as it is now, own files and shared.patch on top
set -e;cd /home/user/game;O=$(mktemp -d);cp halcyon1/js/venues/harbour*.js halcyon1/a/harbour_* $O/
find halcyon1 -mindepth 1 -delete;cp -r car2/. halcyon1/;cp $O/*.js halcyon1/js/venues/;cp $O/*.jpg halcyon1/a/;cd halcyon1;patch -p0 < ../test/halcyon/shared.patch;! find . -name '*.rej' -o -name '*.orig' | grep .
