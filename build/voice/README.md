# The commentators
In a work folder with kokoro-v1.0.onnx, voices-v1.0.bin, names.json (copy it from here; add new surnames at the END) and an empty folder out:
1. `node build/voice/phrases.mjs <work>` lists every phrase of book.txt
2. `python render.py 0 2` and `python render.py 1 2` record the phrases, `names.py 0 2` and `1 2` the surnames (about 45 minutes on four cores; what exists is skipped)
3. `python build/voice/make.py <work> <game folder>` writes a/voice.mp3 and js/commentary.js
Only lines changed, no sound needed: `bash build/voice/draft.sh <game folder>`. Afterwards run test/cars2/voicecheck.mjs.
