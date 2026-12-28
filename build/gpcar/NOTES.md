# Grand Prix car: how it is built
    cd gpcar
    python3 build/build.py 0 32 -b     # near model first, then 1 and 2 with 24
    python3 test/check.py              # sizes, wheel clearance, lettering, all three levels of detail
    bash test/shot.sh "liv=3" 1600 900 <out> '[["name",[camera],[target],fov]]'
The scripts come from the GP Challenger car. body.py has the skin with the variants the teams choose from (side pods, nose, wings), mech.py the suspension variants and wheels.
Into the game: a/gpcar0..2_glb.json (build/pack_models.py), a/gpcar_sheet.webp, js/gplivery.js, js/gpteams.js (ten liveries). The class numbers are in js/carclass.js (GPX), the battery in js/energy.js, the choices of the teams in js/gpconcept.js.
