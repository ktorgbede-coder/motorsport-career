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
## Done
1 track and barriers: driveable, passes/scooter tests green; auerwald identical to base (seeds 1, 2)
## Next
2 canal, trees, lanterns 3 city 4 skies, light, rain 5 all tests, pictures, sizes
