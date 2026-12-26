# Party paddock of Sakurano (copy car9b)

## Files to take over
js/venues/sakurano_party.js, sakurano_party_site.js, sakurano_party_folk.js, sakurano_party_sound.js, a/sakp_signs.webp, a/sakp_cloth.webp, a/sakp_people.glb.
Builders: build/sakp_signs.py, build/sakp_people.py. Credits: test/saku_party/CREDITS.txt.
**Never merge car9b/js/venues/sakurano.js**: a throwaway stand-in, only so the party could be seen alone.

## Hooks
Shared file js/main.js, 2 places (git merge-file with car9base as the base works without conflict, see merge.sh):
1. `padDress`: before `return P.dress(...)` the drivers who are free are handed to the autograph table: `if(world.party&&c)try{world.party.guests(who.guests(c,3).map(u=>c.racer(c.E[u])))}catch(e){console.warn(e)}`. The choice is made by js/whereabouts.js, as for the paddock itself; without a career the table stays without drivers.
2. after `snd?.update(...)`: `world.party?.sound(snd,dt*S.speed,camera);`
No other shared file changed. The TV pictures use what js/director.js has already (`W.pads`), the visitor's views what js/carworld.js has (`W.paddock.views/spot`, wrapped by the party on its first frame).

Venue file js/venues/sakurano.js (city's copy):
- it already loads sakurano_party.js by itself (`PARTY=await import(...)`) and calls `H.party=PARTY.party(H)` in `landmarks`. Keep that; do not add a second call.
- STILL MISSING there, and party(H) throws without it. Do as merge.sh does (tested): a static import at the top, `import {partyTextures,partyModels} from './sakurano_party.js';`, then `textures:[...partyTextures,…]` and `models:[...partyModels,…]`. Do not read them from `PARTY` in those lists: the lists are built before that import has finished, so it is still null there.
- `H.party?.update?.(dt,camera,weather)` each frame from the venue's update.

## What the venue must keep free
x 12..101, z -220..-151: flat to about 5 cm, no grass, trees, posts or houses. The paving lies 8 cm above the highest ground of that field. The lanes of the teams (z > -150) are not touched; the way of the drivers after the race (js/afterrace.js) is in front of the garages.

## merge.sh
Makes test/saku_party/m: a snapshot of car9a plus the party (links for a/, copies for js/). Only for tests and pictures; can be deleted.

## Tests: open.sh (W=day|gold|rain, GL=1, DIR=…, VW, VH), run.sh, shots.sh, near.sh


## Cost (merged world, 1920x1080, WebGL2 mode; whole frame / party alone, draws and triangles)
street 188 / 1.35 M, party 39 / 736,324. square 104 / 1.03 M, party 38 / 655,741. stage 92 / 0.80 M, party 33 / 442,086.
team tent 330 / 2.25 M, party 29 / 293,641. square rain 106 / 1.02 M, party 38 / 632,135. street rain 104 / 1.13 M, party 41 / 743,838.
Out of view: party 0 / 0. The first frames after loading draw about 4.6 M (warm-up). Not measured on a real graphics card.

## Tested
passes.mjs 3 3 auerwald: same output as car9base. auerwald loads without errors, no party there. day, gold and rain in WebGL2 without errors.
Sound: only against a stand-in for the game's sound object (ctx and vbus), not in the running game.
