# Outside material used for people

Everything below is MakeHuman community data released as CC0. It was read as data by our own scripts in `build/people/`; no MakeHuman or MPFB program code is run, imported or shipped.
Skin pictures are cropped to head and neck in the build step (`head.py`); no full-body skin picture is in `site/`. The bare body model is only an obstacle inside the cloth step and is not written out.

## Base model, shapes, weights, small masks (mpfb2 `src/mpfb/data/`)
- `3dobjs/base.obj`, `mesh_metadata/basemesh_vertex_groups.json`, `rigs/standard/weights.default.json`
- `targets/` (`.target.gz`): macrodetails, head, forehead, nose, mouth, chin, cheek, eyes, eyebrows, ears, neck, asym, expression units, as named in `build/people/head.py` and `mh.py`

## mpfb2 data
- `textures/mpfb_ears.jpg`
- `textures/mpfb_eyelids.jpg`
- `textures/mpfb_lips.jpg`

## makehuman_system_assets (official pack `makehuman_system_assets_cc0.zip`)
- `eyebrows/eyebrow001/eyebrow001.mhclo`
- `eyebrows/eyebrow001/eyebrow001.obj`
- `eyebrows/eyebrow001/eyebrow001.png`
- `eyebrows/eyebrow002/eyebrow002.mhclo`
- `eyebrows/eyebrow002/eyebrow002.obj`
- `eyebrows/eyebrow002/eyebrow002.png`
- `eyebrows/eyebrow009/eyebrow009.mhclo`
- `eyebrows/eyebrow009/eyebrow009.obj`
- `eyebrows/eyebrow009/eyebrow009.png`
- `eyebrows/eyebrow010/eyebrow010.mhclo`
- `eyebrows/eyebrow010/eyebrow010.obj`
- `eyebrows/eyebrow010/eyebrow010.png`
- `eyebrows/eyebrow011/eyebrow011.mhclo`
- `eyebrows/eyebrow011/eyebrow011.obj`
- `eyebrows/eyebrow011/eyebrow011.png`
- `eyebrows/eyebrow012/eyebrow012.mhclo`
- `eyebrows/eyebrow012/eyebrow012.obj`
- `eyebrows/eyebrow012/eyebrow012.png`
- `eyelashes/eyelashes01/eyelashes01.mhclo`
- `eyelashes/eyelashes01/eyelashes01.obj`
- `eyelashes/eyelashes01/eyelashes01.png`
- `eyes/materials/blue_eye.png`
- `eyes/materials/bluegreen_eye.png`
- `eyes/materials/brown_eye.png`
- `eyes/materials/brownlight_eye.png`
- `eyes/materials/deepblue_eye.png`
- `eyes/materials/green_eye.png`
- `eyes/materials/grey_eye.png`
- `eyes/materials/lightblue_eye.png`
- `hair/afro01/afro01.mhclo`
- `hair/afro01/afro01.obj`
- `hair/afro01/afro_diffuse.png`
- `hair/braid01/braid01.mhclo`
- `hair/braid01/braid01.obj`
- `hair/braid01/braid01_diffuse.png`
- `hair/long01/long01.mhclo`
- `hair/long01/long01.obj`
- `hair/long01/long01_diffuse.png`
- `hair/ponytail01/ponytail01.mhclo`
- `hair/ponytail01/ponytail01.obj`
- `hair/ponytail01/ponytail01_diffuse.png`
- `hair/short01/short01.mhclo`
- `hair/short01/short01.obj`
- `hair/short01/short01_diffuse.png`
- `hair/short02/short02.mhclo`
- `hair/short02/short02.obj`
- `hair/short02/short02_diffuse.png`
- `hair/short04/short04.mhclo`
- `hair/short04/short04.obj`
- `hair/short04/short04_diffuse.png`
- `skins/middleage_african_male/middleage_darkskinned_male_diffuse.png`
- `skins/middleage_asian_male/middleage_lightskinned_male_diffuse2.png`
- `skins/middleage_caucasian_female/middleage_lightskinned_female_diffuse.png`
- `skins/middleage_caucasian_male/middleage_lightskinned_male_diffuse.png`
- `skins/old_caucasian_male/old_lightskinned_male_diffuse.png`
- `skins/young_african_female/young_darkskinned_female_diffuse.png`
- `skins/young_african_male/young_darkskinned_male_diffuse.png`
- `skins/young_asian_female/young_lightskinned_female_diffuse3.png`
- `skins/young_asian_male/young_lightskinned_male_diffuse3.png`
- `skins/young_caucasian_female/young_lightskinned_female_diffuse.png`
- `skins/young_caucasian_female2/young_lightskinned_female_diffuse2.png`
- `skins/young_caucasian_male/young_lightskinned_male_diffuse.png`
- `skins/young_caucasian_male2/young_lightskinned_male_diffuse2.png`
- `teeth/teeth_base/teeth.png`
- `teeth/teeth_base/teeth_base.mhclo`
- `teeth/teeth_base/teeth_base.obj`
- `tongue/tongue01/tongue01.mhclo`
- `tongue/tongue01/tongue01.obj`

## skins01 (official pack `skins01_cc0.zip`)
- `skins/cutoff3d_indian_female_skin/indian_skin2e.png`
  Author CutOff3D. The official page of the pack (static.makehumancommunity.org/assets/assetpacks/skins01.html) lists it as CC0, so it is used.

## skins02 (official pack `skins02_cc0.zip`)
- `skins/toigo_light_skin_male_freckles/young_lightskinned_male_diffuse_Freckles.png`
  Author MargaretToigo. The official page of the pack (static.makehumancommunity.org/assets/assetpacks/skins02.html) lists it as "asset repo CC0", so it is used.

Left out on purpose: files whose own header names the AGPL (for example `culturalibre_hair_02`, `callharvey3d_midtoned_female`), although the pack page lists them as CC0.

# Dunes venue (Ostervelde Ring): `a/dunes_*`
All from Poly Haven, https://polyhaven.com, licence CC0 1.0. Built by `dunes_sky.py`, `dunes_tex.py`, `dunes_plants.py`.
- Skies: `aristea_wreck_puresky` (day), `scythian_tombs_puresky` (low sun), `mud_road_puresky` (rain)
- Ground, brick, concrete, tiles: `sand_03`, `aerial_sand`, `withered_grass`, `grass_ground`, `leafy_grass`, `forrest_sand_01`, `coast_land_rocks_01`, `clay_roof_tiles_03`, `concrete_wall_007`, `brick_wall_006`, `brick_wall_09`, `brick_wall_10`, `whitewashed_brick`, `pine_bark`
- Plants, taken apart and put together again: `grass_medium_02`, `shrub_02`, `shrub_03`, `tree_small_02`, `pine_tree_01`
- The sea uses the wave and foam pictures of the coast venue (`coast_wat.jpg`, `coast_foam.jpg`).

## Circuito Monte Sarra (volcano)
All new sources from Poly Haven, licence CC0:
- skies: pizzo_pernice_puresky (day), quarry_04_puresky (low sun), kloofendal_overcast_puresky (rain) -> volcano_day/gold/rain.hdr (build/volcano_sky.py)
- ground and walls: rocks_ground_09, rock_ground, aerial_rocks_04, burned_ground_01, stone_wall_04, withered_grass -> volcano_gnd_c.jpg (four ground pictures in one), volcano_wal_c/_n.jpg, volcano_gr_n.jpg (build/volcano_tex.py)
- plants: grass_medium_02, shrub_02, shrub_03, tree_small_02, pine_tree_01, put together in volcano_veg.webp (build/volcano_plants.py)
- umbrella pines, scrub, house fronts, plaster, tiles, boulder and sea pictures are the coast venue's files (coast_*), listed there

## Circuit de Vaubrun (arena)
All new sources from Poly Haven, https://polyhaven.com, licence CC0:
- skies: sunflowers_puresky (day), wasteland_clouds_puresky (low sun), farm_field_puresky (rain) -> arena_day/gold/rain.hdr (build/vaubrun_sky.py)
- ground, wall, timber: red_mud_stones, stadium_limestone_gravel_floor, japanese_cedar_planks, white_sandstone_bricks -> arena_set_c.jpg (four pictures in one, build/vaubrun_tex.py)
- plants: grass_medium_02, shrub_02, shrub_03, tree_small_02, taken apart and put together again with own sunflower, lavender and poppy shapes -> arena_veg.webp, arena_pop_imp.webp, arena_pop_impn.jpg (build/vaubrun_plants.py)
- lawn, dry grass, aerial grass and concrete pictures are those of the dunes and coast venues, house fronts and roof tiles those of the coast venue, round trees those of the valley

## Port Halcyon (js/venues/harbour.js)
Ground, concrete and sheet metal: Poly Haven scans, all CC0, prepared by `build/harbour_tex.py`: `asphalt_04` (harbour_gnd), `concrete_layers_02` (harbour_conc), `container_side` and `dirty_concrete` (harbour_cont), `blue_metal_plate`, `rusty_metal_02` and `rusty_painted_metal` (harbour_met: weathered steel), `asphalt_02` (harbour_crk: cracks and grain). Skies and one concrete normal map are those of Akamori (evening_*). Everything else (walls, cranes, ship, containers, city, water) is built in code; all names on boards and boxes are invented.

## Autodromo Serra Alta (js/venues/serra.js, serra_town.js)
Mountains: real heights of the Dolomites (Geisler group), from the single file `Copernicus_DSM_COG_10_N46_00_E011_00_DEM.tif` of the Copernicus DEM GLO-30, turned, cut and baked into `serra_dem.bin` and `serra_hills.bin` by `build/serra_hills.py`. The licence asks for this notice wherever the data is used: "© DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved". The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of it. It also stands in the settings panel of the game.
Skies and ground pictures from Poly Haven, licence CC0 (`build/serra_sky.py`: drakensberg_solitary_mountain day, rocky_ridge evening, overcast_soil rain; `build/serra_tex.py`: rock, meadow, grass). Spruce and larch are drawn by our own script `build/serra_tree.py`. Timber, shingles, litter and grass pictures are those of the forest venue. Village, church, barns, fences and cable car are built in code.


## Kingsmere Aerodrome Circuit (js/venues/kingsmere.js, kingsmere_land.js, kingsmere_fields.js, kingsmere_ground.js, kingsmere_site.js)
Skies from Poly Haven, licence CC0 (`build/kings_sky.py`: kloofendal_48d_partly_cloudy_puresky day, table_mountain_1_puresky evening; each once as a small .hdr for the light and once as a sharp band `kings_sky_*.jpg` for the eye; the rain sky is that of Serra Alta). Ground and building pictures from Poly Haven, CC0 (`build/kings_tex.py`: dirty_concrete, cracked_concrete and grass_path_2 in the three layers of kings_con; red_bricks_04 brick; asbestos_sheet_02 corrugated sheet; roof_slates_03 slates). Oak, ash and hawthorn hedge are grown and drawn by our own script `build/kings_tree.py`. Grass, gravel, concrete, plaster, clay tiles, tall grass, poplar and beech pictures are those of the forest, dunes, coast and arena venues. Runways, fields, hangars, control tower, huts, water tower, church, village, farms, tents and caravans are built in code; all names are invented.

## Sakurano Street Circuit (js/venues/sakurano*.js)
Poly Haven (CC0): square_concrete_pavers, concrete_wall_008, concrete_layers_02, concrete_wall_006 (a/saku_pav_*, saku_wall_*, saku_conc_*, saku_stain)
Made for the game: a/saku_blossom.webp, a/saku_tree.glb, a/saku_mark.png (build/saku_blossom.py, saku_tree.py, saku_tex.py)
Skies, Poly Haven (CC0): industrial_sunset_02_puresky, qwantani_dusk_1_puresky, kloppenheim_07_puresky, regraded (a/saku_dusk_sky.png, saku_blue_sky.png, saku_rain_sky.png; build/saku_sky.py)
Made for the game: a/saku_sign.webp (signs, lettering drawn with the free font IPAGothic, font not shipped), a/saku_shop.webp (rendered shop interiors), a/saku_lamp.webp (lanterns); build/saku_sign.py, saku_shop.py, saku_tex.py
Party paddock of Sakurano (files a/sakp_*)
- a/sakp_signs.webp, a/sakp_cloth.webp: drawn for this game by build/sakp_signs.py. Lettering set at build time with IPAGothic (IPA Font License v1.0); only the finished picture is shipped, never the font.
- a/sakp_people.glb: bodies, clothes, far heads made for this game by build/sakp_people.py on the skeleton of the game's own crowd generator (build/crowd.py). Hands from a/people_body.glb, already in the game (MakeHuman community data, CC0).
- Faces, eyes, skin and hair close to the camera: js/people.js with a/human.bin, already in the game (MakeHuman community data, CC0).
- Boards and posts: a/evening_wood_c.jpg, already in the game and credited there.
- Race cars on the turntable and under the awnings: the game's own National cars (js/natcar.js).
- Music and crowd: composed for this game and synthesised in code (js/venues/sakurano_party_sound.js). No samples, no existing melody.
- Nothing new was downloaded for the party. All names of teams, events and sponsors are invented.

## Regional and GP Prospect cars
Models, liveries, tyre lettering and engine sounds made for this game (regcar/, procar/, js/audio.js). Carbon, leather and rubber pictures (detail.webp, tread.webp) as for the National car. Facts about the real classes: cars2/SPEC.md. All names are invented.

## Castelnuovo
- Skies: "Autumn Field (Pure Sky)" and "Hilly Terrain 01 (Pure Sky)", Poly Haven, CC0; light and sharp horizon band made by build/castel_sky.py. Rain as at Serra Alta.
- Cypress, olive and vines: own models, build/castel_tree.py and build/castel_vine.py. Oaks and hedges as at Kingsmere, umbrella pines as at Porto Brisa.
- Textures reused from other circuits (see there): grass, gravel, concrete, cracks, meadow, dry earth, roof tiles, stone, plaster, brick, wood.
- Town walls and roofs: "medieval_blocks_05", "white_sandstone_blocks_02", "rough_plaster_broken", "cobblestone_floor_04" (Rob Tuytel) and the normal map of "clay_roof_tiles_02" (Amal Kumar), Poly Haven, CC0.
- Town, castle, farms, grandstand, brands and names: invented for this game.

## Qasr Marin (js/venues/qasr*.js)
- Skies: "Rogland Clear Night" and "Qwantani Dusk 2 (Pure Sky)", Poly Haven, CC0, regraded. Rain as in the evening at Porto Brisa.
- Ground and walls: "sandy_gravel_02", "gravelly_sand", "rough_plaster_broken", "rock_face_03", "clay_plaster", Poly Haven, CC0.
- Fort, date palms, palace paddock (villas, lattice dome, arcade, pool, sports cars), lattice patterns, brands and names: own work, invented for this game.

## Safety car (js/safetycar.js, a/safecar_bin.json)
- Lettering cut from "Saira Semi Condensed" ExtraBold (Omnibus-Type), SIL Open Font License 1.1. Shape, paint and lettering: own work, invented for this game.
- Montefiore, marble: "Marble Cliff 04" (Amal Kumar) and "Marble Rock 02", Poly Haven, CC0, packed into monte_mar.jpg and monte_mar_n.jpg. Mountains: Copernicus GLO-30 heights, as credited above.

## Walking
The walking and running of all people (block `gait` at the end of js/ceremony.js, source build/gait) uses the locomotion code of [threejs-game-rendering](https://github.com/marginsystems/threejs-game-rendering).

```
MIT License

Copyright (c) 2026 Margin Systems

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
