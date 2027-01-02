# History

Times are New York time.

## 2 January 2027 – 05:48: team politics in the car classes
- Asked by the owner on 2 January ("Dynamic rivalries and team politics", answered "Yes" to the plan). Team principals now have a way of running a team (round its faster driver, by the points, or fair to both) and trust each driver more or less. Expected and real places, the team mate and team orders move that trust.
- Number one: from round three a team in GP Prospect, GP Challenger and Grand Prix may put one driver first. In 12 tested seasons 4 to 9 of 10 Grand Prix teams had one. Equal treatment comes back when the other one leads on points.
- Team orders in the race: let the team mate past, or hold position. The driver follows or refuses; the car really lifts on the next straight. Rare on purpose: one in five tested Grand Prix races (30 to 52 laps). Without orders a race is the same as before to the last digit.
- Seats at risk: warning, last warning, out at the end of the season. The number of drivers who leave Grand Prix stays the same (2.79 a season in 14 tested seasons, before and after).
- The agent: what to do about orders (follow, refuse, the driver decides), ask for equal treatment, ask to be put first, complain about an order, ask what has to get better, praise the team. One talk per race weekend; it can fail and cost trust.
- To see on the driver pages (My drivers, Trust and contract; Scouts; the panel in the race), on the team pages and under News, "In the garages". New radio messages, 39 new recorded lines for the commentators.
- Team politics have no orders in National and Regional cars, and nothing in karts.

## 2 January 2027 – 05:14: no more short stops when people come near the camera
- On the owner's Mac the picture stood still for 50 to 110 ms now and then. The speed page now says which part of a picture took the time; it was always the people, never the graphics card: when somebody new came near the camera, the whole face was worked out in one picture (30 to 86 ms).
- Now a face is worked out in some 70 small steps, 2.5 ms per picture at most (`Faces.work`, `making` in js/people.js; `Crew.heads_(n,ms)` in js/ceremony.js). Somebody at the edge shows the simple body for a few pictures longer. Five faces compared with the old way: byte for byte the same.
- The shapes of heads and hair (once per race, about 70 ms) are made in steps too. Nobody works on faces of people who already left the picture.
- Still to do: measure again on the owner's Mac.

## 2 January 2027 – 04:55: live commentary
- Asked by the owner (event detection, audio-only commentary, memory, replaceable writers and voices); they said "Yes" to starting with these four. Team politics and the shows before and after the race come later.
- Two commentators, sound only. One calls the race, the other explains and remembers. The engines go down while they speak. Silent in qualifying, tests and at more than 1.5 times speed.
- The director (js/commentary.js) ranks every event and looks for fights, queues, drives through the field and quiet moments. Big moments may interrupt.
- Memory: accidents, title fights and place swaps between two drivers, family, team mates, rookies, last season's champion, points leader, winning runs, first wins, kart years. All of it is read from the career, nothing is made up.
- Voice: Kokoro-82M, recorded in advance with build/voice: 353 lines and every surname of the game (2,347) in three tones, joined into sentences. Live speech on the viewer's computer was not used: in the container one second of speech took 0.7 seconds on a whole processor core, which a race cannot spare. A speech recogniser understood the joined lines.
- The game was at its size limit (256 MB). The 41 models are now deflated (js/pack.js, build/pack_models.py): 37 MB less, byte for byte the same models, and faster to load.
- Setting "Commentary": On, Browser voice, Off. New writers and voices plug into `WRITERS` and `VOICES`.
- Tests: test/cars2/talk.mjs prints everything said in a race; test/cars2/voicecheck.mjs finds surnames without a recording.

## 2 January 2027 – 04:02: attacks in F4, Regional, GP Prospect and GP Challenger
- Asked by the owner ("yes were needed"). The cars had the same fault as the Grand Prix cars: after moving out they swung back to a fixed offset from the racing line, ended up behind the other car and braked.
- Now the attacker keeps his own lane beside the car he attacks, changes side only when there is room for it, and on the Castelnuovo bank looks at where the leader will be (`lane:1`, `lb:1` in js/carclass.js; js/carbrain.js).
- Twelve short races per version on six circuits (test/cars2/lowpass.mjs): attacks with a lift or brake well before the corner fell from 31 to 23 a race; passes per lap 7.0 to 6.4, one attack in three succeeds as before, contacts 15 to 17. Grand Prix (`lane:2`) gives the same race as before, move for move.
- The speed page names the cause of each stop in the picture (`hitch` lines in the console, js/bench.js) and takes a class: `#meter-valmont-gp`, `-cha`, `-pro`, `-reg`, `-nat`.

## 2 January 2027 – 03:09: Grand Prix passes that mean something
- Asked by the owner ("whats your proposal for fixing grand prix passing?"), approved with "yes". Grand Prix class only; short races in National, GP Prospect and GP Challenger give the same result as before.
- Pace: ability used to stop at 99, now the part above counts too (`raw` in js/carday.js, `GPX.gap`), so the best and the last car are really apart.
- Slipstream a little shorter (`GPX.tow` .54 instead of .58). Worn tyres cost pace every lap (`GPX.ty.fade`).
- Attacks: a driver starts one only with charge in the battery and when it can be finished before the brakes; he picks the side the other car is moving away from and keeps his own lane beside it. Before, he drifted back, braked at 300 km/h and gave up.
- After being passed he waits before hitting back, longer each time the same two swap (`settled` in js/carbrain.js). The battery is saved for real attacks.
- Nine full races on eight circuits (test/cars2/gppass.mjs), passes from lap 2 without pits: Qasr Marin 41, Coolara 56, Valmont 61, Auerwald 64, Ceniza 72, Kingsmere 115 and 123, Castelnuovo 160, Sakurano 169; average 96 (real seasons 99 and 108). About a third of the attacks succeed (before: a fifth), one pass in six comes from fresher tyres (before: under one in a hundred). One pair of cars in nine swaps more than three times, most often at Sakurano.

## 2 January 2027 – 01:07: new pit garages for every car class
- Asked by the owner ("as high quality as possibly, ultra ultra realistic", driver names on top "only ... for the f1 series"). They saw pictures and chose "Put them in".
- Grand Prix (js/gpgarage.js): a board with number, flag and name above each car and at the gantry, the team name in the middle, engineers' island, hanging lamp frames, power rails, cooling fans, racks with spare noses and wings.
- New js/teamgarage.js: a workshop set for National and Regional and a richer set for GP Prospect and GP Challenger, in the colours and with the partners of the team.
- Light and shadow of every lamp are worked out beforehand with Cycles (build/garage, a/garage_*_bin.json, js/roomshine.js); cars and people cast a soft shade on the floor.
- Fixed on the way: mechanics close to the camera wore another team's colours, sponsor names on the Grand Prix front wing were mirrored, rain fell inside the garages.
- To stay at 512 files: tender.js went into spares.js, chop.js and join.js into skyfile.js, energy.js into carclass.js.

## 1 January 2027 – 22:44: a fresh career at once, driver panel buttons, new bodies in every paddock
- "Delete and start again" shows the new career at once. `reset()` in js/career.js had not filled the newer fields of a save, so the menu stopped half way and only a browser restart helped (`fit`, test/reset.mjs, test/anew.cjs).
- Driver panel over a race: "Full profile" and "Team page" at the top, for karts too; the name and the team can be clicked. Both open the menu (`pGo` in js/hud.js, `crew`, `peekTeam` in js/menu.js, test/panel.cjs).
- People close to the camera in every paddock and Grand Prix garage have the bodies and faces of the podium, sitting ones too (`cast` in js/marshals.js, up to 16 on a visit, 6 during a race; before only at Vaubrun). In the garages the lamps light them (js/roomshine.js). Test test/pad_people.cjs.

## 1 January 2027 – 20:25: thirty helmet designs and twelve printed uniforms
- Asked by the owner ("some more helmet designs and team uniforms, some absolute fire work that graphic designers would even be like wow"). They saw pictures and said "put it in".
- Ten new helmet painters with three designs each: Kaze Ink, Aquila Atelier, Noctis, Mercury Works, Prisma Nord, Studio Krach, Northside Cans, Loom & Warp, Titan Panel Co and Moire House (`LOUD` in js/specials.js). AI drivers choose among all painters near their standing, not only the three dearest.
- Team uniforms are printed: twelve designs with sponsors, name, flag and number on chest, back, sleeves and legs (`suitArt`, `suitUV` in js/livery.js). Grand Prix teams use their own colours and sponsors. Crews wear a calmer version. Drivers without a team stay plain.

## 1 January 2027 – 19:12: new faces and hair
- Asked by the owner ("we should swarm this task ultra ultra realism", then "some of these faces look like aliens", then "the only one that looks good is Omar and Kofi, keep improving"). They said yes to the fourth set of pictures.
- Head width, jaw and eye height follow age and sex. Before, all heads were brought to one height, which left the young ones far too wide with low eyes.
- Skin: new colour and relief pictures, pores, freckles, moles, uneven blood, light that spreads under the surface, natural shadow in hollows, an undertone for everybody, deeper colour for lighter skin.
- Eyes with a cornea and veins, lids that follow the eye, lashes, new teeth, smiles that lift the cheeks. Hair is made of strands with soft roots at the line.
- Guests of the gala keep their old necks and hair. Shader fix: podiums are turned, so the eyes use the model view matrix.

## 1 January 2027 – 15:02: necks, shoulders and hair
- Asked by the owner ("fixing how there necks look ... better body models"). They said yes to the before and after pictures.
- The neck runs into sloping shoulders, the collar follows the neck and sits lower in front, raised arms no longer tear the suit at the shoulder, the painted light is gone from the hair pictures (it looked like a knitted cap), the hairline is soft and the skin has a little more life.
- Seen on everybody made from the shared body: podiums, paddocks, mechanics, marshals. Guests of the gala keep their own necks.
- three-vrm, MediaPipe and Kalidokit were looked at and not used. Face shapes are unchanged.

## 1 January 2027 – 13:20: Valmont Park
- Asked by the owner ("Start valmont park", "Give mix variety of corners"). They chose the layout with the long water and gardens and said yes to the pictures. The palace setting is Claude's idea.
- 5.83 km and 21 corners in the park of an invented French palace: 1.5 km beside a canal, one long bend round a fountain basin, a chicane by a hedge maze, down through terraced gardens to a hairpin, back up through the woods. GP Challenger and Grand Prix.
- Best laps in test races: GP Challenger 1:44, Grand Prix 1:32. Two of four wet races lost five cars.
- arena_land.js went into volcano_land.js to stay at 512 files.

## 1 January 2027 – 11:37: Coolara Ridge
- The owner chose the name and the layout ("use coolara Ridge for the next track") and said yes to the pictures. It takes the place of Ostermoor, which was never drawn.
- 5.4 km and 18 corners in red earth country: up onto a ridge, along it, down through two creek bends, past a homestead with a wind pump. Gum trees, sandstone cliffs, kangaroos, cockatoos. National, Regional, GP Prospect, GP Challenger and Grand Prix.
- Best laps in test races: National 1:54, Regional 1:48, GP Prospect 1:43, GP Challenger 1:38, Grand Prix 1:25. The last corner of the ridge bend was eased after crashes. A wet National start can end in a pile-up on lap one.
- arena_cast.js went into arena_meet.js to stay at 512 files.

## 1 January 2027 – 11:30: birds, clapping, and families that run out of money
- Asked by the owner: the birds never stopped, clapping sounded like falling water, "Who pays" left out the agency, and families should be able to run out of money.
- Birds sing only while a session is running, every 14 to 46 seconds, and wind, rain and murmur fade behind a menu or a pause. Clapping is now 36 people, each with their own beat and pitch. Measured, not heard.
- "Who pays" has a line and a colour for your agency, in the driver page of the menu as well.
- Setbacks (an engine, lost work, a broken van) can hit a family without a team. In the simulation about one family in eight misses a round in a season and one in thirty ends it early. You can pay a single round for your own driver. Rounds already driven in a running career do not change.

## 1 January 2027 – 10:12: Circuito Isla Ceniza
- The owner dropped the name Port Selene (too many ports), chose Isla Ceniza from three new layouts for this round and Coolara Ridge for the next one (Ostermoor), and said yes to the pictures.
- 5.5 km on a volcanic island: up a ridge of lava, once round the rim of a steaming crater 62 m above the sea, down the same ridge, past a white village and through vineyards in black ash. National, Regional, GP Prospect, GP Challenger and Grand Prix.
- Best laps in test races: National 1:56, Regional 1:50, GP Prospect 1:45, GP Challenger 1:39, Grand Prix 1:25. Tyre cooling set for each series.
- Coast, sea and cliffs share their code with Dunmarrow; harbour_kit.js went into harbour.js to stay at 512 files.
- Frame rate on the owner's Mac not measured.

## 1 January 2027 – 09:11: career goals and a guided first weekend
- Asked by the owner after the review: a new player had no first steps and no aim.
- A new career starts with six steps: sign a driver, plan the days, live the days, the race weekend, the round report, the targets. They stand in the panel beside the pit lane and as a yellow line on the page they belong to. "I know my way" switches them off.
- Every season brings three targets, one safe, one ambitious, one bold, chosen to fit the drivers of the agency: a podium, a team seat, a first car contract, a Grand Prix seat and eleven others. Reaching one raises the reputation (1.5, 3 or 5), missing one costs nothing. Three can be changed until round 4.
- Twenty firsts of a career, from the first signature to World Champion, with driver and date. Older careers keep what they had reached, without a date.
- The agency pages stand in one column on a phone.
- Test careers over five seasons reached 2 to 3 of 5 safe, 1 to 3 of 5 ambitious and 0 to 2 of 5 bold targets with random answers.

## 1 January 2027 – 08:31: back your own drivers
- The review found that money stops mattering: a three-driver agency with one good driver earns about €38,000 a season and had about €6,000 to spend. The owner chose "Back your own drivers" on a card.
- You can pay a season of coaching and extra tyres for a driver, €3,000 in the youngest karts to €70,000 in GP Challenger, less when the season is already running. Your share of contracts and prizes is then four points higher for three seasons. A driver who disappoints never pays it back; another agency that takes the driver pays half of what is missing.
- Found under My drivers, Trust and contract; the agency page suggests the best candidate and adds up what was paid and came back.
- Test careers: backing only drivers in the top third brought €34,000 back for €37,900 paid with most of them still running, backing everybody €27,600 for €65,300.
- The page behind the Scouts tab is now called Scouts everywhere.

## 1 January 2027 – 08:16: the agency's reputation moves again
- Found in the review of the game: it stayed between 43 and 50 whatever the player did, because every driver pulled it back to 40 after every round.
- It now follows what the agency is worth: results, how high its drivers race, their trust, how many there are and the place in the paddock, a twentieth of the way after every round. Podiums, contracts, kept and broken promises and drivers who leave move it at once.
- The agency page shows the number, its parts and what moved it lately.
- Simulated careers: growing agencies 70 and 74 after seven seasons, a small one without growth 57 after eight, one that plans nothing 31 to 45.

## 1 January 2027 – 03:40: marshals fetch the parts that lie on the track
- The owner asked whether marshals could pick up loose debris.
- Every part that comes off now belongs to the race: it stays where it lands, drivers steer round it, running over it pushes it on and sometimes costs a tyre.
- Two marshals leave the nearest post: one waves the yellow flag, the other waits for a gap, runs out, picks the part up and lays it behind the barrier; several small parts in one trip. Big parts without a gap call the safety car. The TV picture shows some runs.
- Races: 20 races in all classes, 59 of 63 parts fetched, half of them within 40 s on karts; no marshal on the road closer than 17 m to a moving car. Marshals now cross the road by the time the next car needs, no longer by its present speed.

## 1 January 2027 – 02:56: real damage for cars and karts
- The owner asked for a better damage model, cars first and then karts, saw the pictures and approved them; only the flat tyre had to be redone, because it seemed to sink into the road.
- Cars: a front wing tears, hangs and scrapes or flies off; rear wing and nose can go; wheels bend, hang from their cables or roll away; tyres lose air slowly or burst, and a shredded one leaves the rim; paint is scratched and floors throw sparks. Damage costs grip, load or speed, a limping car gives way, comes in for repairs or retires.
- Flat tyre: the rubber between rim and road is pressed together, side walls fold and bulge, the tread lies flat on a long patch.
- Karts: side pods and bumpers hang on one bracket or come off, axles bend, front wheels fold, rear wheels slide off the axle.
- Races: 18 car races before and after, cars out 42 to 27, pit stops 19 to 49. Five kart races before and after, karts out 13 to 10.

## 1 January 2027 – 01:42: a blocked car tries the other side
- The owner saw an F4 driver, half a second quicker, lift 300 m before turn one because the car ahead was in the middle of the road. Cause: the inside was always tried first, also when the car ahead drifted that way, and the step sideways came too late, so the driver lifted in the middle of it.
- Cars now pull out earlier, choose the side with more road (`sides` in js/carbrain.js), keep the throttle down while the step sideways is quick enough, and change to the other side up to twice if theirs closes. A driver who is clearly quicker over a lap attacks more often.
- test/cars2/duel.mjs (a quicker car behind a slower one): Auerwald National 3 of 6 passed before, 6 of 6 now; lifting 37 s before, 6 s now. 18 full races: overtakes 798 to 970, contacts 178 to 179, cars out 23 to 19.

## 1 January 2027 – 00:06: the winner celebrates most
- The owner asked for it: until now the top three celebrated equally often and equally long.
- The winner now celebrates for about four seconds, again and again on the slow lap. New in cars: both fists up through the halo. Spreading both arms, rising from the seat, holding the helmet and one finger belong to the winner alone.
- Second and third raise a short fist once, then give a thumb up or a wave. Somebody who gained eight places or more waves once.
- TV pictures cut to the winner about a second after the finish, from a camera on the nose looking back, and return to the winner more often afterwards.
- CONTRACT.md "Driver movements"; test/hands/winner.cjs.

## 31 December 2026 – 23:41: driver movements
- The owner asked for more movements for kart and car drivers, made by ourselves. The first version was turned down: arms went through the car's sides, the visor pull looked odd, belt tightening was not wanted.
- Arms of car drivers now come up in front of the chest and through the halo opening. Checked against the shape of all five car classes.
- After the flag each class reacts like its own: National drivers punch a fist and hold the helmet, Grand Prix winners show one finger, wave, give a thumb up; karters spread both arms or rise from the seat.
- Calm straights and the grid: loosening the hands, checking the visor, a switch on the wheel. In rain drivers wipe the visor. A thin clear strip can be pulled off and flies away. Karters raise an arm when they enter the pits. Nobody lets go of the wheel in a corner.
- No pictures of Challenger-level (F2) reactions were found; that class mixes F3 and F1.
- CONTRACT.md "Driver movements"; test/hands/moves.cjs, count.cjs, clear.cjs.

## 31 December 2026 – 20:21: hands
- The owner asked whether the repository behind the walking could help the hands too. Its method is used (put the palm on the surface, then close each finger until it touches); the code is our own.
- Car drivers hold the steering wheel with every finger round the handle and the thumb on the front; the forefinger pulls the paddle at each gear change. Karts are unchanged.
- People have separate fingers instead of one block. On podiums they close round the trophy, also when it is lifted.
- Tyre stops: right hand on the grip of the gun, left hand on its top handle, a palm on each side of the tyre, hands round the jack handle. The gun is laid down and picked up, and the mechanic turns to the new wheel.
- CONTRACT.md "Hands"; test/hands.

## 31 December 2026 – 19:13: scouting page for cars
- The Scouts page of every car class now works like the one for karts: a sentence of filters, a board of age against grade, and a shortlist side by side. The standings table stays behind "Show as a list".
- Yellow marks a driver whom a junior program other than the driver's own rates highly; in Grand Prix it marks a contract that ends this season.
- The reports of the engineer and the junior team stay beside the board. js/carsheet.js (`carPool`, `page`, `compare`), js/menu.js.

## 31 December 2026 – 19:01: champions of the car series
- The owner saw only karts on the champions page. It now opens with Grand Prix, GP Challenger, GP Prospect, Regional and National cars and the other car series, each with its first three; karting follows. Works for past seasons too.
- The short list under Points also names the National champions, and at the end of a season the champions of that season instead of the one before.
- Drivers of the women's Aurora Series with a man's first name (a slip of the new names) are repaired on loading.

## 31 December 2026 – 19:00: one race at a time again
- The owner wants to see every race from its start, so several screens are now a choice under Settings, Races, and off by default. js/hud.js `setMulti`, js/screens.js.

## 31 December 2026 – 18:43: several races at once
- Last of the seven updates from the owner's notes. Button "Races" (V): up to four other races of the weekend on small screens with map, order, gaps and events. A click (or 6 to 9) puts one on the big screen; both races go on from the lap they have reached.
- "Choose" lists every race of the weekend, "Follow my drivers" picks theirs. A bell and a yellow frame when one of their drivers gains or loses three places, enters or leaves the top three, leads, retires or finishes.
- Results of the small screens count in the career. js/screens.js; harbour_port.js joined into harbour.js to stay at 512 files.
- Tests: test/screens (logic.mjs, swap.cjs), test/cars2 (resume.mjs, resumeq.mjs). About 0.09 ms per picture in the HUD. Not measured on the owner's Mac.

## 31 December 2026 – 17:55: people walk like people
- The owner chose the new walking for everybody on a card (17:38), after a moving before and after of one marshal.
- js/ceremony.js: every `Actor` gets `natural()` legs. Walking, jogging and stopping come from locomotion code based on measured human gait (threejs-game-rendering, MIT, Margin Systems), source in build/gait, packed by build/gait.py into the end of ceremony.js. The older legs take over on steps, in a crouch, bending over and in the air.
- Knees no longer flip on the podium steps (the bend direction is carried from picture to picture).
- Tests: test/people/natural.cjs (cost and sudden turns), watch.cjs (marshals, podium), walkab.cjs (moving pictures).

## 31 December 2026 – 17:18: a paddock you can look around in (update 6 of 7)
- js/whereabouts.js `Look`: during a visit drag turns the head, wheel, pinch, + and - zoom, arrow keys turn; signs name the places and people in sight and a click goes there. js/director.js `stay`, `grasp`: the drift of the camera stops at the first touch.
- js/hud.js: button "Paddock" (key O) in the controls, `placeList` with every place in groups, `person` for people: whose they are, and buttons to the pages of the drivers they belong to.
- js/main.js `sights()`: garages, trucks or team houses, podium, agencies; teams, families, service and people in the kart paddocks.
- js/agencyhouse.js `room`: the player's agency also stands in the junior and KZ paddocks (one plot, up to size 3); js/chapaddock.js and js/paddocklife.js make ground for it and two others in the GP Challenger and Grand Prix paddocks.
- Tests: test/paddock/look.cjs, agency.cjs, click.cjs. People are named in the kart paddocks only, not in the garages of the cars.

## 31 December 2026 – 16:24: rain and spray (update 5 of 7)
- js/fx.js rewritten: every puff is written once at birth, the vertex shader moves it. Water sheets behind the rear tyres, thinner ones behind the fronts, mist of the whole car growing with speed, wheel tracks that fill again, three depths of rain, splashes on the road, red glow of the rain lamp.
- `LIFT`: how much water a class throws up (Grand Prix 1, F4 .55, karts .26). Cars had been drawn with the settings of karts, because the file was read before the class was known; it now asks js/track.js.
- Puffs that would fill the picture are thinned out and made denser (`part`, `kept`, `more`), which halves what the graphics card paints in a pack.
- js/post.js: drops on the onboard and helmet cameras (`lens`, `rush`), mist in the pack by distance (`mist`, `mistCol`).
- Tests: test/cars2/wetpics.cjs (pictures; LIVE=1 runs the real game loop), fxcost.cjs (cost). Not measured on the owner's Mac.

## 31 December 2026 – 15:43: the safety car goes home properly
- js/safety.js: with its lights off it now pulls away while the leader holds the field back, brakes for the pit lane only inside the entry, turns its nose when it moves sideways, and parks in its own place beside the pit exit instead of in the lane.
- Test: test/cars2/scleave.mjs (jumps, sideways sliding, distance to the cars), scleavepic.cjs (pictures).

## 31 December 2026 – 14:52: opening laps of the car series (update 4 of 7)
- js/carbrain.js `getaways`: every car gets its own start (clean, late, wheelspin, bogged down, stalled) from the ability "starts", chance and rain; a stalled car stands with the engine off for about 9 to 18 seconds and the others steer round it.
- `firstBend`: a plan for the first corner (inside, outside, back out for the exit, stay on the line) from the driving style. Free road counts more than the ideal line, so the field fans out.
- Cold tyres: on lap one a braking zone goes wrong more often, the more the colder the tyres and the tighter the pack. Chances and spreads per class are `open` in js/carclass.js.
- `squeeze`: cars stopped behind a wreck move sideways to the gap and pass one by one. Before, a pile-up at Dunmarrow could stop the whole field.
- js/director.js: new pictures `pack` (from the air) and `turn1` (a crane beyond the first corner). Radio and a note for a stall and a bad launch.
- Measured (dry, places per car on lap one, before and after): National 0.9 to about 2, Regional 1.5, GP Prospect 1.1 to about 1.7, GP Challenger 0.6 to about 1.7, Grand Prix 1.0 to between 0.8 and 1.5. Cars out on lap one 0 to 0.8 per start, in rain up to 1.3. Tools: test/cars2/starts.mjs, stallhit.mjs, blocked.mjs, startcam.cjs.

## 31 December 2026 – 14:03: staff who plan the round (update 3 of 7)
- js/house.js: a direction for every driver (`DIR`: balanced, push, protect, get a seat), performance coaches and race engineers for hire, more desks (4, 8, 14), `decisions` (what only the player can decide), `report` (the last round in numbers).
- js/days.js: `advice` follows the direction and plans meetings with the manager (new kind of day `mgr`), team, sponsor and test days; `fill()` plans everybody in about 7 ms for 24 drivers (900 ms before a memory of the drivers was added).
- Managed drivers want the player only after signing, when another agency calls, after a broken promise or with very low trust.
- js/lane.js `roundPage`: My agency opens with the round report. The home page shows three decisions and one item for all empty days instead of a line per driver.
- js/authority.js `rank`: in series with two drivers per car the place counts cars, not drivers (15th of 11 is gone).
- Measured in test seasons with 24 drivers: 1 to 3 decisions a round, middle trust 64 to 71, about 6 meetings of your own a round, most of them with your own drivers and new signings. Money of small agencies as before.
- Tests: test/agency/staff.mjs, flow.cjs, spend.mjs.

## 31 December 2026 – 13:46: meetings, team meetings and race radio (update 2 of 7)
- js/meet.js (new; kz.js was joined into kart.js to stay at 512 files): about 65 subjects by level, answers with at least one that does no harm, gambles with a chance, a hint at the mood, a memory of texts. Kart words are gone from the meetings of car drivers.
- js/bond.js `judge`: trust falls only for a clear dislike, a lost gamble or a bad fact; a repeated kind of answer works less well instead of always costing trust. Measured: 20 % of all answers cost trust (52 % before), no meeting without a safe answer (5 of 60 before), good managers have a middle trust of 56.
- Team meetings differ by partner and remember what was asked.
- js/pitwall.js `RaceTalk`: text radio in car races for the driver on screen. The race itself is unchanged.
- Tests: test/bond/meet.mjs, meetdump.mjs, test/cars2/radio.mjs, radioui.cjs. Not checked: frame rate on the owner's Mac.

## 31 December 2026 – 13:16: drivers page, training, offers and names (update 1 of 7)
- From the owner's notes of 12:23. js/menu.js `drivers`: names, tabs (Calendar, Training, Trust and contract, Offers, Profile) and the state of the driver stay at the top (`.dtop`); `S.tab` holds the tab.
- Training tab: the focus, what each kind of day adds now (`ag.worth`), the next planned days (`ag.ahead`), and a list of the days of this season with what they added (`m.tl`, js/days.js `learnt`). Style (for life) and path (between seasons) are explained apart from it.
- Offers tab: `offers()` in js/scouting.js shows only programs, factories and kart teams that would really take the driver, with a chance counted over several careers (test/bond/chances.mjs, chances_teams.mjs), and says what is missing for the others.
- Names: about 84 more surnames and 36 more first names for each of 24 countries (build/names/lists.txt, written into js/families.js by build/names/make.py). No full name twice; about 2,030 surnames among 2,350 drivers instead of 350. Karts and cars each have their own half of all names, so newcomers never meet a namesake. Brothers and sisters share a surname. Existing careers are renamed once (`rename` in js/career.js, save key `nm`); drivers of the agency and their family keep their names. Ages, abilities and results are unchanged (compared for 2,034 drivers).
- Tests: test/bond/offers.mjs, tabs.cjs (pictures).

## 31 December 2026 – 12:05: training focus of drivers in cars
- Reported 29 December 18:34: the training focus was "null". A driver signed when already in cars has no abilities of their own until then (`flat` in js/authority.js is a Proxy without keys), so the copy kept for the agency was empty: "(undefined)" at first, "(null)" after a season and a reload.
- js/carday.js: `carBase(id)` gives such a driver abilities around their level, with the strong and weak sides they have on the track. js/days.js: used when signing; `whole()` repairs old saves on loading.
- Test: test/bond/focus.mjs (old version 2 of 3 wrong, now 0, also from old saves).

## 29 December 2026 – 11:36: contracts on the driver pages
- Asked 11:28: the contract and how it changed were not to be seen after accepting an offer.
- js/bond.js: an offer accepted during a weekend fixes its terms at once (`m.nc`) and they hold when it begins; the history keeps earlier contracts and names the partner; `purse(uid)` returns `next` and `h`. Old saves get the contract when they load (`mend`).
- js/menu.js: agreed contract above the present one, full list of changes. js/resume.js: a contract line for drivers of the agency on every page.
- Tests: test/bond/ctshow.mjs, ctui.mjs with ctui.cjs (pictures).

## 29 December 2026 – 11:27: accepted contracts begin after the weekend
- Reported 11:19: after round 5 an accepted offer did not change team, suit or kart. An invitation accepted while a weekend was running was written down for the next round, but nobody applied it when the round ended (only a reload did).
- js/career.js: `changeOver()` runs right after the round counter goes up; `S.tc[uid]` now also holds the round it begins and the old team, so a driver who already has a team keeps it until the weekend is over. `joining(uid)` feeds a line on My drivers.
- Test: test/bond/midweek.mjs (old version 12 of 15 wrong, now 0, also from old saves).

## 29 December 2026 – 10:21: junior team and engineer reports
- Asked 10:06: the scouting report goes away once a driver is in cars; the junior team, or the engineer without a program, should say something instead.
- js/carsheet.js: `teamReport(c,id)` (pure) and `teamViews` (page part). A junior is judged by the program with its real limits (first 12, or 14 in GP Challenger; age 22), everybody has a race engineer with a name. Texts come from results, team mate, expected place, abilities, style, new class and rivals.
- On My drivers, the driver pages, the championship tables, the Authority pages and, short, in the race panel. Test: test/report/team.mjs, pictures test/report/ui.cjs.

## 29 December 2026 – 10:03: rivalries in cars
- Reported 09:53: rivalries only show for karters. Car races never recorded any, and what a pair had from karting was deleted when one of them moved up.
- js/resume.js, `installFeuds`: a book of pairs for all car series (`S.wc.rl`): heat, respect and what happened. A watched race writes down its real contacts, passes and finishes; a race the computer runs a few moments that fit its result. Title fights count from round 8. Kart history moves along, drivers who meet again after years are noted.
- Existing saves: the rounds of this season are gone through once, plus who shared the first two places of past championships.
- The book also goes into car races: drivers attack and defend harder against a rival, as in karts.
- Section "Rivals and respect" on all driver pages, My drivers, Full profile, the Authority pages and the race panel.
- Repaired: in Full profile the first season of each series was missing from the season table (style name clash).

## 29 December 2026 – 09:47: out of the slipstream
- Reported 09:07: National and GP Prospect cars run up behind another in the tow, then brake instead of moving to the inside or outside.
- Cause: a driver only pulled out when the sums said the pass would be finished by the brakes. js/carbrain.js now has a "swing": carried up to a car on a straight with road left, a driver goes to the free side (inside first, outside when that is covered). Who is not alongside by the next brakes falls in behind. All five car classes.
- Measured (test/cars2/tow.mjs, towall.sh, 20 short races each): of the cars that caught another on a straight, those that braked or lifted behind it fell from 28 to 7 in 100, those that pulled out rose from 46 to 75. Contacts 175 before, 178 after; cars out 6 before, 10 after (two of the ten pairings changed in between). Karts unchanged.

## 29 December 2026 – 09:13: season by season
- Asked 08:54: hard to tell whether a driver is new in a series; show season history and earlier teams.
- js/resume.js: every driver page has a table with year, series, team and finish of every season, and a line such as "First season in Junior" or "Fourth season in Grand Prix, 18th year of racing" at the top (scouts' panels, My drivers, Full profile, race panel, Authority). The car tables have a column "Season here".
- Seasons are written down for good at the turn of the year (`S.yr`, `d.h` with team, wins and group). What lies before a driver's first season in the game is invented from the seed and never changes. Old saves know up to three seasons; their team was not stored, so it is today's team in the same league and a drawn one elsewhere.
- Repaired: "Full profile" did nothing for drivers outside Junior until the big window had been opened once.
- qasr_paddock.js joined into qasr.js. Tests in test/resume (2,350 drivers over several seasons, an old save, pictures).

## 29 December 2026 – 08:44: Dunmarrow Head, the Irish coast
- First three layouts rejected at 07:22; at 07:30 the owner chose "The double back". 5.2 km, 36 m of climb, counter-clockwise, start straight in the middle. National, Regional and GP Prospect.
- js/venues/dun.js and dun_land.js: sea cliffs of layered rock with gullies, stacks in the water, 1,800 fields between dry stone walls, village, church, round tower with abbey ruin, lighthouse, sheep, cattle, gulls. All invented, no map data.
- carworld.js: `V.cut` ends the near ground at an edge; grass blades beyond the verge stand on the real ground. Skies can be turned (`roll`). Records of Montefiore have a key of their own (they shared one with Qasr Marin).
- Tested: 12 races dry and wet, day, evening, rain, both graphics modes, every grandstand. mesa_site.js was joined into mesa.js (512 of 512 files).

## 29 December 2026 – 07:08: Montefiore, the marble quarry
- Montefiore is in (layout "The quarry" chosen 02:46, "Yes, put it in" 07:02): 4.98 km from the rim down to the floor of a marble quarry, 46 m below, and back up. National, Regional and GP Prospect.
- The walls are cut steps of 7 m (js/venues/monte.js, one generator for all terraces); real mountains above Carrara behind them (build/monte_hills.py), the sea behind the paddock, a hill town built with the hands of Castelnuovo, olive terraces, derrick, gantry crane, block yard and pool.
- Rain in the car classes: drivers leave a longer gap and light contacts hurt less. Wet Regional races at Lac Vernier, Kingsmere and Montefiore lost about 8 of 28 cars before, 4 now.
- Tested: 17 races at Montefiore dry and wet, the page in both graphics modes, every grandstand looked at, Castelnuovo and Serra Alta compared with before, karts and Lac Vernier loaded. Five small files were joined into others (511 files).

## 29 December 2026 – 01:45: the pit lane menu, your agency, Lac Vernier
- The owner (29 December, 00:21): money should lead to an agency paddock behind the pit lane menu, with assistants and sizes. At 00:53 they chose "Build both" after a clickable mockup.
- The game opens on the pit lane (js/lane.js): eight numbered places, the next race and what waits. Points, Calendar and News have pages of their own.
- The agency grows from a tent (3 drivers) to a house (40 drivers, 10 assistants) in five steps (js/house.js): prices, rent, salaries, twelve assistants, rules for no money. Bigger places draw better drivers.
- At circuits for cars the agency and the two largest others stand in the paddock (js/agencyhouse.js), "Go there in the paddock" shows them. Two support trucks made room for them.
- Lac Vernier is in (layout "The crossing" chosen 00:12, "Yes, put it in" 01:37): 4.8 km between a Swiss lake and vineyards, a viaduct over its own road, 52 m of climb.
- Far mountains are no longer cut off at Serra Alta, Red Mesa, Kingsmere and Castelnuovo. Reports of the council's tests no longer end in "undefined".
- Tested: nine-season careers with several seeds, no money at all, older saves, all pages on computer, phone and beside a race, clicks through a weekend, 14 races at Lac Vernier. On the owner's Mac Lac Vernier ran at 30 to 60 pictures a second with twenty Grand Prix cars on the formation lap, medium quality. Six small files were joined into others to stay below 512.

## 29 December 2026 – 00:09: who gets the money, and the other agencies
- The owner (28 December, 23:55): sponsors should pay the parents, so that they can buy tyres; the agency earns a share of good results and of contracts with kart teams, factories and junior teams, and contracts change over time. At 00:02: "also show me the other agencies".
- Sponsors found by the agency pay the family: 60 % entries and new tyres (up to two extra sets a round), 40 % a fund for test days, coaching, simulator and the first car seat. The family pays half of all training.
- Contracts of one to three seasons with a review after round 5, a yearly step and a new agreement at the end. The agency gets 15 % (12 % in GP Challenger, Open-Wheel and Electric, 8 % in Grand Prix), plus prize shares.
- New page "Agencies": five rivals with real clients from the whole driver pool, ranked by earnings beside the owner's agency. Drivers with a manager cannot be signed; one who leaves for a rival is seen there.
- Tested: careers of three seasons with several seeds (no negative account, no bad texts), old careers, saving and loading. Percentages and sums are own choices, not researched figures.

## 28 December 2026 – 23:56: Red Mesa
- The owner (28 December, 22:40): finish the last National and Regional circuits, Red Mesa first, counter-clockwise, after Spa or the Red Bull Ring. Of three layouts they chose "The wash" (22:44) and approved the pictures (23:51).
- 4,515 m, 44 m of height, 11 corners: flat out down through a dry river, up the climb, a long straight to the rim of a canyon, back down. National about 96 s, Regional 91 s, GP Prospect 86.5 s. Races of eight laps with 28 cars, dry and wet: at most two cars out, nobody off the road in qualifying.
- All rock is made by one generator (canyon with its river, thirty mesas, needles, an arch, boulders). By people: two camps with trailers, motorhomes and fires, a car park, a trading post, a water tower, small stands under shade sails, a look-out on the canyon rim, a culvert below the road, balloons on dry days. Day, sunset and rain.
- Tyres: brake ducts per class (`DUCT`), hard compound for GP Prospect. Checked in both graphics modes; the frame rate on the owner's Mac is not measured yet.
- For the limit of 512 files `build/join.py` puts small modules into the file that uses them: sakurano_party_sound.js, qasr_fort.js, serra_land.js (now in kingsmere_land.js). New test pictures: test/cars2/racepics.cjs, race counts: test/cars2/raceall.mjs.

## 28 December 2026 – 23:15: invitations, favourites and racing siblings
- The owner (22:59): drivers can interest several teams or programs, so the agent (or the parent) should get an invitation to accept or decline; and drivers should have favourite teams, heroes, and brothers and sisters who race.
- Junior programs and kart teams now write to the drivers of the agency (after rounds 3, 5 and 7, and before a new season), up to four at once. Each letter shows who writes, what is paid or costs, where it leads, coach, school and when it starts, and what the driver thinks. Nobody is signed without an answer any more. Yes to the favourite raises trust and confidence, another choice or a no can cost them. A letter nobody answers is decided by the family, which costs trust. Whoever was turned down does not write again that season. Drivers without an agency are signed by their families as before, with a leaning to the favourite Grand Prix team. An evaluation day is also accepted or declined.
- Every driver has a hero, a favourite Grand Prix team, a favourite circuit, a habit and something away from racing (`heart` in js/families.js, worked out from the career, nothing stored). About one kart driver in six has a brother or sister who races, others a cousin, aunt or uncle. Siblings in the same race, a sibling on a podium, the hero winning and the favourite circuit move the confidence; both subjects come up in meetings.
- Shown on My drivers, in Prospects, in the driver panels of karts and cars, and under "Waiting for you" at Home. Tests: test/bond/invite.mjs, sim.mjs; an old save goes on.

## 28 December 2026 – 23:01: sponsors that count, and the Cars table
- The owner (22:50): sponsors agree to pay, nothing seems to happen, and a driver still complains that there is none. Cause: only one of the three answers on a sponsor day was written down as a sponsor, the other two paid once without a trace, a sponsor found by the family did not count either, and the money of a round was hidden in the share.
- Now every yes is a contract with a named firm (`m.sp` in js/bond.js: `signSponsor`, `sponsors`, `backed`, `instalment`, `renew`). The amounts stand on the answers, the first money comes on the day, the log of each round names the sponsor and the sum, the firm's name goes on the kart or car, and a promised sponsor is settled on the spot. Three paying sponsors at most. A sponsor for the whole season stays when the average grade was 6.2 or better.
- Old saves: sponsors that had agreed this season go on paying for four rounds, and a promise broken because of this counts as kept, with the trust given back (`mend`). Tests: test/bond/spons.mjs, sponsold.mjs.
- The owner (22:53): open "Cars" in the championship tables. It now lists the five single-seater classes (eight series) and the other car series with team, points, wins, podiums and licence points; beside it the driver with results per circuit, licence, road to Grand Prix, team page and full profile (`carRows`, `carDetail` in js/council.js).

## 28 December 2026 – 15:24: a realistic safety car
- The owner found the first one too cartoony (14:56) and sent a photo of a real one. New model: our own sports coupe in petrol blue with orange stripes, glass, headlamps, light strip at the back, grille, splitter, diffuser, exhausts, mirrors, rear wing, a light bar with working amber and green lamps and wheels with brake discs and calipers. About 104,000 triangles.
- The body is one formula, cut and coloured by region, then thinned (safecar/build in this repository as build/safecar: `python3 build.py && python3 out.py`; `prev.py` for pictures). The shade in hollows is worked out in advance and stored per point.
- At the pit exit the car now stands level with a sloping road, its front tyres were a few centimetres in the ground.
- Checked at Auerwald by day in both graphics modes and in the rain, at Qasr Marin by night. The game now holds 512 files, the most allowed: the next new file needs two small ones joined first.
- Electric series: research only, nothing built, at the owner's wish (15:07).

## 28 December 2026 – 14:57: kart evaluation days without traffic
- The owner asked (14:52) that karters are not stuck behind others on evaluation days. Before, up to 8% of the drivers sat behind a slower kart for more than half of the session. Now the group leaves the pits evenly spread round the circuit and keeps that room (`solo` in js/race.js). Nobody was held up on any of the eight kart circuits or at Valdoro in the rain. Test: `EV=test` or `EV=fk` with test/cars2/kq.mjs.

## 28 December 2026 – 14:43: overall in a new class, evaluation days, kart qualifying
- A driver who moves up to a new car class now clearly starts lower and catches up at their own pace: naturals lose about 2 points of overall, slow learners 6 to 10, and it takes 3 to 16 rounds by class and type (`CARS`, `carGap` in js/adapt.js, `lost` in js/authority.js). A test day in that class before the season counts as one round. The driver page says what the overall is now and what it will be.
- Evaluation days show the overall for the car of the day beside the one in the own class (`inNew` in js/stepday.js, `inCar` in js/seatday.js), and pace, craft and consistency come from the same figure. It rises over the runs of the day. Measured over three seasons: Grand Prix rookies 96 at home, 89 at the start of the test, 92 at its end; first laps 2.5 s off the regulars, 0.5 s after six laps. Test: test/cars2/evalpace.mjs.
- Kart qualifying: passing was switched off for the whole session, so a quicker driver could only follow. Now a driver leaves more room on the out lap when the kart ahead is slower, passes it when it costs time, and lifts before the line to start afresh when a lap is spoiled anyway. At Valdoro drivers who sat behind a slower kart for more than half the session fell from 6% to 1%, in the rain from 10% to 7%. Races are unchanged. Test: test/cars2/kq.mjs (every session driven twice, with and without traffic).

## 28 December 2026 – 00:22: Grand Prix rookie test
- After the last round the ten Grand Prix teams each put one driver without a Grand Prix start (aged 17 to 26, from GP Challenger or GP Prospect) into their car, at Qasr Marin, Castelnuovo or Sakurano in turn. Two regular Grand Prix drivers set the times to aim for. Three runs as on the other test days: first laps with the engineer's task, new tyres, a long run.
- Every team answers: on the list for a race seat, a test role, stays in touch, or no. The answer counts for one season when race seats, reserve and test roles are given out (js/authority.js `val`, `hire`).
- In five calculated seasons of two careers most of the test roles went to drivers wanted at the test; a race seat at the same team stays rare.
- Worked-out lap times per circuit (`GPLAP`) agree with driven runs. The power task counts from 60% throttle in these cars (js/newcar.js). Tests: test/cars2/rook.mjs, testday13.mjs.
- Modelled on how real teams give young drivers a car in practice and at the test after the final round: [Williams](https://www.williamsf1.com/articles/4f9e5903-e936-41f5-9b1a-843d91ec407d/how-rookie-fp1-sessions-have-evolved-in-2025), [Formula 1](https://www.formula1.com/en/latest/article/all-the-drivers-taking-part-in-the-2025-post-season-test-in-abu-dhabi.1D2P7XqN63FvOJRMumlm9o).

## 28 December 2026 – 00:08: safety car, passes around the outside, children who make mistakes
- The owner chose the safety car on a card (27 December, 22:16) and asked for passes around the outside and for kids' mistakes that happen more often and are judged less hard than higher up (23:21 and 23:23).
- Safety car, car classes only (js/safety.js, js/safetycar.js): called after a crash or a car in a bad place, with a chance that differs per class, three at most in a race and none in the last three laps. The field closes up behind it, nobody passes, teams may use the cheap pit stop (js/tyrestop.js), the leader sets the pace once its lights go out. Tests: test/cars2/sc.mjs.
- Around the outside (js/carbrain.js, js/race.js): `outer` rates a corner by its speed and by whether the next one turns the other way. The driver pulls out earlier and stays there. In one test race each, cars tried it 17 to 42 times and 2 to 12 worked; before almost nobody tried. Karts try it less often, because a kart on the ideal line leaves no room outside. Test: test/cars2/outside.mjs, kids.mjs.
- Mistakes by age (js/style.js `slipsOf`): a 12-year-old makes 1.9 times as many as a grown driver, 13 1.65, 14 1.45, 15 1.3; KZ unchanged. Races worked out by the computer use the same numbers. Retirements stay as they were.
- How mistakes are judged (`HARSH`): spins, offs, contact and penalties count 35% in a cadet's grade, 50% in juniors, 75% in KZ2, 90% in KZ; scouts weigh penalties the same way, and evaluation days ask a child what was learned. In cars, mistakes in a watched race cost clean-driving points at the council, more with every class.

## 27 December 2026 – 23:17: the car classes race like F4, F3, F2 and F1
- The owner asked (22:11) for the racing from the National cars up to be closer to the real series; it felt like karting.
- Compared with official timing (gap to the leader of places 5, 10, 15 and 20, lap by lap): F1 Bahrain, Zandvoort 2025 and Silverstone 2026, F2 Spain and Bahrain 2020, F3 Melbourne 2026 and Monaco 2024, F4 Monza 2024; plus reports of four Italian F4 races and stills of broadcasts. Videos cannot be played from the cloud.
- What was wrong: cars sat 0.2 to 0.3 seconds apart everywhere, attacked in every corner and swapped straight back; and from half a second to 1.25 seconds behind another car a driver braked far too early for a hard corner, so in Grand Prix races every place further back lost about half a second a lap (Qasr Marin: place 20 was 9 seconds a lap slower than the leader on lap 3).
- js/carbrain.js: following distance by corner speed and class (`fol`), attacks in waves of one or two laps with calm laps between (`k.att`, `k.fd`), braking where the car ahead braked once the gap is half a second (`far`), no wandering on straights, a driver who is not alongside at the corner gives it up (`yld`), more room to the gearbox ahead (`mrg`). Values per class in js/carclass.js. js/energy.js: battery saved in calm laps, spent in attacks. js/director.js: lenses down to 1.7 degrees.
- Numbers: Grand Prix gaps after lap one at Qasr Marin 2.4, 6.2, 9.9, 13.9 s (British Grand Prix 2.5, 7.7, 9.5, 13.3; before 6.1, 11.1, 15.5, 18.9). Passes at Qasr Marin 8 before, 26 to 40 now; Castelnuovo 124 to 172 in 40 laps. GP Prospect at Kingsmere in the rain: 14 and 15 of 28 retired before, 7 to 10 now.
- Tests: test/cars2/feel.mjs, runs.mjs, why.mjs, hitlist.mjs, laps.mjs, vcmp.mjs.

## 27 December 2026 – 19:35: Grand Prix weekends can be watched
- The owner sent six photos of 2026 cars (15:33), asked for differences between the teams (16:11), for liveries and sponsors of their own (16:22) and for garages and paddocks at Formula 1 scale (18:03). Pictures of the cars were sent at 17:51, of garages and paddock at 18:41.
- Car (js/carclass.js, class `gp`): 768 kg, V6 up to 12,200 revs and 350 kW of electric power on the rear axle. js/energy.js holds the battery: 4 MJ of store, a limit per lap, charging under braking and on part throttle, overtake mode for a driver within a second. Front and rear wings open on every straight.
- Weekend (js/carday.js, js/pitwall.js): three knockout parts, race over 305 km or two hours, two compounds compulsory. The tower shows the part, a red line above the five who would be out, and who went out when (js/hud.js).
- Garages (js/gpgarage.js): real team garages are about 226 m2 with a ceiling of 5.60 m (Madring plan, 2026). The 184.8 m of the pit building are shared by ten teams. One geometry is drawn ten times; the shader finds team, colours and signs from the position. js/roomshine.js puts the light of the ceiling lamps on cars and people.
- Paddock (js/gphouse.js, js/gppaddock.js): ten houses in ten styles after the size of the Lusail team buildings (two storeys, 420 m2, tilke.de).
- Sound (js/audio.js, `hyb`): 90 degree V6 with uneven firing, one turbine, one short pipe, electric motor on top. Only measured (/test/sound), nobody has listened to it.
- Closer racing in every car class (js/carbrain.js, `same`): drivers lifted on a straight when the car ahead, up to three seconds away, stood in a slow corner. Late in a race every car was four seconds behind the next. Now they ignore it beyond 1.25 seconds as long as the car ahead has the usual speed for its place. Same race before and after: Castelnuovo 51 and 67 passes, Auerwald National 103 and 147, 94 and 135, 76 and 103, GP Prospect at Kingsmere 177 and 201; retirements and offs at the same level (test/cars2/gpgaps.mjs, anyrace.mjs).
- Podium: the stage of GP Challenger with a trophy of its own, 80 cm (js/podium2cups.js).
- Electric power acted only above 30 percent throttle, so cars were slow out of corners and lost in the rain. It now follows the pedal from the start (js/physics.js). Qasr Marin: race laps 88.8 s before and 86.9 s after, wet 128 s and 108 s; locked wheels in a race at Castelnuovo 668 and 99.
- One version of the shared game may hold 512 files at most, and this one would have had 520. The nine tables of tree shapes are now one file (a/trees.json, read in js/main.js). Gone, because nothing reads them: a/manifest.json, lib/loaders/HDRLoader.js. a/auer_CREDITS.md moved to build/CREDITS-auerwald.md. Now 509 files: join small files before adding new ones.

## 27 December 2026 – 17:50: cars stay on the road in qualifying, and each Grand Prix team has a car of its own
- The owner saw many GP Challenger drivers leave the road at the start of qualifying with warm tyres, when coming up to slower cars (16:41), and cars that always drove down the middle of the home straight (16:51).
- Hairpins: the planned speeds counted on more brake than a driver can use at low speed, so even a car alone ran wide where a corner tightens. `profile` in js/physics.js now asks for less pedal the slower the car is, as js/carbrain.js does.
- Passing in qualifying: drivers moved so far out that the rear wheels ran on the verge, where the brakes lose half their force. On a fast lap they now stay on the road while braking (js/carbrain.js, qualifying only: in races the same rule caused spins at Auerwald).
- Racing line: the calculation started in the middle of the road and never reached the side on a long straight. `hold` in js/physics.js joins the outermost points at both ends of a straight, about 1.7 m from the edge, unless the straight bends.
- Qasr Marin, first 13 minutes of qualifying: cars that left the road 6 to 9 before, 0 to 1 now, lap times the same (test/cars2/offq.mjs, offwhy.mjs). National cars at Auerwald still have 4 to 6 in the fast sweeper on hot tyres, as before. Races: test/cars2/rets.mjs and cmpr.mjs compare two versions.
- Grand Prix cars: the engineers of each team choose six parts for a season (side pods, nose, front flaps, rear wing, front and rear suspension), each with a gain and a cost; it suits some circuits better than others and counts in the results the computer works out. Shown on the Teams page (js/gpconcept.js, js/authority.js). Asked for at 16:11.
- 16:32: a season that is already under way goes to Qasr Marin on its next GP Challenger weekend (`qasrFrom` in js/authority.js, `S.cq` in the save). The direct link opens the right car class.

## 27 December 2026 – Qasr Marin with a palace paddock
- New circuit for GP Challenger, later Grand Prix: 4.73 km in the desert, at night or at dusk, 16 corners, 28 m of climb once round a floodlit mud-brick fort; two hairpins behind long straights (js/venues/qasr.js, qasr_fort.js, qasr_land.js). The owner approved the pictures at 15:44.
- The owner asked for a richer paddock, "as if rick billonaires from dubai did the paddock like in Qatar or Saudi Araudi paddocks". New: js/venues/qasr_paddock.js. Polished stone floor with inlaid stars and brass, an arcade of 42 pointed arches along the pits with lattice screens above, seven villas with curved fronts, a glowing lattice dome of 42 m over a majlis, a reflecting pool with fountains, tree-like gold canopies, a gate, planted date palms, sports cars. After Lusail (villas, canopies like branches) and Yas Marina (lattice screens).
- A venue can bring its own paddock floor (`slab`), its own guests (`guests`) and replace the common hospitality house (`palace`).

## 27 December 2026 – GP Challenger paddock and its own calendar
- The owner asked for the GP Challenger paddock to match real life (14:38). New: js/chapaddock.js. A street of eleven team places as in the real junior paddock behind Grand Prix weekends: tiled floor under a white roof of 13.8 by 10 m, printed panels, lit team sign, the two cars on stands with their wheels off, a workshop trailer with a raised office for the engineers, a transport trailer, tyre trolleys, wings, monitors, crew and guests behind a belt. West: tyre ground with a rack for each team and the supplier's trucks. Technical tent with scales. East: trucks of the series. No scooters, because the real event notes ban them. Trucks of junior programs stand behind.
- The drivers' own cars stand there only while nobody is racing them: before the start, after the race, or when they have retired.
- Before, the middle of the paddock showed kart teams at car races; now it shows the teams of the session (js/paddock.js).
- Team signs in the pits could keep the old names for up to 16 pictures after a new session; they change at once now (js/pitroad.js, `wake`).
- Calendar (14:55 and 15:00): Harbour Point, Lac Vernier, Dunmarrow, Red Mesa, Montefiore and Serra Alta no longer appear in GP Challenger. New names: Port Aurelle (harbour streets), Qasr Marin (desert, night), Lagoa Alta (hilly bowl), Valmont Park (fast, in a park). Not drawn yet, so the computer runs them. Ten rounds, Castelnuovo last. A running season keeps the rounds it has run (`S.cy`, `chaPlace` in js/authority.js). Test: test/cars/exclusive.mjs.
- 15:05: the owner chose "The fort on the hill" as layout for Qasr Marin (test/cars/qasr.py).

## 27 December 2026 – 14:38: the game loads for friends
- A friend of the owner opened a copy of the game and it stood still at "Loading the circuit". People who open a shared link or a copy do not receive .glb and .bin files. Blocking those files here gave the same picture: 31 of 39 files, bar at 56 percent.
- All 44 models and tables are now kept as JSON (site/a/*_glb.json, *_bin.json), read by js/pack.js. The originals moved to models/; build/pack_models.py writes the JSON files. The total grows from 72 to 95 MB, a junior kart race loads about 3 MB more.
- The error message used to be overwritten by files that arrived later, so a failure looked like a frozen bar. Now the message stays, with a "Try again" button; missing files are asked for three times; the loading text counts the files.
- Tests: test/load/packed.mjs (same bytes), test/load/visitor.py and visitor.cjs (every circuit without .glb and .bin).

## 27 December 2026 – 14:30: no leftover cars on the grid during test days
- The owner saw a grid of cars on the start line on the single-seater day. The cars of the session before were still drawn when the next one had fewer cars. js/kart.js now takes them away at every new session (test: test/cars2/few.cjs).

## 27 December 2026 – 10:56: real pit work in qualifying
- The owner asked for a jack man, a team that slides the car into its garage, a visible tyre change, cars that drive naturally into their places, and a mechanic in front of the box who shows hold or go.
- Arrival: before, cars slid up to 44 degrees sideways into their place. Now the rear axle follows a curve (`bend` in js/pitstop.js) and the car stops at an angle beside the lane; sideways slip under half a degree. The same curve is used for stops in a race. Neighbours wait for each other: no two cars touch in 16 full sessions of the four classes.
- Seven people per car (js/pitbay.js), for up to four garages near the camera. Jack man lifts the nose, four push, a second jack man lifts the tail inside. Regional, GP Prospect and GP Challenger get their second set there, wheel by wheel (js/pittyres.js, `J.sv`); National cars and cars without another run get a pressure check.
- Signal man in front of the garage: looks down the lane, hand up while the car has to wait, sweeps it out when the lane is free.
- Leaving takes 3 seconds after the call: the car comes down off its jacks first (`DROP`).
- Two new TV pictures: from the lane while the car is pushed in, and close to the wheels during the change (js/director.js, `slide`, `work`).
- Tests: test/cars2/pitway.mjs (slip and jumps in the lane), test/cars2/wall.mjs (whole sessions, overlaps), test/cars2/bay.cjs and tv.cjs (pictures).

## 27 December 2026 – 10:13: tyres warm up in one to two laps
- The owner: softs took 5 to 8 minutes, it should be 1.5 to 3 minutes, 1 to 2 laps, up to 3 on street circuits and cool tracks. Measured before: 3 to 4.4 minutes for the middle car, up to 7.7 for the slowest.
- Skin and core now take up less heat (js/tyres.js, `CS`, `CC`); where the temperature settles, wear and lap times are unchanged. Softs warm fastest, hards slowest (`slow` in `CMP`). Now: GP Challenger softs 1.1 to 1.8 minutes, slowest tenth 2.3 to 3.3. Test: test/cars2/warm.mjs.

## 27 December 2026 – 09:46: onboard cameras stay in place on hills
- The owner saw something strange with the onboard camera on hills and bumps. Its height followed the vehicle with a delay, so it sank into the car uphill and floated off downhill (up to 24 cm in a GP Challenger car, 5 cm in a kart). The onboard, rear-facing and helmet cameras now take their place from the vehicle itself (`mounted` in js/director.js); only the direction of the look stays a little soft. Test: test/camera/mounted.mjs.

## 27 December 2026 – 09:10: Castelnuovo only for GP Challenger and Grand Prix
- The owner's decision (09:07). National, Regional, GP Prospect and the other car series no longer race there: National goes to Red Mesa, Ostermoor or Sakurano instead, the others to a circuit their season would have left out, a drawn one if possible. No circuit is repeated in a season.
- A career that was under way keeps the races it has run (`S.cx`, `since` in js/authority.js). Test: test/cars/exclusive.mjs.

## 27 December 2026 – 09:06: Castelnuovo every season
- The car calendars take ten of twelve circuits, so about one GP Challenger or Grand Prix season in six had no Castelnuovo (the owner noticed at 09:05). In such a season it now takes the last round (`formPlace` in js/authority.js). The first nine rounds and all other series stay as they were; no circuit is repeated.

## 27 December 2026 – 05:00: sharper picture for everyone
- The scene is drawn with about half the points of the screen and put together at full size from several shifted frames (js/upscale.js, js/post.js, `size()` in js/main.js). The first version went in switched off at 03:44. Off on low quality and without WebGPU; `#meter-<track>-plain` or `?noup` shows the old picture.
- 04:43: cars and karts left trails in long zoom shots. Single-seaters counted as standing still (`moves` missing in `place()`, js/natcar.js), depth was compared as raw values, and turning wheels were looked up in the wrong place: their motion now follows the hub (js/natcar.js, js/kart.js and `__previous` in lib/three.webgpu.js).
- Lens blur is measured in drawn points, so it grew when the scene was drawn smaller; it now keeps its share of the screen (`dk` in js/post.js).
- On the owner's Mac (900x495 window, high): 56 to 60 pictures a second at Kingsmere with 16 National cars, 60 at Valdoro with karts, like before. Rain and a full-screen window not measured yet.

## 27 December 2026 – 03:37: calmer weaving in the rain
- Drivers weaved as wide on wet tyres as on dry ones, until the core was well inside the window, which rain tyres rarely reach (the owner asked at 03:30). `qWarm` in js/pitwall.js: 62 % less on a wet road, less still near the window, none from 16 degrees earlier on; js/formup.js: the same on the formation lap. In the dry nothing changed.
- Sakurano, rain: 550 instead of 4,924 car-seconds of weaving in GP Prospect, 1,292 instead of 3,405 in GP Challenger, same lap times. National and Regional cars leave the pits close enough to temperature and do not weave in a wet qualifying.

## 27 December 2026 – 03:10: opens on the menu, 20-minute qualifying
- The game opens on Home instead of a KZ race (asked at 02:25). `calm` in js/hud.js: nobody has picked a session yet, so none is prepared; `choose()` in js/menu.js draws the cards. Sound comes on with the first click unless it was muted.
- Regional, GP Prospect and GP Challenger qualify for 20 minutes (the owner's idea, 01:53) and fit a new set for the second run in the dry (`qGo` in js/pitwall.js). In eight test sessions all but one of 206 cars did two runs.
- GP Challenger cars brake earlier in rain above 22 m/s (`RAINY` in js/carbrain.js): at Sakurano 12 to 13 of 22 set no time, now 1.
- Checks: menu with a new game, a running career with an own driver, a series at another circuit; `test/load/oldsave.mjs rc55 rc56`.

## 27 December 2026 – 01:42: tyre temperatures
- Dry tyres never reached their window at Kingsmere, Serra Alta and Sakurano in any car class, hards almost nowhere (the owner saw hards cold for 19 laps in GP Challenger). Cooling is now set per class and circuit (`DUCT` in js/tyres.js, found with test/cars2/cal.mjs), as teams do with pressures and brake ducts; the core heats a little faster (`cc` in js/carclass.js). Softs work after three to four laps, mediums after about four, hards after about five; nothing overheats in 20 laps.
- Rain tyres unchanged. Known: up to 5 degrees low at Sakurano in the faster classes.
- Check with test/cars2/temp.mjs.

## 27 December 2026 – 01:13: cars whole again, gravel, softs
- Since 00:04 wheels, halo and suspension of all four car classes were missing under WebGPU: the material passed 17 values from vertex to pixel stage, 16 are allowed. Packed in `hardMaterial` (js/natcar.js). WebGL2, used for most tests, has no such limit. Before every release of cars or materials run `test/gpu/classes.cjs <dir> <class> <circuit> <picture>`: it draws a car with WebGPU and prints every GPU complaint.
- Drivers braked at 45 % as soon as one rear wheel touched grass; now 88 % with one, 45 % with both. In GP Challenger qualifying they brake earlier on cold tyres (`COLD`), and getting out of gravel uses more throttle (`DIG`): 11 seconds instead of about 90 (js/carbrain.js). On the way in they stay off the kerbs. Who cannot get out in qualifying within 26 seconds is retired.
- GP Challenger brings softs to every circuit (`PAIR` in js/tyres.js). Tests: `test/cars2/offq.mjs`, `ret.mjs`.
- Posts of the debris fence within 14 metres of the lens are not drawn (js/carworld.js).

## 27 December 2026 – 00:41: more home race helmets
- Five more designs, eight in all (`MORE` in js/specials.js): what the country makes (28 countries, `CRAFT`), the home crowd, national paint, the whole circuit, bare carbon. The owner saw pictures and said "good to go" at 00:38. How rare they are and what they cost has not changed.

## 27 December 2026 – 00:31: helmets for one weekend
- Thirteen designs (js/specials.js): home race, 50th/100th start, first race as reigning champion, season finale signed with the results, Sakurano.
- Who wears one: `SHARE` in js/specials.js. None in National unless ordered, about 0.45 a race in GP Prospect, 1.6 in GP Challenger, 3 in Grand Prix (test/helm/occ.mjs).
- Drivers of the agency wear one only if it is ordered in My drivers (`occasions`, `setOne` in js/paintshop.js, save key `S.ho`).
- Two new studios; standing in cars now follows the class (`TIER` in js/helmets.js), so some usual helmets changed.

## 27 December 2026
- 00:07: GP Challenger can be watched
  - The class below Grand Prix has its own car, physics, tyres, sound and race weekend. The owner asked for it on 26 December at 19:43 and 21:47, and chose the full real distance at 22:56 after half distance had been offered
  - Sprint 120 km or 45 minutes with the first ten of qualifying reversed; feature race 170 km or 60 minutes with one compulsory stop, not before lap six, on both dry tyre types. Points 10 to 1 and 25 to 1, 2 for pole, 1 for the fastest lap. Cars start heavy and burn their fuel (`burn` in js/carclass.js)
  - Tyre stops with a crew of seven: 3 to 5 seconds, sometimes 7 to 13. The pit wall chooses early, covering or late stops (js/tyrestop.js, js/pittyres.js)
  - The car was rebuilt after four photos of the real one that the owner sent at 23:12: one swept main plane with the nose on it, two carbon flaps and an upright fin on each side, high end plates, silver eight-spoke wheels, high side pods with a painted vane ahead of them, bare metal halo, dished rear wing on one carbon pylon, gold foil round the exhaust (chacar/)
  - Full-distance races showed many retirements, 4 to 19 of 22. The owner allowed at 23:09 to change how cars pass a wreck; the queue behind a wreck that blocks the road stays as it is. Causes and fixes: the way round a wreck followed the ideal line back into it; retired cars crossed the road; the planned braking was stronger than the brakes (`brkCap`, `trail` in js/physics.js); too close behind another car before corners (`close`, `room`); cars rejoined in front of others (js/carbrain.js). Now 1 to 7 in the dry, 6 and 7 in full wet races
  - National, Regional and GP Prospect share the first two fixes, a car that stops where the verge ends, a better formation lap on cold tyres and more room for cars leaving the pits
  - The automatic picture quality now looks for the best step for each circuit (js/main.js)

## 26 December 2026
- 22:00: Picture quality per circuit
  - The automatic quality was one value for all circuits. After a slow circuit it stayed on the lowest setting everywhere (found on the owner's Mac). Now every circuit remembers its own step and tries a better one after 20 good seconds; a step that failed twice is not tried again (`vkr.steps`, js/main.js)
  - The automatic now also counts a graphics card that falls behind (`work` over 90 ms). Before, stops of a third of a second went unnoticed because the middle frame still looked fine
  - Television cameras look through a gap in the wire fence; the scoreboard names the car series; `#podium-challenger` works from any circuit
- 21:47: Castelnuovo, new podiums for cars
  - Fifth circuit for cars, asked for at 19:45, layout "The old banking" chosen at 19:47: 4.26 km in Italian wine country, 17 corners, a long concrete curve banked 24 degrees with old steps and a grandstand on its rim, a hill town with a castle inside it (js/venues/castel*.js; trees, vines and skies made by build/castel_*.py)
  - The road can now be banked steeply and widen into a rim: physics, tyres, driving, television cameras and rain follow the slope (`RIM` in js/track.js)
  - The owner asked that the podium "show again another significant level up" for GP Challenger, and at 19:50 which classes have better podiums: "they should not look like karting". GP Challenger has a stage above the garages with a cooldown room, a video wall and the crowd on the straight; GP Prospect a deck with video wall and stage lights; every car series has its own trophies (js/podium2*.js)
  - Far crowds are joined into larger pieces: the view onto the start straight of Castelnuovo went from 702 to 470 draw calls; helps every circuit (js/crowd.js, js/pitroad.js)
  - The circuit pages counted too few corners and no hills for the car circuits (Serra Alta "climbs 0 m"); now 14, 16, 12, 15 and 17 corners
- 19:33: Floating cars fixed, longer qualifying with blocking reports, end-of-season tests, lighter scenery
  - The owner reported at 18:53 a GP Prospect car that hit the wall at Auerwald and then floated along the track. The height of a car was limited to 12 cm below the road, while the ground beside a wall lies up to 0.85 m lower, so the wheels hung in the air without grip. The limit now follows the ground under the wheels (js/physics.js)
  - The helper that frees a stuck car pushed it at walking pace for as long as it wanted. Now the car uses first gear and reverse, and turns only while it rolls; after 26 seconds it is out and the marshals fetch it (`free` in js/carbrain.js, reason `stuck`). Test: test/cars2/float.mjs
  - Regional and GP Prospect qualifying lasts 15 minutes, National cars keep 12 (asked at 18:19: too many cars pushed on very cold tyres, had to box or got no lap). Causes: the warm-up was made for National tyres, and pushing cars hit slow ones that changed sides too late. Both fixed (js/pitwall.js, js/carbrain.js)
  - A team that is held up in qualifying reports it, the stewards decide: nothing, a warning, 3 places on the grid, or 5 after a crash or a repeat, as in the real rules (asked at 18:28 as a time penalty; js/blocked.js)
  - The panel showed "Medium tyres" in the rain although the cars were on wets; it now says "Wet tyres" (18:47)
  - End-of-season tests: after the last round Regional teams try National drivers and GP Prospect teams try Regional drivers, in the real car, three runs to watch, a verdict from every team. The WCRA orders a test in the higher class before it decides whether a driver may skip one; skipping stays rare (js/stepday.js, js/steppage.js)
  - Scenery that never changes is no longer checked for changes in every frame, and small pieces are joined (js/calm.js, js/join.js, js/shared.js, lib/three.webgpu.js). Same pictures at Sakurano in the dry and in the rain
- 18:07: Fix: the menu could be missing
  - The owner lost the menu at 18:06. The game's files refer to each other; since 17:31 a new link between them made the career fail when one of its files arrived last. Then the page had a race but no menu
  - The career is now loaded first. Tested with every one of these files arriving late: 2 of 6 orders failed before, none now
- 17:31: Car teams on the Teams page
  - The owner asked at 17:23 for the National, Regional, GP Prospect and GP Challenger teams on the Teams page: information, background, the teams they are tied to, and the scouting reports they get from them
  - New button "Car teams": fourteen teams with place, people, background, drivers, titles and former drivers; eleven of them race in GP Challenger
  - Nine teams are tied to a junior program and its Grand Prix team. Its juniors get a seat there first (39 of 40 in a test), and its scout reports on both drivers. The five independent teams hear from their own chief engineer
  - From the third weekend on each team has three names for a seat next season
  - A driver keeps the team for the whole season, often longer; from now on the save remembers which team a driver was in
- 17:17: The teams of the car drivers can be visited
  - The owner asked at 16:50 whether the paddock of a Regional or GP Prospect driver can be seen from the side panel, like in the karts. The panel only named the team, in every car class
  - The panel now names the team mate and has "Visit the team": the garage in the pit lane and the truck with the awning in the paddock
  - Trucks, awnings, parked cars and crews carry the names and colours of the teams in the race, before they showed invented ones
  - Every team in these three classes has two cars and its own garage. Before, a team had one to five cars and some drivers stood in a garage with another team's name, so some drivers changed team in running careers
- 16:40: Regional cars, GP Prospect cars and Sakurano
  - The owner put the other tracks on hold at 14:27 and asked for the Regional and GP Prospect cars "with extreme detail" and "the proper physics and tyre model"
  - Two new cars, built after public figures of the real classes: size, weight, power, gears, wings, tyres (cars2/SPEC.md names every source)
  - Measured: Regional 0 to 100 km/h in 3.6 s and 240 km/h, GP Prospect 3.3 s and about 270 km/h; race laps 5.7 and 10 % quicker than the National cars, like at a real circuit that all three visit
  - Tyres of each class heat, wear and fall off differently; GP Prospect has a hard, medium or soft compound per circuit
  - GP Prospect opens the rear wing within a second of the car ahead, Regional cars have ten presses of an overtaking button
  - Their weekends open from the menu, qualifying and results count in the season
  - Sakurano, the street circuit of Tokyo along a canal with cherry trees, and a festival in the paddock (the owner asked for a party there at 11:09)
  - Spectators: the finest form of each group is made only when the camera is near (js/crowd.js), at most 30 groups at a time. Sakurano's geometry went from 2.0 to 0.74 GB; every circuit profits. Measure with test/cars2/mem.cjs
- 14:01: "What happens next" written for each driver (the owner found these texts too uniform)
  - js/ahead.js builds the outlook of a kart driver, the plans of junior programs and kart teams, and three lines for every driver in cars from facts: rivals in the table, team mate, best and worst circuit, weak points, sponsors, visits of the scouts, who would lose the seat
  - Measured over 1,182 drivers: next steps no longer repeat at all, the most common risk went from 43 to 12 %, the text of what they see ahead from 41 % the same to almost never
- 12:14: signing talks, promises, rival agencies, trust and confidence that move both ways (the owner had noticed that almost every answer only raised the meters)
  - Four questions before a driver signs; the answer can be yes, a condition, time to think, no, or a contract with another agency
  - Every driver has two main wishes and likes or dislikes each kind of answer; the same words please one and annoy another, repeating them stops working
  - Confidence compares the result with what was expected; penalties, exhaustion and broken promises lower it; above 78 a driver takes too many risks
  - Below 36 trust drivers skip training; other agencies call, and the driver leaves after the next round if nothing changes
- 11:20: volume slider beside the sound button and in the settings, + and − keys, remembered in the browser
- 11:00: sky pictures changed from .hdr to PNG (same pixels, half the size), because the old format can stop people outside the owner's account from opening the shared page
- 10:50: Kingsmere Aerodrome Circuit for National cars; the menu stands beside a running race instead of stopping it; team, junior program and championship place in the driver panel
- 10:30: full profiles for every driver in cars
- 09:59 Live: what happens after a race
  - Drivers walk to their tents and garages, mechanics or parents take the karts and cars back for repairs or a new setup (asked for by the owner). js/afterrace.js works out who goes where, js/afterfolk.js draws it, the race itself is not touched
  - The result waits about 13 seconds for it; "Watch the paddock" goes back to the scene
  - Scouts of the junior programs say how well their National drivers handle qualifying
- 03:46 Live: 12-minute qualifying for National cars, run from the pit wall
  - One shared session of 12 minutes instead of three timed laps each (the owner asked for 10, then 12, to prepare drivers for Grand Prix qualifying). js/pitwall.js
  - Radio messages, a countdown and the state of every car on screen; the cameras prefer cars on a fast lap
  - Measured with 28 cars: 3 to 4 fast laps per car, first to tenth 0.67 s at Auerwald and 0.92 s at Serra Alta, about one missed flag in five sessions
  - Three knockout parts (18, 15 and 12 minutes, six cars out twice) are ready for Grand Prix
- 03:12 Live: a loading picture from the first moment, natural rock at Serra Alta
  - The page used to show a grey area for about ten seconds, at every circuit, because nothing was drawn before all code had arrived and run. index.html now draws "Opening the circuit" first and fetches the game after that
  - The scree above the grandstand at Serra Alta no longer repeats like tiles when seen from far away
  - On the owner's Mac, high quality, 900x495: Serra Alta 60 frames per second over a whole race; Auerwald 59 to 60 while driving and 51 to 54 with the whole field standing on the grid (about 50 before)
- 02:49 Live: Autodromo Serra Alta, factory team days, marshal on a scooter
  - Serra Alta: 3.7 km, 16 corners, 74 m up to the ridge and down again, 11 % at the steepest, laps of about 95 s, 28 to 41 passes in three test races. The first National circuit in the mountains, opener of the Corrada National Cars in season 1
  - The mountains are the real Dolomites: heights of the Geisler group from the Copernicus programme (the owner chose this over an invented wall). The notice its licence asks for stands in the settings panel
  - Village with church, lanes and flower balconies, chapel, hay barns, rail fences and a cable car that moves over the circuit. Spruces and larches drawn for this circuit
  - Factory team days: after round 8 up to two kart factories try drivers whom their scouts have followed over several weekends, in three runs that can be watched. After round 10 factory teams of other series do the same, as results. Verdict: seat, keep in touch, no. Own tab "Factory teams" on the Teams page
  - Marshal on a scooter (the owner's idea): a driver who is out more than about 350 m from the pits along the service road is fetched. Climbs on behind, is dropped at the paddock gate. One scooter on each side of the track; it never crosses the road
  - National cars: hands and steering wheel turned against the direction of the bend. Seen by the owner, fixed
  - National circuits draw less: cars outside the picture and scenery behind the camera are left out
- 01:32 Live: formation lap for National cars, burnout, real helmets on the cards
  - Formation lap: green flag, one lap in grid order behind the pole car, no passing, weaving on the straights, brakes dragged against the engine, then back to the own place and the five lights. About 2 min 50 s with 28 cars. Tyres go from 28 to about 48 degrees, 38 to 65 depending on the driver. A button skips it
  - Burnout before the grid (the owner's idea): clutch dropped at 6,000 rpm, rear wheels at twice the road speed, smoke. Measured over three races: rear tyres 2 to 3 degrees warmer on the grid, rear grip up 0.3 %, a few thousandths of a second over the first 50 m. The heat is mostly in the surface and fades while the field lines up
  - The core of the tyre warms faster than before (5,200 instead of 9,000 J/K), so tyres come in after about three laps
  - Smoke and dust now start at the wheels of a car, not where a kart has them, and rest on the ground
  - Driver cards show the real helmet of each driver instead of a drawn icon
- 00:40 Live: tyres for National cars, the single-seater day, KZ2 and KZ paddocks, season gala
  - Tyres: heat and wear for each tyre from sliding, locking and wheelspin; cold tyres in the first laps, drivers push or save. The driver panel shows what is left of each tyre
  - Single-seater day, twice a season (after rounds 4 and 9): a junior program invites six karters aged 13 to 16 to Auerwald. First laps against the program's own junior, an engineer's task, new tyres, a ten-lap long run, a short race. Four runs that can be watched or skipped, then a verdict: sign, invited back, watched, turned down
  - KZ2 and KZ paddocks: team tents with workshops, spare karts, tyre service, scrutineering. Who drives is never in the paddock; a retired driver walks back to the own team
  - Gala at the end of the season with prizes in every category and the Grand Prix World Champion last. Opens from the menu when the season is over
  - On the owner's Mac: Port Halcyon 60, Auerwald about 50 frames per second at high quality
- 00:29 Live: the game opens at Auerwald again
  - With no session of the career left at Auerwald, the game lined up 34 cars for 28 garages and searched for a free garage for ever, until the browser closed the page. The default field for cars is now 28 and the search always ends
  - After two failed loads of the same circuit the game opens at Valdoro. The browser remembers where loading stopped (`vkr.load`)
  - The first field is painted in small steps during loading
  - Measured on the owner's Mac at Auerwald: about 50 frames per second at high quality

## 25 December 2026
- 23:40 Live: National car cameras
  - Helmet camera, onboard and rear-facing camera sat 1.4 m too far back (they were measured from the wrong point of the car). The helmet camera is now at the driver's eye, with halo, wheel, gloves and the edge of the visor in view
  - The display on the wheel shows the real gear, speed, revs, lap, position and lap time
  - Before qualifying, chase and helicopter cameras showed the inside of the garage wall. A car in its garage is now filmed from the pit lane, and television goes from garage to garage until the lane opens
- 22:20 Live: real kart starts and closer racing
  - Junior karts roll to the start in two files behind the pole kart, with painted corridors, a yellow line and their own cameras; KZ2 and KZ stand and have four lights
  - Fixed: the back half of every kart field braked almost to a stop on the start straight, because each kart copied the speed the one in front had at the same spot
  - Karts beside each other in the first lap at Valdoro: 0.7 % of the time before, 7 % now; later laps 1.4 % before, 2.6 % now. Monte Sarra has more crashes than before (about two retirements a race in six test races)
- 21:16 Live: spare karts. Factory teams and programs have one for each driver, middle teams share one, small teams and families repair or miss the session. The grid sheet says who changed karts
- 20:58 Live: Port Halcyon, a night street circuit in the docks for KZ2 and KZ, with cranes, a container ship, tanks, a grandstand, a paddock and wet ground that mirrors the lamps
- 20:07 Live: National cars can be watched at Auerwald, in the first season in rounds 2, 4 and 6
  - Qualifying from the own garages, race, pit stops for repairs and penalties, podium, a paddock with trucks, food and people
  - Ten National rounds at ten different circuits, no circuit twice in a season; each series has its own calendar. The Regional series no longer share a circuit on a weekend
  - Factory teams: every Grand Prix team places its drivers in its own works teams in endurance, open-wheel and electric racing, and calls some of them back
  - Scouts remember drivers over seasons, recognise future champions, and take names to the racing director or the team principal
  - Scouts' reports in nine voices, from real weekends of each driver. 54 reports compared, none the same
  - Paint wear at Vaubrun follows the racing line again
- 16:11 Live: a fresh career that starts with the KZ circuits in the KZ2 and KZ calendars (the old save stays in the browser as `vkr.career1`), automatic quality no longer drops when the page sits in the background, `#show-<circuit>` addresses
- 15:48 Live: Circuit de Vaubrun for KZ2 and KZ, with a grandstand, a busy paddock (team tents, food stalls, spectators), sunflower hills and rain
- 11:00 Live: helmets drawn by the drivers and by six studios, helmet page in My drivers, driving styles, development paths, natural movements
  - Driving styles: late braker, smooth, loose rear, planted, fighter, all-rounder. Each gains on some circuits and loses on others
  - Seven development paths. Growth goes mainly into three abilities; the owner chooses for the agency's drivers
  - Drivers look about a second ahead into corners, lean gradually and catch slides with a human delay

Built that day, live later:
- List of prizes for the season gala

## 24 December 2026
- 23:28 New menu, several leagues per weekend, kart awards at the end of the season
- 20:06 Watchable evaluation days, detailed scouts' reports, adapting to a new class, Monte Sarra
- 19:33 New driver in the kart with checked gear changes, KZ2 Under 18 and Masters
- 19:03 Grand Prix teams tied to the junior programs, reserve and development drivers, four other race series
- 15:48 KZ show race, small KZ fields, yearly tender, KZ World Championship
- 15:19 Gearbox karts on screen, Ostervelde Ring, new people
- 13:30 Families look for sponsors between rounds
- 10:11 Governing body WCRA: licences, council, appeals, five car classes
- 09:40 Agency with up to three drivers and a day-by-day calendar
- 08:34 Automatic picture quality
- 08:25 Team paddock with trailers and awnings
- 04:37 Suits, liveries and helmets follow a driver's status

## 23 December 2026
- Karrvik forest rebuilt from scans, softer rain
- Recovery of retired karts, racing side by side at Porto Brisa
- New layouts, widths, banking and the flyover at Akamori
- First version: one circuit, qualifying from the pit lane, damage, stewards, podium
