# after the Vaubrun jobs: one session with priority, a second one with WebGL2
cd /home/user/game/test/auer; while pgrep -f "kb_rc2" >/dev/null; do sleep 3; done
pkill -f "bash q4.sh"; pkill -f "sess.sh n8_"; pkill -f "s.cjs out/n8_"; PRIO=1 bash q4.sh
