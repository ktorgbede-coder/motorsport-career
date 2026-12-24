# KZ gearbox kart
| file | triangles | points | bytes |
|---|---|---|---|
| site/a/kz0.glb (near, with both pictures) | 135091 | 112428 | 3609068 |
| site/a/kz1.glb (far) | 11223 | 10867 | 369540 |

The driver is NOT in these files: suit, glove, boot, helmet, hblack and visor come from kart0/kart1.glb (59,292 triangles near, 8,142 far on top). Same axes, scale, seat, wheel rim and pedal places as kart0.
Build (in build/, about a minute): `bash ../test/kz/b.sh 48 "0 1"` runs kz_tex.py (pictures) and kz.py (which reads kz_parts, kz_engine, kz_body, kz_out). All pictures are drawn by kz_tex.py, no outside material; lettering set in Inter (OFL). All brands are invented.

Layout: a KZ engine is the reverse of a motocross one (tkart.it: the Honda CR 125 has "the rear intake ... and the front exhaust", KZ the opposite; the reed pack sits in the front of the crankcase). So: carburettor and air box in front of the engine beside the driver's right leg, exhaust out of the back of the barrel and round behind the seat. Wheelbase limits, 50 mm axle, 140 mm front discs, 30 mm tubes and 8 l tank from the 2023 karting regulations and a maker's data sheet.
Checked against text only: photo sites are blocked from this machine, so no side-by-side with real photos was possible. From memory, not confirmed: clutch on the outside and chain on the inside, direction of the two intake pipes, exact pipe curve.

## What each node carries (userData)
`group` what it moves with; `mat` [r,g,b linear, metal, roughness, 1 = takes the frame colour, surface layer (-1 = sticker sheet)]; `uv` size of one step of its coordinates; `org` turning point in kart axes. Positions are 16 bit, so the node's own scale and translation must be applied, then `org` taken off (kz.js does all of this). COLOR_0 rgb = tint (heat colours, wear), a = baked shade. The kz0 material holds the sticker sheet (map) and ten surface tiles one below the other (normalMap: red, green = normal, blue = variation): paint, cast, brushed, carbon, rubber, machined, core, plastic, suede, weave.
The tyres are wound inside out like those of kart0.

## Nodes (triangles near / far)
- **hard**, stays with the chassis: steel 16915/280, zinc 5981/328, frame 5928/900, chain 5520/96, exhaust 4656/420, cast 4524/479, seat 4436/260, black 3771/480, hose 3068/240, radiator 2828/95, dark 2302/178, cable 2288/170, alloy 2094/420, magnesium 1522/179, tank 1498/150, ano 1449/96, gold 1356/96, caliper 1236/96, rubber 1188/96, tray 1152/90, braid 908/96, tie 696/0, core 416/90, bodydark 216/24, carbon 52/38, white 33/0, decal 32/32
- **body**, bodywork, same livery layout as kart0: body 19564/2300
- **wheel**, turns with the steering wheel: wheelgrip 1440/170, wheelhub 1414/96, wheelbolts 1066/0, wheelano 308/12, dash 296/24, wheelcable 162/92, screen 2/2, wheelred 2/2
- **clutch**, clutch lever, now drawn with `wheel`: clutchlever 576/44
- **F**, front wheel, turns and steers (modelled as the left one): tyreF 4608/400, disc_F 2916/96, rimF 2184/200, hub_F 1148/96, mark_tyreF 1024/96, nuts_tyreF 543/32, valve_F 38/16
- **R**, rear wheel (modelled as the left one): tyreR 4608/400, rimR 2184/200, mark_tyreR 1024/96, hub_R 584/96, nuts_tyreR 543/32, valve_R 38/16
- **upL**, left stub axle and front caliper, steers, does not turn: up_caliperL 852/96, up_steelL 756/46, up_goldL 560/96, up_darkL 524/96, up_decalL 2/2
- **upR**, right one, mirrored: up_caliperR 852/96, up_steelR 756/46, up_goldR 560/96, up_darkR 524/96, up_decalR 2/2
- **axle**, rear axle, rear disc, sprocket: turns with the rear wheels: axledisc 3136/96, axlesprocket 1892/96, axlealloy 1402/96, axle 320/96
- **lever**, gear lever, turning point at its base: gearlever 236/80, gearrod 200/44, gearknob 180/96

Asked for by name: `gearlever` (+ gearknob, gearrod), `clutchlever`, `disc_F`, `axledisc`, `exhaust` (silencer sleeve: `carbon`), `radiator` (+ `core`).

## Putting it into the game
1. Copy test/kz/kz.js to site/js/kz.js.
2. main.js: load kz0 and kz1 next to kart0 and kart1 (`A.kz0`, `A.kz1`).
3. kart.js: apply test/kz/kart.patch (made by mkkart.py from the kart.js of 2026-12-24 15:10; run it again if kart.js has moved on). It adds a fourth argument: `buildKarts(A,scene,drivers,'kz')`; without it nothing changes for the junior karts.
   What it does: right hand wheels are the left ones turned half round (the hubs have an inside); front wheels swing about the king pin (x .385) and the stub axles with them; axle, stub axles and gear lever are four more instanced meshes, in the near version only (far: part of `hard`); damage, livery, suit and helmet code untouched.
4. Optional: `k.shift` (radians, 0 at rest, about +-.12) moves the gear lever. The driver's hand does not follow yet.
Vertex buffers per mesh: 6 (position, normal, pc, pr, uv, kc). One shared material, 3 pictures (surface tiles as an array texture, stickers, nz).
Cost: the far kart has 11,223 triangles without the driver (junior 6,532), so 36 of them add about 170,000, and as many again in the shadow pass.
Not animated: chain, tie rods, clutch lever. The hoses to the front calipers stay still when the wheels steer.

## Pictures
`MODE=gl` for WebGL2, else WebGPU: `NODE_PATH=$(npm root -g) bash ../render.sh node s.cjs test/kz/kz.html 1400 900 '[["name",[camera],[target],fov,{"yaw":1.2}]]'` (`?jr` adds the junior kart, `?wx=gold|rain`, `?raw` without film look).

## Still looks computer-made
- Driver (shared model, kart0): sleeves and legs look like inflated tubes with regular rings, colour edges on the suit are ragged, glove without seams. Not changed here.
- Lettering on the pods is stretched and soft: the livery sheet has 704 px per kart and the pod layout is the junior one.
- Pods and nose are very even: no mould seams, stone chips or tape. Chain, cables and tie rods are stiff. No heat haze, no oil film running down.
- Tank and floor stains are generic noise. The seat edge is a little angular close up.
- The test page has an empty asphalt plane, which itself gives the picture away.
