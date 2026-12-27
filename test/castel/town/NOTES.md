# Castelnuovo town: working notes
- Code: car8town/js/venues/castel_town.js (town, castle, farms, far villages), hill() in castel_land.js. Textures a/castel_{rub,ash,pla,roof,pave}_*.jpg.
- castel.js: texture names ct_rub ct_rub_n ct_ash ct_ash_n ct_pla ct_roof ct_roof_n ct_pave; castelTrees(H) first line of scatter(H) (plants with species castel_cyp, castel_oli, kings_hdg), castelTown(H) in landmarks(H).
- Layout: rings of equal hillT (LR = lanes, LH = their heights above the plain); each row of houses holds up the next lane. ONWALL = stretches (degrees) where houses stand on the town wall. GATE 183 deg with the road, GATE2 7.5 deg with a stairway.
- Light: finish() makes a 640x640 map (0.68 m): R height of the shadow of the live sun (recomputed when W.shade is called), G blurred height (dark lanes), B/A light of the lamps. The town neither casts nor receives the live shadow; its shadow on the land comes from W.casts. A test camera must not put g.dir.subject into the town, or the land there loses that shadow.
- Tools: restart.sh (page stays open, WebGL), go.sh < lines "name|__at([x,y,z],[x,y,z],fov,'day|gold|rain')", pictures in out/. svg.cjs: the same on WebGPU, small.
- cn1.mjs: lap of car8town against car8: the same (track points, corners, lap times).
- CREDITS: Poly Haven (CC0): medieval_blocks_05, white_sandstone_blocks_02, rough_plaster_broken, cobblestone_floor_04 (Rob Tuytel), clay_roof_tiles_02 normal map (Amal Kumar).

## Last changes
- WebGPU showed stone, roofs and paint pink: three.js turns a Uint16Array into 32 bit whole numbers unless it is normalized, also for half floats. `vc` is now normalized 16 bit over 0..8 (`attribute('vc').mul(8)`). NEVER use Float16BufferAttribute here. Check new materials on WebGPU too (svg.cjs).
- Deep houses (half depth > 4.2 m) no longer get a single-slope roof: it showed a big blank side wall. This moves the random numbers, so house and lamp numbers changed a little.
- Final numbers: 9 draws, 534,318 triangles, of which 352,108 (3 draws) are hidden beyond 620 m.
