# Motorsport Career

A browser game about managing a driver's career from karting upwards. You manage and watch; you never drive. Karting comes first, with the higher series to follow.

- [docs/STATUS.md](docs/STATUS.md): what is live, what is being built, what is planned
- [docs/HISTORY.md](docs/HISTORY.md): what changed and when
- [docs/GAME.md](docs/GAME.md): how the career, the races and the drivers work
- [CONTRACT.md](CONTRACT.md): how the code modules fit together

## Play it locally

The game is plain JavaScript modules with no build step. It needs a web server because browsers block modules opened from a file.

```
cd site
python3 -m http.server 8000
```

Open http://localhost:8000 in a current Chrome, Edge or Safari. It uses WebGPU and falls back to WebGL2 (add `?gl` to force that).

Handy addresses:

| Address | What it does |
|---|---|
| `?track=valdoro` | Loads one circuit. Junior karts: `valdoro`, `karrvik`, `brisa`, `sorrel`, `akamori`. Gearbox karts: `ostervelde`, `montesarra`, `vaubrun` |
| `#show-vaubrun`, `#meter-vaubrun` | A race at that circuit without touching the career, the second one with frame times. claude.ai passes on only short addresses like these, not `?track=` |
| `#meter`, `#meter-rain` | Runs a race by itself and shows frame times (nothing is saved to the career) |
| `#bench` | Measures what each visual effect costs |
| `#podium`, `#awards` | Jumps to the ceremonies |

## What is where

| Folder | Contents |
|---|---|
| `site/` | The game itself, exactly as it is published |
| `site/js/tracks.js` | The circuits as plain data: corners, width, hills, banking, class of machine |
| `site/js/race.js`, `physics.js`, `carbrain.js`, `pitstop.js` | Race rules, driver decisions for karts and cars, physics, pit stops |
| `site/js/style.js` | Driving styles and development paths |
| `site/js/career.js`, `days.js`, `authority.js`, `carday.js`, `stepday.js` | Seasons, growth, your agency, car classes, single-seater weekends (National, Regional, GP Prospect, GP Challenger) |
| `site/js/gpgarage.js`, `gphouse.js`, `gppaddock.js`, `gpteams.js`, `gplivery.js`, `gpconcept.js`, `energy.js`, `roomshine.js` | Grand Prix: garages, team houses, paddock, liveries, choices of the engineers, battery, light in the garages |
| `site/js/teams.js`, `families.js`, `tender.js`, `grandprix.js`, `series.js` | Teams, money, Grand Prix teams, other race series |
| `site/js/stewards.js`, `blocked.js`, `scouting.js`, `scoutbook.js`, `scouttalk.js`, `adapt.js` | Penalties, scouts' reports, scouts' memory, talks with the directors and the words of the reports, adapting to a new class |
| `site/js/menu.js`, `hud.js`, `report.js`, `ceremony.js` | Menu, race graphics, reports, podium and awards |
| `site/js/driver.js`, `livery.js`, `people.js`, `crowd.js` | Drivers' bodies, paint and helmets, people |
| `site/js/director.js`, `audio.js` | Television coverage, engine and contact sounds |
| `site/js/world.js`, `venues/` | The circuit surroundings, one file per venue |
| `site/a/` | Models, textures and sounds as they are published |
| `models/` | The 3D models (.glb) and tables (.bin). `python3 build/pack_models.py` turns them into the JSON files in `site/a/`. Never publish a .glb or .bin: visitors do not receive them |
| `build/` | Blender and Python scripts that make the models and textures |
| `assets/` | Source material for those scripts |
| `test/` | Checks for physics, racing, stewards and the full weekend |
| `CONTRACT.md` | How the modules fit together |

Some scripts in `build/` and `test/` still contain absolute paths from the machine they were written on (`/home/user/game`).

## Branches

`main` is the version that is live. `new-tracks` is work in progress.

## Material

Rendering uses [three.js](https://threejs.org) (MIT). Scanned textures, skies and plants come from [Poly Haven](https://polyhaven.com) and [ambientCG](https://ambientcg.com), both CC0. All drivers, teams, brands and circuits are fictional.
