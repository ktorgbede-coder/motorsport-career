# GP Prospect car: how it is built and how to merge it

## Build
    cd procar
    python3 build/tex.py                    # a/detail.webp, a/tread.webp (same files as the National car), a/procar_sheet.webp
    python3 build/build.py 0 32 -b          # near model; must come first (the others take their shading from /tmp/procar/pro0.blend)
    python3 build/build.py 1 24 -b
    python3 build/build.py 2 24 -b
    python3 test/check.py                   # size, wheel clearance at 17 degrees and 45 mm travel, no mirrored lettering, all three lods
    python3 build/prev.py 0 /tmp/procar/pv q,rq,side        # quick look in Cycles (view names in the file)
    bash test/shot.sh "" 1600 900 <out> '[["name",[camera],[target],fov,{"drs":1}]]'
Page: procar/index.html. ?liv=0..7 paint, ?ring=red|white|yellow, ?drs=1, ?vs puts the National car beside it, ?wx=day|gold|rain, ?driver=0.
body.py holds the skin and the wings, mech.py wheels, suspension, cockpit and fasteners, lib.py the kit (new here: `shell`, thin curved sheets with round edges, and `shift`). The cockpit is the National car's, moved 0.12 m forward (DZ), so build/fit.npz is unchanged.

## Merge
1. Copy a/procar0.glb, a/procar1.glb, a/procar2.glb and a/procar_sheet.webp into the game's a/. detail.webp and tread.webp are already there and identical.
2. Copy js/prolivery.js into the game's js/.
3. Make the changes below in the game's js/natcar.js. The copy here is rc42's natcar.js plus exactly these changes; if rc42's file has not moved on, it can simply replace it.
4. Load: `import {paintLivery as proPaint} from './prolivery.js'` and `loadNatCar({GLTFLoader, base:'a/', nz, name:'procar', paint:proPaint})`. One NatCars field per kind of car.
5. Weekend compound: `kit.compound('yellow')`, 'white' or 'red' (also '#rrggbb'). The rain tyre stays blue.
6. Rear flap: `cars.set(i, {..., drs:0..1})`.
7. The seated driver takes `kit.seat` as before (all points are the National car's, 0.12 m further forward).

## Changes to js/natcar.js (against rc42/js/natcar.js)
1. `BONES`: `'drs'` appended at the end, after `'R_dsR'`.
2. `loadNatCar` takes two more options, `name='natcar'` and `paint=paintLivery`; the model files are `${name}${i}.glb`.
3. The glb files are loaded first, then the pictures; the sheet's file name is `ex.sheet||'sheet'` (this car writes `sheet:'procar_sheet'` into its glb).
4. The kit has four new fields: `paint`, `disc` (`ex.disc||.139`, brake disc radius), `ring` (uniform colour, yellow) and `compound(c)` (sets `ring`).
5. `livery()` and `dress()` call `this.kit.paint(...)` instead of `paintLivery(...)`.
6. `hardMaterial()`: the sheet is read as `sheet0`; `sheet_` is `sheet0` with the yellow parts of the dry sidewalls (red minus blue, only v < .1954, only layer -1) replaced by `K.ring`.
7. `hardMaterial()`: `rr=length(pg.yz).mul(.139/K.disc)`, so that the glow fits a bigger disc.
8. `set()`: after the line with `s.belts===false`, a block `if(J.drs){...}` that turns bone `drs` about `J.drs.c` / `J.drs.axis` by `J.drs.open * s.drs` and lets it follow `damage.rwing`.
9. Comments at the top: the `name`/`paint`/`compound` line, `drs` in the `set` line and its explanation.
Cars without these fields behave as before; the yellow ring colour equals the yellow in sheet.webp (#ffce1e).
If the Regional car's natcar.js is merged too: its `name`, `paint` and `disc` options are the same idea with the same names; keep one copy of each.
The flap turns about its trailing edge, its front edge rises when it opens (as on the real cars). The three .glb files in the game were changed for this in their joint only (c of `drs`); build/body.py has it too.
