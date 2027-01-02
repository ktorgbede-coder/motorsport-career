// Live commentary, sound only. Three parts that know nothing of each other:
//  Director  listens to race.events and the gaps, ranks what it finds and decides what is said, when, and what is left out
//  WRITERS   turn a moment into lines: [{who:'lead'|'color',bits:[{name,hot}|{text,hot,id}]}]. `book` is the game's own
//  VOICES    speak lines: play(lines,done) returns the length in seconds or 0, stop() falls silent
// Another writer or voice needs the same two calls and an entry in the table. Made by build/voice/make.py from commentary.src.js and book.txt
const BOOK=`# key [hot]  | one line of commentary per row. {a,} {b,}: drivers ( ! = shouted, , = flowing ). >> = the second commentator answers.
@start hot
Lights out! And away we go!
Lights out! We're racing!
Off go the lights, and off they go!
@turn1 hot
Here comes the first corner, and nobody wants to lift!
Into turn one, and there's not much room!
Down they go to the first corner, side by side!
The whole field squeezes into turn one!
@lead1 hot
{a!} Leads them through the opening corners!
{a!} Comes out in front!
Clean through the first corners, and it's {a!}
{a!} In the lead, and already trying to get away!
@steal hot
{a!} Takes the lead on the opening lap! >> What a launch. That was all about the first few metres.
Pole position counts for nothing here! {a!} Has the lead!
{a!} Has stolen it at the start! >> Brave, and perfectly judged.
@lead hot
{a!} Takes the lead!
{a!} We have a new leader!
For the lead! {a!} Through!
{a!} Hits the front! >> That has been coming for a few laps.
{a!} Takes the lead from {b!}
There it is! The change for the lead! {a!}
{b,} can't hold on! {a!} Leads!
@in hot
{a!} Brakes later than {b!} And it pays off!
Inside line, late brakes, job done! {a!}
{a!} Throws it down the inside!
{a!} Up the inside! Done!
{a!} Dives down the inside! >> Late on the brakes, and it still made the corner. Lovely.
{a!} Finds the gap on the inside of {b!}
Down the inside goes {a!}
{a!} Straight past {b!} >> The other car simply had no answer there.
{b,} leaves the door open, and in goes {a!}
{a!} That's how you do it! >> Set up a whole corner earlier. Very clever driving.
@out hot
{a!} Hangs on round the outside of {b!}
The long way round for {a!} And it sticks! >> Most drivers wouldn't even try that.
{a!} Round the outside! What a move!
Round the outside of {b!} It's {a!} >> You need real courage to hang it out there.
{a!} Takes the long way round, and it works!
Oh, that is brave! {a!} Around the outside!
{a!} All the way round the outside! >> That only works if you trust the driver next to you.
@pass
Good work from {a,} That's another one done.
{a,} moves up a place at the expense of {b,}
{b,} can't keep {a,} behind any longer. >> It was only a matter of time.
{a,} picks the right moment, and {b,} drops back.
{a,} squeezes past {b,}
{a,} gets by {b,} and sets off after the next one.
{a,} finds a way past {b,}
And there goes {a,} past {b,}
{b,} loses out to {a,}
{a,} makes it stick.
Another place gained by {a,}
{a,} is through. >> Simple, clean, no fuss.
{b,} has to give way to {a,}
@force hot
{a!} Forces the way through! >> The stewards will want another look at that.
They touch! But {a!} Gets the place! >> That was firm. Maybe a bit too firm.
{a!} Elbows out there! {b!} Is not happy!
@gift
{b,} makes a mistake, and {a,} says thank you very much.
A small error from {b,} and that's all {a,} needed.
{b,} runs wide! {a,} picks up the place. >> That's the pressure telling.
@back hot
{b!} Had it for a moment, but {a!} Wants it back!
Now it's {a!} Again! What a fight!
{b!} Lost it, and now {a!} Takes it straight back!
And back comes {a!} >> These two are not finished with each other yet.
It's changed again! {a!} Back in front!
{a!} Answers straight away!
@podium hot
{a!} Is up into the podium places!
{a!} Into third! >> And that means a trophy, if it stays like this.
That move puts {a!} On the podium!
@battle
{b,} wants this place, and {a,} doesn't want to give it up.
This is the one to watch right now. {a,} ahead of {b,}
Less than a second between {a,} and {b,}
{b,} has caught {a,} and now comes the hard part. >> Catching is one thing. Passing is another.
{a,} checks the mirrors, and there is {b,}
{a,} and {b,} could be covered by one umbrella.
{b,} tries to get into the slipstream of {a,}
Look at this fight! {a,} and {b,} nose to tail.
{b,} is right behind {a,} now. >> You can see the nose twitching left and right. Something is going to happen.
There's nothing between {a,} and {b,}
{b,} fills the mirrors of {a,}
Keep an eye on this one. {b,} is hunting down {a,}
{a,} under pressure. {b,} is all over the back of that car.
{b,} has been sitting behind {a,} for a while. How much longer?
@battlelead
First against second! {a,} with {b,} right there.
{b,} is not letting {a,} get away. >> The one in front has clean air. The one behind has the better view.
Will {b,} have a go for the lead? {a,} is waiting for it.
{a,} can't shake off {b,}
The lead is under threat! {b,} is filling the mirrors of {a,}
The fight for the lead is on! {b,} is right behind {a,}
{a,} leads, but only just. {b,} is within striking distance.
It's closing up at the front! {a,} and {b,} first and second.
{b,} can smell the lead now. >> The leader has to be perfect from here.
@train
We have a queue forming, and {a,} is at the head of it.
Look how many are stuck behind {a,} >> Nobody wants to be the first one to try, because you can lose two places doing it.
{a,} is holding up a whole line of cars.
@hold
{b,} tries, but {a,} shuts the door. >> Good defending. Fair, but firm.
Not this time! {a,} stays ahead.
{a,} holds on! {b,} will have to think of something else.
{b,} looks left, looks right, but there's no way past {a,}
@contact hot
Contact! That's {a!} And {b!}
Oh! They've come together! {a!} And {b!}
That's contact between {a!} And {b!} >> Hard to say who was at fault. Nobody wanted to give way.
@spin hot
{a!} Round it goes! >> Just a touch too much throttle on the way out.
{a!} Is in a spin!
Big trouble for {a!} Facing the wrong way!
{a!} Loses the back end!
@off
{a,} is off the road!
{a,} goes wide, and that will cost time. >> A tiny mistake. At this speed there is no such thing as a tiny mistake.
Too much speed from {a,} and it's out across the run off.
{a,} takes to the grass!
@lockup
{a,} locks a wheel there. >> You'll feel that flat spot in the steering for the rest of the race.
Smoke from the tyres of {a,} Far too late on the brakes.
@retire hot
{a!} Is out of the race!
That's the end of the day for {a!} >> What a shame. All that work, and it's over in a second.
{a!} Is climbing out. Race over.
Oh no. {a!} Can go no further.
@retirelead hot
The leader is out! {a!} Is out! >> You have to feel for the whole team. That was theirs to lose.
@puncture hot
{a!} Has a puncture! >> It's a long way back to the pits on three tyres.
Look at that tyre! {a!} Is in trouble!
@damage
{a,} has lost part of the front wing. >> That car will push wide in every corner now.
There's damage on the car of {a,}
@yellow
Yellow flags are out. >> No overtaking through there. Everybody has to slow down.
Yellow flags, and the marshals are on their way.
@clear
The track is clear again.
Green flags. Everybody can push again.
@safety hot
Safety car! The safety car is out! >> And there goes every gap they built. The whole field will close up.
It's the safety car! >> Some people on the pit wall will be very happy, and some will not.
@behind
Still behind the safety car. >> Weaving, braking, anything to keep some heat in the tyres.
The field is all together now. >> Somebody worked very hard for that gap, and it's gone.
We're waiting for the track to be cleared. >> Good moment to take a breath. It won't be quiet for long.
@safetyin
The safety car comes in at the end of this lap. >> Watch the tyres now. They'll be cold, and the first corner will be a lottery.
Lights off on the safety car. We're about to go again.
@restart hot
And we're racing again!
Green flag! Go, go, go!
@fastest
Fastest lap of the race, and it belongs to {a,}
{a,} has just set the fastest lap.
Nobody has gone quicker than that. Fastest lap, {a,} >> And look how calm the hands were.
@pitin
{a,} comes into the pits.
{a,} turns in for fresh tyres. >> The first lap out of the pits will decide if that was the right call.
Into the pit lane comes {a,}
@pitfast
A very quick stop for {a,}
@pitslow
That's a slow stop for {a,} >> A wheel didn't want to go on. Those seconds are so hard to win back.
@penalty
The stewards have made a decision. A time penalty for {a,}
Penalty for {a,} >> I think that's fair. You can't do that and expect to get away with it.
@jump
{a,} moved too early at the start. That will be a penalty.
@limits
{a,} has been warned about track limits. >> One more, and it gets expensive.
@gap
{a,} leads by a comfortable margin now.
{a,} is quietly driving away from everybody. >> That's the thing with a good leader. It looks boring, and it's incredibly hard.
At the front, {a,} has this under control.
@order
Let me take you through the order. {a,} leads, {b,} is second, and {c,} is third.
So, at the front it's {a,} then {b,} then {c,}
{a,} from {b,} and {c,} in the top three.
@charge
Where did {a,} come from? So many places made up already!
{a,} keeps picking them off, one by one. >> Started a long way back, and didn't get the memo.
What a drive this is from {a,} >> That's the sort of race that team bosses write down.
@slide
It's all going the wrong way for {a,} today.
{a,} has lost one place after another. >> Those tyres look finished to me.
@rain
It's wet, it's slippery, and nobody knows where the grip is. >> Look for a line nobody else is using. That's where the grip will be.
The spray is so bad that they're driving almost blind back there.
@tyres
The tyres are starting to go off now. >> From here it's about patience. Slide the car once, and you pay for it for three laps.
Watch the tyre wear. Some of them have taken far too much out of the tyres.
@half
We're at half distance.
Halfway there. >> And this race is a long way from being decided.
@togo10
Ten laps to go.
@togo5
Five laps to go. Now it counts.
Five to go! >> If you have something left, this is the moment to use it.
@togo3
Three laps to go!
@togo2
Two laps to go!
@last hot
This is the last lap!
Final lap! {a!} Leads! >> Just bring it home now. Nothing clever.
Last time round! {a!} Can almost see the flag!
@win hot
{a!} Takes the win!
{a!} Wins it!
And the winner is {a!}
Across the line! {a!} Wins!
@wincolor
>> Great drive. Calm when it mattered, and quick when it counted.
>> That win was built lap by lap. Wonderful to watch.
>> Nobody else really had an answer today.
>> You could see how much that one meant.
@winclose
>> What a finish! You could have thrown a blanket over them.
@wincharge
>> From that far back on the grid! I did not see that one coming.
@second
{a,} is second, and {b,} completes the podium.
{a,} and {b,} join the winner on the podium.
# ---- what the commentators remember
@m_gone
>> These two have history. One of them ended the other's race before, and nobody has forgotten it.
>> I wouldn't expect any presents here. The last big accident between these two was not a friendly one.
@m_title
>> These two fought for a championship once. It never really stopped.
@m_hits
>> Every time these two meet, somebody loses a piece of bodywork.
>> They've touched before. More than once. Keep watching.
@m_swaps
>> They always do this. Put these two next to each other, and they swap places all afternoon.
>> I remember another race where they passed each other again and again.
@m_win
>> There's a score to settle here. One of them took a win from the other right at the end.
@m_clean
>> What I like is the respect. They have raced wheel to wheel before, and never left a mark.
@m_reunion
>> They've known each other since they were kids in karts. And here they are again.
@m_rival
>> There's no love lost between these two.
>> These two are proper rivals. You could feel it on the grid this morning.
@tmorder
Team orders! {a,} has just been told to move over. >> That's never a nice message to get. Let's see what happens now.
The pit wall wants to swap the two cars. {a!} Has to give up the place. >> They think the car behind is quicker. The numbers say yes. The heart says no.
{a,} is being asked to let {b,} go by. >> And now we wait. You can almost hear the silence on the radio.
@orderhold
Hold position, says the pit wall. No more fighting between these two. >> They want both cars home. I understand it. I don't have to like it.
{a,} has been told to stay behind {b,} >> That'll be a long drive to the flag.
@orderok
{a,} moves over, and there goes {b,}
And there's the swap, just as the team wanted. >> Very professional. But there'll be a conversation about that tonight.
{a,} lifts, and the place is gone. >> The team will remember that. At least, that's what they always say.
@orderno
{a,} is not moving over! >> Well, well. The team boss won't enjoy that.
The order was clear, and so is the answer. {a,} stays in front! >> I've seen friendships end over less than that.
No way through! {a,} Stays in front of {b,}  >> There's going to be a very long meeting after this.
@orderbroke
{a,} was told to hold position, and has no intention of doing it! >> You don't tell a racing driver to stop racing. Good luck to the pit wall.
@m_one
>> Same team, but only one of them is the number one. Keep an ear on the radio.
>> One of these two gets the new parts first. The other one knows it, believe me.
@m_order
>> There was an order between these two not long ago, and it was ignored. I don't think they've had dinner together since.
>> They share a garage, but they don't share much else at the moment.
@h_warned
>> There's pressure here. The team has had a serious word about the results.
>> The boss wants more, and has said so out loud. Every place counts today.
@h_last
>> This could be one of the last chances to keep that seat.
>> The team has started to make phone calls. That tells you everything.
@h_one
>> The whole team works around this car now. Number one, no discussion.
@h_two
>> Officially there's no number two in that team. Ask the mechanics, and they'll smile at you.
@h_loved
>> The team boss wouldn't swap this driver for anybody. You can hear it every time they speak.
@m_mates
>> And they drive for the same team. Somebody on that pit wall is holding their breath.
>> Team mates. The one rule is don't touch each other. Let's see.
@m_family
>> Same surname, same family. Imagine dinner at home tonight.
@h_rookie
>> First year in this class. Everything is new, and it still looks natural.
>> And this is a first season at this level. You wouldn't know it.
>> Still a rookie in this class, remember. Still learning these cars.
@h_champ
>> That's a champion you're watching. Last season's title says enough.
@h_leadpts
>> The championship leader, don't forget. Every one of these points matters.
>> And that's the points leader, so the others will be looking at the scoreboard tonight.
@h_won
>> Won the last time out as well. This is turning into a habit.
@h_streak
>> Another one! That's a winning run, and nobody seems able to stop it.
@h_first
>> And I think that's a first win in this series! You never forget that one.
@h_here
>> Has won here before. Some drivers just have a circuit.
@h_old
>> One of the most experienced drivers out there. That helps on a day like this.
@h_young
>> And so young! It's easy to forget that when you watch a drive like this.
@h_junior
>> Backed by a Grand Prix team's junior program, so the right people are watching.
@h_dry
>> No podium yet this season. This could change a few things.
@h_talent
>> Remember the name. I really think there's a big future there.
@h_wet
>> And always strong in the rain. It was no surprise to see that.
@p_title
>> The title race is wide open. There's hardly anything between the top two in the points.
>> Look at the championship. The top two are almost level on points, and both know it.
@p_final
>> It's the last round of the season. There's no next time. Everything gets decided today.
@p_early
>> It's early in the season, so nobody really knows where they stand yet.
@h_title
>> Has won a championship before, on the way up. That experience doesn't go away.
@h_near
>> So close to a win so often this season. It has to happen at some point.
@h_mine
>> That's one of the drivers people keep asking me about in the paddock.
>> Well managed, that career. Always in the right place at the right time.
@h_years
>> Has been in this class for a good few years now. Knows every trick.
@h_kart
>> I remember this one in karts. Exactly the same style, just a bigger machine.
>> You can still see the karting years in that driving.
@h_pass
>> One of the best overtakers out there. If there's a gap, it will be used.
@h_def
>> And so hard to pass. You need to do it twice before it's done.
@h_tyre
>> Very kind to the tyres, too. That often pays off late in the race.
# ---- opening words
@hello_kart
Welcome to trackside. The engines are running, and it's time to go karting.
Hello and welcome. It's race day, and the grid is full.
@hello_nat
Hello and welcome. Young drivers, real cars, and a lot to prove. This is where it starts.
@hello_reg
Welcome back. Quicker cars, bigger names, and no place to hide.
@hello_pro
Good afternoon. We're on a Grand Prix weekend now, and the whole paddock is watching.
@hello_cha
Hello, everybody. One step below the very top, and every one of these drivers wants that step.
@hello_gp
Good afternoon, and welcome. This is the Grand Prix.
It's Grand Prix day! The best drivers in the world, and nowhere to hide.
@pole
Starting from the front today, {a,} >> Clean air and a clear view. All you have to do is not waste it.
On pole position, {a,} with {b,} alongside.
@form
They're on the formation lap. >> Getting heat into the tyres and the brakes. It looks slow, but it matters.
@grid
The grid is forming up. Nearly time.
Watch the lights.
`;
const NAMES=`Aabenraa Aagaard Aalbers Aaltonen Abadie Abankwa Abascal Abbey Abbotsleigh Abdelkhalek Abendroth Abercrombie Abernathy Abouyoub Abrantes Abreu Accardi Acevedo Achard Acharya Acheampong Achour Achterberg Ackerknecht Ackermann Acquah Adamec Adamowicz Addo Adjei Adomako Afriyie Agashe Agbeko Agoston Aguero Aguiar Aguirregabiria Agyei Agyeman Ahlberg Ahlefeldt Ahluwalia Ahn Ahokas Aidoo Aissaoui Aizawa Akamine Akerblom Akiyama Akoto Akuffo Alaoui Alatalo Alberghini Albertsen Alblas Albornoz Albuquerque Alcaraz Alderete Alderman Aldersley Aldgate Alencar Alinder Allaire Allemand Allerton Almada Almkvist Alsina Altamirano Altmeyer Alvarado Alvarenga Amankwah Amano Amaral Amblard Amelung Amenabar Amissah Amoretti Amorim Ampofo Amponsah Amrani Anane Anchorena Andermark Andrada Andrade Andreasen Andrzejak Anguiano Aning Ankersen Ankrah Annan Ansah Anselmi Antal Antunes Antwi Aouad Aoyama Appelboom Appiah Applewhite Appleyard Apte Aragao Arakawa Aranda Aranguren Arany Araripe Archambault Archambeau Armitage Arriaga Arribas Arrington Arroyabe Arruda Arsalane Arthur Aryee Arzuaga Asakura Asamoah Asante Ashcombe Ashgrove Ashworth Asiedu Asplund Assis Assuncao Astudillo Atherstone Atherton Atta Aubertin Aubuchon Auerswald Augustyniak Autio Avalos Avellaneda Awasthi Awuah Axelsen Ayew Azeredo Azevedo Azoulay Azuma Baah Baardman Babos Bacelar Bachhuber Backlund Baddou Badenhorst Badrinath Badu Bae Baek Bagchi Baggesen Baidoo Baillargeon Bainbridge Bajwa Bakhuizen Bakonyi Balaguer Balakrishnan Balazs Balbuena Baldessari Ballantyne Ballinger Balmaseda Balogh Balsemao Balslev Ban Bancroft Bandeira Bandeirante Banerjee Bang Banhidi Bapat Barahona Barakat Baranowicz Barbagallo Barcellos Barfoed Barksdale Barna Barraclough Barragan Barrientos Barrington Barroso Bartha Barthelemy Bartos Bartoszek Bartunek Barua Basak Basson Basualdo Bathurst Batista Baudouin Baumhauer Baxley Beauchamp Beauchemin Beaudry Beaufils Beaumont Beausoleil Beckinsale Beckwith Bedekar Bediako Bednarek Beekman Behringer Bekker Belanger Belghiti Belgrano Belhaj Belkacem Bellandi Bellbird Bellegarde Bellweather Beltranea Benabdellah Benali Benavidez Benchekroun Benda Bendtsen Benedek Bengoechea Benhima Benjelloun Benkirane Benmoussa Bennani Bensaid Bensouda Benvenuti Benyahya Beranek Bergendahl Bergeron Bergstrand Bergvall Berkelaar Berlanga Bermudez Berrada Berrigan Berthelot Bertolazzi Bettencourt Bezdek Bezerra Bezuidenhout Bhagwat Bhandari Bhargava Bhattacharya Bhengu Bhosale Bianchetti Bickford Bielawski Biernacki Bihari Bilek Bin Birdsong Birkedal Birkenfeld Birtwistle Bisgaard Biswas Bittencourt Bjerregaard Bjorkegren Blackall Blackburn Blackmore Blackwood Blaha Blanchet Blankenburg Blankson Blaszczyk Blaxland Bleeker Bletchley Bloemendaal Blomgren Boahen Boakye Boateng Boatwright Bodnar Boersma Boesen Bogaards Bogucki Bohlin Bohorquez Boisselier Boisvert Bondesson Bonfiglio Bong Bonnefoy Bonsu Bontekoe Boo Boomsma Booysen Bordaberry Borges Boros Borowiec Borregaard Borsellini Borsos Bosman Botchway Botelho Bothma Bouabid Bouazza Bouchard Bouchta Boukhari Boulanger Bourassa Bourdelle Boutaleb Bowen Braakhuis Brabec Bracegirdle Brackley Braga Bragança Bragatto Braithwaite Bramhall Brancaleoni Brandao Brandsma Brandstrup Brantley Brattstrom Breitenbach Brescello Brew Brezina Bridgeforth Brinkmann Brisbourne Brisebois Brito Brizuela Broadbent Broadhurst Brockhaus Brolin Bromfield Brossard Broussard Brouwer Bruhn Brzezicki Buabeng Buchholtz Buckner Budzynski Buhl Buitenhuis Bundaleer Bundgaard Bundsgaard Burdekin Burgueno Burnside Bustamante Bustos Buthelezi Bystrom Byun Caballero Cabanel Cabral Cabrera Cadieux Cadwallader Caetano Calatrava Caldeira Calderwood Calfucura Callaghan Callahan Calligaris Calmon Camacho Camargo Camerini Cameron Campelo Campodonico Campori Camposanto Candeias Cantabrana Cantarella Caprioli Cardenas Cardinal Cardoso Cardozo Carmichael Carmody Carnegie Carneiro Carpentras Carrascosa Carrilho Carrington Carstensen Cartmell Cartwright Carvalhal Carvalheira Casagrande Casares Casariego Cascais Cassagne Castagnoli Castanheira Castanho Castellote Castleberry Catalano Cavalcanti Cavalletti Cebrian Ceccherini Cederlund Cejas Cele Cermak Cerqueira Cervantes Cha Chabrol Chae Chafik Chagas Chakraborty Chalumeau Chalupa Chamberlin Chami Champagne Chandran Charaf Charbonneau Charpentier Chastagnier Chatterton Chaudhary Chauhan Chaumont Chaves Chazarreta Cheltnam Cheon Cheong Cherkaoui Chevrier Chiba Chisholm Chitnis Chmielarz Cho Choi Choudhury Chraibi Chrobak Chu Chun Chvojka Cieslewicz Cifuentes Cihlar Cimarosti Cisneros Claasens Claassen Clairville Clarendon Clayborne Clemmensen Clermont Clitheroe Coburg Coelho Coetsee Coffie Coimbra Colangelo Colebrook Colombres Colquhoun Colston Combescure Conradie Cootes Copeland Copperfield Coquelin Cordeiro Cordovil Cordovilla Corominas Correia Corrigan Corriveau Corsetti Cortesao Corvalan Costantini Couperus Courchesne Courtemanche Coutada Coutinho Couturier Covarrubias Covington Crabtree Cranleigh Crawford Crenshaw Cristofori Cronje Cruzeiro Csanyi Csaszar Cseh Csizmadia Csonka Cuellar Culbertson Culpepper Cunnamulla Czajkowski Czarnota Czerwinski Dabkowski Dabney Dadzie Dahlgren Daigneault Daimon Dalgaard Dalgety Dalhousie Dallapiccola Dalrymple Dalsgaard Damasio Damsgaard Dandekar Dandenong Danforth Danneberg Danquah Dantas Daoudi Darko Daroczi Dasgupta Dauphin Davenport Davidsen Deak Debbagh Debrah Degenhardt Degn Dekkers Delacroix Delmasure Delorme Demers Demeter Denholm Deschanel Deshmukh Desjardin Desmarais Desrosiers Deveraux Dewhurst Dhanraj Dhawan Dietzel Digby Dijkhuizen Dillingham Dinar Dionne Dippenaar Ditlevsen Ditsele Dixit Dlamini Do Dobos Dokgo Dolezal Domagala Domfeh Dominguez Domonkos Donahue Donkor Donnarumma Doornbos Dornbusch Dostal Doukkali Draaijer Drenthe Drexler Drissi Drozdowski Drummond Drummore Duarte Dubreuil Duchesne Duckworth Dudas Dudzinski Duenas Dufresnoy Duivenvoorden Dumoulin Dunmore Dunsmuir Dunstan Dusek Dutta Dvorsky Dwamena Dyrholm Easterling Easwaran Eberstark Ebihara Eccleston Echegaray Echeverri Eddington Edlund Eerola Egerszegi Egeskov Eggebrecht Ehrenfeld Eichner Eijkelboom Ekdahl Ekholm Eklof Elalami Elamrani Elbaz Eldershaw Elfilali Elgharbi Elhariri Eliasson Elizalde Elkhattabi Ellsworth Elmansouri Elphinstone Elzinga Encinas Endo Engdahl Engelbrecht Engelsman Engholm Engstrand Entwistle Eo Eom Erasmus Erdelyi Escalada Escalante Escobar Escoffier Escribano Eskelinen Eskildsen Espadero Espinho Espinosa Esposti Essaadi Essien Esterhuizen Estevez Estrela Etcheverry Eun Everhart Fabbrini Fabian Fabregue Fabricius Faccini Fagerholm Fagundes Fairclough Fairweather Falardeau Falcao Falcato Falconieri Falkenberg Falkenby Falkenrath Farago Farias Farina Farinha Farkas Farnsworth Fassi Fauconnier Faulkner Featherstone Feenstra Fekete Feldkamp Fenwick Ferenczi Ferguson Fernstrom Ferrandier Ferraz Ferreira Ferreyra Fiala Fialho Figueiral Figueiredo Figueroa Filali Filipiak Finkbeiner Fioravanti Fischbaek Fischbeck Fitzgibbon Fitzhugh Flinders Flodin Florencio Fodor Fonseca Fontanel Fontanet Fontenele Forgacs Formanek Fornasari Forrester Forsell Forsstrom Fosu Fourcade Fourie Fragoso Franca Frangipane Fraserville Frazao Fredholm Freire Freudental Friis Frimpong Froment Frondizi Frydendahl Fuensalida Fuglsang Fujimoto Fujisawa Fujita Fukuda Furtado Furukawa Fynn Gadelha Gadgil Gagnon Gaikwad Gaillard Gaines Gajewski Galambos Galarza Galazka Galbraith Galdeano Gallardo Galloway Galvani Galvao Gam Gambarotta Gameiro Gammelgaard Ganguly Garaizabal Garancher Garavaglia Gardell Garewal Garmendia Garrigue Garside Gartner Gascoyne Gaspar Gauna Gauthier Gcaba Geisler Geldenhuys Gellert Gendron Gentry Gergely Germain Gerstenberg Gervais Geurtsen Ghazali Gherardini Ghoshal Giachetti Giannattasio Gil Gilchrist Gillberg Gillespie Gingras Giraudet Gladstone Glenister Glistrup Glowacki Godoy Goedhart Goicoechea Gokhale Golebiowski Gombos Goncourt Gong Gonzaga Goodnight Gopalan Gorniak Gosselin Goswami Goto Goulburn Gouvea Gouveia Goyeneche Grabiec Gradowski Grahn Granados Granath Grandjean Granger Granja Greenhalgh Gregersen Grenfell Grenmark Grewal Grimaldelli Grobler Groeneveld Gronbaek Grondin Grunewald Grzelak Guadalupe Guedira Guemes Guerreiro Guerrieri Guessous Guillemot Guimaraes Guk Gulyas Gumede Gupte Gurgel Gutowski Gwak Gwala Gyamfi Gyasi Gye Gyllenhak Ha Haagensen Haanstra Haapala Haasbroek Habermehl Hachimi Haddaoui Hagedorn Hagenaar Hagstrom Hajdu Hajduk Hajek Hajji Hakimi Halasz Haliburton Hallett Hallgren Halonen Ham Hamalainen Hamdaoui Hammershoj Hammond Han Hanada Hanak Hannaford Harada Hardcastle Hargrove Harjula Harrington Harsanyi Hartenstein Hartikainen Hasegawa Hashimoto Hassani Hasselbach Hathaway Hathersage Hattingh Hattori Hautala Hautefeuille Haversham Havlat Havranek Hawkesbury Hawthorne Hayashida Heathcote Heathfield Hebblethwaite Hedegaard Hedenskog Heemskerk Hegedus Heidenreich Heikkinen Heinonen Hellqvist Hellwege Hemelrijk Hendrick Henningsen Henriques Heo Heredia Herrera Hesselager Hidasi Hiemstra Hietanen Higashi Higginbotham Hightower Hindmarsh Hinojosa Hinrichsen Hirano Hirata Hirayama Hirvela Hjelmberg Hjortshoj Hladky Hlavac Hlongwane Hlophe Hoekman Hofstede Hohmann Holanda Holcomb Holecek Hollingsworth Hollister Holloway Holmboe Holmgaard Holmquist Holopainen Holtkamp Hong Honkala Hontanares Hoogland Horak Horikawa Hornbaek Horvath Hosek Hoshino Hosokawa Hrdlicka Hrubes Hruska Huckabee Huizinga Hultgren Huntleigh Hunyadi Huot Huttunen Hwang Hwangbo Hyun Hyvarinen Iannuzzi Ibarguren Ibsen Ichikawa Idrissi Igarashi Iida Ikeda Ikonen Illes Illescas Illingworth Imamura Immenhof Immonen In Infante Ingersoll Inglethorpe Inkoom Innis Inoue Iraqi Iriarte Iriondo Isaksen Isaksson Isenberg Ishibashi Ishikawa Iturralde Iwasaki Iyengar Izquierdo Jaakkola Jablonka Jachowicz Jacquemin Jadhav Jagtap Jaidi Jaisingh Jakab Jambor Jamieson Jang Janicki Janousek Jantjies Jaramillo Jardim Jarosik Jauhiainen Jazouli Je Jegal Jelinek Jeon Jernberg Jernigan Jespersen Jezierski Jin Jirasek Jodoin Jokinen Jonas Jongeneel Joo Joshipura Joubert Ju Juarez Juelsgaard Juhasz Jung Jungbluth Junquera Kabbaj Kaczmarski Kadiri Kadlec Kagawa Kajiwara Kalgoor Kalina Kalinowski Kallioinen Kalman Kaltenbach Kamath Kamphuis Kaneko Kang Kangasniemi Kanzaki Kapadia Karczmarek Karhunen Karimi Karnik Karolyi Karppinen Kasliwal Kaspar Kasprzak Kassai Katagiri Kauppila Kawabata Kawaguchi Kelemen Kennedyville Kenworthy Kerekes Keresztes Keskinen Kessenich Kettani Kettlewell Kettunen Khaldi Khandekar Khanna Khoza Khumalo Ki Kikuchi Killebrew Kilmartin Kim Kincaid Kincardine Kingsford Kingsley Kinnunen Kinoshita Kirchhoff Kirkbride Kirkegaard Kirkwall Kissi Kitagawa Kiviranta Kjeldsen Kjellgren Klaassen Klausen Kleynhans Klima Klimczak Klingenberg Klitgaard Kloosterman Klouda Knudstrup Koci Kocsis Kohli Kohout Kojima Kokkonen Kolarik Kolasinski Kolbinger Komaromi Kondo Konecny Koo Kook Koomson Koopmans Kopczynski Kopecky Korhola Kormos Kornblum Korpela Korsgaard Kortekaas Korzeniewski Koskela Koskinen Kotze Koubek Koutny Kovacs Kovarik Kowalewicz Koyama Kragelund Krajewski Kranenburg Kratochvil Krejcar Kreuzer Krishnan Krogsgaard Kruger Kubat Kubota Kucera Kuipers Kulkarni Kullander Kumi Kunene Kurihara Kuroda Kurup Kurzawa Kuusela Kvapil Kwarteng Kwiecien Kwon Kyei Laaksonen Labarthe Labelle Laborde Labordeta Labuschagne Lacerda Lacerdinha Lachance Lachaume Lachlander Lacina Laframboise Lafreniere Lagardere Lagerfelt Lahiri Lahlou Lahtinen Laitila Lakatos Lamadrid Lamberti Lammertsma Lamontagne Lamoureux Lampertz Lampinen Lamptey Lamrani Lancashire Langa Langballe Langeveld Langford Langlois Lankinen Lantos Laplante Lappalainen Laraki Larbi Larocque Larrabee Larranaga Larreta Lartey Laskowski Lategan Latour Latulippe Lauridsen Lavallee Lavigne Lazrak Leblond Leclair Ledbetter Ledesma Leeflang Leguizamon Lehtola Leinonen Leitao Lemieux Lemoine Lengyel Leppanen Lespinasse Lesufi Lethbridge Levasseur Levesque Lewandrowski Lezama Liebenberg Lilljegren Lim Limaye Lindblad Lindeboom Lindenau Linderoth Lindhagen Lindholm Lindroos Lipinski Lisboa Liska Lizarraga Ljungman Llorente Lobao Lobato Lockhart Lockwood Loewenthal Lofgren Lohbeck Lombard Lombardozzi Longbottom Lonsdale Lorincz Loucka Loureiro Lourens Loveland Lozoya Lubomirek Lukacs Lunardi Lundborg Luoma Luzuriaga Lykkegaard Lyttleton Ma Maazouzi Mabry Mabuza Macallan Macarthur Macdougall Macedo Macha Machado Macieira Mackellar Mackinlay Macpherson Madarasz Madariaga Madhavan Madonsela Madureira Maeda Maeng Magalhaes Magnani Mahajan Mahlangu Maidana Maillard Maitland Majchrzak Major Makela Makhubu Makino Malaspina Maldonado Malecek Malheiro Malherbe Malhotra Malinowicz Malmsten Maluleke Mancinelli Mandal Manninen Manningham Mansilla Manu Maplethorpe Marais Maranhao Marchand Marchena Marchesini Marchetti Marchildon Marciniak Marecek Marinho Markkula Maroti Marquardt Marrickville Maruyama Mascarenhas Maseko Mashaba Masilela Masin Massicotte Mastrangelo Matejka Mathe Mathebula Mathiasen Matias Matikainen Matsubara Matsuda Matuszak Mauriac Mayfield Mazurek Mazzoleni Mbatha McKinnon Mccready Mcgillis Mclachlan Medeiros Medrano Meerdink Megyeri Mehrotra Meintjies Meireles Meisenheim Mekouar Melandri Mellqvist Menard Mendizabal Mendonca Menezes Menon Mensah Menzies Merlot Mernissi Merritt Merriweather Mesquita Mester Mezouar Mhlongo Micklethwait Middelkoop Middleton Miettinen Mikkelstrup Miklosi Mikolajczyk Mikulas Min Minami Miranda Mirandola Miravete Mirchandani Mitsui Mittelstadt Miyamoto Mizuno Mkhize Mo Moberg Modise Modrzewski Mokoena Molenaar Molgaard Molnar Moloi Molyneux Momose Monreal Montagnier Montague Montalban Montanelli Montcalm Montenegro Montesinos Monteverde Montreuil Moon Moorfield Moraes Morander Morandini Moratalla Moravec Morgado Morgenroth Morikawa Morinigo Morishita Morissette Mosegaard Mossgrove Motaung Mourao Moutinho Mracek Mthembu Mukherjee Mulderij Mulgrave Muniz Munkholm Murakami Murgia Musialik Musil Myllymaki Myrdal Myung Naciri Nadeau Nadkarni Nagai Nagashima Najjari Nakahara Nambiar Namgung Narayanan Nardone Narraway Nartey Narvaez Nascimento Natarajan Naude Navarrete Ndlovu Nedergaard Nedved Negrao Negreiros Nemec Nemeth Netherfield Nettles Neuenkirch Nevalainen Newbold Ngcobo Ngubane Niederhaus Niedzielski Niemela Nieuwenhuis Nijboer Nishida Nishikawa Niskala Nivelle Nkansah Nketiah Nkosana Nogueira Noh Nomura Noordhoek Nordenfelt Nordkvist Norling Noronha Norregaard Nortje Novacek Novaes Nowicki Ntuli Nurminen Nyarko Nygaard Nylander Nyqvist Oakhurst Obeng Oberlander Oberoi Ocampo Ocran Odenberg Odendaal Odgaard Odoi Ofori Ogawa Oglethorpe Oh Ohlendorf Ojala Ok Okabe Okamoto Oksanen Okyere Olavide Olazabal Oldenkamp Olejniczak Oliveros Olivier Olivieri Ollerton Olmedo Olthof Ondracek Ong Onishi Oosterhof Oosthuizen Opoku Oppong Oravecz Orban Ordonez Orellana Ornelas Orsatti Orsini Ortega Osei Osgood Ostergaard Ostermann Ostrowski Otava Otoo Ouali Ouazzani Oudekerk Overgaard Owczarek Owusu Oxenstern Oxley Ozawa Paardekooper Paavola Pacheco Padmanabhan Paganelli Paiva Pajunen Pakarinen Palecek Palmeira Palmgren Paloc Palola Palumbo Panciera Panicker Pappoe Paquette Paradis Paranhos Paranjape Paredes Park Pasquier Pastrana Pataki Patankar Paterson Pavlicek Pawlicki Pederneiras Pedraza Pedrosa Peixoto Pellegrini Pellegrinotti Pelletier Peltonen Pemberley Penalver Pendergrass Pendlebury Penedo Penhaligon Penrose Peralta Perrault Pesek Pesonen Pessanha Pestana Petersen Petricek Pettigrew Peyrano Pfaffner Pfennigwerth Phadke Piatkowski Pickersgill Piekarski Pienaar Pieroni Pignatelli Pilegaard Pillai Pimentel Pinheiral Pinheiro Pinkerton Pinter Pitkanen Pivonka Plantinga Plourde Podgorski Pokorny Polderman Polivka Pontmercy Portela Postlethwaite Postma Potgieter Poulenc Pozzari Prabhu Prado Prastholm Prempeh Prendergast Prescott Pretorius Prochazka Provost Pruitt Przybylak Pueyrredon Pung Purohit Puustinen Pyeon Pyo Quansah Quaranta Quaresma Quarnstrom Quaye Queiros Queiroz Quilpie Quintana Quintanilha Quintela Quiroga Quistorp Ra Raaijmakers Raatikainen Rabier Racicot Racz Radcliffe Radebe Rademacher Radomski Raghavan Rahbek Rahmouni Rainwater Rajagopal Rakoczi Ramallo Ramsdell Rangarajan Rangel Rantanen Rathore Rautenbach Rautenberg Rautio Ravaglia Ravenhall Ravenscroft Ravnborg Rebelo Redgrave Regragui Rehnberg Reinders Reinhold Remenyi Renardet Repola Requena Resende Rezac Rezende Ribeira Ricciardelli Ridgeway Rietveld Riha Riisager Ristola Rivarola Rivoire Robichaud Robledo Rocafort Rocha Rochambeau Rockley Rogalski Roodt Roosenboom Roquefeuil Rosendahl Rosenkranz Rosenlund Rosseau Rossignoli Rousselle Rowbotham Rozanski Ruggeri Ruhland Ruitenberg Ruotsalainen Rutherford Rutkowiak Ruuska Ruxton Ruzicka Rydberg Ryu Sa Saarela Saavedra Sabatier Sabharwal Sabri Sabugosa Sackey Sadowski Sagong Sahasrabuddhe Saidi Saintonge Sakamoto Sakyi Saldanha Salgado Salgueiro Sallinen Sallstrom Salvatierra Salvatore Salvemini Sampaio Sandell Sandford Sandor Santangelo Santbergen Santolalla Saraiva Sardinha Sarkozi Sarmiento Sarpong Sartorello Sasaki Satterfield Sauerwein Sauve Savolainen Sbragia Scarpellini Schaapman Scharnhorst Schellenberg Schildhauer Schippers Schonborn Schouwenaar Sebesta Sebti Sedgewick Sedivy Sefrioui Segawa Segovia Seifried Seixas Sejersen Sengupta Senhaji Seo Seok Seol Seong Seonwoo Sepulveda Sequeira Serafini Serfontein Serpa Serrano Shabangu Shackleton Shekhawat Shepard Shibata Shimizu Shin Shrivastav Shuttleworth Siebenmorgen Sihvonen Sikorka Silveira Silverdale Silvestre Sim Simcoe Simonetti Simonsen Simonyi Sinclaire Sipola Siqueira Sithole Sjodahl Sjostrand Skaarup Skala Skalli Skoglund Skovgaard Skowronek Slaoui Slavik Slootweg Smallbone Smetana Snyman So Sobczyk Soderholm Sodhi Soholm Soininen Sokolowski Solana Somerville Sommerfeld Somogyi Son Song Sonoda Soos Soukup Soulier Soutinho Spaargaren Spacek Spadafora Sparrman Squarcialupi Stadelmann Stalhammar Stallworth Stanbridge Staniszewski Stanthorpe Stasiak Stastny Steenbergen Steenkamp Steffensen Steinhoff Stenmark Stockton Stoddard Stokvis Stolzenbach Stougaard Strandell Strathalbyn Strathcona Strickland Strnad Strydom Strzelczyk Sturrock Subramanian Sudworth Sugiyama Sulyok Summerlin Sun Sundqvist Suominen Sutherby Sutterfield Svanberg Svendstrup Svoboda Swanepoel Swinburne Swinkels Szabados Szafranek Szalontai Szczepaniak Szekely Szigeti Szulczewski Tachibana Tackett Tae Tagliaferro Tahiri Taillefer Tak Takacs Takahata Takeda Talbi Talmadge Talwar Tanabe Tannhauser Tanskanen Tarantola Tarrant Tattersall Tavares Tawiah Tazi Tegner Teixeira Tejeda Tejedor Tempelman Templeton Tenorio Terada Terblanche Terpstra Terranova Terrones Tessaro Tetteh Thackeray Thakkar Therrien Thevenot Thibodeau Thielemann Thistlewood Thornbury Thornell Thornhill Thorup Tiainen Tichy Tillman Tissandier Tissera Toivola Toledo Tolliver Tolmie Tolworth Tomaselli Tomaszek Tornqvist Touzani Tranberg Trautmann Trelawney Tremblay Trevallyn Trevisani Trindade Tshabalala Tuinstra Tuomela Turgeon Turunen Twumasi Ubaldini Uchida Uchoa Ueno Uhlenbrock Uitenbroek Ullberg Ulrichsen Um Underhill Upadhyay Urbanek Urbaniak Uriburu Urquiza Urrutia Uusitalo Vaillancourt Vainio Vajda Valadao Valadares Valcourt Valdepena Valenzuela Vallejos Vandiver Vanhala Vannucchi Varadan Varkonyi Vartiainen Vasconcelos Vasques Vasselin Vasterlund Veenstra Veldhuis Veloso Venkatesan Venter Verdaguer Verdier Verdolini Verhoeven Vermeulen Vescovi Vesely Vestergaard Vesterinen Viana Vilarinho Viljoen Villalobos Villarejo Villeneuil Vinterberg Visagie Vismara Vlasblom Vogelsang Volkert Vondrak Voorhuis Vuillard Vuorinen Wachsmuth Wadstrom Wagenaar Wahbi Wainford Wainscott Wainwright Walczak Waldvogel Wallander Warburton Wasilewski Watanuki Weatherford Weidenbach Wessels Westerdahl Westergaard Westerhof Westphalen Wetherby Wexford Whitfield Whitlam Whitlock Whittaker Wi Wieczorek Wiegand Wijngaarden Wildenhain Winslow Winterbourne Winterfeldt Winther Wiredu Wisniarek Witkowiak Wollaston Won Woo Woolgrove Woolstencroft Woudstra Wrobel Yamabe Yamashiro Yang Yarborough Yarrawell Ye Yeboah Yeom Yirenkyi Ylonen Yokoyama Yong Yoo Yook Yoon Yoshida Yrigoyen Yturralde Zabaleta Zambelloni Zampieri Zandbergen Zanetello Zapiola Zawadzki Zelenka Zeman Zerouali Zetterlund Zieglmaier Zielonka Zniber Zondo Zonneveld Zubieta Zuccarello Zulu Zumalacarregui Zumbusch Varga Brandt Ferrante Lindqvist Diallo Reyes Keller Nair O’Dowd Novak`,CUT=`1o222g32253328251h2t28252z2b0x241u1e11150u1h231q2n1g0x1h172i1m21213f2i1l112i281c3d281h162e1v1l0m2e2b1l1o252u1i1h22131n1u1p161g101y1o160v1k1g1o131r1e1f2a1f13271p16202a1r130y161h1h1v130y1q171p142e1r1b1s1s142l191l1z1h2n101q0s131x2h211u1z1j1j1m0u4d1g1f1o1g1a1t1r2c260p1316113y0t1s181c201k1n241v1m1x20261m1k2d4t281g161z181b151v2v1r0r1q203l142r1d141a1t16294g1u1y1l183a1r281p1i2w2f0y1l1f0y3i122s191b1v2m201y3o2w1o2j2p3q1s3y213g2e2z263f2q4b321e2e2o2h381v1e2e3l1w2221423c1a3y322n24292i4c161p1r0y18121m0t0p17132o232o232y1q0x221u3b403p254u431x122v1t281b351m1q1m112c181y1d0y1b140v383d2h222s3k1k1t5k5z3x3q2o543i4m5149253x1d1x3w2d214g1u103q473w1x20242q3v1s3l1c2j2g1h2u151f2r3h4j4r4k6d3g454j2t3v474z5c4m3k41483a3q3w4d493q3v423i4m404i3q3c3o574r5j424u4n3l453z4x2t463r454d3f5r3u4i5x32401s3w1b0z1w4b29180z0y111310100z0y0z161017120y110z0z12110x0z0r0s0s0z0y0w171e17100y101b181b141314181418120z0z0x0t0w120z11121012100w1016121511161b110x101a1618141214110u100y0x0z0t0s121818190t0t0t100y1015100z0z11100x0w0y1212120z0y0y0x0x0y100x121l1k1n0v0x1110100w0z10111312131c191c0r0s0t1210120x0t0v1b161d121114141212101013181315110z100y0w0y171417100x0y151117120z110y0y0z17111917191a141016141014110z130x0x10110z10130w101310140x0t0w1111130x0x110u0w0y10110y0z0t10121113110z11121216121118130x140x1112100y110w0v0x1311141512130x0v0x10100z1011141511120y0w0y1010130x0u0y1617170v120y121214100t10100y0z131415110w190w0u0v131015100w0y0w0t0v0w0u0w1916180y0w0w0y0z100y0u0w151213131314181315120w0y1211110w0v100s0q0r0y0y10161315100x0z1e191a0w0w0y120z1513181d15131610100y121111100y12110u13131114111213110w0w0w0u0x0x0w0x161a191a181a0y0v0w120y10120y130y0z100w0y0x100u0z100x0u0z0y0z13151418121b120x130y0z110u0t0v0r0y0s0t0x0w1312131e1b1d0y0w0t0y10110x0w13120z120y0u101610160x0u0z121011161116161013110y110q0p0r0y0u0y0y0w0z0y0x0z1315150z0y0x0t0s0u120z100z0w0z0u0q0u0p0o0q0t0r0t0y0z0y0x0u100u0u0w170z171010130z0u0z0y10100y0w0s0y0x0z1f1a1f0w0z0z18161819161b0y0z0z120z111111120v0u0x100z110z11110r0p0s100z10120z141514150y0w0z0r0r0t1410120v0u0v161212110z111614171614181312170w0w100z0z110s0q0t110z110z0w0y191317110z100z10100x0t0v1312140y0x111413141416180t0p0v0z0x0y0v0u0w1916170y0t0y0x0y10110y100y0v0z0x0v0x110z0z140z150v0u0w0y0w0y0y0x0y0w1215120w150u0t0u0z0x0y1311130z0z110y0s0u0x0x0z0v0s0s0y0z101111151612120z10101510180z0y10100z0z100z100z10111916180x0z140z0z1218131917121b0u0s0v1111130w0z11141311121013131315101115100x10100z120z0z111511150y0x0x110z120s0y0z131111120x12120z14100x0z141114100x10131215100y0y100w110z1110121115150y120z0z111110111f1e1k0w0u0x110y0y1210121f1c1f0u0t0w0w0x0y1816160w0u0x101012100y100y0x0z0w0w0x0q0p0r120y110y0x0z1614181211120y0y100w0v0y0y0x101213130y0z0z0y0y0x0x0y0z0w0y0y0w0v0x0v0u0w0z0x101113130u0x0x0w0x15130v150v0u0w0x0u0x0w0y0x0y0x110w0u0w100w0y100y100z0z110w0u0v0y0y100w0u0y0z0z100x0x0w0w0v0x1013130z110v0w0y0z100w101110130s0p0s0y0x0y0x0u0y1412140r0p0r101010111213110y120y0x0y0w0s0w1011121010111313170w0y110v0u0v0w0u0x0w0y0z0w0v0x0x0v0x0x0u0v0z0z10100z111511151212141210100x0x0y1611190u0s0u1216190y0x0y1312130w0v0w0v0v0w1211121312130v0w0x0x0x0x151516100w0z1213131211130y0x0z100z101313131311130r0r0u0w0x0y0y100z110x100z0y0t1111130y0x0x1313151011121111130x0y0z0u0t0w0v0u110t0w0x100z100v0w0y0w0t0x1612171515171411150s0r0t110z110u0o0v191918121113110y110z1013110z141311130v0s101515140v0s0x0w0w0v0y0x0z0v0r0w1013110v0x0y0v0u0w0z0w0y0w0w0x0x0x0y130z0y17121b1211120z0y101b1d170x0u100w0z0w151617100v0z110z13100x0z0v0z130y0x1010110y1617151513161c1619120z12121313140x1514181a101213100y101515171413140y0z130x0x0y0z0z10110z0y13101016161b0y0x0z0w0u0w100z100y0y0y1213101210121815181410100y0x10181a1a1412151211141216120z10101110131212131415160y0z0z181d15141616140w110z0y0z14110z0y0t0t0t0s0x0z101019141819161d0t0r0t0w0v0x0s0q0s0w0x0x0x0x0y181a1b0y0x11100z101310140v0u0w16131812100w0y0x0z0y0x0y0y14131513180y10120x0x0v0u0u0v0x0x100v0w0v1717180w0z0v0r0p0o0s0s0q1e1b1f0z0w0x0u0t0v0w0u0z0w0v0x191c1d0s0q0s0u0t0t17161a0z0x101011120r0q0q0t0r0v1f1c1j1916181212160y0s0y12131117141a1010110y0z120z0x10141317120z100v0v0w120z130z0v0z0z0x0y0x0w0y1410150t0t0u0x0v0y121114100y100w0x0y1a14180w0t0t100z120v12130v0v0y110y100w0t0w0t0s0u0u0v0y0z0x0y1313160v0x0z100x0y0u0v0z0w0s0w1211111012150z110y1414150w0z101511161612161613161413151513161213140y0z0z1311130w0s0t0y0x0x0y0y0y1e1a1h0x0x0x101313130y1019161710100z1d1c1b1311130w0u0y0w0x0x0y0y0z100z111h1g1m1413121311131414170u0v0x100x10100y110x0z100y0x0y141111111111121011121c1f0u0t0w101111100x11101011130z101012100x111212100t0y0w0z0y0y0z1512150y0x0y110z101412150z0u0z150z15120z100w0s0u0w0x0x0v0u0w1411180r0q0t0w0v0y10101110120z0x0v0x0w0t0x0z0y100y0u0y1013160u0u101613151312151414150w0w0w101111100y100w0u0x1210110w0u0v1e1a1c100y110s0r0t0u0t0x0s0x0x0w10120y0x0x0z0x0z0w0u0y0s0p0s0y0w0y0w0v0w0y0z0z120w0x0z0x0z0w0v0w100x0z0y0w0z0w0u0v120w12110y0z0w0z0y0t0u0w1513161311130w0v0y0z0y0z0s0t0u1211130x0y100x0s0v110y0z0y0y0y0y0z120w0x0w0x10101313120z0y0y0z0y0y1l191n1513150x0v0x0y0z0z0w0z0r0z0x0z0t0s0t1513150y0w0y0y0z11130z141512151113141716171112121812141210120v0v0y100z110z0y111516181312151114131616180y0w0z1i1b1k0z0y10100v100w0v0z1111100y0z150y0x0z0y0z111b15151312131a1c1h0z0x0z150x131213130x0y0w1k1h1l1a191d130w15110y120w0x0w0x0w0y1918181a11100w1013130w110w0v0y0s0q0r0v0q0u140z130x0z131115111b14151211121010131c171f1e141f13111b131413100z0z1512151412131010120x0t0y13131312111210100y1011120t0t0v1212131312130t0u0y100y0z13101114101519111a110z0x100z0z1211110y0y0y0y0z11161315141e1l1216180y11150y10100x10100w0t0w0y0z131314150x0w0z0y0x110s0p0u170w120y0w0y1210130z11100w0u0x1212130y0y0y121314100u0y120y13120z110u0u0z120y130x0w0y0y0u0y1510151310131813151213140w0z0y1212131814191410140x0u0y0x0w0y11120y0u0v0y0v0q0w0y0u0v1212130v0u0v0x10110s0s0v0u0u0u0t0r0s100z1012131318131c100z0z0y0y0y1011130r0r0s0y0z100u0t0v1513140x0w0y1c10120u0u0v0v0u0x120z100u0r0t1411120y0w0y100x0y100z100y0x0y1011131c1b1e0u0x0u17161818161a15151716151715100x1413160s0q0t1210110y0x0x100w0z0y0x0y0w0y0y0u0w0y1111131210140z0z101213110x0x0y110z120z0x0z0x0v0w1010100y0x0y0u0s0t1413140y0w101710161212131613150z0w111516170v0w0w0v0u0u10121010101110100u0y0x0y100z130y0x0y0u0q0u0y0w0x1413160x0z101112100w0u0v110z120w0y0v1211130w0x101914151011110w0z101010100y110y0s0s0t1312131b181a0s0q0r1312130z0y110w0u0v0x100y0z1013140z130y0z100y0x0z1311120t0u0t0x0z0y16161d0x0t0t17181a0y0x0y100z0z0s0s0t1111110x0x0z150z0z100z0z0r0u0r1011130v0w0x0w0x0x0w0w0v0z0z100z12100z0y0z1211130w0q0v1413160v0z0x1213160y11130w0u0x1413110z0z0x0z0x0y100y100u0s0v0y0y0y0v0u0w0y0x140y0x100r0z100x0x101011130z1310110x0z0y0w0y0y0x0z0z0z0z0v0w0w0w0x0z0z0x120q0q0r110x110y0y0z0r0s0r0x0w0x1310110s0q0s0v0u0v1213131211130y0t0w0t11120s0q0s1611181112141013151513150w0w0y110y1317121a121315130y11110x110y0z10111212100z100y0w0x0y0y0z0y0w0y1611140w0u0v130z101914180r0r0t101010161012130z0z100x0z0r0q0t110z110x0v0x0y0x10111011121313100v10171416100z10100v0x1c1511100y0z100z1416181b100z121715150u0u0y1316180w0v0w1413151310111910170z0w0y101011160u130y0z110x0u0t171315121113151113100z10141112181815141315121012120z141a14171411150y1110100w0z121314111012100v0x1211130u0r0s0v100x130z100z1011101010101111101511100z101b131f12121514101519181a121117110z0z0z0y12191a1b1311121d1d1f1d1e1g1916171a17131d111e110z110s0w0y0z0x100y0s0y0y0t0z110x0y120z101311130y0x0z0x0s0v0x0y10140z14120x11170x0y1312160s0s0s171117141213151313100z0y16191a1110110w0w0x0y0x0z1510121414171d1e1d0y0u0z0y0u0u100x0z1e1a1g0w0u100r0s0y1312130x0x0x0u0s0u1513151e16190x0u0x1l1h1k1012111m1h1i0t0t0x1614181412141212140u0s0u0x0w0y1914190x0w10121011100z10170x160y0v0y120q130q0p0s1311101411101312131613160x0x100w0u0v100w10100x10101112100x12100x12140z0z131315161619141114141515101011140y151613171615151a191c120z0y1011101212120w0u0u0u0t0t120z100x0x0x0y0x120x0t0u100x13160y10110y11121110110x0z130z121b151e0z12130w0s0t0u0u0v120t140w0u0y0x11111210130z0z101112170u0s0u1513110w0u0w0w0v0w0u0u0v0x0w0y0u0s0t140z0z100z100u0s0t0y0w0x121618100y0z0r0r0t0x0z0y120z100y0y0y181519100u100x0y0y0y0x0z19181a0x0w0y0z0x131816180y130y0y0t0x1311140x0u0v1213121111100t0t0v121c1f11101112111315131417130t1011100x0v0x100z0x160x0y0y0x0y0y0y0z1415160z0y0y131512100z121416161615160u0w0t110y120u11120w0u0w1011100z0y0z0y0t0y120x13100x120t0t0u0x0w0y1211110t0s0v0x0v0x0z0w0z0u0t0v110x10120x10110z0y0t0r0v100z0z18131a110z12131010100w0y1813150y1011121212151416110x0z0t0s0u0y1314151015120x0q100u0y0y0z120v0x100w0x0x0w0u0y1111131b1917120z120u11130x0x0x121112100z0z0w0x0y0w0u0w100z100y0z101413131311131414150x140y1714140w0u0w0t10100s0q0t0u0s0t0y0y100y110y1713140z0v0z120z120v0s0z0z0y0y0z1012100z11131315131418110y100y0y0z0y0w0x0z0y0y0w0v0z0w0y101211131c181a100z0y10140z1111131011121213121010100y0v0x0u0t0r1612140w0u0v0y0y0z161315151313100y101213150y0v0x0x0w0y0x0u0x1a171b110u100w0s0v1412121011111010130y0y110y0y0z0u0t0w0w0u0w1c0x1a100y0y1210100y0y0y1818191a1a170u0x101b11120y10120z0y101a18180u0u0y1514171010101717171211131311140w0v0y0y0z0z141116171316140w0x0v1113121412161515100y12100z10120z0z0z0x0z120z0z0y0x0y0w0v0x0s0y0z1411110z0u0y0y100y101010120x12111013100z100z0y100x0w0y0y0w0x110y10161115120x0z0y0y0y17171a100x0t0z0x0z1514150y1217141010110y12111112111112100z100y11131212131211130z100z0y0y0y1412150y0y100y0w0y0z0z100v0w0z0x0w0w0z0z100z12150y0x0y0y0z100y11101d1c1f0z100z1415181415140w0u0v0x0x0y1110131815160w110y0y100x16131815120w100z12121513100y100v0u0x140z151010120y0y100y0y10161316100y110y0x0y120z120v0t100z0z110z0w10191a1a110y0y0z0y0x10110z0y0x0z130z110x0y0x0u0s0t0z0y101a1516100z111310130y130y1213151c171i1413150z130y0s0s0t1013140z0x1014101314120x140z161411141311120z0w101412140z12141111130x0x0x0y121516131615131a12101215111c191a130w0u0v0w0v0y181519141413161312161317101112100x100y0z131a111b0y0x0y100v101411141111141a161d1413171112130x0w0z0z0x0x141314191918161113150z1411171b0y0y0z1613151011111610170y0w0y171417100y110z120y1210151a141a1h111g1613151g171f100y0y1010100z0w0x1413160y111312101213120y1a14161816191411131212131413140y0y0z1110131a171a1411150y0x0y1715181413140z0u0y1011121d1b1d1314171a13121011120u0u120x0x0z1e1c1c1410101713171211110u101219111614111314100z0z11111211131313120w0z130z0z0z1e171i100y100s110y100z100x0v0x161315141217130z120w0u0y0w0w0y0y0x0y100y100x10100x0u0x0x13131513140x0x0y1612151c181b120z171615160w11120z0z0z1813180y0x0y1d181d110z110u0s0v110z101112121a1213181113151b1f0x0x10191213141215110z13130z120t0t0u100z120y0z0w131314101114140z111210100w0w0z0w0v0y0x0z0z0x0w0x0y0x101110110y0y0x0y0z11110w0x0y1314111111141318100v120z0z0y0y0u0y0x0v0x0v0x0y1312140y0z0z0z0z0y16120y120z131112131816191414121412190z130x1511131211110y0y0z0y0y0y1114160w0u0u131010161216101111130z0z0x0z100w111217161c0y0x101a17190z0v0y1713180z0v0x100x0y0x10180x0y10171618100z0z1211171114101b191b14130y110z101a121a110z1113110y0y0y100y0x101311131d121a0w0t0w1212131312111412130z0v0y100w0z1a16170z0x0x0z0x0y0y0w0y0w0x11181316100y181210131e1a1e1a10111212151714181310131c1c1f0z0x100y0y10171415130x130y0x0z150z131c1319191117140z130s0t0v141315141013121413110z100z0y11131216151114100y120w0z0z0x0x0y130z10161416180y17110z101213121817180z101011130z100z12121115110x101111130y0z0y12120y0x0x0z12110z0y0u0u141215100y101311130q0s0r0z0y10100z10120z13100x101615190w0y110u0s0v0y0z1313141315131d1e1c1f1611140x0u0x1512170w0u0z0x0x0x0z100z100x150r0r0t0x0x0x100y101b101c130w110x0t0w1411150x0u0x0v110x100w130z0y11150x121310110y0x0y0y0x0y0x0x0y1613150q0s0r1313150w0z110u0q0t0w0u0x0y120z141415171315111113100z1012161a0y0v0x100z10171918141317130z121d13141611150t0s0u130u0v1f181h101110100z121010100w0v0x1210120x0y101614190v0u0w0u0u0u0y0v0z0w0x0x160z10130z130z0w0y0u0t0w0z1010120y13110z12100z130z0z0w1814150z0x10130z0z1011110z0z10131115180y191113180x10100w0z0w100z10100x1011110y1213150x0z0z1a17180x0x0y0z0z110x0u0y0x0v0y140z130z0y10120z100z100x161415100x120y110y0t0s0u0w0x0x0u0u0t1e1c1e0w0x101516170x0t0y0t0t0z0y0x0z1315140t0s0t0x0v100y0v100y0v0z120z130w0s0v140y160x0t1016170y0x0v0x1211130x10120u0x12100z110w0w0x1010101211110y0z0z1516180y0x0z0z0y100v0t0w0v0t0v120x0y121013100z110y0x0z1816191314170w0w0y0s0s0s1e1f1f1512160r0q0t120z13180y1a0s0s0v0u0t0t0s0t0w0w1111100z121313170s0q0s100z14100x0y100u0x0v0v0x10110z0v0w0v0z11120z0y100s0r0r1g18191110110w0x10120z130y0v0w1311120v0w0x1213151512151615170z0w0y151618110z0y18181813100y0z100y120x0y18161g0w0w0y0x0y0y0y0u0y101314110z0z0z0y111213130z0y0y1c1a1e151415120y11100x121214131617171713161511150z0z110z0x101310131713160z0x0z0y0x0x0z0x0z18131814161e0z0x1011100w0y0u0x14111511110x180x130x0w0y0w0u0x0y0x0w120z110w0t0v1212140x0w0y1716170s0s0s1a121e10101112111319171b0y0z100s0s0t0y0y0z11100y1215181010100w0v0w110y111011111k1e1l0w0y0y0z100y1110110u0y0u1210121211130u0s0v0s0o0q0x100z161416110v0w110z110x0x0z17161a0w0v0v1113151211111a181d0s0r0t100y141416170w0u0w1012141312141510111511131211111f1e1f131111101010100x100y0v0v1211110w0w0y1c17191213131711180y0y10111517161419101313100x101a16131311111310111816170t0s0u1f141d14121711100z120w1012130y0y0x10151315100z0y0y0y0z110w0y1211140x0t0w110z100w0w0v100z0v100z121213140u0x0z0v0z0z0y0y0y1213121112100v0s0u0w0w0y0v0u0w0u0s0v0s0r0w1413141813181910181g131h0y0v0x100x0y120z121211101212130v0t0t1211130x0w0w0v0r0u161615100y101g171k180z170z0z11141115100x111410110s0s0t0z0v0z0x0x150z0w0x120z12141415131214140y150v0t0t1610151713180x0y110y0w0z0x0v100v0w0w141114161618150y170z10130u0y13161419121112140z140s0o0r110x0z110w150x0v0x100z11130z101714160x0w0z0x0w101211130v0w100u0s0t0u0t0w100y10100x10100x0y0x0w0y1712131511130z0z0y131818110x121311181311121112150z0z120z100z1918181311130w12140y10111a121c1213150z0x0z0x100z0u0t130z0x0w0w0v0y0w0x0y1814181412140w0x0v1211121412140u16151a17120y110z1a1b1c0v0v0x1412150x0w0y1c1a1d131213100z110u0s0t0x0x151h181g0w0w0y0v0v0w14110z1412141813170w0x0y0y0w0x0z1114151315190u0v14120y0z11100z0z101311121612140z14110x0x0w0r0q0q1a161d1211131110120s0t0u0y0z111918170z0w0y0x0w0y100y110u0t0u0y0x0z1113121c0z10101112100v0x0z0x0z0w0v0y0y0z110w0v0v0v0s0u1413161310131110140v110w0z130w0w0w0y0w0v0w131413120z100y0y0z10100z100x110w0u0x0z0y12100w0y110v120v0y10121213151512161413100x110y0v110u0t0v0x0w0x140z120u0t0v0y0v0y1211100w0u0v0w11130y0z12100y130w0u0v0w0z101212180x130z0w100x0w1110120z11110y100s0z130y0v10101010181319100u131d1g1l181617181217100y111311120y0z120x0w0y0x0v0x0x0x0z0z0x0z1411131616170x0v10100u150p0q0r0z12120z13141414171a140y171319110z120z0v0z120y121614180u0t0x0y0x11101011130z141312130y0y161c151c140y15110x0y110z0z100x0y110z1114111519131d1a181b0y0x0z0u0x0y0v10100z1113111013110z0z110y100u0u0u1213130v0w0x1211181d181a160v131410130z0v0r1414151011120y0w0y141316100x101a1315140z11100v0y1210110v0z0y120w100w0u0w1110110w0x0x1010100u0v0v0w0t0w1d1b1e0z10100v0v0v1412120y0u0x100y100x0y0y100u0z1111131411150y0x0y0x110z181a1a100z100y0y0z1110110u0v0v0w0x0z1613150y0y0y1b16110z0y0y0z0z10100y110z0w100z0y0y100z100r0s0t1312150z0z11160z13100z120x0y0w0u0u0u0x0x0u0w0u0w100z0z1815171618191310100s0t0t0t0q0t0z10101d1a1d1510130w0v0x100w0z1715150t0t0u100y0z0y0u0w0r0q0s0v0t0v0w0q0r1a1319110w0z1818150s0s0u0s0q0r0u0t0u0t0t0v0v0x0y16110z14111413161612151a0w120v1715151411131314171514140w110x0w0w0y1412160u12121b181f121614121115100x0z130u12181616110z130z0t0y1k1g1h0w0v0x0x0t0v0u0u0u0y0x0y1115160z0w0y0t0u0v0u0s0u0u0t0u1211130y0z0z`;
const FR=.024,LAG=.046;   // one mp3 frame; what the decoder puts in front
export const parse=txt=>{const B={},P=[],ID=new Map();let c=null;for(let l of txt.split('\n')){l=l.trim();if(!l||l[0]==='#')continue;if(l[0]==='@'){const[k,h]=l.slice(1).split(' ');c=B[k]={hot:!!h,rows:[]};continue}
  const row=[];l.split('>>').forEach((t,w)=>{const bits=[];for(const x of t.split(/(\{[abc][!,]\})/)){const q=x.trim();if(!q)continue;if(q[0]==='{'){bits.push({slot:q[1],hot:q[2]==='!'});continue}const hot=c.hot&&!w,k=(w?'C':hot?'H':'L')+q;if(!ID.has(k)){ID.set(k,P.length);P.push({who:w?'C':'L',hot,text:q})}bits.push({text:q,hot,id:ID.get(k)})}bits.forEach((b,i)=>{if(b.slot&&!b.hot){const n=bits[i+1]?.text;b.end=!n||/^[A-Z]/.test(n)}});if(bits.length)row.push({who:w?'color':'lead',bits})});c.rows.push(row)}return{B,P}};
const{B,P}=parse(BOOK),CARWORD=/\bcars?\b|front wing|pit lane/i,cl=(x,a,b)=>x<a?a:x>b?b:x;
const textOf=l=>l.bits.map(b=>b.name?b.name+(b.hot?'!':b.end?'.':','):b.text).join(' ');

// ---- writers
const used=new Map;let tick=0;   // what has been said, in every race since the page was opened: the line that is longest ago comes next
class Book{constructor(r=Math.random){this.r=r}
  has(k){return!!B[k]}
  compose(k,who={},o={}){const b=B[k];if(!b)return null;let best=null,bs=1e18;b.rows.forEach((row,i)=>{if(o.kart&&row.some(l=>l.bits.some(x=>x.text&&CARWORD.test(x.text))))return;
      if(row.some(l=>l.bits.some(x=>x.slot&&!who[x.slot])))return;const talk=row.length>1;if(o.solo&&talk&&row[0].who==='lead')return;const s=(used.get(k+i)||0)+this.r()*6;if(s<bs){bs=s;best=i}});
    if(best===null)return null;used.set(k+best,10+ ++tick);return b.rows[best].map(l=>({who:l.who,bits:l.bits.map(x=>x.slot?{name:who[x.slot],hot:x.hot,end:x.end}:x)}))}}
export const WRITERS={book:()=>new Book};

// ---- voices
let DATA=null;const names=new Map,cuts=[];   // one file with every clip, one after the other
const index=()=>{if(cuts.length)return;let o=0;for(let i=0;i<CUT.length;i+=2){const n=parseInt(CUT.slice(i,i+2),36);cuts.push([o,n]);o+=n}NAMES.split(' ').forEach((n,i)=>names.set(n,i))};
// the lines are fetched once; the names of a race only when they are needed, if the server can send a part of a file
const URLV=()=>new URL('../a/voice.mp3',import.meta.url),NAMED=new Map;
const part=(a,b)=>fetch(URLV(),{headers:{Range:`bytes=${a}-${b-1}`}}).catch(()=>({})).then(r=>r.ok?r:fetch(URLV())).then(async r=>{if(!r.ok)throw 0;const d=await r.arrayBuffer();return{all:d.byteLength>b-a+9,d}});
const fetchVoice=()=>DATA||(index(),DATA=globalThis.document?part(0,cuts[P.length][0]*72).catch(()=>{DATA=null;return null}):Promise.resolve(null));
const bytes=async i=>{const q=await DATA,[o,n]=cuts[i],a=o*72,b=(o+n)*72;if(!q)throw 0;if(q.all||i<P.length)return q.d.slice(a,b);const g=(i-P.length)/3|0,f=P.length+g*3,s=cuts[f][0]*72,e=(cuts[f+2][0]+cuts[f+2][1])*72;if(!NAMED.has(g))NAMED.set(g,part(s,e).then(x=>x.all?(DATA=Promise.resolve(x),x.d.slice(s,e)):x.d).catch(()=>{NAMED.delete(g);throw 0}));const d=await NAMED.get(g);return d.slice(a-s,b-s)};
class Recorded{constructor(s){this.s=s;this.buf=new Map;this.on=[];this.data=null;fetchVoice().then(d=>this.data=d)}
  get ready(){return!!this.data}
  knows(n){index();return names.has(n)}
  clip(b){return b.name?names.has(b.name)?P.length+names.get(b.name)*3+(b.hot?0:b.end?2:1):-1:b.id}
  async load(i){let b=this.buf.get(i);if(b)return b;b=await this.s.ctx.decodeAudioData(await bytes(i));if(this.buf.size>260)this.buf.delete(this.buf.keys().next().value);this.buf.set(i,b);return b}
  prepare(L){if(!this.data||!this.s.ctx)return false;let w=0;for(const n of L){const g=names.get(n);if(g!==undefined)setTimeout(()=>{for(const q of[0,1,2])this.load(P.length+g*3+q).catch(()=>{})},60*w++)}return true}
  play(lines){if(!this.data||!this.s.ctx)return 0;const seq=[];let len=0;for(const l of lines){if(seq.length)len+=.22;l.bits.forEach((b,i)=>{const k=this.clip(b);if(k<0)return;const d=cuts[k][1]*FR-.075;seq.push([k,len,d,l.who]);len+=d+(b.hot?.02:.045)})}if(!seq.length||lines.some(l=>l.bits.some(b=>b.name&&!names.has(b.name))))return 0;
    const me=this.me={},s=this.s,c=s.ctx;Promise.all(seq.map(q=>this.load(q[0]))).then(B=>{if(this.me!==me||!s.on)return;const t=c.currentTime+.03,g=c.createGain();g.gain.value=.72;g.connect(s.vbus);this.g=g;this.on=B.map((b,i)=>{const n=c.createBufferSource(),[,at,d]=seq[i];n.buffer=b;n.connect(g);n.start(t+at,LAG,d+.03);return n});s._duck(t,len)}).catch(()=>{});return len+.1}
  stop(){this.me=null;const c=this.s.ctx;if(!this.on.length||!c)return;const t=c.currentTime;this.g.gain.setTargetAtTime(0,t,.02);for(const n of this.on)try{n.stop(t+.12)}catch{}this.on=[];this.s._duck(t,0)}}
class Browser{constructor(s){this.s=s;this.ready=!!globalThis.speechSynthesis}
  knows(){return true}
  play(lines){const S=globalThis.speechSynthesis;if(!S)return 0;const L=S.getVoices().filter(v=>/^en/i.test(v.lang)),gb=L.filter(v=>/gb/i.test(v.lang));let n=0;for(const l of lines){const u=new SpeechSynthesisUtterance(textOf(l)),v=(l.who==='lead'?gb[0]:gb[1]||L[1])||L[0];if(v)u.voice=v;u.rate=l.bits.some(b=>b.hot)?1.25:1.08;u.pitch=l.who==='lead'?1:1.15;u.volume=cl(.85*(this.s.vol??1),0,1);S.speak(u);n+=textOf(l).length}const d=n*.062+.3;this.s._duck(this.s.ctx.currentTime,d);return d}
  stop(){try{globalThis.speechSynthesis?.cancel()}catch{}if(this.s.ctx)this.s._duck(this.s.ctx.currentTime,0)}}
export const VOICES={recorded:s=>new Recorded(s),browser:s=>new Browser(s)};

// for the speed page: does the voice arrive, in parts or whole, and can this browser read a name from it
export const probe=async()=>{const t=performance.now(),q=await fetchVoice();if(!q)return'voice: no file';const a=Math.round(performance.now()-t),c=new OfflineAudioContext(1,48000,48000),b=await c.decodeAudioData(await bytes(P.length+300)),z=await DATA,d=b.getChannelData(0);let p=0;for(const v of d)p=Math.max(p,Math.abs(v));return`voice: ${z.all?'whole file':'in parts'} ${z.d.byteLength>>10} KB in ${a} ms, a name ${b.duration.toFixed(2)} s, loudest ${p.toFixed(2)}`};

// ---- what the commentators know: about one driver, and about two
export const factsOf=(c,race,k)=>{const u=k.drv.uid,s=race.session;if(!c||!u||!s||!s.league)return[];const o=[];let R,a,now=[],d;try{R=c.resume(u);d=c.wc?.S?.d?.[u];a=c.E?.[u];if(d&&!a)now=(d.p||[]).filter(p=>p>0).slice().reverse().map(pos=>({pos}));else now=c.history(u).rounds}catch{return o}if(!R)return o;
  const past=R.rows.filter(r=>!r.now),wins=now.filter(r=>r.pos===1).length,run=(()=>{let n=0;for(const r of now){if(r.pos!==1)break;n++}return n})();
  if(s.round>2){const T=s.tags?.map(t=>parseInt(t)||0),i=s.entries.findIndex(e=>e.uid===u);if(T&&i>=0&&T[i]>0&&T[i]>=Math.max(...T))o.push('h_leadpts')}
  if(run>1)o.push('h_streak2');else if(run===1)o.push('h_won');if(past[0]?.champion)o.push('h_champ');if(now.some(r=>r.place&&r.place===s.place&&r.pos===1))o.push('h_here');if(R.rookie&&R.total>1)o.push('h_rookie');
  if(now.length>3&&!now.some(r=>r.pos<=3))o.push('h_dry');if(now.length>2&&!wins&&now.filter(r=>r.pos<=3).length>1)o.push('h_near');
  if(k.drv.mine||c.ag?.has?.(u))o.push('h_mine');if((a?.driver?.potential||d?.pot||0)>=88&&(k.drv.age||99)<21)o.push('h_talent');if(a?.program!=null)o.push('h_junior');
  const I=c.wc?.inside?.(u);if(I?.warn>1)o.push('h_last');else if(I?.warn)o.push('h_warned');if(I?.one==='me')o.push('h_one');else if(I?.one)o.push('h_two');if(I?.trust>80)o.push('h_loved');
  const ages=s.entries.map(e=>e.age||0).sort((x,y)=>x-y),age=k.drv.age;if(age&&age>=ages[ages.length-1]&&age>ages[ages.length>>1]+2)o.push('h_old');if(age&&age<=ages[0]&&age<ages[ages.length>>1]-1)o.push('h_young');
  if(race.wet>.3&&(k.drv.stats?.wet||0)>=88)o.push('h_wet');if(!past[0]?.champion&&past.some(r=>r.champion))o.push('h_title');if(R.here>3)o.push('h_years');if(globalThis.VKR_CAR&&past.some(r=>r.kind==='kart'&&!r.away&&r.pos&&r.pos<6))o.push('h_kart');
  for(const[q,f]of[['overtaking','h_pass'],['defending','h_def'],['tyres','h_tyre']]){const v=k.drv.stats?.[q]||0;if(v>=70&&s.entries.filter(e=>(e.stats?.[q]||0)>=v).length<3)o.push(f)}
  o.noWin=!wins&&!past.some(x=>x.wins&&x.at===R.rows[0].at);return o};
export const betweenOf=(c,a,b)=>{const u=a.drv.uid,w=b.drv.uid;if(a.drv.team?.name&&a.drv.team.name===b.drv.team?.name&&globalThis.VKR_CAR){const i=c?.wc?.inside?.(u);return i?.sour?'m_order':i?.one?'m_one':'m_mates'}if(!c||!u||!w)return null;
  const k=u<w?u+'|'+w:w+'|'+u,r=c.R?.get?.(k),q=c.wc?.S?.rl?.[k];if(!r&&!q)return null;const H=q?q[5]:r.hist||[],heat=q?q[0]:r.heat||0,has=k=>H.find(h=>h[3]===k);
  for(const k of['gone','title','win','swaps','hits'])if(has(k))return'm_'+k;if(heat>=35)return'm_rival';if(has('reunion')&&globalThis.VKR_CAR)return'm_reunion';return has('clean')?'m_clean':null};

// ---- director
const SPAN={start:1.6,turn1:3,in:5,out:5,pass:6,lead:6,win:6,safety:9,retire:9,retirelead:9,last:5,spin:5,contact:4};
export class Director{constructor(sound,o={}){this.s=sound;this.o=o;this.kind={voice:'recorded',writer:'book'};this.write=WRITERS.book();this.voice=null;this.race=null}
  set(what,k){this.kind[what]=k;if(what==='writer')this.write=(WRITERS[k]||WRITERS.book)();else{this.pre=false;this.voice?.stop();this.voice=k==='off'?null:(VOICES[k]||VOICES.recorded)(this.s)}}
  warm(){if(!this.off&&!this.voice)setTimeout(()=>{if(!this.off&&!this.voice)this.set('voice',this.kind.voice)},2500)}
  get off(){return this.kind.voice==='off'}
  quiet(){this.voice?.stop();this.q=[];this.busy=0;this.sc=0}
  reset(race){this.quiet();this.race=race;this.K=new Map(race.karts.map(k=>[k.id,k]));this.i=race.t>1?race.events.length:0;this.t=0;this.free=0;this.said={};this.pairs=new Map;this.told=new Set;this.st=race.state;this.top=null;this.b=new Map;this.sec=0;this.lap=0;this.last=0;this.p0=new Map(race.karts.map(k=>[k.id,k.race.gridPos||k.pos]));this.changes=[];this.sf=false;this.fin=0;this.pre=false;this.won=null;this.rn=undefined;this.hello=false;{const c=this.o.career?.();this.own=new Set(race.karts.filter(k=>c?.ag?.has?.(k.drv.uid)).map(k=>k.id))}this.n=0;this.log=this.o.log?[]:null}
  // offer a moment: key in the book, drivers, importance, seconds it stays worth saying, what the second voice may add
  say(key,who,score,o={}){if(!this.write.has(key))return;this.q.push({key,who,score,till:this.t+(o.span||SPAN[key]||7),more:o.more||null,at:this.t+(o.wait||0),solo:o.solo})}
  cool(k,s){const a=this.said[k];if(a!==undefined&&this.t-a<s)return false;this.said[k]=this.t;return true}
  fact(k,plus=[]){if(!k)return null;const F=factsOf(this.o.career?.(),this.race,k);for(const f of[...plus.filter(x=>x!=='h_first'||F.noWin),...F]){const key=f==='h_streak2'?'h_streak':f;if(this.told.has(k.id+f)||!B[key]||this.t-(this.said['f_'+key]??-999)<300)continue;if(f==='h_streak2'&&!plus.includes('won'))continue;return{key,tag:k.id+f,f:'f_'+key}}return null}
  between(a,b){const m=betweenOf(this.o.career?.(),a,b);if(!m)return null;const tag=m+[a.id,b.id].sort();return this.told.has(tag)?null:{key:m,tag}}
  weight(k){const f=this.o.focus?.();return Math.max(0,26-k.pos*2.2)+(f===k.id?16:0)+(this.own.has(k.id)?14:0)}
  update(race,dt,o={}){if(!(dt>0)){if(this.busy&&++this.stop>3)this.quiet();return}this.stop=0;if(this.off||race.announce===false||race.qs||race.seat||race.session?.fk||/quali|test|practice/.test(race.kind||''))return;if(!this.voice)this.set('voice',this.kind.voice);if(race!==this.race)this.reset(race);this.t+=dt;if((o.speed||1)>1.5&&race.state==='race'){this.i=race.events.length;this.q=[];return}
    this.hear(race);this.sec-=dt;if(this.sec<=0){this.sec=.5;this.watch(race)}if(!this.pre&&(!this.voice.prepare||this.voice.prepare(race.karts.map(k=>k.drv.last))))this.pre=true;this.speak()}
  hear(r){const E=r.events,K=this.K;if(r.state!==this.st){if(this.st==='grid'||this.st==='roll'||this.st==='form')if(r.state==='race'){this.go=this.t;this.q=[];this.say('start',{},100);if(r.karts.length>9)this.say('turn1',{},62,{wait:3,span:7})}this.st=r.state}
    for(;this.i<E.length;this.i++){const e=E[this.i],a=K.get(e.id),b=K.get(e.other),x={a:a&&a.drv.last,b:b&&b.drv.last},w=a?this.weight(a):0;
      switch(e.type){
      case'overtake':{if(!a||!b||r.state!=='race')break;this.changes.push([this.t,a.id,b.id]);const early=this.t-(this.go??-99)<22;if(b.give===a.id)break;if(a.pos===1){this.say(early?'steal':'lead',x,early?93:96,{more:this.between(a,b)||1});break}if(early){if(a.pos<4&&w>10)this.say('pass',x,38+w*.3,{solo:true,span:3});break}
        if(b.out||b.spin||b.stop||a.stop)break;const back=this.changes.some(c=>c[1]===b.id&&c[2]===a.id&&this.t-c[0]<25),key=back?'back':a.pos===3?'podium':e.mistake?'gift':e.forceful?'force':this.how(a,b);
        this.say(key,x,(a.pos===3?64:40)+w+(back?8:0),{more:back?null:this.between(a,b)||(w>12?1:null)});break}
      case'order':if(a&&b)this.say(e.kind==='swap'?'tmorder':'orderhold',x,66+w*.3,{wait:1.5,span:12});break;
      case'orderback':if(a&&b&&!e.yes)this.say(e.kind==='swap'?'orderno':'orderbroke',x,74+w*.3,{wait:3,span:12});break;
      case'gaveway':if(a&&b)this.say('orderok',x,70+w*.3,{span:9});break;
      case'contact':if(b&&e.force>2.6&&w+this.weight(b)>12&&this.cool('hit'+Math.min(e.id,e.other),20))this.say('contact',x,46+w*.6,{more:this.between(a,b)});break;
      case'spin':this.say('spin',x,52+w);break;
      case'off':if(w>6&&this.cool('off'+e.id,40))this.say('off',x,30+w*.8);break;
      case'lockup':if(w>12&&this.cool('lock',90))this.say('lockup',x,22+w*.5);break;
      case'retire':this.say(a&&this.top===a.id?'retirelead':'retire',x,a&&this.top===a.id?97:68+w*.6,{wait:.8});break;
      case'puncture':this.say('puncture',x,56+w);break;
      case'damage':if((e.level||0)>1&&(e.part==='nose'||e.part==='wing')&&w>8&&this.cool('dmg'+e.id,120))this.say('damage',x,34+w*.6);break;
      case'yellow':if(!e.debris&&this.cool('yel',45))this.say('yellow',{},58,{wait:1.6,span:8});break;
      case'clear':if(!r.zones?.length&&this.said.yel!==undefined&&this.cool('clr',60))this.say('clear',{},34);break;
      case'safetyon':this.say('safety',{},97);this.sf=true;this.said.safe=this.t;break;
      case'safetyin':this.say('safetyin',{},80,{span:12});break;
      case'restart':this.say('restart',{},95,{span:3});this.sf=false;break;
      case'fastest':if(a&&a.lap>3&&this.cool('fl',110))this.say('fastest',x,36+w*.4,{more:1});break;
      case'pitin':if(w>4&&this.cool('pit',14))this.say('pitin',x,34+w*.7);break;
      case'pitstop':if(e.slow&&w>3)this.say('pitslow',x,42+w*.6);else if(e.time<2.6&&w>12)this.say('pitfast',x,30+w*.4);break;
      case'penalty':if(a&&r.state==='race')this.say('penalty',x,46+w*.5,{span:14});break;
      case'jump':this.say('jump',x,40+w*.4,{span:25,wait:9});break;
      case'limits':if(e.count===3&&w>8)this.say('limits',x,24+w*.5);break;
      case'finish':if(e.pos===1&&!this.won){this.won=a;const B2=r.order[1],gap=B2&&!B2.fin?(a.b.dist-B2.b.dist)/Math.max(20,B2.b.vf||20):9,g=this.p0.get(a.id)||1,plus=['h_first','won'];
          const m=gap<.7?{key:'winclose'}:g>=9?{key:'wincharge'}:this.fact(a,plus)||{key:'wincolor'};this.q=[];this.say('win',x,100,{more:m})}break;
      }}}
  // inside or outside: which side of the other car, and which way the next corner goes
  how(a,b){const T=this.o.track?.();if(!T||!T.K&&!T.turn)return'pass';const s=a.b.dist,c=T.turn?T.turn(s):0;if(!c)return'pass';return(a.b.d-b.b.d)*c>.4?'in':(a.b.d-b.b.d)*c<-.4?'out':'pass'}
  watch(r){const O=r.order,go=this.go;if(r.state==='done'&&this.won&&!this.fin&&O.length>2){this.fin=1;return}
    if(this.won&&!this.fin&&O[2]?.fin){this.fin=1;this.say('second',{a:O[1].drv.last,b:O[2].drv.last},70,{span:20});return}
    if(go===undefined||r.state!=='race'){if(!this.hello&&this.t>1.2&&this.voice?.ready!==false){this.hello=true;const c=globalThis.VKR_CLASS;this.say(globalThis.VKR_CAR?'hello_'+(c||'nat'):'hello_kart',{},60,{span:20});const a=O[0],b=O[1];if(a&&b&&this.t<60)this.say('pole',{a:a.drv.last,b:b.drv.last},50,{wait:7,span:40,more:1});if(r.lap0||r.state==='form')this.say('form',{},44,{wait:16,span:40});this.say('grid',{},30,{wait:26,span:60})}return}
    const T=this.t-go,lead=O.find(k=>!k.out&&!k.fin),left=r.laps-(lead?lead.lap:0)+1;if(!lead)return;
    if(this.top===null&&T>11){const g=this.p0.get(lead.id);this.top=lead.id;if(g===1)this.say('lead1',{a:lead.drv.last},70,{more:1})}else if(this.top!==null)this.top=lead.id;
    if(lead.lap!==this.lap){this.lap=lead.lap;const x={a:lead.drv.last};if(r.laps>3&&left===1)this.say('last',x,90,{span:10});else if(left===2&&r.laps>6)this.say('togo2',{},52);else if(left===3&&r.laps>8)this.say('togo3',{},54);else if(left===5&&r.laps>11)this.say('togo5',{},56);else if(left===10&&r.laps>24)this.say('togo10',{},50);else if(r.laps>11&&lead.lap===(r.laps>>1)+1)this.say('half',{},46,{span:15})}
    if(T<25)return;
    // fights: two cars that have been within a second for a while
    for(let i=1;i<(this.sf?0:Math.min(O.length,16));i++){const a=O[i-1],b=O[i],id=a.id+'-'+b.id;if(a.out||b.out||a.stop||b.stop||b.fin)continue;const g=(a.b.dist-b.b.dist)/Math.max(18,b.b.vf||18);let n=this.b.get(id)||0;n=g<.95?n+.5:Math.max(0,n-1);this.b.set(id,n);
      if(n>7&&this.t>this.free-1&&this.cool('fight'+id,150)){const x={a:a.drv.last,b:b.drv.last};if(!this.cool('fights',i===1?16:28)){delete this.said['fight'+id];continue}this.say(i===1?'battlelead':'battle',x,(i===1?48:30)+this.weight(a)*.7,{more:this.between(a,b)||1,span:5})}}
    if(this.t<this.free+4.5)return;   // nobody has spoken for a while
    const live=O.filter(k=>!k.out&&!k.fin),two=live[1],gap=two?(lead.b.dist-two.b.dist)/Math.max(18,two.b.vf||18):0,x=k=>({a:k.drv.last}),s=r.session||{},C=[];if(this.sf&&this.t-(this.said.behind??-999)>55&&this.t-(this.said.safe??-999)>20)C.push(['behind',{},40,'',null,'behind']);
    const up=live.map(k=>[(this.p0.get(k.id)||k.pos)-k.pos,k]).sort((p,q)=>q[0]-p[0]);
    if(!this.sf&&up[0]&&up[0][0]>=6&&!this.told.has('ch'+up[0][1].id))C.push(['charge',x(up[0][1]),26,'ch'+up[0][1].id,1]);const dn=up.at(-1);if(!this.sf&&dn&&dn[0]<=-7&&!this.told.has('sl'+dn[1].id))C.push(['slide',x(dn[1]),18,'sl'+dn[1].id]);
    if(!this.sf&&gap>4&&this.t-(this.said.gap??-999)>260)C.push(['gap',x(lead),22,'',1,'gap']);
    if(live[2]&&this.t-(this.said.order??-60)>230)C.push(['order',{a:lead.drv.last,b:two.drv.last,c:live[2].drv.last},21,'',null,'order']);
    if(r.wet>.3&&!this.told.has('rain'))C.push(['rain',{},24,'rain']);if(globalThis.VKR_CAR&&r.laps>11&&lead.lap>r.laps*.6&&!this.told.has('tyre')&&!(r.wet>.3))C.push(['tyres',{},23,'tyre']);
    const rounds=this.rounds();if(s.league&&rounds&&s.round>=rounds&&!this.told.has('final'))C.push(['p_final',{},20,'final']);else if(s.league&&s.round===2&&!this.told.has('early'))C.push(['p_early',{},12,'early']);
    const pts=s.tags?.map(t=>parseInt(t)||0).sort((p,q)=>q-p);if(rounds&&s.round>rounds*.6&&pts?.[1]>0&&pts[0]-pts[1]<=pts[0]*.08&&!this.told.has('title'))C.push(['p_title',{},21,'title']);
    let n=0,run=null;for(let i=1;i<live.length;i++){const g=(live[i-1].b.dist-live[i].b.dist)/Math.max(18,live[i].b.vf||18);if(g<1.1){n++;if(n>=4&&!run)run=live[i-n]}else n=0}if(!this.sf&&run&&run.pos>1&&this.t-(this.said.train??-999)>200)C.push(['train',x(run),20,'',null,'train']);
    const f=this.K.get(this.o.focus?.()),m=f&&!f.out&&!f.fin&&this.fact(f);if(m&&this.t-(this.said.face??-999)>45)C.push(['order1',f,19,'',m,'face']);
    C.sort((p,q)=>q[2]-p[2]);const c=C[0];if(!c)return;if(c[3])this.told.add(c[3]);if(c[5])this.said[c[5]]=this.t;if(c[0]==='order1'){this.q.push({key:null,name:f.drv.last,who:{a:f.drv.last},score:19,till:this.t+4,at:this.t,more:m});return}this.say(c[0],c[1],c[2],{more:c[4]||null})}
  rounds(){const c=this.o.career?.(),s=this.race.session;if(this.rn===undefined)this.rn=c&&s?.league?10:0;return this.rn}
  speak(){const t=this.t;if(!this.q.length)return;this.q=this.q.filter(m=>m.till+(m.at>t?9:0)>t);const now=this.q.filter(m=>m.at<=t);if(!now.length)return;let m=now[0];for(const x of now)if(x.score>m.score)m=x;
    if(t<this.busy){if(!(m.score>=86&&this.sc<80))return;this.voice?.stop()}else if(t<this.free+(m.score>55?.1:m.score>35?1.1:2.6))return;
    this.q=this.q.filter(x=>x!==m&&!(x.score<45&&m.score>60));const kart=!globalThis.VKR_CAR;let L=m.key?this.write.compose(m.key,m.who,{kart,solo:m.solo||!!m.more&&!['win'].includes(m.key)&&m.score<100}):[];if(!L&&m.more)L=this.write.compose(m.key,m.who,{kart});if(!L)return;
    if(m.more===1){const n=L.flatMap(l=>l.bits).filter(b=>b.name).at(-1)?.name;m.more=n&&!L.some(l=>l.who==='color')&&this.write.r()<.75?this.fact([...this.K.values()].find(k=>k.drv.last===n)):null}
    if(m.more&&!L.some(l=>l.who==='color')){const c=this.write.compose(m.more.key,m.who,{kart});if(c){if(!m.key)L=[{who:'lead',bits:[{name:m.name,hot:false,end:true}]}];L=L.concat(c);if(m.more.tag)this.told.add(m.more.tag);if(m.more.f)this.said[m.more.f]=this.t}}
    if(!L.length)return;const d=this.voice?.play(L)||0;if(!d)return;this.n++;this.busy=t+d;this.free=this.busy;this.sc=m.score;this.log?.push([+this.race.t.toFixed(1),m.key,L.map(l=>(l.who==='color'?'>> ':'')+textOf(l)).join(' ')])}
}
