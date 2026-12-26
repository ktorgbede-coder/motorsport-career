# Season gala: where things come from

- Hall, tables, chairs, chandeliers, stage, trophies, lectern, plinths, cameras: own geometry, made by the scripts in `test/gala/build` and by `gala1/js/galahall.js` and `galaprops.js`.
- Light in the hall: traced with Blender Cycles (Python `bpy`) from that geometry.
- Evening clothes: own geometry (`test/gala/build/garments.py`), fitted to the bodies the game already has (`a/people_body.glb`).
- Faces, hair, hands, skeleton and walk: the game's own (`js/people.js`, `js/ceremony.js`).
- Hair and beard ribbons of the gala (`a/gala_hair.bin`): own work, made by `test/gala/build/hair.mjs`, tied to the hair shells and skin the game already has.
- Car and kart: the game's own models (`a/natcar0.glb`, `a/kart0.glb`).
- Noise picture `a/nz.png`: already part of the game.
- Music, fanfares and drums: made while playing by `gala1/js/galasound.js`; own chords and motifs. Applause: the game's `js/audio.js`.

Nothing was downloaded for the gala.
