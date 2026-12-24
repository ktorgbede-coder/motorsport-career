# KZ gearbox kart, second version (matched to two photos of real karts)
| file | triangles | points | bytes |
|---|---|---|---|
| new/kz0.glb (near, with both pictures) | 144436 | 119732 | 3818680 |
| new/kz1.glb (far) | 11695 | 11510 | 391012 |

The driver is NOT in these files: suit, glove, boot, helmet, hblack and visor come from kart0/kart1.glb. Same axes and scale as kart0.
Build: `bash test/kz/b.sh 40 "0 1"` writes to test/kz/new (or to the folder in KZOUT). No outside material; the photos were used for shapes and proportions only and must stay out of the repo and the game (folder ref/).

Changed since version one: gear lever; one long fairing with scoop instead of number panel and hump; low blade nose with pointed end plates; slim pods on chrome bars; two-lobe air box with trumpets and strap; tall tank with panels and hoses; fibreglass seat, lower back; cut alloy pedals; chrome bow under the nose; 32 mm tubes; curtain and orange cords on the radiator; brighter tyre lettering.

## Gear lever
Path and grip: `LEVER`, `KNOB` in build/kz.py. test/kz/lever.py gives its distance to driver and rim, from a field made with the driver's rig in 19 steering, cornering and braking poses (field.npz was a temporary file, not kept). Rest: about 5 mm from the driver in the worst pose, 25 mm to the rim surface. `k.shift` must stay within +-.08 rad (the game uses .07); at .12 the rod touches the rim. The hand does not follow the lever.

## Picture layout (1024 sheet, y from the top)
Nose y 256-512 (654 px/m), pods y 512-768 (787 px/m), rear as before, fairing on its side in y 0-240, x 12-588, top end at x 12, middle y 120 (600 px/m). Equal scale both ways. Dark patches for the insides: (700-764, 4-60), (988-1024, 256-286), y 752-768. The old number panel area is not used by this kart.

## What each node carries (userData)
`group` what it moves with; `mat` [r,g,b linear, metal, roughness, 1 = takes the frame colour, surface layer (-1 = sticker sheet)]; `uv` size of one step of its coordinates; `org` turning point in kart axes. Positions are 16 bit, so the node's own scale and translation must be applied, then `org` taken off (kz.js does all of this). COLOR_0 rgb = tint (heat colours, wear), a = baked shade. The kz0 material holds the sticker sheet (map) and ten surface tiles one below the other (normalMap: red, green = normal, blue = variation): paint, cast, brushed, carbon, rubber, machined, core, plastic, suede, weave.
The tyres are wound inside out like those of kart0.

## Nodes (group and names as before; new materials: chrome, silver, clear, cord, seatedge; counts in the build log)
- hard, body, wheel, clutch, F, R, upL, upR, axle, lever. Asked for by name: gearlever (+ gearknob, gearrod), clutchlever, disc_F, axledisc, exhaust, radiator

## Putting it into the game
Copy new/kz0.glb and kz1.glb to site/a. Apply new/kart.patch and new/livery.patch (against rc11/js). kz.js is unchanged. livery.js needs `globalThis.VKR_KZ`, which main.js sets.
kart.patch: the fairing shares the nose half of the sheet but is not part of the nose, so it stays on when the nose drops or comes off.

Vertex buffers per mesh: 6 (position, normal, pc, pr, uv, kc). One shared material, 3 pictures (surface tiles as an array texture, stickers, nz).
Cost: the far kart has 11,223 triangles without the driver (junior 6,532), so 36 of them add about 170,000, and as many again in the shadow pass.
Not animated: chain, tie rods, clutch lever. The hoses to the front calipers stay still when the wheels steer.

## Pictures
`bash shot.sh "kz.html?q=high" 1200 800 '[["name",[camera],[target],fov,{"yaw":1.2,"bare":true}]]'`, `MODE=gl` for WebGL2, `dmg` for damage; liv.html paints the sheets of four karts.

## Still looks computer-made
- Driver: sleeves and legs like tubes (shared model). His thighs are high, so the lever has to cross the leg flatter than in the photo.
- Seat is painted silver, not see-through fibreglass; tank is not translucent.
- Few stickers and small prints compared with a real kart; no mould seams. Far version: insides of the pods show mirrored lettering.
- Chain, tie rods, clutch lever and brake hoses do not move.
