# Status

Last updated 2 January 2027, 04:55 New York time. `main` holds what is live, `new-tracks` what is being built. The live game holds 512 files and about 237 of 256 MB, 512 files are allowed: join small files before adding any.

## Live

| Area | What you can do |
|---|---|
| Grand Prix passing | Real pace gaps, tyres that count, attacks that are started to be finished; 41 to 169 passes depending on the circuit |
| Team politics | Number one drivers, team orders that can be refused, seats at risk, talks with the team principal. Cars only |
| Live commentary | Two voices, sound only, in every race; they know rivals, champions, rookies and winning runs. Setting: Commentary |
| Passing in F4 to GP Challenger | Attackers keep their own lane beside the other car; a quarter fewer lifts well before the corner |
| Helmets and uniforms | Ten more helmet painters with thirty designs; printed team uniforms for drivers and crews in every class |
| Family money | Families can miss rounds or end the season when the money runs out; pay a round for your own driver (My drivers, Trust and contract). "Who pays" shows what your agency puts in |
| Goals | Six guided steps in a new career, three targets a season, twenty firsts up to World Champion (pit lane panel; My agency, Goals) |
| Backing | Pay a season for a driver of yours and get a bigger share for three seasons (My drivers, Trust and contract) |
| Reputation | Your agency's name from 0 to 100, built from results, level, trust, number of drivers and the place; parts and latest changes on the agency page |
| Marshals | Two marshals fetch parts that came off: yellow flag, a run in a gap, the part goes behind the barrier; safety car if it cannot wait |
| Damage | Torn wings, flat and shredded tyres, broken wheels, scratched paint and sparks on cars; loose side pods and bumpers, bent axles and lost wheels on karts |
| Watching | Qualifying, heats and finals in every junior league, KZ2 and KZ, several leagues in one weekend; National cars, Regional cars, GP Prospect and GP Challenger when a series visits Auerwald, Kingsmere, Serra Alta, Sakurano or Castelnuovo, with a qualifying run from the pit wall (12 minutes National, 20 minutes the others); GP Challenger with qualifying, sprint and feature race; test days of kart factory teams |
| Paddock visits | Drag to look around, scroll to zoom, click names of places and people, a list of all places, your agency in every paddock (js/whereabouts.js `Look`, js/hud.js) |
| Circuits | Valdoro, Karrvik, Porto Brisa, Sorrel Flats, Akamori (junior karts); Ostervelde Ring, Monte Sarra, Vaubrun, Port Halcyon (gearbox karts); Auerwald, Kingsmere, Serra Alta, Red Mesa, Lac Vernier, Montefiore, Dunmarrow, Isla Ceniza, Coolara Ridge, Sakurano, Castelnuovo, Qasr Marin, Valmont Park (cars) |
| Spare karts | Faults before the start, spare karts by size of team, repairs, missed sessions; on the grid sheet, in the report and in the team offers (js/spares.js) |
| Starts | Rolling start with formation lap for junior karts, four lights and standing start for KZ2 and KZ. National cars drive a formation lap with weaving and a burnout, take their places and start on five lights |
| Single-seaters | Four classes with their own car, physics, tyres and sound: National, Regional (turbo engine, overtaking button), GP Prospect (V6, rear wing that opens, three tyre compounds), GP Challenger (turbo V6, 18 inch wheels, ground-effect floor, bare metal halo, tyre stops). js/carclass.js, facts in cars2/SPEC.md |
| GP Challenger weekend | 20 minutes of qualifying, sprint (120 km or 45 minutes, top ten reversed), feature race (170 km or 60 minutes) with one compulsory tyre stop and both dry tyre types; fuel load, tyre types and stops on the timing tower, pit wall that stops early, covers a rival or stays out (js/tyrestop.js, js/pittyres.js, js/carday.js) |
| Teams in cars | Fourteen teams with two cars each per series, eleven in GP Challenger, on the Teams page with background, ties to Grand Prix teams, scouts' reports and names for next season (js/carteams.js); "Visit the team" in the driver panel shows the garage and the truck, painted for the teams in the race |
| GP Challenger paddock | A street with a place for each of the eleven teams, the cars on stands, offices above, tyre ground, technical tent (js/chapaddock.js); visit it from the driver panel |
| Lac Vernier | 4.8 km between a Swiss lake and vineyards, with a viaduct over its own road; National, Regional and GP Prospect (js/venues/vernier*.js) |
| Montefiore | 4.98 km in a marble quarry above Carrara, 46 m down to its floor; National, Regional and GP Prospect (js/venues/monte.js, monte_land.js) |
| Isla Ceniza | 5.5 km on a volcanic island with a crater, 65 m of climb; all five car series (js/venues/ceniza.js) |
| Valmont Park | 5.8 km in the park of a French palace: canal, fountains, terraced gardens; GP Challenger and Grand Prix (js/venues/valmont.js) |
| Coolara Ridge | 5.4 km in Australian red earth country, a ridge and a creek; all five car series (js/venues/coolara.js) |
| Dunmarrow | 5.2 km on an Irish headland above sea cliffs; National, Regional and GP Prospect (js/venues/dun.js, dun_land.js) |
| Menu | Opens on the pit lane with eight places (js/lane.js) |
| Your agency | Five sizes, twelve assistants, rent and salaries, up to 40 drivers; stands in the paddock of the car circuits (js/house.js, js/agencyhouse.js) |
| Red Mesa | 4.5 km counter-clockwise through red canyon country, down through a dry river and up to the rim of a canyon; National, Regional and GP Prospect (js/venues/mesa*.js, redmesa_land.js) |
| Qasr Marin | Desert circuit at night and dusk round a floodlit fort, with a palace paddock (js/venues/qasr*.js); GP Challenger only, later Grand Prix |
| Grand Prix weekend | Ten teams with two cars each at Auerwald, Kingsmere, Sakurano, Castelnuovo and Qasr Marin: qualifying in three knockout parts (18, 15 and 13 minutes, five cars out after each of the first two), a race over 305 km or two hours, three compounds with two to be used, tyre blankets, one or two stops (js/carday.js, js/tyrestop.js) |
| Grand Prix car | Hybrid V6 with battery and electric drive, overtake mode, wings that open on every straight (js/energy.js, js/carpush.js, js/carclass.js); six choices of the engineers per team and season, visible on the car and felt on track (js/gpconcept.js); ten liveries with invented sponsors (js/gpteams.js); own engine sound |
| Pit garages | Three sets with light worked out beforehand: workshop (National, Regional), panels and lamp frames (GP Prospect, GP Challenger), Grand Prix with number, flag and driver name above each car (js/gpgarage.js, js/teamgarage.js, js/roomshine.js, build/garage) |
| Grand Prix garages and paddock | 18.5 m for each team with a bay per car, engineers' desks between them and guests behind; six-seat stands on the pit wall; ten two-storey team houses of about 420 m2 (js/gpgarage.js, js/gphouse.js, js/gppaddock.js) |
| Safety car | In all car classes: field behind it, pit stops, restart (js/safety.js, js/safetycar.js); own coupe model, source build/safecar |
| Racing | Fights hardest in the first and the last two laps, damage, stewards with time penalties, retirements with marshals, podium, awards after the last kart event |
| Podiums | Karts keep the kart podium. National and Regional cars have the deck of the circuit and their own trophies, GP Prospect a deck with video wall, stage lights and a bigger crowd. GP Challenger has a stage above the garages with cooldown room, video wall and the crowd on the straight (js/podium2*.js, preview `#podium-challenger`) |
| Career | 20 kart leagues, five car classes up to Grand Prix, four other race series with factory teams, licences and appeals |
| Blocking | In car qualifying teams report being held up; the stewards warn or take 3 or 5 grid places (js/blocked.js) |
| Car test days | End-of-season tests for Regional and GP Prospect seats, the Grand Prix rookie test, tests ordered by the WCRA before a driver may skip a class; watch them or read the numbers (js/stepday.js) |
| After the race | Drivers climb out, take the helmet off and walk to their own tent or garage; mechanics, or the parents of independent drivers, push the karts and cars back and repair them or change the setup. "Watch the paddock" under the result goes back to it |
| Signing and trust | Drivers or their parents ask four questions before they sign, other agencies compete for them; promises are written down and checked; trust and confidence go up and down with a reason for every change (js/bond.js) |
| Your agency | Up to three drivers, day planner, evaluation days, scouts who remember, build relationships and speak up for drivers |
| Drivers | Six driving styles, seven development paths, eyes and body that lead into corners |
| Helmets | Designs by the drivers and by eight studios (one from GP Challenger on, one only for Grand Prix), one-off helmets for home races (eight designs, one with a pattern for each of 28 countries), milestones, champions, finales and Sakurano, seen on track, on the podium and on every driver card; ordered in My drivers |
| Invitations and family | Programs and kart teams write to the agency, accept or decline; hero, favourite team and circuit, racing siblings (js/bond.js, js/families.js) |
| Money | Teams, junior programs, sponsors found by families, who pays what and why |
| Driver pages | Karters under Prospects with grades, scouts and abilities; every driver in cars, from National cars to Grand Prix and the other series, with standings, results per round, abilities against the class, style, scouts and karting years (js/carsheet.js) |
| Sound | Volume slider beside the sound button and in the settings, keys + and −, M for off; remembered in the browser |
| Menu | Home, Watch, Prospects, My drivers, Teams, World. During a session it stands beside the race, which goes on; "Full size" uses the whole picture and pauses |

Rounds at circuits that are not drawn yet are calculated by the computer.

## Being built

| Item | State |
|---|---|
| Port Aurelle, Lagoa Alta (GP Challenger, later Grand Prix) | Not drawn yet; a layout is shown before each is built |
| Harbour Point | On hold until the owner says to start again: a card with three layouts for each, then the building, pictures before it goes in |

## Planned

- The electric series gets circuits of its own that no other series visits (the owner, 26 December, 23:34)

- Scenes after National qualifying: drivers climb out in the garage and talk with the engineer, mechanics start the race setup

0. Undecided: more realistic faces (MetaHuman). Asked about by the owner on 25 December, nothing changed yet
1. When the owner says so: Port Aurelle, Lagoa Alta, Harbour Point. Layout and pictures of each are shown before it goes in

## On hold

Karts no longer queueing behind a wreck: stopped at the owner's request on 24 December. The unreleased code is in `held/wreck/`.

## Not checked

- Grand Prix on the owner's Mac: frame rate in the garages, the paddock and with 20 cars; sound by ear
- Grand Prix qualifying at Auerwald: 12 to 16 cars leave the road in a session in the fast sweeper

- GP Challenger on the owner's Mac: frame rate, sound by ear
- Regional and GP Prospect on the owner's Mac; their engine sounds are only measured, nobody has listened to them
- Sakurano on the owner's Mac: many views need more than 400 draw calls

- Frame rate of the scenes after a race on the owner's Mac; people still stand in front of the camera now and then in the KZ paddock
- Frame rate of the 12 and 20-minute qualifying on the owner's Mac
- The test ordered by the WCRA has been driven in node, not looked at in the browser during the run
- Frame rate on the owner's Mac in rain with a full field, and on a larger window. Measured on 25 December: 60 frames a second at high quality at Vaubrun, dry, 900x495 window
- Auerwald on the owner's Mac in rain. Measured dry on 26 December: 59 to 60 frames a second while driving, 51 to 54 with the whole field on the grid
- Serra Alta on the owner's Mac in rain and evening light. Measured dry on 26 December over a whole race: 60 frames a second at high quality, 900x495 window
- Port Halcyon on the owner's Mac in rain
- National car engine sound: only measured, nobody has listened to it

## Sharper picture
- Live since 27 December, 05:00: the upscaler (js/upscale.js). Next steps: sharper surfaces, then a true 4K still when paused. To measure: rain, a full-screen window.

## Waiting for the owner: getting around the menu
- Seven clickable mockups in docs/menu/mockups (index.html). Nothing in js/menu.js changes until the owner picks one.

