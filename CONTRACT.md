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
- `weather:{day,gold,rain}`: ALL three rows, each with ALL fields: `sky` (.hdr in a/, equirectangular), `u` (0..1, column of the sun in that picture), `el` (sun height, degrees), `I`, `c` (sun strength, colour), `exp` (exposure), `env` (sky light), `haze` [r,g,b], `hd` (haze density per metre), `wet` 0..1 (drives grip as well: 1 only for rain), `warm` [r,g,b] (grade in post.js), `fx` (light on dust and spray), `lamp` (0..1 electric light), `wind`. The keys stay day/gold/rain; for a night venue make them three evening moods.
- `textures:[[name,file,isColour,repeats]]`: ground set. Names used by world.js: gr_c, gr_n, gr2_c, grv_c, grv_n. Any further name turns up as `H.A[name]`. `models:[[name,file]]`: extra GLBs, same place.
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

## People (js/crowd.js)
`W.crowd.P(pose,x,y,z,facing,{near,crew:0-3,marshal:1,top,leg,cap})` adds a person before `build()`; world.js decides where they stand. Bodies `b_<pose>0-2` and heads `h_<head>0-2` are in a/people.glb, made by build/crowd.py. Prints, trousers and faces are painted once into one 2048 px picture. The baked meshes keep the attribute names `pc` and `an` (js/marshals.js looks for them). `build()` also adds whole figures `<pose>0/1` in the older form for js/ceremony.js. A venue sets shirt colours with `look.crowd` as before.
