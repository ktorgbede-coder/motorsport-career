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

Venue file js/venues/sakurano.js (city's copy), 3 places (merge.sh does exactly this):
- `import {party,partyTextures,partyModels} from './sakurano_party.js';`
- `textures:[...partyTextures,…]`, `models:[...partyModels,…]`
- in `landmarks(H)`: `H.party=party(H);` before `bakePools()`. `update` there calls `H.party?.update?.(dt,camera,this.now)` already.

## What the venue must keep free
x 12..101, z -220..-151: flat to about 5 cm, no grass, trees, posts or houses. The paving lies 8 cm above the highest ground of that field. The lanes of the teams (z > -150) are not touched; the way of the drivers after the race (js/afterrace.js) is in front of the garages.

## merge.sh
Makes test/saku_party/m: a snapshot of car9a plus the party (links for a/, copies for js/). Only for tests and pictures; can be deleted.

## Tests: open.sh (W=day|gold|rain, GL=1, DIR=…, VW, VH), run.sh, shots.sh, near.sh
