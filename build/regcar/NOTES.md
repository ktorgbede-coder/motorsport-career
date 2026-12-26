# Regional car: build and merge
## Build
`python3 build/tex.py` (pictures, only when changed), then `python3 build/build.py 0 32 -b`, `python3 build/build.py 1 32`, `python3 build/build.py 2 32`, in this order (1 and 2 read shade and normals from /tmp/regcar/reg0.blend, which 0 writes; the folder /tmp/regcar must exist). About 2.5 minutes. `python3 test/clear.py` then checks the wheels at 17 degrees lock and +40/-30 mm travel, and that no lettering is mirrored in any of the three files.
Pictures: `bash test/shot.sh "wx=day" 1600 900 <folder> "$(cat test/views.json)"`. Page settings: `?vs` puts the National car beside it, `?turn` turns the car round so that the sun is behind the camera.

The model is made with the cockpit where the National car has it (rear axle at z = -.10); build.py moves it by DZ = .10 at the end. Coordinates inside build/ and in js/reglivery.js are before that move; everything in the files (joints, seat, points) is after it: origin on the road under the rear axle.

## Merge into the game
1. Copy a/regcar0..2.glb, a/sheet.webp, a/detail.webp, a/tread.webp to the game's regcar/a/ (detail and tread are the same bytes as natcar's).
2. Copy js/regcar.js and js/reglivery.js next to the game's natcar.js.
3. Make the changes below in the game's natcar.js.
4. `import {loadRegCar,NatCars} from './regcar.js'; const kit = await loadRegCar({GLTFLoader, base:'regcar/a/', nz}); const cars = new NatCars(kit, scene, {...})`. BONES, set, livery, update, point, SeatedDriver(kit.seat) are as for the National car. kit.seat.wheelbase, front and rear hold this car's own sizes.

## Changes to natcar.js (against natcar/js/natcar.js)
1. `loadNatCar({GLTFLoader,base='a/',nz,lods=[0,1,2]})` has two more options: `,name='natcar',paint=paintLivery`.
2. In it the file name `natcar${i}.glb` is `${name}${i}.glb`.
3. The returned kit has two more fields at the end: `,paint,disc:ex.disc||.139`.
4. hardMaterial, line "glows": `rr=length(pg.yz)` is `rr=length(pg.yz).mul(.139/K.disc)` (the glowing ring follows the bigger brake disc).
5. In `livery` and in `dress`, `paintLivery(` is `this.kit.paint(`.
6. One comment line in the header about `name` and `paint`.
Without the new options the National car loads and looks as before. driver.js is unchanged. js/natlivery.js here is an untouched copy, used only by the preview.
