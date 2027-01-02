# Motorsport career game, step 1: watch one kart race that looks and feels near AAA
Personal project. The viewer manages/watches only, never drives. Browser game, plain ES modules, no bundler, three.js r186 WebGPURenderer + TSL (falls back to WebGL2 automatically).
Folder: /home/user/game/site  (js/ = our code, a/ = assets, lib/ = vendored three; import 'three/webgpu', 'three/tsl' via import map). No CDN, no fetches to other hosts: page runs in a sandbox. All names/brands are fictional.
Units metres, seconds, radians. World: y up. Kart local: +z forward, +x = driver's LEFT, y up, origin on the ground under the REAR axle (wheelbase 1.045, front track 1.05, rear track 1.22, overall about 1.85 long, 1.38 wide). Heading `yaw`: forward = (sin yaw, 0, cos yaw).
Lateral offset d on track: positive = driver's left. HALF = half track width (4.5). One lap ~1379 m, clockwise, start line at x=-10 z=-62 heading +x.

## File ownership (edit ONLY your files; read anything)
- physics: js/race.js, js/physics.js, test/physics.mjs
- sound: js/audio.js, test/audio*
- track: js/world.js, js/track.js (keep the exports), test/world*
- coverage: js/director.js, js/hud.js, js/hud.css, test/coverage*
- lead: index.html, js/main.js, js/kart.js, js/post.js, js/fx.js
Assets: only track agent may add to a/ (site total must stay < 45 MB); tell lead if you need another file changed.

## Race API (js/race.js) - everyone relies on this
`new Race(seed, wet /*0..1*/)`, `race.step(dt)` (call with real frame dt; sub-steps internally at a fixed rate; deterministic for a seed), `race.karts` (14, stable order), `race.order` (sorted by position), `race.state` 'grid'|'race'|'flag'|'done', `race.clock` (s since creation; lights sequence during 'grid', 5 lights, out at about 6 s), `race.lightsOn` 0..5, `race.t` (race time), exports LAPS (8), DRIVERS, rng.
kart: {id, drv:{first,last,code,num,age,pace,craft,cons,brave}, dist (unwrapped progress), s (0..L), d, lap, pos, gap (s to leader), gapAhead, last, best, fin,
 x,y,z,yaw,pitch,roll (rendered chassis pose; y = ground height plus ride/bounce), v (speed m/s), slip (body slip angle), steer (front road wheel angle, + = left), throttle 0..1, brake 0..1, rpm (idle 3500 .. 15000), ax, ay (m/s2; ay + = left), leanX (driver body lean -1..1),
 wheels:[FL,FR,RL,RR] each {load 0..~2 (1=static), slide 0..1, lift (m off ground), ang (roll angle), kerb 0|1, grass 0|1},
 incident: null|'spin'|'off'|'wide'|'contact'}
race.events: array of {t,type:'start'|'overtake'|'contact'|'off'|'spin'|'lockup'|'fastest'|'lap'|'flag'|'finish',id,other,...}; append only; consumers keep their own read index.

## World API (js/world.js)
`buildWorld(A, scene)` -> W {h(x,z) ground height, trees[{x,z,s,k,near}], fence, stand[x0,z0,width,rows,y0], marshals, lights[5 meshes, set material.emissiveIntensity], grass([[x,z,radius]..],max), shade(sunVec)}; exports U (uniform nodes wet, sun, focus, wind, hazeCol, haze).

## Director API (js/director.js)
`new Director(camera, W)`; `.update(dt, race)` sets camera position/quaternion/fov/near/far; props: `.focus` (kart), `.mode` 'tv'|'chase'|'onboard'|'helmet'|'heli', `.setMode(m)`, `.follow(id|null)` (null = auto pick the story), `.focusDist` (m, for depth of field), `.cut` (true on frames where the view jumped), `.subject` Vector3, `.shotName`, `.hideHelmet` (true in helmet view).
## HUD API (js/hud.js)
`new HUD(root, cb)`; cb {mode(m), follow(id|null), weather('day'|'gold'|'rain'), quality('high'|'medium'|'low'), restart(), sound(bool), speed(x)}; `.update(dt, race, director)`; `.setLoading(0..1,text)`, `.ready()`. Loads css js/hud.css from index.html.
## Sound API (js/audio.js)
`new Sound()`; `.start()` (from a click; builds AudioContext), `.setOn(bool)`, `.update(dt, {race, director, camPos, camFwd, camUp, wet, W})`. Pure WebAudio, synthesised or offline-rendered at start; no audio files needed.

Testing: node for logic. For pictures use the preinstalled Playwright (`NODE_PATH=$(npm root -g) node x.cjs`, chromium.launch args for WebGPU: --enable-unsafe-webgpu --use-webgpu-adapter=swiftshader --enable-features=Vulkan --use-vulkan=swiftshader); software rendering is slow and 5 workers share 4 cores: render small (960x540), few frames. Serve with your own `python3 -m http.server` port and stop only processes you started. Scratch output goes in /home/user/game/test/<yourname>/.
Return at the end: what you built, how you checked it with real numbers, known weak points, any API notes. Under 250 words.

## Venues (js/venues/<theme>.js): what makes each circuit look like its own place
`js/tracks.js` names a theme per circuit; main.js loads that one module and only its files. `valley.js` is the model: copy it, keep what suits, change the rest. A missing or broken file shows the valley and a console warning. Shared by all and NOT yours: asphalt, kerbs, run-off, pit lane, stand, paddock, terraces, arches, boards, fence, marshals, people, cameras (world.js, sites.js, director.js).
`export default {`
- `id`, `odds:{day,gold,rain}` (sum 1: how likely each weather is here).
- `weather:{day,gold,rain}`: ALL three rows, each with ALL fields: `sky` (`<name>_sky.png` in a/, equirectangular RGBE as PNG, made with build/hdr2png.py from the .hdr and read by js/skyfile.js; no .hdr in the game, it can block people outside from opening the shared page), `u` (0..1, column of the sun in that picture), `el` (sun height, degrees), `I`, `c` (sun strength, colour), `exp` (exposure), `env` (sky light), `haze` [r,g,b], `hd` (haze density per metre), `wet` 0..1 (drives grip as well: 1 only for rain), `warm` [r,g,b] (grade in post.js), `fx` (light on dust and spray), `lamp` (0..1 electric light), `wind`. The keys stay day/gold/rain; for a night venue make them three evening moods.
- `textures:[[name,file,isColour,repeats]]`: ground set. Names used by world.js: gr_c, gr_n, gr2_c, grv_c, grv_n. Any further name turns up as `H.A[name]`. `models:[[name,file]]`: extra GLBs, same place. GLB and BIN files live in models/ and are published as JSON: run build/pack_models.py after a change; js/pack.js reads them under their old names.
- `species:{kind:{size,hue,leaf,crown,far?,height?}}`: tree kinds and their files (see valley.js). `far:true` = distant cards only (`_imp.webp` 4x2 views, `_impn.jpg` normals). `{}` is allowed when `near:null` and scatter plants nothing.
- `near:{isl,sml}|null`: which kinds the single trees near the track are (must be full sets). `clear:[[x0,x1,z0,z1]]`: far trees are dropped here (also `H.W.clear.push` in woods()).
- `brands` (optional, exactly 8 of [name, background, text], fictional; 2 and 5 also carry the arches), `look:{kerb[2],barrier[4],seats[2],roof,fascia[1],wall,tents[7],crowd[..]}`: any subset, the rest comes from the valley.
- `ground:{...}` any subset: `road,skyline,mow,rough,floor,earth,gravel[2],blades(0 = no grass),blade` and two TSL functions: `near(H,p)` colour within 200 m, `far(H,p,n2)` beyond (p = world x,z). Linear colours, albedo .02..0.6.
- `far(x,z,y)` (optional): height of the land beyond the circuit, for sea, dunes, cliffs. Must return y unchanged for |x|<=EXTENT.w/2+5 and |z|<=EXTENT.h/2+5 (EXTENT from sites.js; 180 x 130 m, Brisa 186 x 170) and wherever T.dist<60, or the ground tears.
- `woods(H)` returns density(x,z) 0..1 (also colours the ground dark under trees); `scatter(H)` plants distant trees with `H.put(kind,x,z,size,0,stretch)`; `landmarks(H)` builds everything beyond the fence; `update(H,dt,race,camera)` and `setWeather(H,name)` are optional. No allocation in update.
`}`
H, the kit: `THREE,A,R` (seeded random; use only this)`,rng,T,HALF,U,W,scene,site,EXTENT,V,P3,ss` always; from woods() on `h(x,z)` (exact ground)`,gy(x,z)` (land incl. your far())`,ell(x,z)` (100 = about the edge of the circuit)`,pad(x,z)` (1 in the paddock)`,nz(p,scale)` (tiling noise, TSL)`,shadeOf(p)` (static shadow, multiply ground colours by it)`,asphalt(p,big),matte(params,gloss,sun),std(params),geo(pos,idx,attrs),canvas(w,h,draw),add(geometry,material,castShadow,receiveShadow)`; in scatter() also `put,forest,placed`; in landmarks() `group(),flush(g,castShadow)` (merges everything pushed to g.B/g.S into two draws)`,box(g,w,h,d,x,y,z,colour,roughness,turn),strut(g,a,b,radius,sides,colour),cyl,bx,paintG(geometry,colour,roughness),house(g,x,z,w,d,height,turn,wall,roof),solid(x0,x1,z0,z1,h)` (cameras avoid it, it casts the static shadow)`,sign,face,lit` (lamp material, glows with U.lamp)`,hard,metal,mergeGeometries`.
Rules: nothing within 22 m of the centre line (T.dist) and nothing in x -95..95, z -122..-57 except by moving `clear`-type things behind z -122; no point or spot lights (use `H.lit`, emissive cards); moving things only by `positionNode` built from `positionLocal`/`time` (main.js corrects the motion vectors) or set `positionNode.moves=true` on what really moves; see-through materials need `transparent:true,depthWrite:false`; must work on WebGL2 (`?gl`), at most 8 vertex buffers a mesh.
Budget compared with Valdoro from the same camera: draws +15, triangles +15 %, new files under 18 MB a venue (three skies included), textures up to 2048, skies up to 2k. Files: prefix with the theme (`forest_gr_c.jpg`); licence CC0 or our own.
Checks: `bash test/world/check.sh <track>` (clearances and cameras, node, 20 s) and pictures with `TRACK=<track> bash test/world/go.sh <prefix> "<camera names>" ref.json`, day, gold and rain (`SKY=gold`). Track per theme: valley valdoro, forest karrvik, coast brisa, desert sorrel, evening akamori.
- Opening one circuit in the browser: `index.html?track=sorrel` (query string). With `#track=` the career sends the page on to the circuit of its own round (Valdoro at the start) and you look at the wrong place. `t.cjs` with `TRACK=<id>` uses the query; print `track.info.id` and `__g.world.venue.id` when in doubt.
- Optional extras in world.js (off unless a venue asks): `look.glow` (about .3: printed boards, banners, tents and gantry shine with U.lamp, for night venues), `wetGlow(H,p,pud)` returning light added to wet asphalt (see evening.js), `species.<kind>.keep:true` (far cards keep pale bluish texels such as birch bark; otherwise they are dimmed).

## Width, banking and crossings (track.js, surface.js; world, sites and director follow them)
- `HALF` differs per circuit (4 to 6.5). Never write a distance from the centre line as a plain number: use `HALF + metres beside the road`. The pit-wall side of the main straight is always at z=-66.5; its centre is `T.z0`.
- Road height is `T.yAt(i,d)` (or `T.pos(s,d,o).y`), not `T.Y[i]`: hairpins at Sorrel are banked. `surface.height(x,z)` / `W.h` already join the banked edge.
- `CROSS` (surface.js, null without a crossing): `loc(x,z)` gives u,v along and left of the lower road and p,e of the upper one; `low(u,v)`, `up(p,e)` go back; `yl(u)`, `yu(p)` road heights. `height()` is the lower road inside the cutting and the embankment outside it; anything standing on the deck has to use `T.pos`. `T.nearest`/`T.dist` know only the plan view.
- `WALLD` includes the walls of the underpass, the parapets and the tyres that lead to them (`LIMIT`). bridge.js builds what stands there.
- Optional in a venue: `textures` conc_c/conc_n (scanned concrete for the bridge), `look.wetSun` (0..1: how much of the sun's own mirror image wet ground shows; default 1).
- A ground shader may use 16 pictures in all and valley's is close to that: check in WebGPU that a new one still compiles.

## Faces (js/people.js)
`fit(P,g)` sets head width, jaw width and eye height by age and sex after the shapes are mixed; the numbers are Claude's choice. `KID`, `GROWN` are small shared shapes: keep them small, many shape changes at once make a face look fake. `tone` and `under` give skin colour and undertone. The palette is 13 columns wide (10 and 11 eye lids, 12 skin). Shaders on people use `modelViewMatrix`, because podiums are turned. Pictures: build/people/skin2.py, then skinao.py (shadow, fades out on the neck); hair: hair2.py; expressions: `EX` in head.py through expr_patch.py. Close-up bench: test/faces/run.sh `<out.jpg> <folder> <list.js> [cols]`; sizes: test/faces/measure.cjs.

## People (js/crowd.js)
`W.crowd.P(pose,x,y,z,facing,{near,crew:0-3,marshal:1,top,leg,cap})` adds a person before `build()`; world.js decides where they stand. Bodies `b_<pose>0-2` and heads `h_<head>0-2` are in a/people.glb, made by build/crowd.py. Prints, trousers and faces are painted once into one 2048 px picture. The baked meshes keep the attribute names `pc` and `an` (js/marshals.js looks for them). `build()` also adds whole figures `<pose>0/1` in the older form for js/ceremony.js. A venue sets shirt colours with `look.crowd` as before.

## Teams, trailers, gear and funding (2026-12-24, owner's request)
The owner: "build out the facilities so the trailers for the racing teams show up and detail the racing teams so we can see what the karting teams offer compared to the junior programs"; gear that changes when a driver joins a team or junior program compared with an independent paying out of pocket; how much teams fund each driver, why they picked the driver and what they see in the driver's future.
Owners: `js/teams.js` + `js/career.js` lead. `js/world.js` paddock block or a new `js/paddock.js`, `js/director.js` visit: paddock agent. `js/kart.js` art, `js/ceremony.js` outfits: gear agent. `js/report.js`, `js/hud.js`, `js/hud.css`: HUD agent. All values below may be missing (no career loaded): then things look as before.

**racer(e)** (driver object that reaches race.js, kart.js, hud, ceremony) gets `gear`:
`{level:0|1|2|3, col:[a,b,c], suit, team, badge, sponsor, wear}`. level 0 independent out of pocket, 1 independent with money (funded or racing family), 2 kart team, 3 factory driver; `badge` = null or `{name, short, a, b}` of the junior program (on top of level 2 or 3). `col` = kart and suit colours, hex; for level 0 and 1 they are the driver's own. `team` = team name. `sponsor` = up to two short names on the bodywork ([] for some level 0 drivers, then only number and name). `wear` 0 to 1 = how used the bodywork and suit look (level 0 about .6 to 1, 1 about .3, 2 about .15, 3 about .05). The helmet design stays the driver's own for life at every level (identity on TV); what changes on it is finish and what is printed: level 0 plain one colour with one stripe and the surname, level 1 own design, level 2 own design + team name, badge: own design + program band and short name.
`kartColours(d)` returns `d.gear.col` when there is one.

**career.paddock(sid)** -> setups for the league on screen, the most important first, those who race in session `sid` before the others: `[{id, kind:'program'|'factory'|'team'|'family', name, short, a, b, tier:1|2|3, crew, awning:'gazebo'|'double'|'race'|'hospitality', vehicle:'van'|'boxvan'|'trailer'|'artic', drivers:[{uid,last,num,here}]}]`. About 4 program and factory setups, 8 to 12 teams, the rest families.
**world**: `W.paddock.dress(list)` fits them to the fixed places (names, colours, numbers, vehicles) without rebuilding shaders, cheap enough to call before each session. `W.paddock.spot(id)` -> `{p:[x,y,z], t:[x,y,z], fov}` or null.
**director**: `dir.visit(spot|null)` shows a slow moving shot of that place, null goes back to the coverage. Works before the start, in a running race and with the game paused.

### career.js calls for the screen (js/teams.js, all ready; try `node test/lead/teams.mjs`)
- `teams(leagueKey='veltro')` -> cards, best first: `{id,kind:'p'|'f'|'t'|'i',name,short,a,b,tier 0-3,level,text,price (season price of a seat, 0 = none),adds (average the team puts in per driver),offer:[{key,label,text}] (same ten lines for every kind, so they can stand side by side),plus:[...] (junior programs only: simulator, fitness, school, future),drivers:[{uid,first,last,num,age,rank}],best,kit 0..1 (how well the karts are prepared; it is real, it goes into lap times)}`; programs also `pays 0..1, places, taken, looks:[stat labels], all:[drivers in every league with leagueName]`. The last card is the independents.
- `team(id, leagueKey)` one card; `setup(uid)` its id for a driver (matches `paddock()` ids; `i/<uid>` for a family).
- `funding(uid)` -> `{total,perRound,items:[{key,label,cost}],payers:[{who,kind:'program'|'maker'|'team'|'sponsor'|'family',amount,share}],helped,family,lean,text}` in euros for the season.
- `reasons(uid)` -> null for independents, else `{who,since,list:[{text,kind:'good'|'plain'}]}`: why this driver.
- `outlook(uid)` -> `{role,verdict,tone:'good'|'bad'|'plain',view,target,now,steps:[text],work:[text],risk,review}`: what they see ahead; targets are the real rules of the season reviews.

### Paddock (js/paddock.js, built from world.js; done 2026-12-24)
- Fixed places on every circuit, `PLACES`: 5 large (x -37..37, z -106), 13 for kart teams (z -106 and z -91), 12 for families (z -85.5, open side towards the teams). The large ones take programs and factories, then the best teams; families use places teams leave free. Whoever still has none gets `spot(id) = null` (so `canVisit` is false). A setup keeps its place as long as it is on the list.
- `W.paddock.dress(list)` queues the work: the picture first, then one block of places per frame (five blocks), then the static shade map once. Nothing happens for setups that did not change. `W.paddock.now(list)` does it all at once (tests). `W.paddock.ids()`, `W.paddock.stats()`.
- Without a list there are made-up teams (`MADE_UP`). Two chassis per driver from tier 2 up, so karts stay in the tents while the drivers race.
- The lanes PIT.in and PIT.out run through the paddock (z -86.9 west of x -28, z -89.9 behind the stand): keep them free.
- `crowd.squad(list, rnd)` in crowd.js dresses a small group again without new shaders.
- `dir.visit(spot|null)` returns true when the picture changed. Own shot kind `pad` ("Paddock", four moves in `PADS`): while the graphics introduce the grid, between pit lane pictures while the lane is closed, and in the round of pictures after the flag.

## Gearbox karts (KZ), in work in kz9/ (base rc9; merge into site/ with git merge-file)
A circuit belongs to one machine: `cls:'kz'` in tracks.js. physics.js then exports `KZ=true`, six `GEARS` (engine turns per axle turn), `BRK` (what a driver may count on); a `Body` has `gear` (0-5) and `shift` (>0 while the lever moves). race.js puts `k.gear` 1-6 (0 on junior karts) and drops `k.throttle` while shifting. main.js sets `globalThis.VKR_KZ` for audio.js. Tests: test/oster/{solo,race,snd}.mjs, test/oster/map.mjs.

## Families (js/families.js; done 2026-12-24)
- `season(o, r)` is a pure function of the career seed and the places so far: who asks, deals, rounds on used tyres (`lean`), rounds at home (`gone`), money left. Tune with `VALUE`, the wealth line and the odds in the search loop; measure with test/lead/fam.mjs `<seed> <seasons>`.
- Measured in five seasons: about 35% of independents have a sponsor, in the Veltro Junior Cup 63 to 81% of the top quarter and 22 to 37% of the bottom quarter; 19 to 38 rounds a season missed worldwide; 21 to 36 families stop at the end of a season.
- career.js: `family(uid, r)`, `absent(e, r)`; a report of a driver who stayed home has `absent:true, grade:null`. Rules start at the round stored in `S.fam.at`, so older saves keep their past.

## Menu (js/menu.js, js/menu.css; live since 2026-12-24)
- `Menu(hud,career,pad)` in a shadow root over the picture: pages lane (start page, js/lane.js), watch, drivers, prospects (tab "Scouts"), points, calendar, teams, news, agency (js/lane.js) and home (everything that waits, opened by "All N"). The category rail shows only on the pages in `RAIL`. `open(page,more)` turns home into lane, `close()`, `go(page,state)`, `pad(view,fn)` opens a detail page of js/report.js on top. While it covers the picture main.js stops drawing.
- `career.hold` is set by the HUD: a final does not close the round, `endWeekend()` does. Other leagues of a weekend are kept in `S.sx[round][league]`; `follow(key)` swaps them. `weekend(key)` lists the sessions.
- The kart awards (`hud.gala`) come only after round 10 and the KZ World Championship final; `S.ga` = season in which they were shown.
- Tests: test/lead/wkend.mjs, menu.cjs (all pages), padui.cjs (detail pages), flowA.cjs (watch a session of any league), flowB.cjs (end of season), flowC.cjs (clicks only), testday2.cjs; saves by mksave.mjs.

## Styles and paths (js/style.js; in work since 2026-12-25, copy car1/)
- `styleOf(d)` -> `{line,hands,rear}` in -1..1 plus `key,name,text,likes,hates`, from the driver's id, never stored. `PAYS` = worth of each habit per circuit (share of a lap, measured with test/lead/sty.mjs); `suits(d,track)` goes into computer-run results.
- `PATHS`, `nature(d,skills)` (first and second path that come naturally), `weights(path,skills)` (mean 1), `grow(s,v,path,skills,wt)`: the overall figure grows as before, only its spread changes.
- Save: `S.sp={at:[season,round],d:{uid:growth under the old rule},p:{uid:[[growth so far,path],...]},w:{uid:[path,round]}}`. `styled(r)` says whether a round already uses styles, so finished rounds are never recalculated differently. `path(uid)`, `setPath(uid,key)`, for cars `carPath(uid)`.
- Tests: test/lead/path.mjs (spread of growth), sp.mjs `<old save>` (nothing changes when an old save opens), steer.mjs (hands), cmpr.mjs (whole races against another copy).

## National cars (in work in car1/)
- `cls:'car'` in tracks.js; physics.js exports `CAR` and class `Car`; main.js sets `VKR_CAR`. carbrain.js replaces the kart driver's thinking, carday.js holds the weekend (`carSession('natG-Q'|'natG-R')`, `carDone`, `carResult`, state in `S.wc.ev`).
- audio.js mode 'car': turbo four-cylinder. director.js: `planCars()`.
- `k.x/k.z` is the rear axle also for cars.

## Pit stops (js/pitstop.js, mixed into Race for cars; in work)
- `k.call {why:'drive'|'stop'|'repair',part}` what the driver was told; `k.stop {why,part,phase:'in'|'work'|'go',p,t,len,box}` while `k.rail==='thru'`; `k.bay` garage number, two per team in the order of the entry list. Events: `call`, `pitin`, `pitstop`, `pitout`.
- `PIT.thru` (surface.js) is the lane straight through, `PIT.box(i)` a stop box, `PIT.hold` the penalty box. `rulings()` + `settle()` turn the stewards' decisions into what was served or added.
- Qualifying: `garages()`, `inGarage()`, `whereTo()` (pitstop.js); `k.rail==='push'` is a car being pushed back into its garage, `k.stage==='parked'` the end. After a race the first three stop below `PITS.podium`.
- `js/pitcrew.js`: `buildPitCrew({scene,world,karts})` -> `{update(dt,race,camera,focus),warm(on)}`, 28 people, four per repair, seven per tyre stop or garage.
- `js/pitbay.js`: the garages in qualifying. `phase(k,race)` names what happens to a car (in, lift, push, svc, stand, hold, go), `lift()` sets `karts.K[id].up` and `.tip`, `bayCrew().step` moves the seven people. The race only knows `k.pT` (since the car stood still), `k.svc` {t, change, corner, at} and `k.dropT`. `karts.spare` (Map id -> {nose:Matrix4, whole}) places a nose that is being carried.
- Podiums by class (main.js): kart, nat, reg use `Ceremony` (ceremony.js), pro uses `PodiumPro` (podium2pro.js), GP Challenger `Podium2` (podium2.js with podium2kit, podium2show, podium2crowd; switched on by class `cha`, `VKR_PODIUM==='cha'` or `#podium-challenger`). Car trophies: podium2cups.js.
- Never use `Float16BufferAttribute` for a vertex attribute: WebGPU reads it as whole numbers (the town came out pink).
- crowd.js: 38 m groups with five levels; three or more groups in a 120 m block share one mesh from 170 m plus the block's radius. pitroad.js spectators: two postures from 130 m.
- `figures(id)` in career.js takes corners and height of car circuits from `turns` and `climb` in CIRCUIT.
- `js/ceremony.js` puts the stage on the permanent podium when the circuit is `cls:'car'`. `world.dressGarages(list)` paints 14 garages.
- Tests: test/cars/pit.mjs `<seed> [force]`, test/cars/quali.mjs `<seed> [race]`, pictures with test/cars/look.cjs.

## Printed uniforms and loud helmets
- js/livery.js: `suitArt(c,x,y,size,driver,crew,seated)` prints one square sheet (front, back, arms, legs); `suitUV()` finds the place on it from the rest position. `suitNo(d)` = `gear.design` or a hash of the team name, `DESIGNS` = 12. Level 0 prints nothing. `seated` turns the words on the legs.
- js/kart.js draws it from the `logo` sheet (384 px a driver, 256 on phones), js/ceremony.js from a 4 x 4 atlas (`print`, `hr.w` = place; `o.team={gear}` gives crews the calm print).
- js/specials.js `LOUD`: ten painters with three designs each, entries in `STUDIOS` (js/helmets.js). `art.half` keeps a motif on its side of the crown, ops `many`, `dots`, `fog`, `sh`. `designOf` picks among studios with `min` at least standing - 1 (- 2 from standing 6).
- Test pictures: test/suits_pics.cjs.

## Helmets and gala (in work in car1/)
- js/helmets.js draws (designOf, offers, paint, portrait), js/helmetmap.js is the unfolded shell, js/paintshop.js is mixed into Career: helm(uid), helmets(uid), setHelm(uid,key); saved as S.hl[uid]=[key,season,round]. Test: test/lead/paint.mjs, page: test/cars/hats.cjs.
- js/galaday.js: gala(career) gives {season,acts:[{act,title,top:[{uid,name,driver,team,nation,age,points,wins,mine}],text,...}]} between the last race and the new season, null otherwise. The last act has last:true. Test: test/lead/galaday.mjs.
- National weekend: hud.showrace('nat<group>-Q|R','auerwald'), result in career.carResult(group), podium by hud.step()/show(). Test: test/cars/flow.cjs.

## Spare karts
- `js/spares.js`: `spareOf(c,e)` says what a team has (own kart per driver, one shared, none), `karts(o)` decides faults before each session from the seed, `tell(name,k)` writes the line. `career.js` applies them from `S.sk` = [season, round] on; `meeting().karts(id)` lists who changed karts, `rows` ends with DNS rows. Tests: `test/lead/spares.mjs`, `test/lead/spsave.mjs`.

## Starts (js/race.js)
- `ROLL` (junior karts): `race.rolling`, state 'grid' is the formation lap from 430 m before the line (`form8`, `rollUp`), about 35 to 45 s; `race.out` is set when the pole kart passes `goAt`. `skipRoll()` steps to the last bends, called by the button on the grid sheet. `CORR0` length of the corridors, `YELLOW` 25 m, `LAMPS` 4 (cars 5).
- How hard drivers fight: constants X1 to X8 at the top of race.js. Measure with `test/starts/start.mjs <dir> <seed> <n>` (VKR_TRACK), which prints touches, passes, lead changes and the share of karts side by side at the start, in the first lap and later.

## Cameras in and around a car (25 December)
- A car's x, y, z is the road under its REAR AXLE. `EYE` in js/director.js is measured from there; the driver's eye is `seat.eye` of the model (0, .785, 1.40).
- `nat.display({gear,v,rpm,lap,pos,time,last})` (js/natcar.js) draws the wheel display; js/kart.js calls it for the car whose driver we look through. One picture for all cars.
- The visor edge is an element in js/main.js, shown while `dir.hideHelmet` is on, cars only.
- `indoors(k)` in js/director.js: a car in its garage is filmed with the shot kind `bay` from the pit lane, because chase and helicopter have no view there.

## Loading
main.js writes `vkr.load` = [circuit, step, heap MB, seconds, tries] while loading and removes it 8 s after the start. Two tries without success: next visit opens Valdoro. A Race without entries has 34 karts or 28 cars (28 garages). Checks: test/load/nosession.mjs, test/load/fallback.cjs. Never give one material meshes whose vertex attributes differ in number format (float and half float): WebGPU draws the second one with wrong colours.

## Tyres, single-seater day, whereabouts (26 December)
- js/formup.js: formation lap of cars (not `live`, off with opt `form:false`). `race.lap0` 1 waiting, 2 under way, 3 back on the grid, 0 over; `race.l0` clock at which the lights begin (count lights from `clock-l0`); state stays 'grid', distance starts one lap lower. `race.burnouts=false` switches the burnout off, `race.skipping=true` runs the lap off in main.js. Car.pedal=1 opens the clutch. Tests: test/cars/form.mjs, burn.mjs, formpic.cjs.
- Menu.lid(p): the helmet on a driver card, painted by helmets.js portrait().
- js/tyres.js: `k.ty` per car {w wear, S surface heat, C core heat, sh rain shift}; `grip(T,w,sh)`. Cars only.
- js/seatday.js (rules, runs in node), js/seatpage.js (menu page 'seat'), js/newcar.js (what a karter lacks in a car, telemetry `k.tel`). State `S.sd`, old days `S.sh`. Sessions `sd-A` to `sd-D`. Checks: test/cars/seat.mjs, seatui.cjs.
- js/whereabouts.js knows where each driver is: `who.update/mark/free/kart/guests/finish/stow`. `teams.paddock(c,key,uids,sid)` lists teams and spare karts. js/kzpaddock.js, kzpen.js, kzart.js, kzfolk.js draw the KZ2/KZ paddock: `dress/stand/spot/views/join/settle`. Checks: test/kzpad.
- `badge` of a driver's gear always has colours a and b.

## Serra Alta (js/venues/serra.js, serra_town.js, serra_land.js)
- `serra_land.js`: `sierra(x,z)` is the height of the ground inside the box of the circuit (track.js uses it as `land0`). `out(x,z)` in serra.js is the distance outside that box; there `far()` turns it into the measured Dolomites (`dem`, `a/serra_dem.bin`) over 560 m. Beyond stands `a/serra_hills.bin`. Both come from build/serra_hills.py, which has to run again when the box or the turn changes; its hole must stay smaller than `hillsOut`.
- serra_town.js: `LANES` (also drawn by the land shader), `KEEP` (places without woods), `serraVillage(H,{den,dem,out})`, `H.lift(dt)` moves the cabins, called by the venue's `update(H,dt)`.
- The credit line for the heights in the settings panel (hud.js) is a licence condition. Do not remove it.

## Marshal on a scooter (js/scooter.js, scooter3d.js)
- Logic on the race clock in `k.rec.ride` {st:'wait'|'call'|'come'|'board'|'go'|'done'|'off'}, no random numbers. Uses the service road 26.9 to 28.6 m from the centre line, `BRIDGES` in surface.js.
- Tests: test/cars/scooter.mjs `<track> <seed>`, pictures scooterpic.cjs, scenery in the way: scooterway.js.

## Factory team days (js/factoryday.js, factorytalk.js, factorypage.js)
- State `S.fy`, made when first needed. Sessions `fk-…`, handled by carday.js. Caps in `factoryKarts` and `factoryCars`. Tests: test/cars/factory.mjs, factorysave.mjs, factoryui.cjs.

## Drawing less (js/chop.js)
- `chop(scene,names,{size,min,pad})` cuts big still meshes into squares of ground so that those behind the camera are skipped; natcar.js lists only cars in the picture (`cars.all=true` switches that off).

## Page start (26 December)
- index.html draws `.first` inside #hud, waits for two frames, adds the fonts and hud.css, then imports js/main.js. HUD replaces the content of #hud. Do not put render-blocking stylesheets back into the head: the page then stays grey in claude.ai until all code has run.

## Qualifying against the clock (js/pitwall.js, 26 December)
- National cars only (CAR, live, no seat day; off with `wall:false`). `SECONDS` is the length. `race.qs` is a `Parts` object: a list of `{seconds, drop}` with `part`, `end`, `last`, `left(t)`, `close(order,t)`, `result(order)`. Default `NATIONAL`; `format.parts` takes another list (`GRANDPRIX` = 18/15/12 min, six out twice).
- `k.wall = {phase:'garage'|'out'|'prep'|'push'|'cool'|'in', run, tries, plan, next, eta, slot, wq, craft, smart, missed, log}`. `k.stage`/`k.rail` keep their meaning; a push lap is `stage 'fly'`. `race.pit.left` and `race.pit.green` are the clock and the light. `race.state` is `'flag'` from 0 until the last counting lap is done, then `'done'`.
- Events: `radio {id, other, code, text, from:'wall'|'driver'}`, `fly` (push lap begins), `part {n, out}`, `flag`, `finish`; `lap`, `lapDeleted`, `fastest`, `sector` as before (only push laps count).
- `k.lapB` is in metres, not laps. A car in the garage gets its repairs in `qPark`.
- Career: `d.qx` (0 to 30 sessions, absent in old saves) gives `drv.qx` 0..1; `career.carCraft(id)` gives a sentence or null. `QLAPS` stays for everything else.
- Tests in test/cars: wall.mjs `<dir> <track> <seeds> [wet]` (numbers), wallsame.mjs (nothing else changed), wallparts.mjs (knockout), wallsave.mjs (old save), wallpic.cjs (pictures).

## After the race (js/afterrace.js, js/afterfolk.js, 26 December)
- `AfterRace(env)` is pure and deterministic: `begin(race,{podium})`, `plan(ms)` each frame until true, `go()`, `update(dt)`; `finish()` jumps to the end, `stop()` ends it. `kart(id,t)` and `man(m,t)` give place and activity. It never writes to the race.
- `buildAfter({scene,world,karts})` draws it. `aft.view` is a stand-in race with the karts where the timetable has them; karts, fx and sound get it while `aft.on`. `aft.work(uid)` is the line about the work. `home()` in main.js starts it when `race.state==='done'`, not for National timed sessions (`race.live`). `restart` calls `aft.stop()`.
- `who.hold` stops Whereabouts from sending people home meanwhile; `dir.scene=aft` lets the director film it (`afterwards`, `sceneOf`, `vantage`).
- hud.js: `cb.scene()` is null without a scene, -1 before it starts, then its time. `showing()` holds back the result for 13 s; class `tents` hides map and driver card.
- Paddocks offer `slot(uid)`, `used(n)`, `folk()`, `busy()`; `world.stood` lists standing spectators. New objects or people in the paddock lanes have to appear in `world.solids`, `folk()` or `world.stood`, or helpers walk through them.
- Tests in test/cars: after.mjs `<track> <seed> <laps>` (DIR=), afterflow.cjs `<track> <out>` (what is on screen when), afterpic.cjs (pictures).

## Profiles of drivers in cars (js/carsheet.js, 26 December)
- `sheet(c,id)` is pure: abilities (`carRacer`), place of each ability in the class, scouts' words (`carTalk` in scouttalk.js), karting years (`kartLine` in carday.js). `grid(c,class,group)` keeps a whole field until the career changes; above National cars speed is shifted so that the class averages about 78.
- `carPool(c,class)` lists a class for the scouting board: `grade` 1 to 10, `want` (a program other than the own one rates them highly), `fresh` (first season here); kept until the round changes. `page` draws it with `m.board`, `compare` the shortlist. `m.star` holds kart and car drivers in one list; a kart driver who moves up keeps the star under the car id.
- `page(menu,M,paint)` draws Scouts when a car category is chosen; `menu.see(id)` opens it for any driver in cars.
- Tests in test/cars: sheet.mjs `<save>`, sheetpic.cjs `<dir> <save> <out>`.

## Menu beside the race (26 December)
- `menu.side` true while a session runs and the window is at least 760 px wide; `menu.width` in pixels. `hud.covered` stays false then, so main.js keeps drawing and moves the picture left with `camera.setViewOffset`. `strip()` fills the line on top.
- menu.css uses container queries on `.box` (name `menu`), not media queries, because the menu can be narrower than the window.
- Test: test/cars/side.cjs `<dir> <track> <out>`.

## Kingsmere (js/venues/kingsmere*.js, a/kings_*)
- Level ground from track.js for theme kingsmere. Optional hooks for a venue: `GR.hard`, `GR.tuft`, `GR.bare` (carworld.js), `look.trim`, `look.words` (pit road, garages, paddock), `near:'wide'` (crowd.js).
- Build scripts: build/kings_sky.py, kings_tex.py, kings_tree.py. Weekend test: test/cars/flowk.cjs.

## Volume
`hud.volume` 0..1 (localStorage `vkr.vol`), `setVolume(v)`, callback `volume(v)`; `Sound.setVolume(v)` drives the last gain with v squared. Zero means sound off, and turning it on again then starts at 0.3 or more. Test: test/cars/vol.cjs.

## Trust, confidence and signing (js/bond.js)
Called by days.js (`a` = Agency). Every change of `m.mo`/`m.tr` goes through `ag.move(uid,'mo'|'tr',v,text,id)`, which keeps the reason in `m.why`. Signing on screen: `ag.negotiate(uid)`, `ag.asking` (line and options), `ag.reply(i)`, `ag.walk()`; state in `S.ag.neg`. `ag.sign(uid)` still signs at once (tests). Talk options carry `t`, the kind of answer; `judge` turns it into effects. `S.rep` is the name of the agency. Tests: test/bond/sim.mjs (balance), saves.mjs (old saves), ui.cjs (pictures).

## What happens next (js/ahead.js)
- `truth(c,e)` collects the facts of a kart driver; `outlookWords` writes the outlook used by `teams.outlook`; `programNext`, `programOwn` and `teamNext` are used by js/scouting.js, `outside` by js/scoutui.js for drivers under 12 or over 17, `carNext(c,id,d,table,card,placeOf)` by js/carsheet.js.
- Texts must be chosen by fixed hashes, never by chance at the moment of drawing. Every line needs a fact of that driver; look for repeats over all leagues when adding one.

## Classes of single-seaters (js/carclass.js, 26 December)
- `CK` ('nat', 'reg', 'pro') and `CS` (all numbers of that class) are fixed for one page load: `?class=`, localStorage `vkr.class` (written by `travel(id,class)` in main.js) or `globalThis.VKR_CLASS` in tests. physics, tyres, carbrain, formup, pit crew, fx, director and audio read `CS`; nothing about a class may be written elsewhere.
- Series keys: `nat0..2`, `reg0`, `reg1`, `pro0`; inside carday.js a series is a number (National) or a key like 'reg0', split with `kg(g)`. `isCar(key)`, `classOf(key)`.
- js/carpush.js: `ZONES`, flap (`b.drs`, `k.drs`) and button (`b.boost`, `k.pushes`), events 'flap' and 'boost'. js/tyres.js: `CMP`, `compoundFor(place)`, `TODAY`.
- Models: a/regcar0..2.glb, a/procar0..2.glb with a/regcar_sheet.webp, a/procar_sheet.webp, painted by js/reglivery.js and js/prolivery.js, loaded by `loadNatCar({name,sheet,paint})`. Build folders regcar/ and procar/ (NOTES.md in each).
- Tests in test/cars2: lap.mjs `<track> <class>`, run1.mjs `<class> [drs]`, one.mjs, ff.mjs `<track> <class> <seed> <laps> [wet]`, wt3.mjs `<class>` (a season with a watched race), uipro.cjs (menu and race screen).

## Sakurano (js/venues/sakurano*.js, a/saku_*, a/sakp_*)
- City, canal and track: test/saku_city/NOTES.md. Festival in the paddock: test/saku_party/NOTES.md. New optional hooks: `V.barrier`, `V.wetGlow`, `V.tar`, `V.strew`, `V.sink`, `V.stands`, species with `own:true`.

## Castelnuovo (js/venues/castel*.js, a/castel_*)
- Calendars: only GP Challenger and Grand Prix, every season (`formPlace`, `natPlace`, `since` in js/authority.js; test/cars/exclusive.mjs).
- castel_land.js: heights (`vigne`, town hill `hill`, `berm` = level bank behind the rail of the banking). castel_fields.js: `parcel(x,z)`, a pattern of fields that repeats every PX by PZ metres; `worked` says where crops may stand; `maps` turns both into pictures for the ground shader. The rows of vines (`vines` in castel.js) and the stripes in the shader use the same lines (parcel angle, ROW metres apart).
- castel_site.js: steps and grandstand on the crest. castel_town.js: town, castle, farms; exports `LANES`, `laneD`, `KEEP`.
- A long banked curve: `banking:{from,to,rise,ramp}` in js/tracks.js (corner numbers, height per metre, metres of transition). track.js raises the outer edge (`current.bankAt`: first and last NODE, not metres), surface.js puts the barrier on the upper edge (`RIM[side][node]`, null elsewhere), carbrain.js treats the curve like a straight (`BK`). The baked paint, kerbs and tyre walls leave it out.
- `H.seats` (js/pitroad.js): push `[x,y,z,ry]` in `landmarks` to seat more spectators. `V.strew` may read `attribute('vb').x` = metres along the lap and `attribute('va').y` = width of the hard strip.
- A venue may set `slab(H,p)` (colour, roughness and brass of the paddock floor, returns `{col,rough,brass}`), `guests(H,K,S)` (people of its own paddock, called at the end of js/chapaddock.js) and `palace:true` (leaves out the common hospitality house). Example: js/venues/qasr_paddock.js.

## Teams of the cars
- `wc.crewOf(d)` (js/authority.js) gives drivers of nat, reg, pro and cha their team and stores it as `d.tm=[season, class+group, team]`, team = index in `CREWS` (js/carcrews.js; never change the order). `d.h` entries of these classes carry the team as fourth element, `W.champ[].c` the champion teams. `wc.crewTable(key,g)`: championship of the teams.
- js/carteams.js: `crews`, `reports`, `names`, `gone`, `titles` (no DOM), `crewTeam` draws the page, `menu.crew(id)` opens it. Test: test/lead/crews.mjs `<save.json>`.
- `H.tcol` is a table of 28 colours (two per garage) in js/carworld.js. In the hard material a colour `[-(1+n), brightness, 0]` means team colour n; never multiply such a colour. `W.dressGarages(list)` fills it, `H.trucksOf(list)` repaints trucks, awnings and parked cars.
- Visits: `hud.visit('car/'+uid)`; `W.teamViews(bay)`, `W.teamSpot(bay,view)` in js/pitroad.js; places of the trucks in `H.trucks` (js/paddocklife.js).

## Since rc47
- js/blocked.js (mixed into Race): `qHeld` while a slow car is ahead of a pushing one, `qTouch` on contact, `qReport` at the end or abort of a lap, `blocks()` = the stewards' list, `gridAfter()` = grid with penalties as fixed places. Event `claim`. js/pitwall.js `SECONDS` is 900 for reg and pro, 720 for nat; all temperature thresholds are relative to `LOW` of the class.
- js/stepday.js (career), js/steppage.js (menu page `test`): session keys `tr-<day>-<run>`, `tp-<day>-<run>` and `tg-g-<run>` (Grand Prix rookie test, kind `rook`; the verdict is kept as `d.rk` for one season). `LAPK` sets the level of the worked-out laps; check with test/cars2/testday.mjs.
- js/physics.js: `hv` (height of the body) is relative to the road plane, its limits follow `gh` (ground under each wheel). Never clamp it to the road alone: beside a wall the ground is up to a metre lower. Check with test/cars2/float.mjs.
- Car `push` acts only with weight on the wheels and turns only while rolling. `free(k)` picks first gear or reverse, `k.dig` counts the seconds, above 26 the car retires with reason `stuck`.
- js/calm.js: static scenery is marked calm after loading and skipped by the renderer's change check (`__calm`, patched lib/three.webgpu.js). Something that starts to change its material later must be left out of it. js/join.js merges static pieces, js/shared.js holds uniforms used by many materials. `&nocalm`, `&nojoin` switch them off for comparison.

## GP Challenger (class `cha`; live since 2026-12-27)
- `carclass.js` CHA: `burn` kg of fuel per km, `room`, `close`, `passBrake`, `fuelBrake`, `slips` (how careful the drivers are, read by carbrain.js), `brkCap`, `trail` (what the planned speeds in physics.js `profile` may ask of the brakes). Classes without these values drive as before.
- Sessions `cha0-Q`, `cha0-S`, `cha0-R`. `carday.js`: `KM2`, `LIMIT2`; a format carries `limit` (seconds) and `stops`. race.js ends a race on the clock with event `timeup`.
- Calendar: `CHA`, `chaPlace`, `carPlace(seed,key,group,round,season)` in js/authority.js; use carPlace for every car class. Names 12 to 15 of `PLACES` are not drawn yet.
- `chapaddock.js`: `placeX(i)`, `PITCH`, `FRONT`; built by js/paddocklife.js for class cha only. The cars in it are drawn by `H.park(camera, race)` when `W.looking`, before and after a race, or when a car has retired. `H.trucks[i]` may carry a ninth value, the field of view of the visit.
- `tyrestop.js` pit wall and stop, `pittyres.js` crew and wheels, `tyres.js` `PAIR`, `STINT` per circuit.
- `chalivery.js` paints the sheet; the same numbers as `CH` and `ch()` in chacar/build/body.py. Model: `python3 chacar/build/build.py <0|1|2> 32 -b`, then `chacar/test/check.py` (must say ALL GOOD), copy a/chacar*.glb to the game.
- Tests: `node test/cars2/stops.mjs <dir> <track> <wet> <seed> <laps>` (a whole feature race: stops, retirements with reasons).
- `gpconcept.js`: `PARTS`, `HOUSE`, `choose(seed,season,previous)`, `model(c)` for `spec.concept` of the Grand Prix car, `fxOf(c)`, `fit(circuit)`. Kept in the save as `W.gc={s,t}`; read with `gpCar(team)` of authority.js. `S.cq=[season,round]`: from when Qasr Marin counts in a season already under way.
- `physics.js` `hold(E)`: side of the road on long straights, cars only. carbrain.js: the limits `EDGE-.1` and `HALF-1.35` for braking apply when `qw` (qualifying) is set.
- Grand Prix (`CK==='gp'`): `GPT` in surface.js holds the sizes of the garages, `PIT.bayX(i)` the place of a car, `PIT.bays` is 20. gpgarage.js `build(H,Q)` sets `H.gpSee(camera)`, `H.gpSlot(garage)` (garage to team) and `W.gpSlots(list)`; gphouse.js `houses`, gppaddock.js `gpPaddock`. `roomShine()` is null in every other class.
- `k.b.el` is the battery (energy.js `fresh`), moved by physics.js, decided by `manage`. `race.qs.list` holds the knockout parts, `k.wall.cut` the part a car went out in, event `part` {n,out}.
- carbrain.js `same`: a car ahead that drives at the usual speed for its place does not slow the follower beyond 1.25 s.

## Rain and spray (31 December 2026)
- `buildFX(scene)`: `update(dt,race,cam,fwd,wet,still)`, `light` (colour of the weather), `thin` (0 to 1, quality), `ground=(x,z)=>y`, `mist` (0 to 1, spray around the camera). Two pools share one store: 0 mist, 1 drops, 2 everything else.
- A module that asks for the car class while it loads must use `track.info.cls` or js/carclass.js, not `globalThis.VKR_CAR`: that is set later by main.js.

## Safety car, outside passes, mistakes by age (28 December 2026)
- Going home (31 December): phase 'in' drives at .73 of race speed and more while `S.front` is held at .56, so a gap opens. In the lane the place across is `homeLat(l)` / `outLat(l)`, and `S.dl` turns the nose with it. It parks at `PL` = 93 m before the lane's end, `LAT` 6.7 m to the garage side, clear of the lane.
- `race.sc` (null without one): `phase` 'wait'|'out'|'in'|'free'|'go', `x,z,y,h` and the previous `px,pz,py`, `v`, `lamp`, `lane`. `race.scAsk=1` calls one, `race.scOff=1` forbids them (tests). Events: safety, safetyon, safetyin, safetyoff, restart.
- `buildSafetyCar(scene,karts)` gives `{root,update(dt,race)}`; without `race.sc` the car stands at `SCPARK()`, the pit exit.
- `k.ext` is true while a driver attacks round the outside; `k.zO` is the wish to do so in this corner.
- style.js: `slipsOf(age,rung)`, `rungOfKey(league key)`, `HARSH[rung or car class]`.
- The game may hold 512 files; it has 512. `python3 build/join.py <js dir> <target> <source>` puts a small module into the file that uses it (not for `export let` or default exports).
- Red Mesa: `redmesa_land.js` makes the land from `points` and `heights` in tracks.js and holds the plan (WASH, PAN, RIVER, RED, CAMPS, PARK, cRoad); `mesa_site.js` holds rock (`rocks`, `strata`) and everything people built; `mesa.js` ground, plants, weather.
- a/safecar_bin.json: six counts, two wheel positions, then body, front wheel, rear wheel (places, directions, colour + shade, surface, triangles). Surface w is the light: 0 none, 1 and 2 amber sides, 3 green, 4 head and tail.
- `race.solo` (evaluation days of karts): start gaps `lap*1.04/n`.

### Invitations (js/bond.js) and the heart of a driver (js/families.js)
`S.ag.iv[uid]={s,r written before round,to last round,win 1 for next season,L:[{k:'p',p}|{k:'t',i,n,tier,lg}],no:[declined],yes}`; `S.ag.nv[uid]` who was turned down this season. career.js creates them (`teamLetters` rounds 3, 7, `review(true)` round 5, `winterLetters` after round 10), `joinNow` applies a yes in mid season, `review(false)` one for next season. `S.tc[uid]=[team,tier,league,from season]` keeps a chosen kart team. `overdue` lets the family decide. Screens use `ag.letters(uid)`, `accept`, `decline`, `toEval`.
`c.heart(uid)` -> `{hero,team,track,habit,hobby,kin}`; `c.about(uid)` -> lines for a screen. Nothing of it is saved.

### Sponsors of the agency (js/bond.js)
Since 29 December 2026 sponsor money never reaches `S.ag.money`. `S.ag.fl[uid]={s,q[10]}` holds the euros paid per round (written at the signature, kept after a release, so past rounds can be written again); `helpOf` feeds it into `families.js season` (`o.help`), `setsOf` gives the extra tyre sets (`+.08` kit each in `days.js live`), `m.fu` is the family's fund, `ag.bill(uid,k)` -> `{fam,fund,you}`.
Contracts: `deal(a,uid,quiet)` brings `m.ct={k,key,who,b,v,s,r,n,ys,h}` up to date (daily, at settle, at the new season); `income` pays prize and contract share; `m.inc={s,p,c}`; `ag.purse(uid)` is the view for the menu. Rates in `RATE`, values in `TEAMV`, `CARV`.
Other agencies: `agencyOf(a,id)` (follows from the driver, or `S.ag.riv` after leaving you), `ag.agencies()` the ranked list, texts in `HOUSE`. Test: test/bond/purse.mjs <car dir> <seed> <seasons>.
`S.ag.m[uid].sp=[{f firm,pay,s season,r signed before round (0-based),to last round,got,one}]`. The round of the signature is paid at once, `instalment` pays later rounds in `settle`. `backed` = agency or family sponsor, used by the promise and the "money" meter. `fx.sp={f,pay,n,one}` in an answer signs one. `m.deal` is gone (`mend` converts old saves once, flag `S.ag.sm`).
### Cars in the championship tables
`carsOn` in js/report.js (view leagues, rung cars); league keys are class key + group (`nat0`, `gp0`, `end1`).

## The agency's place (js/house.js, js/lane.js, js/agencyhouse.js; 29 December 2026)
- State `career.ag.S.hs = {z: size 0 to 4, st: assistants, by: {driver: assistant}, low: rounds below zero, h: history, save}`. Absent means the tent, so older saves go on. All sums are in `SIZE` and `HIRE` of house.js. `ag.max` = room and time together (`FIRST` 3 drivers of your own, `cap` of every driver manager on top).
- `HO.round` settles rent and salaries after every round. Two rounds below zero: an assistant leaves; with none left the place is sold for half and the agency moves one size down.
- `NEED`: the size a driver wants to see before talking (kart team 1, junior, National, Regional 2, GP Prospect and GP Challenger 3, Grand Prix 4). `SIZE.up` = points of the first talk.
- `ag.plots()` tells what stands in the paddock; `world.agency` (agencyhouse.js, only where paddocklife.js sets `H.agencyGround`) builds it as at most nine meshes. `hud.visit('agency')` goes there, views `me` and `rest`.
- Backing (1 January 2027, js/bond.js): `m.bk=[{s,r,v: paid, g: brought back}]`, prices `STAKE`, `MORE` = .04 on `rate` for `YEARS` = 3 seasons each, `stake(a,uid)` for the page, `back(a,uid)` pays. While `backNow`: .12 on the kit in days.js `live` and training every round. Test test/agency/backing.mjs.
- Reputation (`S.rep`, 1 January 2027, js/bond.js): `standing(a)` = `{base, P:[[key,name,points]], to}`, what the name is worth today; `nameDay(a)` moves `S.rep` 5 % of the way there once per round for the whole agency, never per driver. Events go through `fame(a,v,why)`, which shrinks them for a good name and a big stable and logs them in `S.rl` (last 8). Never set `S.rep` directly.
- Pictures: a/lane.jpg (places in `LANE` are per cent of it), a/agency.jpg (five sizes below each other, made by test/agency/build.mjs and shot.cjs).
- Staff (31 December 2026): `HIRE` is indexed by saves, only append. Kinds: m, s, t, c, p, h (performance coach), e (race engineer); `fx(entry)` = how much more their days bring (`boost`). `m.dir` = key of `DIR`, set by `setDir`, which plans the days left again but keeps days the player chose (`m.ow`). `person()` = why a managed driver still needs the player. `decisions(a)` is the list for home and round report, `meet(a,uid)` plans a meeting. `S.wk` counts the days of the running round, `S.rr` is the finished report.
- `ag.quick(f)`: runs f with a memory of `e(uid)`. Use it for anything that asks for all drivers often; car drivers are built anew at every call otherwise. Never change drivers inside.
- Tests: test/agency/seasons.mjs (money over many seasons), broke.mjs and below.mjs (no money), old.mjs (older saves), ui.cjs (pages), place.cjs (the paddock).
- **Goals (js/house.js, 1 January 2027).** State `S.go` = `{g:{steps done},off,m:[[first,season,round,who]],s,t:[{k,x,lv,ok,r}],n:{counters of the season},rk:{driver:[place,of]},last,sw,nw}`. `FIRSTS` the twenty firsts, `KIND` the targets (`may` when one makes sense, `end` when it counts on the last day only, `now` the progress), `GIVE` the reputation per level, `STEPS` the guide. `afterRound` is called in days.js `settle`, `newSeason` in `newYear`, `check` after signing and growing, `count(a,'kept')` in bond.js. Every level always gets a target: without a fitting one `pick` falls back to a kept promise, a podium or a win. Pages in js/lane.js (`guideBox`, `guideLine`, `goalsBox`, `goalsPage`). Tests: test/agency/goals.mjs, guide.cjs (clicks through the guide).

## Family money and ambience (1 January 2027)
- `season()` in js/families.js: `st` is the first round with the new rules (`S.fam.st`, set once per career so that driven rounds stay as they were). `BLOWS` are setbacks. `stop` = round after which the season is over, `single` = money for single rounds only, log keys `blow`, `single`, `stop`, `back`. Own drivers stay at home later than others and never stop in the middle of a season.
- What the agency pays itself: `S.ow[uid]={s,q,f}` in js/bond.js (`agencyPaid`, `agencyAll`, `agencyDrives`, `roundDue`, `payRound`). It counts in `helpOf` and as payer kind `agency` in `funding()` (js/teams.js). Cleared by `clean()` when the season is over.
- js/audio.js: birds only with `live` and frames running; `slp` fades the ambience behind menus; `crowd(1)` claps with single `hands`.
- Test: `DIR=car1 node test/agency/family.mjs <seed> <seasons>`.

## Valmont Park

`js/venues/valmont.js`, place 15, record letter `t`, theme `valmont` (road heights like `coolara`). 5.83 km, 21 corners, +2 m to -30 m at the hairpin. GP Challenger and Grand Prix. Invented land, no map data.

- The plan is pure functions: `CAN` canal, `BAS` basin, `PAL` palace, `MAZE`, `TEMPLE`, `ORA`; the gardens have their own axis (`gT` along, `gS` across, `gP` back), walls at `WALLS`, levels `LEV`, pools `POOLS`, avenues `AV`. `gravD` is metres to the gravel, `wood` how close trees stand, `lie` the height beyond 46 m from the road. `IN` (inside the lap) is a raster made once at load.
- `cut` leaves the land mesh out under canal and basin; the quays must be at least 7 m wide to hide the edge of the hole. `ground.bare` keeps the grass blades off gravel, quays and walls.
- `places` builds palace, orangery, temple, quays, bridge, walls and stairs with the pens of `serraVillage`. In `ring` a flat face looks up only when it runs from the outer to the inner radius.
- `ROWS` are trees in rows (third value 1: limes clipped square, always built); the rest beyond 118 m and 700 m are billboards. `LIFT` is the light that shines through leaves, set per weather.
- `jets` and `water stairs` are transparent and lively; `H.fly` moves the balloons.
- `venues/arena_land.js` now lives in `venues/volcano_land.js` (512 files). Views off the road: `test/cars2/viewabs.cjs` takes absolute heights.

## Coolara Ridge

`js/venues/coolara.js`, place 10, record letter `l`, theme `coolara` (ground handled like `ceniza`). 5.43 km, 18 corners, clockwise, +6.5 m on the ridge to -35 m at the creek. Invented land, no map data.

- `lie(x,z,y,d)` is the height of everything beyond 46 m from the road: inside the lap it follows the road's own surface, south of it a creek valley (`base`), sandstone ledges where noise asks for them, far ridges from 1,300 m. `CREEK`, `LANES`, `POND`, `HOME`, `PUMP`, `SHED` are the plan; `wood(x,z,d)` says how close trees stand and drives the ground colour, the billboards and the built trees alike.
- `maps` packs lanes, creek, trees and billabong into one texture (3 m per pixel; nothing finer than that can be drawn from it).
- `gums`: gum trees within 124 m of the road are built (leader, limbs, twigs, leaf cards, three levels of detail); further out `species` billboards. In a species entry `lum` is the brightness that counts as full light: a LARGER value makes the tree DARKER; `hue` multiplies and may be above 1.
- `tube(P,n,o)` is the shared builder for trunks, logs, wires, kangaroos and the wind pump; points are `[x,y,z,radius,flat,colour]`.
- `iron(H)` paints the corrugated iron for the roof pen of `serraVillage`; `H.pump` turns the wheel; `H.birds` moves the cockatoos; `scarps` are the walls 3 to 5 km away.
- In `test/cars2/viewpics.cjs` the y of a view counts from the ground.

## Isla Ceniza (js/venues/ceniza.js, dun_land.js; 1 January 2027)
- dun_land.js draws two coasts: the headland of Dunmarrow and, with `ISLE` (theme `ceniza`), the closed island `ROUND`; sea level -26 there, -118 at Dunmarrow. Sea, cliffs, far land, birds and mirrors come from dun.js; a venue may hand over its own rock as `H.cliffMat`.
- `lie` is the height beyond the verge: inside the ring (`inRing`) the crater down to -17, outside lava, `CONES`, salt pans, cliffs. Nothing may fall below the sea inside the island, or the water shows through.
- `vineyard`, `lava`, `cinder`, `laneD` decide what grows and stands where; the ground shader reads them from one map. Vines, stones, rocks and palms are flocks (sakurano_kit.js) with coarse far versions.
- The ground pictures of the volcano kart track are reused as one stack (`G`).

## Dunmarrow Head (js/venues/dun.js, dun_land.js)
- `dun_land.js`: pure plan. `coastD(x,z)` metres to the edge (+ land, - sea), `EDGE` the edge as points with outward normals, `STACKS`, `FIELDS` (fields and walls, cut from rectangles), `LANES`, `lie` the height. The road uses `cave` of monte_land.js.
- `V.cut(x,z)` (carworld.js): the near land mesh leaves out cells with a corner beyond the edge; `cliffs(H)` lays a strip of turf over the last 30 m and draws the rock from beds (`BEDS`) with gullies and buttresses.
- `maps(H)`: the fields as pictures (colour, roughness; metres to lane, edge, wall), read by the land shader. One country far away is a second mesh with cells snapped to the edge (`farLand`).
- `weather.roll` (main.js, skyfile.js): turns a sky picture round the upright axis, so that the sun stands over the sea; `ROLL` turns the sharp band the same way.
- The sea is the lake shader of vernier.js with foam at the rock, no Copernicus data here: the coast is invented.

## Montefiore (js/venues/monte.js, monte_land.js, a/monte_geo_bin.json)
- `monte_land.js`: pure heights. `cave(x,z)` the land of the road, `field(x,z)` how far the mountain stands above the road and where marble was cut (table OFF), `outside` the mountain without its terraces.
- `terraces(H)` in monte.js makes all steps on a 2 m grid (`top`, `id`): rows of blocks, 7 m each, spread so that the last one meets the mountain; holes closed; clearings of stands (H.keep) squared off. `CUT.at(x,z)` height of a step or -999, `CUT.sink` lowers the land mesh below. `groundAt(x,z)` is the real height with steps.
- `stoneMat` needs the attribute `q` (metres above foot, below edge, chance, 1 = top). No uv on the terraces, so no `normalMap` there.
- `V.sinkN`: the land mesh takes its normals from the lowered heights (carworld.js). Other circuits keep the old way.
- castel_land.js and castel_town.js serve both Castelnuovo and Montefiore (`MO`); Castelnuovo's order of random numbers must not change. serra.js serves Serra Alta, Lac Vernier (`LAKE`) and Montefiore (`APU`).
- build/monte_hills.py bakes sun shadows for the two suns and leaves out hills no eye can see: add eyes there when a hole shows in the mountains.

## Lac Vernier (js/venues/vernier.js, vernier_land.js, a/vernier_geo_bin.json)
- Ground, woods and mountains use the shaders of serra.js (`LAKE`); heights of the land and of the Bernese Alps are Copernicus GLO-30 (build/vernier_hills.py), the credit line in the settings covers them.
- `T.deck` (track.js): the upper road of the viaduct, `T.LEVEL[i]=1` on it. surface.js closes the barriers in (`DECKW`), director.js keeps cameras out of the bridge, race.js never parks a car on it.
- `KP` = clearings at the stands: neither trees nor vines grow there. A venue that builds on serra.js must empty `H.keep` first.
- `V.view` sets the far end of the camera (`camera.userData.far`); director.js and ceremony.js keep to it.

## Season history (js/resume.js)
`Career.resume(id)` gives {rows, here, total, rookie, cls, line} for kart and car drivers, newest season first. `sinceLine(c,id)` and `seasons(c,id,most)` are the page parts (class rsl, rsm in menu.css and hud.css). Written at the turn of the year by `keepYear` before anybody changes seats; `dropYears` forgets drivers who left. A team is an index in the league's list, -1 the family, a string a factory team. Invented seasons with number 1 or higher (drivers who arrive later) name races abroad without a result. Test: test/resume/look.mjs <dir> <seed> <seasons>, old.mjs, ui.cjs.

## Out of the tow (js/carbrain.js, `mvr.swing`)
On a straight (`calm`), closing at more than 0.7 m/s with 1.1 s to the brakes (`nb`), a driver pulls out also when the pass may not come off. The move ends at `nb<v*.3` when not alongside; until then it gets less than half the late braking of a planned pass. Check with test/cars2/tow.mjs <dir> <class> <track> <seed> <laps> (counts only straights) and towhit.mjs (who touched whom). `globalThis.TOWLOG` is for these tests only.

## Rivals in cars (js/resume.js, installFeuds)
`S.wc.rl['a|b']=[heat, respect, peak, races, [season, series], history]`; series is class plus group ('nat0') or a kart league. `carFeuds(r)` runs in Authority.round after the places are set; `carPairs(race)` gives `ev.pr` of a watched race; `moveFeuds(left)` at the turn of the year; `feudBook()` builds the book for old saves. `relationships(uid)` and `relations(ids)` cover karts and cars. At most 1,100 pairs, about 90 KB. Page part `rivals(c,id,go,most,past)`, classes rvl/rv/rvb. Short class names such as `cut`, `h` and `hot` are taken in hud.css or menu.css: use a prefix. Tests: test/resume/feud.mjs, feudrace.mjs, feudui.cjs.

## Reports on drivers in cars (js/carsheet.js)
`teamReport(c,id)` gives `{views:[{who,role,level,tone,text,plan,kind:'jun'|'eng'}],work,good,weak}`, `teamViews(c,id,most,brief)` the page part (classes trp, tr1, trh, trt, trs), `TITLE(d)` its heading. Program limits repeat authority.js: change both. hud.js must import career.js before carsheet.js, otherwise the import circle breaks the start of the game.

Invitations accepted during a running weekend: `S.tc[uid]=[name, tier, league, season, round it begins, old team]`, applied by `changeOver()` after the round (js/career.js). Test: test/bond/midweek.mjs.
Contract view: `ag.purse(uid)` = `{next:{who,kind,v,n,mine,win}|null, ct, h:[{s,r,v,why,who,was}], ...}`; `m.nc` holds agreed terms until they begin, `m.oh` the history while there is no contract. Test: test/bond/ctshow.mjs.

Abilities of agency drivers in cars: `ag.S.m[uid].st` must hold a number for every ability. Never copy `entry(uid).driver.stats` of a car driver (a Proxy without keys); use `c.carBase(uid)`. `ag.whole()` repairs saves. Test: test/bond/focus.mjs.

Names: `FAM.nameFor(book,seed,uid,nation,age,old)` (js/families.js) names every new driver; the draw loop in `makeDriver` stays because ages and abilities follow it. `S.nm` = {uid:[first,last]} names that are kept; its absence means an old career, which `rename()` converts once. Names are never edited in the save by hand: karts are named again on every load, cars are stored in `S.wc.d`. After changing build/names/lists.txt names of running careers would change, so only do that with a new flag.
Training: every gain must be recorded with `learnt(m,ms,kind,ability,points)`. Offers: `c.offersOn(uid)` = {list:[{k:'p'|'f'|'t',name,ch,...}],miss:[text]}.

## Meetings (js/meet.js; 31 December 2026)
- `days.js` collects the facts (`about(uid,day)`), `meet.js` chooses the subject and writes the scene, `bond.js` `judge` weighs the answer. Levels: `kart`, `low` (National, Regional, GP Prospect, Aurora), `cha`, `gp`, `ser` (`levelOf`). A subject in `T`: `k` key, `lv` levels, `ev` how pressing an event is, `on(X)` when, `t` titles, `l` lines, `o(X)` answers: `a` safe, `g` a gamble with chance `p`, `pr` a promise. New subjects only need an entry there. No kart words in subjects of car levels.
- Rules: every meeting has at least one answer without a gamble that costs this driver no trust (`SAFE` fills in when needed). Trust falls only for a clear dislike (taste below -.45), a lost gamble or a bad fact. The same kind of answer again works less well (`AGAIN` in bond.js), it never costs anything by itself. Under an answer stands what is known: chance, liked or disliked, used often. One line (`clue`) hints at what suits the driver today.
- Memory in the save: `m.talks` the last 24 subjects, `m.us` marks of the last 150 texts, `m.ta` what each kind of team was asked for ([round, granted, place then]), `m.tq` the last ask.
- Team meetings (`table`): kart team, junior program (`jun`, also for juniors in cars below Grand Prix), car team, Grand Prix team. An ask that was granted comes back after four rounds, a refused one when the place is clearly better or after six.
- Tests: test/bond/meet.mjs (repeats, safe answers, kart words, holes in texts), meetdump.mjs (reads like the page), sim.mjs (trust over seasons).
## Race radio (js/pitwall.js `RaceTalk`)
- Only for cars, only for the driver on screen, and only what the race shows. It reads `race.events` and the order and changes nothing, so results stay the same. `RT[code]={Y,G,d}`: Y junior classes, G Grand Prix, GP Challenger mixes both, `d` the driver speaks. `PRI` is the order of importance, `at`/`gap` the pause before the same thing is said again. hud.js `engTalk` shows it. Tests: test/cars2/radio.mjs (whole race in text), radioui.cjs (on the page).

## Opening laps of cars (js/carbrain.js, 31 December 2026)
- `open` in js/carclass.js per class: `late,spin,bog,stall` chances, `sd` spread of launches, `plan` how wide they spread, `err` mistakes on lap one, `loop` spins, `gap` distance in the pack. `getaways()` runs once in the constructor for races with a standing start (not live sessions, not rolling); it has its own random generator.
- On a car: `k.go` (null, 'spin', 'bog', 'stall'), `k.goF` launch factor, `k.dead` 1 standing stalled, 2 going again, `k.t1` the plan (null after the first corner). `race.t1s`, `t1side`: where the first corner is. `k.lt` is the list of lap times: do not reuse the name. Event `stall`.
- `squeeze(k,h)`: 0 nothing in the way, 1/-1 moves sideways, 2 waits.

## Looking around in the paddock (js/whereabouts.js `Look`, js/main.js `sights`, js/hud.js; 31 December 2026)
- `sights()` returns `[{id,v,n,s,x,y,z,side,a,u,t,who}]`: `u` marks a person, `side` 1 only behind the garages, -1 only in the pit lane. It is asked every 1.5 s while a visit is on.
- `world.agency` exists in every world. `agencyHouse({...,room})` with `room {x,z,ry,cam}` keeps one plot for the player, up to size 3 (kart paddocks). In car worlds a paddock sets `H.agencyGround=true` when the ground at x 97 to 165, z -117 to -152 is free.
- `paddock.who()` returns `[pose,x,y,z]` of the people standing there (kart paddocks).

## Walking (end of js/ceremony.js, source build/gait; 31 December 2026)
- Change build/gait/*.js, then `python3 build/gait.py <js dir>`; never edit the packed block. `natural(a)` runs in `Crew.add` and sets `a.nat(b,h)`, asked by `Actor.update` when `a.free` is empty. It returns pelvis, trunk, feet, toes, `kn` (which way the knees point) and `arm(q,shoulder)` with a weight `w`, or null.
- It steps back when `crouch` or `bow` is above .05, during a hop, sitting, and within .6 m of a step higher than 3.5 cm. A jump of more than 1.2 m or a pause of .3 s starts it afresh. About 0.1 ms per person and picture.

## Small screens (js/screens.js, js/race.js `putDown`/`takeUp`, js/hud.js, js/main.js; 31 December 2026)
- Off by default: the owner prefers one race at a time. Settings > Races (`setMulti` in js/hud.js, localStorage `vkr.multi`) shows the button and allows V; without it `Wall.on` stays false and no other race runs.
- `Wall` holds up to `N_SCREENS` feeds of the same round; `Feed` is a race worked out lap by lap with `simulate(...,{start})` and shown by its clock. Its result is filed with `career.screenRan`, `screenKart` or `screenCar`, once.
- A click calls `Wall.swap(f)`: the race in 3D is put down (`race.putDown()`) and becomes a feed, the feed is handed over (`handOver()`) through localStorage `vkr.take` and taken up in `Race.takeUp`. Until `take()` has run, `Wall.going` stops `tidy` and `save`, otherwise the race just left is lost during the page change.
- `Wall.tidy` does nothing before `hud.started`: until then the main race is not known.
- Handed over: `{t,order:[{uid,grid,prog,C,at,out,fin,n}]}`, C = crossing times of the line. Qualifying, practice and test days can not be on a small screen; from such a session the race on the big screen is not kept as a feed.
- `shape(career,id)` turns the drawn outline so that it begins at the line (x = -10); test/screens/swap.cjs prints how far it is off.
- Kept: `vkr.screens` {on,pick,week,F}. Keys: V on and off, 6 to 9 swap.
- Tests: test/screens/logic.mjs, swap.cjs; test/cars2/resume.mjs, resumeq.mjs.

## Champions of the car series (js/authority.js `titles`, `best3`, js/report.js `awards`, js/menu.js `champs`)
- `c.wc.titles(season)` gives the first three of every car series, Grand Prix first. From now on they are kept with points in `champ[].p` when a season turns. For older seasons they come out of the drivers' own records (`d.h`), without points; a second or third who has stopped is missing.
- `ladies()` in js/career.js repairs old careers on loading: drivers of the Aurora Series who got a man's first name on 31 December get a woman's name, surname kept.
- Tests: test/champions/titles.mjs <save> <dir>, women.mjs <save>.

## Driver movements (js/driver.js `mind`, `carry`, `react`, `PARTY`, `Strips`; js/carseat.js `arms`; 31 December 2026)
- `mind()` picks small movements, only on straights, on the grid or after the flag: never in a corner. `react()` starts the ones after the flag; the list per class is `PARTY`.
- **Cars:** `carry()` sets for each arm `to` (wrist in body space), `roll`, `bend`, `el` (where the elbow should be) and finger poses. Keep the elbow in front of the chest and the wrist inside the halo ring (|x| below .15, y up to about .94), otherwise the sleeve goes through the cockpit side. Check with `node test/hands/clear.cjs <dir> <class> <track>` and `python3 test/hands/clear.py <class>`; about -3 cm for the hand is the normal wheel position.
- **Karts:** the same names in `Rig.pose`; `RISE` is how far the driver gets up, more puts the thighs through the steering wheel.
- `Strips` are four shared meshes, no new pictures or files.
- **Who celebrates how much:** race.js sets `k.cel` (place, or 1 for pole in qualifying) and `k.celN` (how often: winner all lap, pole twice, second and third twice, big climbers once) at the line; `arm()` sets length and pause. `PARTY` is for the winner only.
- director.js story `winner`: cuts to the rear facing camera (`high` for cars, so the halo does not hide the hands). test/hands/winner.cjs lists gestures per place and the TV pictures after the flag.
- test/hands/count.cjs runs a race and counts the movements; `bad` must be 0.

## Hands (js/driver.js `CarRig`, js/ceremony.js `close`/`SD`, js/pitcrew.js, js/pittyres.js; 31 December 2026)
- Idea from the same MIT repository as the walking (contact rigging: put the palm on the surface, then measure the gap). Our own code.
- **Steering wheel of the cars.** `python3 build/people/cargrip.py [preview.png]` closes the kart gloves joint by joint round the handle from natcar/build/mech.py `build_wheel` and writes `scenes[0].extras.skel.car` into models/driver_kz.glb. Run it again, then `build/pack_models.py driver_kz.glb`, when the handle changes. A car rig has 45 bones (15 body, 15 per hand); karts keep 15 and the old gloves. The forefinger pulls the paddle for .24 s at a gear change.
- **People.** 52 bones (`NB` in js/ceremony.js, `NH` in build/people/body2.py): 50 and 51 sit in the left and right shoulder and turn half as far as the arm, so the cloth does not fold in on itself; whoever writes bones must write them too. 36 to 49 and the old hand bones are fingers (`FB` in js/ceremony.js and build/people/body2.py must agree). An arm target may carry `fit`, a distance function in body space made with `SD.tube/drum/box/any`. `close()` moves the palm to the surface and bends each finger until it touches. It runs about every .16 s and only for people near the camera (`hi`).
- **Trophies and cups** make their surface from their mesh: `thing(o,q,p,k)`.
- **Tyre stops.** `hold2` right hand on the pistol grip, left hand on the top handle; `wheel` a palm on each side of the tread; `bar` the jack handle. The gun sinks to the ground and comes up again (`m.gunUp`, `m.gunLow`). If the gun or jack model changes, change the measures in these functions too.
- Look at it with test/hands: car.cjs (wheel), cup.js (podium), stop.cjs (tyre stop, wheel 0 to 3 or jack j1/j-1).

## Passing on a straight (cars)
`k.mvr.swing` is the run out of the tow. `sides(k,A,Z,v)` orders the two sides: the inside of the next bend counts for something, but where the car ahead will be in a second and a half counts more. While `out_` holds (the step sideways will be done before the gap is) the follower does not lift. If the lane closes, `k.side` flips, at most twice per attempt (`k.mvr.sw`). Check with test/cars2/duel.mjs and tow.mjs.

## Damage
- `k.dmg` in js/race.js, for cars and karts: nose, left, right, rear, steer, axle, chain (0 to 1), noseOff (1 hanging, 2 off), side. By wheel (front left, front right, rear left, rear right): susp (0 to 1), lost (1 hanging, 2 off). Cars only: cone, rw (rear wing 1, 2), punc, leak, shred, limp. Karts only: pod [left, right] and tail (rear bumper), 1 hanging, 2 off.
- `hurt` (karts) and `hurtCar` decide what a hit breaks, `panel` (karts), `wingOff`, `puncture` (cars), `broken` (karts) and `wreckage` (cars) at retirement. `fix` turns it into grip, drag, power and rolling resistance.
- A car with `limp` above .3 gives way and is passed like a slow car (js/carbrain.js, `lame`). Repairs: js/pitstop.js, parts nose, wing, wheel, tyre.
- What is drawn: classes Wrecks (cars) and KartWrecks (karts) in js/kart.js. Pieces fly, bounce off walls and lie on the road; at most 14 (cars). Paint scratches and flat tyres of cars are in js/natcar.js, `sparks` in js/fx.js.
- Tests: test/cars2/dmg.mjs, limp.mjs; test/damage/krace.mjs, cost.cjs; pictures shot.cjs (cars), kshot.cjs (karts).

## Pieces on the track
- `race.debris` (js/race.js): one entry for every part that came off: {id, kart, key, x, z, s, d, t0, T, n, w, big, wheel, st}; st is `fly` (still sliding), `lie`, `held`, `home` (behind the barrier) or `gone`. `k.deb` maps the key of a part to its entry. `litter(dt)` (from `score`) reads the damage, creates entries (`shed`, where they end up: `put`), lets cars run over them (`over`: the piece slides on, a small chance of a puncture) and sends marshals.
- `dodge(me,v,want)` shifts a driver's line round a piece ahead; called by both driver brains.
- class `Litter` in js/race.js, up to two at a time (`race.jobs`): work `wait`, `come`, `ready`, `dash`, `pick`, `back`, `home`, `drop`, `done`. crew[0] waves the flag, crew[1] fetches. He steps on to the road only when `clearFor` says nobody can arrive in time (cars are taken at full speed for the circuit). The yellow zone stands while a piece on the road is being fetched. A big piece where everybody drives, with no gap for 45 s, asks for the safety car.
- The drawn piece (Wrecks/KartWrecks `move` in js/kart.js) follows its entry; while it is held, js/marshals.js `litterOf` puts it into the marshal's hands and lays it down behind the barrier. A car mended in the pits takes its old part off the road, because the part is drawn by that car.
- TV: `fetched` in js/director.js shows a marshal running out, at most every 45 s.
- Tests: test/damage/litter.mjs (races: fetched, closest car to a marshal on the road), lshot.cjs (a picture of each moment), dirshot.cjs (does the TV picture show it).


## Necks and hair (1 January 2027)
- build/people/body2.py: `ease` raises the muscle from neck to shoulder, `arms` spreads the arm weights, `collar` follows the cloth and leans forward with the neck. Run it with an output path, copy to models/people_body.glb, then build/pack_models.py; the picture `_n.webp` goes with it.
- js/people.js `make`: the neck leans like the collar (`c_`) and the nape rises in one sweep. `this.bare` keeps the old neck for the gala (gowns).
- build/people/hairpic.py makes a/human_hair.webp: strands of equal strength, no painted highlights.

## People close to the camera
`cast({scene,W,h,walkers,n})` in js/marshals.js replaces the nearest baked figures of js/crowd.js (`W.crowd.folk`) with `Crew` bodies on every circuit. main.js calls `update(dt,camera,warm,{max,near,hi})`: 6 within 12.5 m in a race, 16 within 17 m on a visit, none during ceremonies. Figures of a squad carry `p.lod`; only those whose group hangs in the scene take part. `roomShine()` lights them inside Grand Prix garages.

## Pit garages (2 January 2027)
- `js/gpgarage.js` (gp) and `js/teamgarage.js` (`SET` 'club' for nat/reg, 'pro' for pro/cha) build the rooms. `W.gpDrivers(L)` paints the driver boards (`L[garage]=[left,right]`, Grand Prix only), `W.clubNames(list)` the signs of the other classes.
- `js/roomshine.js`: `loadRoom(set)` reads `a/garage_<set>_bin.json`, `seat()` gives a geometry its place on the light map, `roomLight()` the light. "garage light does not fit" in the console means the rooms changed: export with test/garage/export.js, then build/garage/bake.py and pack.py.
- `H.shade` is the shade on the floor: `people(feet)` once, `men(W.pitMen)` and `cars(race)` every picture. The positions are in a small float texture.
- Rain is hidden in the box of the garages (js/fx.js, `dry`).
- Test with real teams: test/live_page.cjs, then `restartTest` with `career.carSession('gp0-Q')`.

## Grand Prix passing (2 January 2027)
- Only the class with these fields in js/carclass.js behaves this way (GPX): `tow` slipstream, `gap` speed per point of `raw`, `sure` metres still missing at the brakes, `calm` seconds before hitting back (times the square of the swaps, up to 30), `late` seconds before the brakes, `juice` joules needed, `doubt` metres of caution.
- `lane` (own lane in an attack): 2 = Grand Prix rule (absolute place beside the leader), 1 = National to GP Challenger (relative to the racing line, side change only with room), `lb` looks ahead on the Castelnuovo bank. Measure the lower classes with `test/cars2/lowpass.mjs <dir> <nat|reg|pro|cha> <track> <seed> <laps>`.
- `raw` on a race entry (js/carday.js): ability before it is cut at 99. Missing `raw` counts as the field's average.
- Measure with `test/cars2/gppass.mjs <track> 0 <seed> <dir> [laps]`: full race with the career's field. `makeField` drivers are kart level, never judge Grand Prix racing with them.

## Live commentary (2 January 2027)
- js/commentary.js is MADE: edit build/voice/commentary.src.js and build/voice/book.txt, then `build/voice/draft.sh <dir>` (lines only, for tests) or phrases.mjs, render.py, names.py, make.py (with sound: a/voice.mp3 and the clip table).
- `Director` (one per `Sound`, `snd.com`) reads `race.events` and the gaps, gives every moment a score and a time it stays worth saying, and speaks the best one. Score 86 and more may interrupt. It is silent in qualifying, tests, first days, at more than 1.5 times speed and when `race.announce===false`.
- book.txt: `@key [hot]`, one line per row, `{a!}` shouted name, `{a,}` name inside a sentence (the end of a sentence is found by itself), `>>` second commentator. Rows with car words are left out for karts. A statement about a driver must be true: `factsOf` and `betweenOf` read the career (`resume`, `history`, `R`, `wc.S.rl`).
- Sockets: `WRITERS[key]()` needs `has(key)` and `compose(key,names,options)`; `VOICES[key](sound)` needs `ready`, `play(lines)` (length in seconds, 0 if it cannot) and `stop()`. Setting: Commentary, saved as `vkr.voice` (recorded, browser, off).
- a/voice.mp3: 24 kbit mono, no bit reservoir, every clip a whole number of 72-byte frames; order: phrases of the book, then every surname in three tones (shouted, inside a sentence, end of a sentence). A new surname in js/families.js or js/career.js needs a new recording; until then lines with that name are not spoken.
- Test: `test/cars2/talk.mjs <dir> <class> <track> <seed> <laps>` prints a whole race (SEASONS, ROUNDS, WET in the environment).

## Team politics (2 January 2027)
- Everything is in js/grandprix.js below "team politics" (the game may hold 512 files, so it has no file of its own). State `wc.S.pol={s,t,b,n}`: t per team "gp0/3" [number one, since round, orders this season, equal treatment promised, round of the last order], b per driver [trust 0-100, warnings, round, team], n the list for the pages (180 at most).
- `politics(w,r)` after every round; `simOrders` changes places of a race nobody watched; `wallPlan` goes into the session as `pol`; `Wall2` gives the orders in a watched race (events `order`, `orderback`, `gaveway`); `seenRace` writes them into the day (`od`) and `seenOrders` into the career.
- A car with `k.give=<id>` lets that car past on the straights, one with `k.stay=<id>` does not attack it (js/carbrain.js). A race without `pol` must stay identical: compare the print of `node orders.mjs <dir> 3 5 off`.
- `ORDERS` is how much a class uses them. Tests: test/cars2/politics.mjs, orders.mjs, polui.cjs.

## Nothing in a race may take long in one picture
- Work that lasts more than about 3 ms is a generator with `yield`s and gets a budget per picture. Faces: `Faces.work(g,ms)` returns true when ready; `Crew.heads_(n,ms)` with ms works within the budget, without ms it finishes at once (loading screen, ceremonies with `finish(ms)`).
- `#meter-<track>` names the slow part of each stop: `[karts 86 render 3]` is the time per part (`globalThis.__raw`), then the slowest passes, data sent, memory.
