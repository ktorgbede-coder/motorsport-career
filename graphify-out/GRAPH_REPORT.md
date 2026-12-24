# Graph Report - motorsport-career  (2026-12-23)

## Corpus Check
- Corpus is ~48,759 words - fits in a single context window. You may not need a graph.

## Summary
- 1593 nodes · 3414 edges · 107 communities (69 shown, 38 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 69 edges (avg confidence: 0.85)
- Token cost: 78,442 input · 0 output

## Community Hubs (Navigation)
- Race HUD
- Career Data and Circuits
- Career Season Flow
- TV Director
- Python Asset Tools
- Driver Bodies and Karts
- Race Core and Physics Tests
- World Builder
- Kart Physics
- Career Tests
- Paddock Screens
- Old World Snapshot
- Coast Venue
- Track Geometry
- Driver Evaluation
- App Entry and Circuits
- HUD Browser Tests
- Ceremony Direction
- Season Rollover
- Sound Pack Test
- Ceremony Set Dressing
- Driver Decisions
- Test File Access
- Desert Venue
- World Test Page
- Playwright Checks
- Podium Actors
- Race Rules and Damage
- Track Surface and Pits
- Coverage Metrics
- Director Camera Maths
- Ceremony Tests
- Layout Design Tools
- Module Contract
- Stewards and Overview
- Sound Playback
- Sound Bank Test
- Driver Relationships
- Ceremony Props
- Trophies and Panels
- Page Loop and Effects
- Sound Soak Test
- Flyover Bridge
- Package Manifest
- Sound Synthesis
- Forest Venue
- World Screenshot Tests
- Ceremony Crew
- Kart Body Dynamics
- Ceremony Sound Test
- Driver Stats Test
- Post Processing
- Animation Springs
- Start Test
- Realism Bar
- Close Racing Test
- serve.py
- makeDSP()
- statrun.mjs
- T
- physics/pit.mjs
- render.sh script
- fields.mjs
- Venue checks: clearances, cameras, day/g
- cal.cjs
- coverage/cer.cjs
- news.cjs
- r4.cjs
- sound/dmg.mjs
- bench.js
- quality()
- Sound
- HUD
- hit.mjs
- awd.cjs
- trav.cjs
- ql.mjs
- when.mjs
- zonestat.mjs
- run.cjs
- stage.cjs
- home.cjs
- sheet.cjs
- full.cjs
- slide.mjs
- tr.mjs
- why.mjs
- site/package.json
- pst.sh
- sheet.sh
- st.sh
- both.sh
- ev/run.sh
- runc.sh
- fo/run.sh
- run3.sh

## God Nodes (most connected - your core abstractions)
1. `Career` - 98 edges
2. `HUD` - 77 edges
3. `Race` - 63 edges
4. `Ceremony` - 45 edges
5. `Director` - 44 edges
6. `cls()` - 31 edges
7. `track` - 27 edges
8. `buildWorld()` - 26 edges
9. `three` - 24 edges
10. `v3()` - 24 edges

## Surprising Connections (you probably didn't know these)
- `Comparison sheet: six venue frames beside six Valdoro frames in day, gold and rain` --semantically_similar_to--> `Venue checks: clearances, cameras, day/gold/rain pictures`  [INFERRED] [semantically similar]
  test/REALISM.md → CONTRACT.md
- `Venue file budget of 18 MB; draw and triangle budgets unchanged` --conceptually_related_to--> `Venue draw, triangle and file budget (new files under 9 MB)`  [AMBIGUOUS]
  test/REALISM.md → CONTRACT.md
- `watch()` --calls--> `simulate()`  [EXTRACTED]
  test/coverage/career.mjs → site/js/career.js
- `P` --calls--> `profile()`  [EXTRACTED]
  test/physics/zones.mjs → site/js/physics.js
- `run()` --calls--> `makeField()`  [EXTRACTED]
  test/physics.mjs → site/js/race.js

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Venue acceptance: budgets, checks and realism bar** — contract_venue_budget, contract_venue_checks, test_realism_realism_bar, test_realism_comparison_sheet [INFERRED 0.85]
- **Modules consuming the Race API** — contract_race_api, contract_director_api, contract_hud_api, contract_sound_api [INFERRED 0.85]

## Communities (107 total, 38 thin omitted)

### Community 0 - "Race HUD"
Cohesion: 0.06
Nodes (34): attr(), BARS, cap1(), cl(), cls(), css(), el(), fact() (+26 more)

### Community 1 - "Career Data and Circuits"
Cohesion: 0.04
Nodes (54): asks(), BAD, both_(), character(), CODE, cps(), crossing(), DID (+46 more)

### Community 2 - "Career Season Flow"
Cohesion: 0.09
Nodes (3): artOf(), Career, heatPoints()

### Community 3 - "TV Director"
Cohesion: 0.16
Nodes (10): cl(), Director, inLane(), ix(), mod(), num(), path(), sm() (+2 more)

### Community 4 - "Python Asset Tools"
Cohesion: 0.08
Nodes (3): harm(), bands(), band()

### Community 5 - "Driver Bodies and Karts"
Cohesion: 0.08
Nodes (33): BONES, cl(), E, HEAD, J, NECK, PV, Qa (+25 more)

### Community 6 - "Race Core and Physics Tests"
Cohesion: 0.06
Nodes (29): BL, BW, cache, FN, KEY, LANE, LAPS, LN (+21 more)

### Community 7 - "World Builder"
Cohesion: 0.07
Nodes (24): Venue build kit H, GRID(), EXTENT, mx, mz, site, SITES, BIG (+16 more)

### Community 8 - "Kart Physics"
Cohesion: 0.07
Nodes (39): AP, banked(), BC, BUMP, bump(), CGH, CGZ, curv() (+31 more)

### Community 9 - "Career Tests"
Cohesion: 0.06
Nodes (29): CIRCUIT, FINAL, GROUP, homeOf(), KEY, LEAGUES, PROGRAMS, ROUNDS (+21 more)

### Community 10 - "Paddock Screens"
Cohesion: 0.14
Nodes (14): RUNGS, COLS, drawing(), el(), grade(), lapTime(), MARK, ord() (+6 more)

### Community 11 - "Old World Snapshot"
Cohesion: 0.07
Nodes (15): Director, BRANDS, buildWorld(), W, canvas(), coarse(), geo(), hull() (+7 more)

### Community 12 - "Coast Venue"
Cohesion: 0.15
Nodes (29): build(), cover(), far(), G(), harbour(), hills(), land(), landmarks() (+21 more)

### Community 13 - "Track Geometry"
Cohesion: 0.13
Nodes (20): three, n(), build(), climb(), CP, crossing(), dip(), fade() (+12 more)

### Community 14 - "Driver Evaluation"
Cohesion: 0.15
Nodes (15): evaluate(), facts(), mean(), median(), Meeting, offence(), pairs(), pairUp() (+7 more)

### Community 15 - "App Entry and Circuits"
Cohesion: 0.08
Nodes (18): A, app, camera, cpu, fwd, last, prev, Q (+10 more)

### Community 16 - "HUD Browser Tests"
Cohesion: 0.07
Nodes (17): {chromium}, fs, {spawn}, {chromium}, {spawn}, {chromium}, {spawn}, {chromium} (+9 more)

### Community 18 - "Season Rollover"
Cohesion: 0.15
Nodes (11): bell(), blank(), cl(), code3(), fresh(), makeDriver(), makeStats(), pairKey() (+3 more)

### Community 19 - "Sound Pack Test"
Cohesion: 0.09
Nodes (21): any, at, core, D, d3(), dir, ev, K (+13 more)

### Community 20 - "Ceremony Set Dressing"
Cohesion: 0.09
Nodes (22): BL, CH, D1, D2, E, hangq(), HC, HM_ (+14 more)

### Community 21 - "Driver Decisions"
Cohesion: 0.14
Nodes (10): at(), gapM(), laneOf(), near(), nPairs(), R2x(), rn2(), turnOf() (+2 more)

### Community 22 - "Test File Access"
Cohesion: 0.09
Nodes (13): {chromium}, fs, {chromium}, fs, s, {chromium}, {chromium}, {chromium} (+5 more)

### Community 23 - "Desert Venue"
Cohesion: 0.17
Nodes (17): bank(), EX, far(), G2(), landmarks(), LUM, M, near() (+9 more)

### Community 24 - "World Test Page"
Cohesion: 0.09
Nodes (16): A, cam, files, fwd, G, H, man, Q (+8 more)

### Community 25 - "Playwright Checks"
Cohesion: 0.10
Nodes (10): {chromium}, {chromium}, {chromium}, {chromium}, {chromium}, {chromium}, {chromium}, {chromium} (+2 more)

### Community 26 - "Podium Actors"
Cohesion: 0.22
Nodes (6): Actor, cl(), grip(), lerp(), ss(), wrap()

### Community 27 - "Race Rules and Damage"
Cohesion: 0.28
Nodes (3): cl(), Race, run()

### Community 28 - "Track Surface and Pits"
Cohesion: 0.16
Nodes (15): EXITH, height(), [INN,INL], KERBS, land(), lane(), [OUT,OUTL], pad() (+7 more)

### Community 29 - "Coverage Metrics"
Cohesion: 0.10
Nodes (16): acc, fin, flips, fovs, kinds, len, miss, mode (+8 more)

### Community 30 - "Director Camera Maths"
Cohesion: 0.11
Nodes (16): DQ, GX, GZ, LABEL, limit(), MIN_SHOT, MOVERS, NOQ (+8 more)

### Community 31 - "Ceremony Tests"
Cohesion: 0.19
Nodes (12): d, p, cam, ctx, data(), g(), inst(), karts (+4 more)

### Community 32 - "Layout Design Tools"
Cohesion: 0.15
Nodes (8): D, M, t, build(), T, ground(), HALF, WIDTH

### Community 33 - "Module Contract"
Cohesion: 0.17
Nodes (9): CONTRACT.md: module contract, Units and coordinate conventions (kart local frame, lateral offset d, HALF), Director camera API, HUD API, Kart state object, Race API, Missing or broken venue file falls back to the valley with a console warning, Venue module interface (js/venues/<theme>.js) (+1 more)

### Community 34 - "Stewards and Overview"
Cohesion: 0.17
Nodes (11): Motorsport Career README, Some build and test scripts still hold absolute paths, Branches: main is live, new-tracks is work in progress, Motorsport Career browser game, Repository layout (site, build, assets, test), verdict(), classify(), decide() (+3 more)

### Community 35 - "Sound Playback"
Cohesion: 0.29
Nodes (4): chainOf(), cl(), num(), Sound

### Community 36 - "Sound Bank Test"
Cohesion: 0.12
Nodes (13): a, B, c, c2, D, L, L2, plan (+5 more)

### Community 38 - "Driver Relationships"
Cohesion: 0.22
Nodes (6): bond(), Cap(), leagueName(), check(), s2(), snap()

### Community 39 - "Ceremony Props"
Cohesion: 0.20
Nodes (4): HB(), qe(), SK, v3()

### Community 41 - "Page Loop and Effects"
Cohesion: 0.22
Nodes (13): buildFX(), dir(), frame(), karts(), lap(), lineup(), load(), race() (+5 more)

### Community 42 - "Sound Soak Test"
Cohesion: 0.15
Nodes (12): cnt, core, D, dir, F, lines, M, msgs (+4 more)

### Community 43 - "Flyover Bridge"
Cohesion: 0.24
Nodes (11): CROSS: lap passes over itself (underpass and bridge), axes(), below(), bridge(), guards(), inWall(), lamps(), outer() (+3 more)

### Community 44 - "Package Manifest"
Cohesion: 0.17
Nodes (11): author, dependencies, three@^0.186.1, description, keywords, license, main, name (+3 more)

### Community 45 - "Sound Synthesis"
Cohesion: 0.21
Nodes (8): banks(), clips(), MODE, NONE, norm(), pickVoice(), prepare(), WINS

### Community 46 - "Forest Venue"
Cohesion: 0.29
Nodes (10): bay(), CABINS, far(), LAKE, landmarks(), near(), PILES, scatter() (+2 more)

### Community 47 - "World Screenshot Tests"
Cohesion: 0.18
Nodes (6): {chromium}, fs, {chromium}, fs, {chromium}, fs

### Community 49 - "Kart Body Dynamics"
Cohesion: 0.29
Nodes (6): bite(), Body, cl(), collide(), muRoad(), weatherData()

### Community 50 - "Ceremony Sound Test"
Cohesion: 0.18
Nodes (8): c, D, E, L, o, r, s, W

### Community 51 - "Driver Stats Test"
Cohesion: 0.20
Nodes (5): CHECK, jobs, only, res, W

### Community 54 - "Start Test"
Cohesion: 0.22
Nodes (7): c, F, H, near, p, r, T

### Community 55 - "Realism Bar"
Cohesion: 0.36
Nodes (4): three.js (MIT) and CC0 Poly Haven and ambientCG material; all names fictional, Realism bar for every venue, Realism bar: a venue frame must look as real as a Valdoro frame, Scanned CC0 material from Poly Haven and ambientCG only

### Community 56 - "Close Racing Test"
Cohesion: 0.29
Nodes (7): all, c1, forces, h, J, med(), pct()

### Community 58 - "makeDSP()"
Cohesion: 0.57
Nodes (7): makeDSP(), align(), build(), crowd(), exhaust(), firings(), intake()

### Community 59 - "statrun.mjs"
Cohesion: 0.29
Nodes (5): DRIVERS, ids, m, o, save

### Community 61 - "physics/pit.mjs"
Cohesion: 0.29
Nodes (6): ev, jl, last, r, seen, t0

### Community 62 - "render.sh script"
Cohesion: 0.29
Nodes (4): render.sh script, go.sh script, tr2.sh script, tr.sh script

### Community 63 - "fields.mjs"
Cohesion: 0.29
Nodes (6): c, D, ev, o, s, said

### Community 64 - "Venue checks: clearances, cameras, day/g"
Cohesion: 0.33
Nodes (3): Venue checks: clearances, cameras, day/gold/rain pictures, check.sh script, sync.sh script

### Community 66 - "cal.cjs"
Cohesion: 0.33
Nodes (5): audit, {chromium}, fs, {spawn}, src

### Community 67 - "coverage/cer.cjs"
Cohesion: 0.33
Nodes (5): audit, {chromium}, fs, {spawn}, src

### Community 68 - "news.cjs"
Cohesion: 0.33
Nodes (5): audit, {chromium}, fs, {spawn}, src

### Community 69 - "r4.cjs"
Cohesion: 0.33
Nodes (5): audit, {chromium}, fs, {spawn}, src

### Community 70 - "sound/dmg.mjs"
Cohesion: 0.33
Nodes (4): B, D, g, out

### Community 71 - "bench.js"
Cohesion: 0.60
Nodes (4): Handy URL switches (track, meter, bench, podium, awards), bench(), box(), meter()

### Community 72 - "quality()"
Cohesion: 0.70
Nodes (5): better(), quality(), size(), step(), tune()

### Community 75 - "hit.mjs"
Cohesion: 0.40
Nodes (4): B, D, out, X

### Community 76 - "awd.cjs"
Cohesion: 0.50
Nodes (3): {chromium}, fs, {spawn}

### Community 77 - "trav.cjs"
Cohesion: 0.50
Nodes (3): {chromium}, fs, {spawn}

### Community 78 - "ql.mjs"
Cohesion: 0.50
Nodes (3): c, H, r

### Community 79 - "when.mjs"
Cohesion: 0.50
Nodes (3): F, h, r

## Ambiguous Edges - Review These
- `Venue draw, triangle and file budget (new files under 9 MB)` → `Venue file budget of 18 MB; draw and triangle budgets unchanged`  [AMBIGUOUS]
  test/REALISM.md · relation: conceptually_related_to

## Knowledge Gaps
- **4 isolated node(s):** `Units and coordinate conventions (kart local frame, lateral offset d, HALF)`, `Motorsport Career browser game`, `Some build and test scripts still hold absolute paths`, `Branches: main is live, new-tracks is work in progress`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 651 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **38 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Career` connect `Career Season Flow` to `Career Data and Circuits`, `Career Tests`, `Driver Evaluation`, `Season Rollover`, `Driver Backgrounds`, `Driver Relationships`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **What connects `Units and coordinate conventions (kart local frame, lateral offset d, HALF)`, `Motorsport Career browser game`, `Some build and test scripts still hold absolute paths` to the rest of the system?**
  _4 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Race HUD` be split into smaller, more focused modules?**
  _Cohesion score 0.06274131274131274 - nodes in this community are weakly interconnected._
- **Why does `three` connect `Track Geometry` to `Driver Bodies and Karts`, `World Builder`, `Old World Snapshot`, `Coast Venue`, `App Entry and Circuits`, `Ceremony Set Dressing`, `Desert Venue`, `World Test Page`, `Coverage Metrics`, `Director Camera Maths`, `Ceremony Tests`, `Flyover Bridge`, `Package Manifest`, `Forest Venue`, `Post Processing`, `valley.js`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **Should `Career Data and Circuits` be split into smaller, more focused modules?**
  _Cohesion score 0.0386946386946387 - nodes in this community are weakly interconnected._
- **Why does `Race` connect `Race Rules and Damage` to `Career Data and Circuits`, `Race Core and Physics Tests`, `Career Tests`, `App Entry and Circuits`, `Driver Decisions`, `Coverage Metrics`, `Stewards and Overview`, `Page Loop and Effects`, `Sound Soak Test`, `Kart Body Dynamics`, `statrun.mjs`, `physics/pit.mjs`, `when.mjs`, `zonestat.mjs`, `tr.mjs`, `why.mjs`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Venue draw, triangle and file budget (new files under 9 MB)` and `Venue file budget of 18 MB; draw and triangle budgets unchanged`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._