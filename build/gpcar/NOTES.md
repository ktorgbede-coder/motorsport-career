# GP Challenger car: how it is built
    cd chacar
    python3 build/build.py 0 32 -b     # near model first, then 1 and 2 with 24
    python3 test/check.py              # sizes, wheel clearance, lettering, all three levels of detail
    bash test/shot.sh "liv=3" 1600 900 <out> '[["name",[camera],[target],fov]]'
The scripts come from the GP Prospect car (see its NOTES.md for the parts of the kit); body.py has its own skin, wings and floor, mech.py its own 18 inch wheels.
Into the game: a/chacar0..2.glb, a/chacar_sheet.webp, js/chalivery.js. The class numbers are in js/carclass.js (CHA).
The tyre ring is set per wheel in js/natcar.js, because a car can change from one type to the other during a race; js/pittyres.js takes the wheels off and carries them.
