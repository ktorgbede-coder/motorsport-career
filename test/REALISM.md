# Realism bar for every venue (owner, 23 Dec: "I dont want the other tracks to look fake lets keep every thing ultra realistic")
Nothing is released until a frame of it, put beside a Valdoro frame, looks equally real.

Photo-scanned CC0 material may now be downloaded: api.polyhaven.com / dl.polyhaven.org (522 models, 877 textures, 1006 skies; list `https://api.polyhaven.com/assets?t=models|textures|hdris`, files `https://api.polyhaven.com/files/<id>`; send a generic User-Agent) and ambientcg.com. Lists are saved in /tmp/ma.json, /tmp/t.json, /tmp/h.json. Only these two sources. Nothing drawn by hand where a scan exists:
skies (use *_puresky or real dusk/night skies, 2k), ground (two or three scans mixed by large-scale noise, plus normals), rock faces, bark, leaves, roof tiles, plaster, sand.
Decimate scanned models in Blender; bake far versions as cards from the same model (build/tree.py, runtree.sh show how the present trees were made).
File budget per venue is now 18 MB. Draw and triangle budgets stay.

Look for these faults and remove them:
1. Flat single-colour ground, repeating texture, painted blotches seen from the drone.
2. Trees that are blobs, neon or black; every tree the same; crowns without light passing through; trunks like tubes.
3. Milky haze over everything: contrast near the camera must be full, haze only builds up beyond some 200 m.
4. Buildings like boxes without window depth, eaves, dirt, or variation; objects without contact shadow; perfectly clean edges between asphalt, verge and ground.
5. Sun direction, shadow colour and sky picture that do not agree; exposure that crushes blacks or bleaches the road.
6. Toy scale: check a door is 2 m, a person 1.75 m, a leaf is a leaf.
Compare with reference photographs in your mind of a real kart circuit in that region, shot on a long lens for television.
Deliver a sheet: six frames of yours beside six of Valdoro from the same cameras, day, gold and rain.
