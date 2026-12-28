// Plain data of the pits of a circuit for cars (Auerwaldring), shared by the scenery (pitroad.js, pitgear.js, paddock.js) and by the race. Metres, world axes; headings as everywhere: 0 = +z, PI/2 = +x (the way the
// cars run on the straight and in the pit lane). Lateral offsets are measured from the centre line of the pit lane, + = driver's left = towards the garages.
import {CS} from './carclass.js';import {height,PIT} from './surface.js';import {LOOK} from './gpteams.js';
export const TEAMS=[['BRANDT MOTORSPORT','#1746a2','#ffffff'],['HALVORSEN RACING','#c8102e','#f4f4f0'],['TALBRUNN GP','#0f5a3c','#f2c12e'],['VEKTOR SPORT','#15171c','#19c3e6'],['REDFERN RACING','#e8450e','#14161c'],['MÜHLBACH','#f2c12e','#14161c'],['NORDHAL ACADEMY','#0d5c4a','#f0f0ea'],['AURELIS JUNIORS','#0b2f8a','#f2c12e'],['KESTREL RACING','#e9e9e6','#0b3c7d'],['DELTA NINE','#5a1fa8','#ffe14a'],['FORGE & FINCH','#2a2d33','#e8450e'],['RHEINWERK','#8a1f3a','#f4f4f0'],['OAKFIELD','#1e6b3a','#ffffff'],['LUMEN RACING','#0e8fb0','#ffffff']];
if(CS.key==='cha')TEAMS[12]=['SERIES LOGISTICS','#e9e9e6','#0b3c7d'];   // the trucks of the organiser
if(CS.key==='gp'){LOOK.forEach((L,i)=>TEAMS[i]=[L.name.toUpperCase(),L.a,L.b]);for(const i of[10,11,12,13])TEAMS[i]=['SERIES LOGISTICS','#15181c','#e9e9e6']}
const DW=CS.wb-2.75; // the longer classes: their front wheels stand further forward
const PX=[101,94.6,88.2],LANE=-74.5,X0=-104,N=PIT.bays,ZS=-79.2,E=Math.PI/2,y=(x,z)=>height(x,z)+.036;
export const PITS={
  lane:{z:LANE,w:8,fast:[-75.9,-72.1],working:[-83.6,-75.9],heading:E,speed:60, // z ranges: fast lane beside the teams' stands on the pit wall, working lane before the garages; PIT.in runs along the lane to x=175, PIT.out from x=-110
    lIn:x=>PIT.inL-(175-x),lOut:x=>x+110},          // distance along PIT.in / PIT.out for a place x on the straight part (PIT.thru has the same distances as PIT.in)
  limit:{in:{x:-330},out:{x:185}},light:{x:150}, // painted lines where the 60 limit starts and ends, stop line at the pit exit light
  // i = 0..27 from the entry end, two bays a team: team = TEAMS[i>>1]. x,z = centre of the painted stop box (5.4 x 3.2 m), stop = x where the nose tip should come to rest
  bays:Array.from({length:N},(_,i)=>{const x=PIT.bayX(i),p=i%2?1:-1;return{i,team:i>>1,x,z:ZS,y:y(x,ZS),heading:E,lat:LANE-ZS,box:[5.4,3.2],stop:x+2.45,
    crew:[[x+1.95+DW,ZS+1.45,Math.PI+.35],[x+1.95+DW,ZS-1.45,-.35],[x-1.35,ZS+1.45,Math.PI-.2],[x-1.35,ZS-1.45,.2]], // four mechanics at the wheels: x, z, heading (front right, front left, rear right, rear left)
    jack:[x+3.15+DW,ZS,-E],nose:[x-p*2.2,-86.9,Math.PI],              // where the jack man stands ahead of the nose; where one stands to take a nose from the rack in the garage
    garage:{x,z:-89.2,axle:-90.8,heading:0,door:-84,free:[3,6]}}}),                         // the car's place inside, nose to the lane; free = width and depth of floor that nothing stands on, open all the way to the door (5.8 m wide, 3.3 m high)
  penalty:{x:116,z:ZS,y:y(116,ZS),heading:E,lat:LANE-ZS,box:[7,3.2],stop:119,marshal:[[119.6,-83.7,-.6],[112.6,-83.7,.5]]},
  // deck in front of race control. steps: x, z, height of the top above the deck, for places 1, 2, 3. The crowd stands below, on the pit lane
  podium:{x:89,z:-83.9,y:height(89,-83.9)+3.35,heading:0,deck:[11,4.2],back:-86,steps:[[89,-84.5,.78],[87.25,-84.5,.52],[90.75,-84.5,.30]],step:[1.7,1.2],door:[93.4,-85.9],crowd:{x0:81,x1:104,z0:-77.6,z1:-76.1,y:height(89,-78)}},
  // closed park after the race: places for the first three below the podium, alongside the lane, centre of the car (rear axle 1.5 m behind), nose to +x; the crowd stands in three rows on the lane side of them; the others stand side by side with their noses to the lane beyond the penalty box, 0 nearest to the garages
  parc:{top:[0,1,2].map(k=>({x:PX[k],z:-79.2,heading:E,box:[5.2,2.4]})),others:Array.from({length:25},(_,i)=>({x:122.6+i*2.6,z:-81.35,heading:0,box:[2.5,5.0]}))}};
export default PITS;
