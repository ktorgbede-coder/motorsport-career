# Sakurano: city, canal, street track (work copy car9a, base car9base)
New files: js/venues/sakurano.js, sakurano_land.js, sakurano_kit.js, sakurano_canal.js, sakurano_city.js; pictures and models a/saku_*; sources build/saku_*.py
## Hooks in shared files (small; everything is guarded by STREET, which is null on every other circuit, or by an optional field of the venue)
- tracks.js: sakurano waves .08 -> 0; points 5,6,8,9 moved a few metres, so that the canal is wider
- track.js: land0 is flat for theme sakurano
- surface.js: STREET (barrier face, [side][node]) and HAVEN from sakurano_land.js; GRAVEL 0, TARMAC up to the barrier, WALLD from STREET, no BRIDGES, own rules for POSTS
- carbrain.js: pullOff takes the side with the nearer bay and rolls along the wall into it
- race.js: Recovery.plan and the marshals' route know the barrier
- scooter.js: the lane runs behind the barrier (5.15 m kept free), cabins, obstacles
- director.js: inStreet() puts camera places just behind the barrier
- pitroad.js: plan(H): V.stands(H) gives the places of the smaller stands
- carworld.js: reach and columns of the verge, TW only in tight corners, BA() = STREET face for rails, tyres, belts; optional V.sink(x,z,d), V.barrier(H), V.wetGlow, V.tar, V.strew(H,p,d,c); species with own:true get no cards
- main.js: species with own:true load no pictures
- carworld.js, more exactly: H is created early and filled later (Object.assign), so that wetTar can hand it to V.wetGlow; tar() ends with V.tar; the grass is skipped when ground.blades is 0; brake boards stand on STREET+.55
- pitroad.js: the name on the garage roof is set narrower for theme sakurano (1280 instead of 1500), it ran into its red bars
## Interface of the venue
- update order: flocks(camera) copies, thin(H,camera) hides what is small or behind rows of houses (by layers), lampSort, H.canal, H.city, H.party
- ./sakurano_party.js is imported if it is there: party(H) is called at the end of landmarks(), after the city and before the map of light pools is baked, so pool() and mirror() from sakurano_kit.js still work in it. Its result goes to H.party; update(dt,camera,weather) is called every frame. A promise is fine too, but then pools come too late
- pools: pool(x,z,radius,[r,g,b],strength) light on the ground and on everything low; mirror(x,y,z,strength,[r,g,b]) its streak on a wet road; NEVER a point light
- houseMaterial: a geometry whose per-copy data sit per corner needs a material of its own (three keeps one layout per material): houseMaterial(H,2) with attribute tb
- copies are written nearest first and houses are drawn after the ground: without it a picture took 30 times as long on a slow card
- T.dist() ends at the edge of its map; for far places measure to the nodes
## Done
1 track and barriers 2 canal, trees, lanterns, footbridges, steps to the water 3 city, towers, motorway, poles, wires, things, people 4 three skies, haze into the sky colour, wet mirrors, lamps at the pits and in the escapes
## Open
- tight spots: tip of the barrier inside the hairpins (blocks overlap a little), backs of the brake boards are blank
## Tests (last state)
form, pit (forced repairs), after, wall (dry, wet), scooter seeds 1 and 2, passes 1-3: see *_out.txt here; pit_base.txt and wall_base.txt are the untouched copy for comparison. auerwald 1-2 and kingsmere 1 identical to car9base.
live.cjs: own page driver (env DIR TR W HH EXTRA); runall.sh runs all race tests
