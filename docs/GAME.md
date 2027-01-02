# How the game works

"In work" marks what is not live yet.

## The ladder
Cadet karts, junior karts, KZ2 and KZ gearbox karts, then National cars, Regional cars, GP Prospect, GP Challenger and Grand Prix. Drivers who do not reach Grand Prix can race in endurance, open-wheel, electric or Aurora (women, 16 to 25) series or work for a Grand Prix team as reserve, development or simulator driver. Skipping a class is possible through an appeal to the governing body and stays rare on purpose.

## A race weekend
- **Karts:** 100 to 126 drivers per series, qualifying from the pit lane, heats, finals with up to 36 karts. In qualifying a driver leaves room behind a slower kart, passes it if it costs time, and gives up a spoiled lap to start the next one with a gap.
- **New in a class:** the overall drops when a driver changes to a car they have never raced and comes back at their own pace (natural, quick, steady or slow). Evaluation days show both figures: in the car of the day and in the own class.
- **National cars:** three series of 28 cars, a 12-minute qualifying against the clock, a race of nine laps. Ten rounds at ten different circuits (`natPlace` in js/authority.js). Only circuits that are drawn can be watched, the computer runs the others. Every season starts at another circuit. The classes above also never visit a circuit twice in a season.

## The start

Junior karts have no clutch to hold them on a grid, so they roll. The field follows the pole kart in two files, warms the tyres, closes up after the last corner and drives into two painted corridors at a steady pace. Nobody may accelerate before the yellow line, 25 m before the start line, or leave the corridor before the start line. The red lights go out when the first row is between the two lines. The grid sheet stays open during the formation lap; "Go to the start" jumps to the last bends.

KZ2 and KZ stand on the grid: four red lights, one after the other, then up to two seconds of waiting. National cars have five.

In the first corners karts run side by side, because whoever is outside hangs on. A driver whose inside is covered may try the outside, and a lost place is fought for at once. Fast corners, and corners followed by one the other way, tempt drivers to try the outside.

## Penalties
- **Karts:** seconds added after the flag for jump starts, contact, pushing, weaving, track limits and passing under yellow.
- **Cars:** 5 or 10 seconds for smaller matters. A jump start or putting somebody out costs a drive-through, a second case a ten second stop in the penalty box. Announced in the last five laps, they become 30 or 40 seconds added to the race time. The scale follows the [British F4 sporting regulations 2025](https://www.barc.net/wp-content/uploads/2025/04/2025-Published-British-F4-Sporting-Regulations.pdf); which offence costs what is the game's own choice.

## Pit stops
A car with a broken nose or bent wheel comes in, stops in front of its team's garage for about 10 to 23 seconds and rejoins. The pit lane limit is 60 km/h. No refuelling. A drive-through costs about 43 seconds at Auerwald including the slow lane, a new nose about 57.

### After a race
Drivers climb out, take the helmet off and walk to their own tent or garage. Two mechanics fetch each kart, for an independent driver it is the parents; three mechanics push a National car into its garage. Damaged karts and cars are repaired, the others get a new setup, and "Visit the paddock" says what is being done. The scene plays for about 13 seconds before the result appears ("Go to the results" skips it); "Watch the paddock" under the result goes back to it.

### Qualifying of the National cars
All 28 cars share one session of 12 minutes. A lap begun before the flag still counts, and the best lap sets the grid. Regional, GP Prospect and GP Challenger have 20 minutes and fit a new set of tyres for the second run, because their tyres need more warm-up.

A team whose car was held up on a fast lap reports it to the stewards. They look at the time lost and whether the slow car made room, and give nothing, a warning, or 3 places on the grid (5 after a crash or a repeat). The result page shows the penalties and the grid follows them.
- **Damage:** contact and walls break single parts. On cars wings tear, hang or fly off, tyres go flat or shred, wheels bend or break loose and paint is scratched; the driver limps home, pits for repairs or retires. On karts side pods and bumpers hang or come off, axles bend and wheels fold or roll away.
- **Race radio:** in every car race you hear the engineer of the driver on screen, and sometimes the driver: tyres, gaps, attack and defence, safety car, pit calls, damage, blue flags, the last lap. In the junior classes they talk more, in Grand Prix it is short and calm.
- **Pit wall:** every team has one, some better than others. It waits for a gap in the pit lane and on the track, tells the driver over the radio about traffic, tyres and time, and calls the car in. Most cars do one or two fast laps early, wait a minute or so in the garage and go again near the end, when the road is up to 0.6 % faster.
- **Driver:** warms the tyres by weaving and braking, takes a second slow lap if they are still cold, lets faster cars by and opens a gap before pushing.
- **What goes wrong:** missed flags, traffic, cold tyres, laps deleted for track limits. Good walls and experienced drivers get it wrong less often.
- **Growth:** every session adds a little experience, which helps in the next ones. After four sessions your own drivers' pages say how well they handle it, and the scouts of the junior programs say it about their National drivers (Teams, Junior programs).

In qualifying every car stands in its own garage, two per team. Only Grand Prix garages carry the number, flag and name of the driver above each car; the garages get richer from National to Grand Prix. Coming back, a driver stops at an angle in front of it, a jack man lifts the nose, four mechanics push the car in and a second jack man lifts the tail. If another run comes, Regional, GP Prospect and GP Challenger cars get new wheels there; National cars have their pressures checked. A signal man in front of the garage holds the car until the lane is free and sends it out. After a race the first three stop below the podium, everybody else lines up behind them in the pit lane. Up to four mechanics work on a car: two change the nose or the wheel, one holds or lifts the car, one waves it in and sends it off.

## Marshals who clear the track
Parts that come off a car or a kart stay where they land. Drivers steer round them; whoever runs over one pushes it on and can pick up a puncture. Two marshals leave the nearest post: one waves the yellow flag, the other waits at the edge for a gap, runs out, picks the part up and carries it behind the barrier. If a big part lies where everybody drives and no gap comes, the safety car comes out in the car series. The TV picture shows some of these runs.

## Picking up a stranded driver
At the National circuits a driver who stops far from the pits (more than about 350 m along the service road) waits behind the barrier until a marshal in orange overalls comes on a scooter, climbs on behind and is taken to the paddock gate. Nearer to the pits the driver walks.

## Factory teams
Grand Prix teams run works or partner teams beside Grand Prix: Aurelio Corse (endurance), Norvane, Highmoor and Solenti (open-wheel), Kronberg and Castellane (electric, endurance), Meridian (electric, open-wheel), Tessara (electric), Akagane (electric, endurance). At the end of a season each factory places up to two of its own drivers there: juniors for whom no seat came free, or its former Grand Prix drivers. They stay under contract, count first as reserve drivers, and can be called back while they are 29 or younger, finish near the top and hold 40 licence points. Data: `WORKS` in js/series.js, rules: `turn` and `others` in js/authority.js.

### Factory team days
After every round the scouts of the factories write down whom they saw. Only a driver who made a good impression over several weekends can be invited.

- **Karts, after round 8:** up to two kart makers invite up to three drivers each and put them against up to three of their own, in factory livery, on a circuit that suits the class. Three runs: first laps, after the change (what the engineer asks for), a short race. Watch them, look only at the numbers, or go straight to the verdict.
- **Cars, after round 10:** up to three factory teams of the endurance, electric and open-wheel series test one or two drivers against a reference driver. Results and comments only.
- **Verdict:** a seat (at most one per day), keep in touch, or no. Each director looks at one thing first. For your own driver you say yes or turn it down. A car seat needs your yes, because it leaves the road to Grand Prix.
- **Where:** Teams page, tab "Factory teams": what each team offers, whom it follows, open and past days.

## Scouts
Each of the nine junior programs has a head scout who keeps a notebook (js/scoutbook.js, saved as `bk`):
- **Memory:** wins, podiums, strong drives in a weak kart, steps forward, recoveries after a bad weekend and penalties raise or lower the impression. Each scout values some of these more than others. It goes on over the seasons and fades a little in winter.
- **Relationship:** from "Knows the name" to "A close relationship", which needs about eight weekends over at least two seasons. A scout who likes a driver comes back more often.
- **Future champion:** a scout can be sure to have found one, up to the age of 14. About two a season in the whole world of 1,000 junior drivers, and some of them are not.
- **To the top:** from the fourth round on a scout takes at most two names a season to the racing director, and strong cases of future champions to the team principal. Answers: sign, next free place, evaluation day, come back later, no. A team principal can make one extra place for one driver, which is very rare.
- **Own voice:** nine scouts write in nine ways (js/scouttalk.js) and look for different things. A report names real weekends, team mates and circuits of that driver, and two reports on one driver do not repeat each other.
- **Effect:** the answer counts when places are given out after round 5 and at the end of the season. The number of signings per season stays the same (six). A scout can also save a driver from being dropped, once.

## Drivers
Fifteen abilities decide lap times, passing, starts, mistakes, tyre use and rain. Children make more mistakes than grown drivers, and teams and scouts hold them against a driver less in karting than in KZ and cars.

In car races a safety car may come out after a crash: the field closes up, nobody passes, and the leader starts the race again.

**Style** stays for life:

| Style | How it looks |
|---|---|
| Late braker | Brakes last of all, turns sharply, early on the power. Likes slow corners |
| Smooth | Brakes early, calm hands, carries speed. Likes long, fast bends |
| Loose rear | Turns with a sliding rear and catches it. Likes tight circuits and rain |
| Planted | Wants a stable car and repeats the same lap. Likes long races |
| Fighter | Always busy at the wheel, on the limit from the first lap |
| All-rounder | No strong habit |

**Development path:** one-lap speed, late braking, racecraft, hard to pass, race management, feel for grip, cool head. In a three season test about half of everything a driver learned went into the best three abilities, before it was 29%. A change of path during a season counts from that round on; earlier work stays with the old path. Older saves keep every ability and result they had.

**Movements:** the head turns toward the point the driver reaches about a second later, as measured with a Formula 3 driver by [Land and Tatler](https://discovery.dundee.ac.uk/en/publications/steering-with-the-head-the-visual-strategy-of-a-racing-driver/). The body leans outwards gradually and sits back under braking.

## Uniforms
Everybody who drives for a team wears its printed uniform: twelve designs, chosen by the team, with sponsors, name and number. Pit crews wear a calmer version, drivers without a team plain cloth.

## Helmets
A driver keeps two colours and one motif for life. Children draw their own helmet; eighteen studios offer designs as a driver rises, from €380 to several thousand. For your own drivers you order in My drivers, the agency pays at once and the new helmet is worn from the next session on.

Helmets for one weekend: the race at home, the 50th or 100th start, the first race as champion, the last race of the year and Sakurano. They are rare in the lower classes and common in Grand Prix. Your own driver shows you the designs in My drivers; you order one or say no. It costs €950 in National up to €8,500 in Grand Prix.

## Season gala
Comes after the last round, when every championship is settled. Order of the evening: kart champions, prizes (most improved kart driver, rookie of the year, young driver of the year), National and Regional cars, endurance, open-wheel, electric and Aurora, GP Prospect and GP Challenger, the best Grand Prix team, and last the Grand Prix World Champion.

## Spare karts

A kart can fail before a session: engine, clutch, fuel, brakes, ignition, or damage from the last race. Factory teams, junior programs and top teams have a second kart for each driver, middle teams share one, small teams and families have none. Then the mechanics repair it, the driver starts from the back, or misses the session. Nobody changes karts during a race.

## Formation lap of National cars
Before the start the field drives one lap in grid order. There are no tyre blankets, so this lap is where the heat comes from: drivers weave, drag the brakes and spin the rear wheels in a short burnout before their grid place. Experienced drivers who adapt well arrive with warmer tyres. When the last car stands still, the five lights begin. "Skip to the start" jumps to the lights. In the rain nobody does a burnout and the tyres stay cool.

## Start and first lap of the car series
Not everybody gets away well: some react late, some spin the wheels, now and then an engine dies on the grid. Drivers with good starts do this less often. On the way to the first corner everybody has a plan that fits their style: dive to the inside, hang on round the outside, or hold back for a better exit. On cold tyres more braking zones go wrong. National is the wildest, Grand Prix the cleanest.

## Tyres of National cars
One dry compound, no tyre blankets. Every tyre has its own heat and wear, from sliding, locked brakes and wheelspin. Cold tyres grip less, worn ones too. Drivers push or save, and scouts see who looks after the tyres.

## Single-seater day
After rounds 4 and 9 a junior program invites six karters aged 13 to 16 to Auerwald. All drive the same car. The day: first laps against the program's own junior, one change asked for by the engineer, two laps on new tyres, ten laps on one set, a short race, plus simulator, fitness and interview. The verdict looks at how fast somebody learns: signed, invited back, watched or turned down, each with reasons.

## Profiles of drivers in cars

Pick a car category on the left and open Scouts, or click a name in a result, a news item or the search. The page shows a board of age against grade (or, with "Show as a list", the standings), with filters for age, strength and situation and a shortlist side by side. The grade comes from the results of the season and the abilities, both against the class. Beside it stands one driver: helmet, places in every round, driving style, twelve abilities against the average of the class, how well the change from karts went, three scouts in their own words, and the seasons before, karting included. Above National cars the figures compare drivers of the same class only.

## The menu during a race

The cup button opens the menu on the right, about two thirds of the picture. The race goes on at the left, and a line on top shows the lap, the leaders and the driver on screen, with buttons for going back, pause and full size. In windows narrower than 760 pixels the menu covers everything and the race waits.

## Kingsmere Aerodrome Circuit

National cars, 4.64 km, 15 m wide and level: a circuit on an old airfield with runways, hangars, a control tower and hedged fields around it. The width makes it the best place of the three for racing side by side.

## Signing, trust and confidence
- **Signing talk.** The driver, or a parent up to age 15, asks what you can do for them, where you see them in three years, why you and not another agency (or who comes first among your drivers), and what you think of the last race. Interest starts lower for the best drivers and when your name is bad. 56 or more signs; 44 to 55 asks for one more promise; below that they think it over, say no or sign with another agency.
- **Wishes.** Two of: your time, days on the track, help with the money, a place in a team, a junior program, school, straight answers. They are checked every round.
- **Sponsors.** On a sponsor day a named firm asks what it gets: a small sticker (certain, four rounds), a big name until the season ends (more money, may say no) or a day at the races (one payment). The money goes to the family, on the day they sign and then after every round. Three firms at most, good results keep a season sponsor for another year. A sponsor found by the family counts for the promise too. It pays entries and new tyres first, then fills a fund for tests, coaching and the first car seat.
- **Your income.** A share of the prize money for good places, and 15 % of every contract with a kart team, factory, junior program or race team (12 % in GP Challenger, 8 % in Grand Prix). Contracts run one to three seasons, are looked at after round 5 and agreed anew when they end. A driver without a team brings only prizes.
- **My drivers.** The names of your drivers stay at the top. Below them five tabs: Calendar, Training, Trust and contract, Offers and Profile. Training days add points to the focus (simulator, coach, test day) or to fitness (gym); the tab lists every day and what it added. The style stays for life, the path decides how a driver grows between seasons. Offers shows only teams that would really take the driver, with a chance.
- **Other agencies.** My drivers, Other agencies: five rivals with their drivers, contracts and earnings, ranked beside yours. Drivers who have a manager cannot be signed.
- **Invitations.** Junior programs and kart teams write to you when they want one of your drivers, sometimes several at once. Compare pay or price, coach, school and where it leads, read what the driver thinks, then accept or decline. Without an answer in two rounds the family decides alone, and trusts you less.
- **Who they are.** Every driver has a hero, a favourite Grand Prix team, a favourite circuit, habits, and some have brothers or sisters in racing. All of it counts when they choose a team and in how they feel.
- **Meetings.** What a driver talks about depends on the level: school, parents and engines in karting, the first flat and the first real interview in National to GP Prospect, licence points and strategy in GP Challenger, team orders, upgrades and headlines in Grand Prix. There is always an answer that does no harm; others are gambles that can bring more or cost trust. Under each answer you see what you know: the chance, what the driver likes, and whether you have used it a lot. The line in italics hints at the mood.
- **Team meetings.** A kart team, a junior program, a car team and a Grand Prix team can each give other things. What was granted or refused does not come up again until the results have changed.
- **Promises.** A meeting every round, enough rest, test days, a sponsor, school, a team place, a junior program. Kept promises raise trust and your name, broken ones cost 8 to 14 trust.
- **Rival agencies.** Kestrel Row, Tarn & Holloway, Polewards, Casa Vianello, Northmark Talent. They call when trust is low, now and then also for a star. A meeting before the next round can keep the driver; otherwise they pay you 40% of the contract.
- **On track.** Confidence gives momentum from -13 to +13. Above 78 it costs awareness and consistency, below 32 overtaking and starts. Trust decides how well training works.

## What happens next

Every outlook comes from the driver's own facts: who is just ahead and behind in the table, the team mate, the best and the worst circuit, weak abilities, the sponsor, when a scout visits next and which driver would lose the place. The rules behind them (season review, ages, progress points) are the ones the game really uses. Drivers in cars have the same section with their licence, team mate and next circuit.

## Regional and GP Prospect
Both classes race in the same way as the National cars: 20-minute qualifying on Saturday (National cars have 12), formation lap, race on Sunday (10 laps Regional, 12 laps GP Prospect). They can be watched when their series visits a circuit that is drawn.

National, Regional and GP Prospect each have fourteen teams with two cars. The driver panel names the team and the team mate; "Visit the team" goes to the garage, and to the truck of the eleven teams that have one in the paddock. The trucks are painted for the teams in the race.

The Teams page has a button "Car teams" with every team of the four classes below Grand Prix. Nine are tied to a junior program: its juniors are placed there first, and its scout reports on the team's drivers. Five are independent and rely on their chief engineer. Each page shows people, background, drivers, reports, three names for next season, titles and former drivers.

| | National | Regional | GP Prospect |
|---|---|---|---|
| Weight with driver | 600 kg | 675 kg | 690 kg |
| Engine | 1.4 litre turbo | 1.6 litre three-cylinder turbo, 272 hp | 3.4 litre V6, 380 hp |
| 0 to 100 km/h | 5.5 s | 3.6 s | 3.3 s |
| Top speed | 214 km/h | 240 km/h | about 270 km/h |
| Help to overtake | none | button for more power, ten presses of up to 15 s | flap in the rear wing |
| Tyres | one kind | one kind, wider | hard, medium or soft, chosen for each circuit |

The flap opens on up to three marked straights, from the third lap on, on a dry road without yellow flags, for a driver less than a second behind the car ahead. In qualifying it is free. It closes when the driver brakes. The panel of the driver shows the compound, the state of the wing or the presses that are left.

## Sakurano Street Circuit
A street circuit between concrete barriers: down one bank of a canal under cherry trees, a hairpin over the bridge and back up the other bank. The paddock is a night festival with food stalls, a stage and a desk where drivers who are free give autographs.

## Podiums
Karts have the podium of the kart track. National and Regional cars use the deck of the circuit, with trophies of their own. GP Prospect gets a deck with a video wall that shows each driver, stage lights, confetti and a bigger crowd. GP Challenger has a stage above the garages: a cooldown room where the first three watch the race again, a wide video wall, and the crowd on the start straight below. `#podium-challenger` shows the ceremony at a car circuit.

## Hands
Drivers of cars hold the wheel with closed fingers and pull the paddle with the forefinger at each gear change. On podiums the fingers close round the trophy, and mechanics hold the gun, the tyre and the jack the way they are made to be held.

Drivers also move on their own: they loosen their hands on a straight, check or wipe the visor, pull off a clear strip, complain about a rival, and celebrate after the flag. The winner celebrates most: both fists up through the halo, hands on the helmet, one finger; kart winners spread both arms or rise from the seat. Second and third raise a short fist, then a thumb or a wave.

## Autodromo di Castelnuovo

Only GP Challenger and Grand Prix race here, every season.
A circuit from the old days in the Italian wine country. A long concrete curve, banked 24 degrees, wraps round a hill with a walled town and a castle. Everybody takes it flat out, side by side, and brakes hard behind it.

## Test days in cars

After the last round, Regional teams invite National drivers and GP Prospect teams invite Regional drivers. The day has three runs: first laps with one change asked by the engineer, new tyres, a long run. Regular drivers of the class set the times to aim for. Every team then says whether it offers a seat, stays in touch or not, and why. An offered seat is taken over the winter. Open it from Home; watch a run or only read the numbers.

The ten Grand Prix teams hold a rookie test at the same time: one driver without a Grand Prix start in each team's car. Nobody gets a race seat that day, but the team remembers it when race seats, reserve and test roles are given out over the winter.

When a junior program asks the WCRA to let a driver skip a class, the driver is first tested in the higher class's car against its regulars. The report is worth up to 20 of the 100 points of the decision. This stays rare.

## Grand Prix

Ten teams with two cars each. Watch it at Auerwald, Kingsmere, Sakurano, Castelnuovo and Qasr Marin; the other rounds are calculated.

- **Qualifying:** 18, 15 and 13 minutes. After each of the first two parts the five slowest are out and all times are wiped. The red line on the tower shows who is in danger.
- **Race:** 305 km or two hours. Soft, medium or hard; two of them must be used, so everybody stops at least once. Tyres come warm from blankets.
- **Battery:** the bar in the driver panel is blue while the electric motor pushes and green while it charges. Within a second of the car ahead a driver gets overtake mode for the next lap. Drivers attack only with enough charge, so a car may follow for a lap to save up.
- **Passing:** faster cars pull away, worn tyres lose time every lap, and whoever has just been passed waits before striking back. Passing is hard at Qasr Marin and easy at Castelnuovo and Sakurano.
- **Team choices:** side pods, nose, front flaps, rear wing and suspension differ by team and season; the Teams page lists what each choice gains and costs.

## GP Challenger
The last step before Grand Prix: eleven teams with two cars each, watchable at Auerwald, Castelnuovo, Coolara Ridge, Isla Ceniza, Kingsmere, Qasr Marin, Sakurano and Valmont Park. Its ten rounds: Auerwald, Kingsmere, Isla Ceniza, Sakurano, Coolara Ridge, Port Aurelle, Qasr Marin, Lagoa Alta, Valmont Park and, always last, Castelnuovo. Circuits that are not drawn yet are run by the computer.

The paddock is a street of eleven team places: a tiled floor under a white roof, both cars on stands, engineers in an office above the workshop trailer, tyre ground, weighing and technical checks at one end.

| | |
|---|---|
| Qualifying | 20 minutes, two runs, new soft tyres for the second; pole gives 2 points |
| Sprint | 120 km or 45 minutes; the first ten of qualifying start in reverse order; points 10-8-6-5-4-3-2-1 |
| Feature race | 170 km or 60 minutes; one tyre stop is compulsory, not in the first five laps or on the last one, and both dry tyre types must be used; points 25-18-15-12-10-8-6-4-2-1 |
| Fastest lap | 1 point if the driver finishes in the top ten |
| Laps | Auerwald 30 and 42, Castelnuovo 29 and 40, Kingsmere 26 and 37, Sakurano 27 and 37 |

Cars start with fuel for the whole race and get quicker as it burns off. The timing tower shows the tyre type of every car; a filled ring means that the compulsory stop is done. Teams stop early to gain time on fresh tyres, answer a rival's stop, or stay out for a late attack. A stop takes 3 to 5 seconds, sometimes much longer when a wheel sticks. In rain everybody runs wet tyres and no stop is needed.

The race can be watched at two or four times the speed.

## Opening the game

The game opens on the menu (Home). Cards show every series that can be watched this weekend, with the circuit and the next session; nothing is prepared before the viewer picks one. With own drivers or a weekend already begun, the usual banner follows below. Links that ask for a certain race or ceremony still go straight there.

## How the car classes race
From the National cars up, drivers do not sit on a gearbox for a whole lap. In fast corners the air of the car ahead costs grip, so they hang back about half a second, close up on the straight, and attack for a lap or two before they let tyres and battery recover. A driver who is not alongside at the corner gives it up. The gaps follow official timing of real F1, F2, F3 and F4 races: after the first lap of a Grand Prix the fifth car is about 2.5 seconds behind the leader and the last one about 14.

## Your agency
You start with a tent and room for three drivers. The place grows in five steps, and with it the room, the desks for assistants and the drivers who will talk to you.

| Place | Once | A season | Drivers | Desks |
|---|---|---|---|---|
| Tent and a table | free | free | 3 | 0 |
| Motorhome | €4,000 | €1,200 | 7 | 1 |
| Hospitality trailers | €24,000 | €12,000 | 14 | 4 |
| Two floors and a terrace | €95,000 | €45,000 | 24 | 8 |
| Agency house | €360,000 | €130,000 | 40 | 14 |

You look after three drivers yourself. Every driver manager you hire takes four to six more and runs their whole plan: meetings, coaching, tests, team and sponsor days, well or badly depending on who fits whom. These drivers want you in person only after signing, when another agency calls or after a broken promise. Others find sponsors, scout, negotiate contracts or train; performance coaches hold the coach sessions and race engineers prepare simulator and test days, so those days bring more, and the coach sessions and the simulator cost you nothing.

Every driver has a direction: balanced, push (hard sessions, less energy), protect (rest, school, more meetings) or get a seat (teams and sponsors first). Whoever plans the days follows it, and drivers have an opinion on it.

My agency opens with the round report: what only you can decide, the plan and direction of everybody with one button that plans the round for all of them, and what the last round brought for each driver.

About money: Rent and salaries come off after every round. Below zero for two rounds an assistant leaves, later the place is sold for half and you move one size down; the drivers see it and trust drops. "Save for it" keeps the assistants from spending money while you save for the next place.

Your place stands in every paddock: at circuits for cars beside those of the two largest other agencies, in the kart paddocks alone and at most in its third size, because there is no room for more. "Go there in the paddock" on the page My agency shows it. The sums are own choices, tuned in test seasons, not researched figures.

**Goals.** A new career begins with six guided steps through the first weekend; "I know my way" switches them off. Every season has three targets, safe, ambitious and bold, that fit your drivers. Reaching one raises your reputation, missing one costs nothing, and until round 4 you can change three. My agency, Goals also lists twenty firsts of your career, from the first signature to World Champion.

**Backing a driver.** Under My drivers, Trust and contract, you can pay a season of coaching and extra tyres for a driver. Your share of that driver's contracts and prizes is then four points higher for three seasons. Pick well: a driver who disappoints never pays it back. If another agency takes the driver, it pays you half of what is still missing. Possible until round 7, and no longer needed in Grand Prix.

**Reputation.** A number from 0 to 100. Every agency starts with 36 points; good results, drivers in higher classes, their trust, more drivers and a bigger place add to it, poor results and low trust take away. It follows that value slowly, so a name takes seasons to build. Podiums, new contracts and kept promises lift it at once; broken promises and drivers who leave cost it. The better it is, the easier families say yes.

## The pit lane as the menu
The game opens on a picture of the pit lane with eight numbered places: watch a race, my drivers, scouts, points and champions, calendar, teams, news and my agency. The next race and what waits for you stand on the right. Every place is also in the line at the top.

## Looking around in the paddock

The button "Paddock" (key O) takes you there while the race goes on. Drag to turn your head, scroll or pinch to come closer. Names float above the places in sight; click one to walk there, or pick from "Places", which lists garages, team houses, trucks, families, the podium and the agencies. In the kart paddocks people have names too: click one to see whose family or mechanic it is, and go on to the page of the driver.

## Several races at once
Off unless switched on under Settings, Races, Several screens. Then, during a kart heat, a final or a car race, "Races" (V) shows up to four other races of the weekend on small screens. Click one, or press 6 to 9, to put it on the big screen: it goes on from the lap it has reached, and the race you left goes on small. "Choose" picks the races, "Follow my drivers" picks the ones with your drivers. A bell rings when something happens to one of them. Results count in the career. Qualifying and test days are not shown small.

## Champions
Points, "All champions" lists the first three of every series of a season: the single-seaters from Grand Prix down, the other car series, then karting.

## When a family runs out of money
A family without a team pays for the season itself. Sponsors, your backing and sometimes luck fill the gap; an engine failure or lost work opens it. With too little money a driver stays at home for single rounds, or the season ends early. For your own drivers the pit lane panel tells you before the round, and you can pay that round yourself. After two rounds at home and with no help, a family may give up at the end of the season.

## Inside the team
In the car classes every team has a principal with a way of working and an opinion about each driver. Good results against the strength of the car, and beating the team mate, raise the trust; refused orders cost it. A team may name a number one. In GP Prospect, GP Challenger and Grand Prix the pit wall may then ask the other driver to move over or to hold position, and the driver may say no. Two warnings and still no results, and the seat is gone at the end of the season.
For your own drivers, My drivers, Trust and contract shows all of it. There you choose what the driver does with an order, and once per race weekend you can talk to the principal: for equal treatment, for the first place in the team, against an order, or about what has to get better. It can fail.

## Commentary
Two commentators speak during every race, sound only. The first calls what happens, the second explains it and remembers: who crashed with whom, who fought for a title, who is new in the class, who won last time. They follow the whole race and pay more attention to the front, to your drivers and to the driver you watch. They say nothing in qualifying and tests. Settings, Commentary: On, Browser voice or Off.
