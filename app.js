// Imposter Game - Local + Online

const CATEGORIES = {
  Animals: ['Dog','Cat','Lion','Tiger','Elephant','Giraffe','Zebra','Monkey','Bear','Wolf','Fox','Deer','Rabbit','Horse','Cow','Pig','Sheep','Goat','Kangaroo','Penguin','Dolphin','Shark','Whale','Octopus','Eagle','Owl','Parrot','Snake','Crocodile','Turtle','Frog','Panda','Koala','Leopard','Cheetah','Rhino','Hippo','Camel','Buffalo','Chicken','Duck','Goose','Turkey','Pigeon','Crow','Sparrow','Hawk','Falcon','Peacock','Swan','Octopus','Jellyfish','Starfish','Crab','Lobster','Seal','Walrus','Otter','Beaver','Squirrel','Hedgehog','Raccoon','Skunk','Bat','Mouse','Rat','Hamster','Chimpanzee','Gorilla','Sloth','Armadillo','Meerkat','Hyena','Coyote','Alpaca','Yak','Moose','Bison','Donkey','Llama','Ostrich','Flamingo','Hummingbird','Woodpecker','Seagull','Iguana','Lizard','Toad','Salamander','Alligator','Jellyfish','Seahorse','Squid','Bee','Butterfly','Ant','Spider'],
  Food: ['Pizza','Burger','Sushi','Pasta','Taco','Steak','Salad','Ice Cream','Chocolate','Apple','Banana','Coffee','Cake','Sandwich','Hot Dog','French Fries','Noodles','Rice','Bread','Cheese','Egg','Bacon','Pancake','Waffle','Donut','Cookie','Brownie','Muffin','Soup','Salad','Chicken','Fish','Shrimp','Lobster','Crab','Steak','Ribs','BBQ','Taco','Burrito','Nachos','Quesadilla','Pizza','Lasagna','Spaghetti','Ramen','Pho','Curry','Sushi','Sashimi','Tempura','Dumpling','Spring Roll','Fried Rice','Pad Thai','Kebab','Shawarma','Falafel','Hummus','Bagel','Croissant','Toast','Cereal','Oatmeal','Yogurt','Milk','Juice','Smoothie','Pie','Cupcake','Candy','Popcorn','Chips','Pretzel','Nachos','Guacamole','Salsa','Ketchup','Mustard','Mayo','Butter','Jam','Honey','Peanut Butter','Avocado','Tomato','Potato','Onion','Garlic','Carrot','Broccoli','Spinach','Lettuce','Corn','Beans','Lentils','Pasta','Macaroni','Cheese','Pizza','Burger'],
  Objects: ['Phone','Laptop','Book','Chair','Table','Car','Watch','Bottle','Lamp','Bag','Camera','Headphones','Key','Umbrella','Mirror','Clock','Pen','Pencil','Notebook','Backpack','Wallet','Glasses','Shoes','Jacket','Hat','Scarf','Gloves','Ring','Necklace','Bracelet','Pillow','Blanket','Towel','Soap','Toothbrush','Comb','Remote','Television','Speaker','Keyboard','Mouse','Charger','Battery','Flashlight','Hammer','Screwdriver','Scissors','Tape','Stapler','Paper','Envelope','Stamp','Calendar','Alarm','Fan','Heater','Air Conditioner','Refrigerator','Microwave','Oven','Toaster','Kettle','Blender','Plate','Bowl','Cup','Glass','Spoon','Fork','Knife','Pot','Pan','Cutting Board','Knife','Fridge','Washing Machine','Dryer','Vacuum','Broom','Mop','Bucket','Trash Can','Door','Window','Curtain','Rug','Carpet','Sofa','Bed','Desk','Shelf','Drawer','Cabinet','Picture Frame','Vase','Plant Pot','Basket','Box','Suitcase','Luggage'],
  Movies: ['Inception','Titanic','Avatar','The Matrix','Star Wars','Jurassic Park','Frozen','Harry Potter','The Lion King','Finding Nemo','Toy Story','Shrek','The Avengers','Iron Man','Spider-Man','Batman','Superman','Wonder Woman','Black Panther','Thor','Captain America','Guardians of the Galaxy','Doctor Strange','Deadpool','Logan','The Dark Knight','Interstellar','Gravity','Arrival','Blade Runner','The Godfather','Pulp Fiction','Forrest Gump','The Shawshank Redemption','Fight Club','Goodfellas','Scarface','The Departed','Inglourious Basterds','Django Unchained','Kill Bill','Reservoir Dogs','The Big Lebowski','Fargo','No Country for Old Men','There Will Be Blood','The Social Network','The Wolf of Wall Street','Whiplash','La La Land','A Star Is Born','Bohemian Rhapsody','Rocketman','Elvis','Oppenheimer','Barbie','Dune','Top Gun','Mission Impossible','James Bond','Indiana Jones','Back to the Future','E.T.','Jaws','Alien','The Terminator','Die Hard','Rocky','Rambo','Predator','RoboCop','Ghostbusters','Home Alone','Mean Girls','The Notebook','Pride and Prejudice','Bridget Jones','Legally Blonde','Clueless','10 Things I Hate About You','Pretty Woman','Notting Hill','Love Actually','When Harry Met Sally','Sleepless in Seattle','Youve Got Mail','The Proposal','Crazy Rich Asians','To All the Boys','The Kissing Booth','After','Twilight','The Hunger Games','Divergent','Maze Runner','Percy Jackson','The Fault in Our Stars','Me Before You','A Walk to Remember'],
  Locations: ['Beach','Mountain','Forest','City','Desert','Island','Park','Museum','Airport','Castle','Volcano','Lake','Jungle','Cave','Bridge','Hotel','Restaurant','School','Hospital','Library','Stadium','Mall','Market','Church','Temple','Mosque','Palace','Tower','Pyramid','Lighthouse','Waterfall','Canyon','Valley','River','Ocean','Harbor','Port','Station','Subway','Bus Stop','Train Station','Highway','Street','Avenue','Boulevard','Square','Plaza','Garden','Zoo','Aquarium','Theme Park','Amusement Park','Ski Resort','Beach Resort','Campground','Cabin','Cottage','Villa','Apartment','House','Mansion','Skyscraper','Office','Factory','Warehouse','Farm','Ranch','Vineyard','Orchard','Field','Meadow','Prairie','Savanna','Tundra','Glacier','Iceberg','Reef','Lagoon','Bay','Gulf','Peninsula','Cape','Strait','Canal','Dam','Reservoir','Fountain','Statue','Monument','Memorial','Ruins','Temple','Shrine','Pagoda','Mosque','Synagogue','Cathedral','Chapel','Abbey','Monastery'],
  Sports: ['Soccer','Basketball','Tennis','Swimming','Running','Boxing','Golf','Skiing','Cycling','Baseball','Volleyball','Hockey','Surfing','Yoga','Chess','Football','Rugby','Cricket','Badminton','Table Tennis','Ping Pong','Squash','Racquetball','Handball','Water Polo','Diving','Synchronized Swimming','Gymnastics','Cheerleading','Track','Field','Marathon','Sprint','Hurdles','Pole Vault','Long Jump','High Jump','Triple Jump','Shot Put','Discus','Javelin','Hammer Throw','Decathlon','Heptathlon','Wrestling','Judo','Karate','Taekwondo','MMA','Kickboxing','Fencing','Archery','Shooting','Biathlon','Luge','Bobsleigh','Skeleton','Curling','Ice Skating','Figure Skating','Speed Skating','Snowboarding','Cross Country Skiing','Alpine Skiing','Ski Jumping','Freestyle Skiing','Surfing','Bodyboarding','Windsurfing','Kitesurfing','Sailing','Rowing','Kayaking','Canoeing','Rafting','Climbing','Bouldering','Mountaineering','Hiking','Trail Running','Orienteering','Triathlon','Ironman','Duathlon','Aquathlon','CrossFit','Weightlifting','Powerlifting','Bodybuilding','Strongman','Arm Wrestling','Darts','Bowling','Billiards','Pool','Snooker','Table Football','Foosball','Air Hockey','Ping Pong'],
  Jobs: ['Doctor','Teacher','Chef','Pilot','Artist','Engineer','Police','Firefighter','Musician','Actor','Scientist','Farmer','Lawyer','Nurse','Writer','Dentist','Surgeon','Pharmacist','Veterinarian','Psychologist','Therapist','Counselor','Social Worker','Accountant','Banker','Economist','Architect','Designer','Photographer','Videographer','Journalist','Reporter','Editor','Publisher','Librarian','Historian','Archaeologist','Anthropologist','Geologist','Biologist','Chemist','Physicist','Astronomer','Mathematician','Statistician','Programmer','Developer','Data Scientist','Analyst','Consultant','Manager','Director','CEO','Entrepreneur','Business Owner','Salesperson','Marketer','Advertiser','Public Relations','Human Resources','Recruiter','Trainer','Coach','Athlete','Referee','Umpire','Judge','Magistrate','Prosecutor','Defense Attorney','Paralegal','Notary','Real Estate Agent','Insurance Agent','Financial Advisor','Stockbroker','Trader','Investor','Mechanic','Electrician','Plumber','Carpenter','Mason','Painter','Welder','Technician','Mechanic','Driver','Truck Driver','Taxi Driver','Delivery Person','Courier','Postman','Security Guard','Bouncer','Bodyguard','Soldier','Sailor','Marine','Airman','Officer','General','Admiral','Captain','Lieutenant','Sergeant','Detective','Investigator','Spy','Agent','Diplomat','Ambassador','Politician','Mayor','Governor','President','Prime Minister','Senator','Representative','Activist','Volunteer','Charity Worker','Fundraiser','Organizer'],
  Countries: ['United States','Canada','Mexico','Brazil','Argentina','United Kingdom','France','Germany','Italy','Spain','Portugal','Netherlands','Belgium','Switzerland','Austria','Sweden','Norway','Denmark','Finland','Iceland','Ireland','Poland','Czech Republic','Hungary','Greece','Turkey','Russia','Ukraine','China','Japan','South Korea','India','Pakistan','Bangladesh','Thailand','Vietnam','Indonesia','Malaysia','Singapore','Philippines','Australia','New Zealand','South Africa','Egypt','Nigeria','Kenya','Morocco','Saudi Arabia','United Arab Emirates','Israel','Jordan','Lebanon','Iran','Iraq','Afghanistan','Pakistan','Nepal','Sri Lanka','Myanmar','Cambodia','Laos','Taiwan','Hong Kong','Macau','Mongolia','Kazakhstan','Uzbekistan','Turkmenistan','Azerbaijan','Georgia','Armenia','Belarus','Moldova','Romania','Bulgaria','Serbia','Croatia','Slovenia','Slovakia','Lithuania','Latvia','Estonia','Albania','North Macedonia','Bosnia','Montenegro','Kosovo','Cyprus','Malta','Luxembourg','Monaco','Andorra','Liechtenstein','San Marino','Vatican','Cuba','Jamaica','Dominican Republic','Haiti','Puerto Rico','Costa Rica','Panama','Colombia','Venezuela','Peru','Chile','Bolivia','Paraguay','Uruguay','Ecuador','Guyana','Suriname','French Guiana'],
  Vehicles: ['Car','Truck','Bus','Train','Airplane','Helicopter','Boat','Ship','Motorcycle','Bicycle','Scooter','Skateboard','Roller Skates','Subway','Tram','Taxi','Uber','Lyft','Ambulance','Fire Truck','Police Car','SUV','Van','Minivan','Pickup','Sedan','Coupe','Convertible','Hatchback','Wagon','Sports Car','Race Car','Formula One','Go Kart','ATV','Dirt Bike','Snowmobile','Jet Ski','Yacht','Sailboat','Cruise Ship','Ferry','Cargo Ship','Tanker','Submarine','Aircraft Carrier','Fighter Jet','Bomber','Cargo Plane','Private Jet','Glider','Hot Air Balloon','Zeppelin','Rocket','Space Shuttle','Rover','Tractor','Bulldozer','Excavator','Crane','Forklift','Dump Truck','Cement Mixer','Garbage Truck','School Bus','Tour Bus','RV','Camper','Trailer','Semi Truck','Big Rig','Motorcycle','Moped','Scooter','E-Bike','Segway','Hoverboard','Unicycle','Tricycle','Rickshaw','Tuk Tuk','Golf Cart','Zamboni','Snowplow','Street Sweeper','Ambulance','Hearse','Limousine','Armored Car','Tank','Humvee','Jeep','Land Rover','Range Rover','Tesla','BMW','Mercedes','Audi','Porsche','Ferrari','Lamborghini','Bugatti','Rolls Royce','Bentley','Aston Martin','Maserati','Jaguar','Cadillac','Lincoln','Chevy','Ford','Toyota','Honda','Nissan','Hyundai','Kia','Volkswagen','Volvo','Subaru','Mazda','Mitsubishi','Suzuki'],
  Nature: ['Tree','Flower','Mountain','River','Lake','Ocean','Beach','Forest','Jungle','Desert','Valley','Canyon','Waterfall','Cave','Volcano','Island','Peninsula','Bay','Gulf','Strait','Canal','Dam','Glacier','Iceberg','Reef','Coral','Seaweed','Algae','Moss','Fern','Grass','Bush','Shrub','Vine','Leaf','Branch','Root','Trunk','Bark','Seed','Fruit','Nut','Berry','Mushroom','Fungus','Rock','Stone','Pebble','Sand','Soil','Dirt','Mud','Clay','Mineral','Crystal','Gem','Diamond','Gold','Silver','Copper','Iron','Coal','Oil','Gas','Wind','Rain','Snow','Hail','Sleet','Fog','Mist','Cloud','Sky','Sun','Moon','Star','Planet','Galaxy','Universe','Lightning','Thunder','Storm','Hurricane','Tornado','Earthquake','Tsunami','Flood','Drought','Wildfire','Avalanche','Landslide','Erosion','Weathering','Climate','Season','Spring','Summer','Autumn','Winter','Day','Night','Dawn','Dusk','Sunrise','Sunset','Horizon','Rainbow','Aurora','Eclipse','Meteor','Comet','Asteroid','Satellite','Orbit','Gravity','Magnet','Electricity','Energy','Light','Shadow','Reflection','Refraction']
};

let players = [];
let selectedCategories = ['Animals', 'Food', 'Objects'];
let impostersCount = 1;
let mode = 'local';

let peer, localStream, roomCode, isHost = false;
let peers = {};
let myName = '';

const $ = id => document.getElementById(id);

$('tabLocal').onclick = () => { mode = 'local'; updateTabs(); };
$('tabOnline').onclick = () => { mode = 'online'; updateTabs(); };

function updateTabs() {
  $('tabLocal').classList.toggle('active', mode === 'local');
  $('tabOnline').classList.toggle('active', mode === 'online');
  $('localMode').classList.toggle('hidden', mode !== 'local');
  $('onlineMode').classList.toggle('hidden', mode !== 'online');
}

$('addPlayerBtn').onclick = addPlayer;
$('newPlayer').onkeydown = e => { if (e.key === 'Enter') addPlayer(); };

function addPlayer() {
  const name = $('newPlayer').value.trim();
  if (!name || players.includes(name)) return;
  players.push(name);
  $('newPlayer').value = '';
  renderPlayers();
}

function renderPlayers() {
  $('playerCount').textContent = players.length + ' PLAYERS';
  $('playerList').innerHTML = players.map(p => '<div class="player-chip">' + p + ' <span onclick="removePlayer(\'' + p + '\')">✕</span></div>').join('');
}

function removePlayer(name) {
  players = players.filter(p => p !== name);
  renderPlayers();
}

$('categoriesBtn').onclick = () => {
  renderCategories();
  $('categoriesModal').classList.remove('hidden');
};
$('closeCategories').onclick = () => $('categoriesModal').classList.add('hidden');

function renderCategories() {
  $('categoryList').innerHTML = Object.keys(CATEGORIES).map(cat =>
    '<button class="category-btn ' + (selectedCategories.includes(cat) ? 'selected' : '') + '" onclick="toggleCategory(\'' + cat + '\')">' + cat + '</button>'
  ).join('');
}

function toggleCategory(cat) {
  if (selectedCategories.includes(cat)) {
    selectedCategories = selectedCategories.filter(c => c !== cat);
  } else {
    selectedCategories.push(cat);
  }
  renderCategories();
}

$('startLocal').onclick = startLocalGame;
let localGameState = null;
let currentRevealIndex = 0;

function startLocalGame() {
  if (players.length < 3) return alert('Need at least 3 players');
  if (selectedCategories.length === 0) return alert('Select at least one category');
  const allWords = selectedCategories.flatMap(c => CATEGORIES[c]);
  const word = allWords[Math.floor(Math.random() * allWords.length)];
  const imposterIndexes = new Set();
  while (imposterIndexes.size < Math.min(impostersCount, players.length - 1)) {
    imposterIndexes.add(Math.floor(Math.random() * players.length));
  }
  localGameState = { word, imposterIndexes, players };
  currentRevealIndex = 0;
  $('home').classList.add('hidden');
  $('passPhone').classList.remove('hidden');
  showPassScreen();
}

function showPassScreen() {
  const player = players[currentRevealIndex];
  $('passTo').innerHTML = 'Pass to <strong>' + player + '</strong>';
  $('secretCard').classList.add('hidden');
  $('nextPlayer').classList.add('hidden');
  $('revealBtn').classList.remove('hidden');
}

$('revealBtn').onclick = () => {
  const isImposter = localGameState.imposterIndexes.has(currentRevealIndex);
  const category = Object.keys(CATEGORIES).find(cat => CATEGORIES[cat].includes(localGameState.word)) || 'Unknown';
  $('secretCard').classList.remove('hidden');
  $('secretCard').innerHTML = isImposter
    ? '<strong style="color:#ef4444">YOU ARE THE IMPOSTER</strong><br><span style="font-size:0.9rem;opacity:0.85">Hint: It\'s related to <em>' + category + '</em></span>'
    : '<strong style="color:#22c55e">The word is</strong><br><em>' + localGameState.word + '</em>';
  $('revealBtn').classList.add('hidden');
  $('nextPlayer').classList.remove('hidden');
};

$('nextPlayer').onclick = () => {
  currentRevealIndex++;
  if (currentRevealIndex >= players.length) {
    startVoting();
  } else {
    showPassScreen();
  }
};

function startVoting() {
  $('passPhone').classList.add('hidden');
  $('voteSection').classList.remove('hidden');
  const voteList = $('voteList');
  voteList.innerHTML = players.map((p, i) => '<button class="vote-btn" data-index="' + i + '">' + p + '</button>').join('');
  let votes = {};
  voteList.querySelectorAll('.vote-btn').forEach(btn => {
    btn.onclick = () => {
      voteList.querySelectorAll('.vote-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      const idx = parseInt(btn.dataset.index);
      votes = {};
      votes[idx] = 1;
      $('finishVote').classList.remove('hidden');
    };
  });
  $('finishVote').onclick = () => {
    const votedIndex = Object.keys(votes)[0];
    if (votedIndex === undefined) return;
    const isCorrect = localGameState.imposterIndexes.has(parseInt(votedIndex));
    const imposterNames = [...localGameState.imposterIndexes].map(i => players[i]).join(', ');

    if (!isCorrect) {
      $('winImposterName').textContent = imposterNames;
      $('winReveal').classList.remove('hidden');
      setTimeout(() => {
        $('winReveal').classList.add('hidden');
        $('voteResults').classList.remove('hidden');
        $('voteResults').innerHTML = '<strong style="color:#ef4444">Wrong!</strong><br>The Imposter was ' + imposterNames;
        $('finishVote').classList.add('hidden');
        $('playAgain').classList.remove('hidden');
      }, 3200);
    } else {
      $('voteResults').classList.remove('hidden');
      $('voteResults').innerHTML = '<strong style="color:#22c55e">Correct!</strong><br>The Imposter was ' + imposterNames;
      $('finishVote').classList.add('hidden');
      $('playAgain').classList.remove('hidden');
    }
  };
  $('playAgain').onclick = () => location.reload();
}

$('createOnline').onclick = () => {
  myName = $('onlineName').value.trim() || 'Host';
  roomCode = Math.random().toString(36).slice(2, 6).toUpperCase();
  isHost = true;
  history.pushState(null, '', '?room=' + roomCode);
  setupPeer(roomCode);
};
$('joinOnline').onclick = () => {
  myName = $('onlineName').value.trim() || 'Player';
  let code = $('joinCode').value.trim().toUpperCase();
  const match = code.match(/room=([A-Z0-9]+)/i);
  if (match) code = match[1];
  if (!code) return alert('Enter room code or paste link');
  roomCode = code;
  setupPeer();
};
$('copyLink').onclick = () => {
  const url = location.origin + location.pathname + '?room=' + roomCode;
  navigator.clipboard.writeText(url);
  alert('Link copied!');
};
$('leaveBtn').onclick = () => location.reload();

function setupPeer(id) {
  peer = new Peer(id);
  peer.on('open', async (myId) => {
    if (!id) {
      const conn = peer.connect(roomCode);
      conn.on('open', () => conn.send({ type: 'join', name: myName, peerId: myId }));
      handleConn(conn);
    }
    await getMedia();
    showOnlineRoom();
  });
  peer.on('connection', handleConn);
  peer.on('call', handleCall);
  peer.on('error', console.error);
}

async function getMedia() {
  try {
    localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    localStream.getVideoTracks().forEach(t => t.enabled = false);
    localStream.getAudioTracks().forEach(t => t.enabled = false);
    addVideo(localStream, 'You', true);
  } catch (e) {
    console.warn('Media not available yet');
  }
}

let micOn = false, camOn = false;
$('micBtn').onclick = () => {
  if (!localStream) return getMedia().then(() => $('micBtn').click());
  micOn = !micOn;
  localStream.getAudioTracks().forEach(t => t.enabled = micOn);
  $('micBtn').textContent = micOn ? 'Mic On' : 'Mic Off';
};
$('camBtn').onclick = () => {
  if (!localStream) return getMedia().then(() => $('camBtn').click());
  camOn = !camOn;
  localStream.getVideoTracks().forEach(t => t.enabled = camOn);
  $('camBtn').textContent = camOn ? 'Camera On' : 'Camera Off';
};

function addVideo(stream, label, muted) {
  const wrap = document.createElement('div');
  const v = document.createElement('video');
  v.srcObject = stream;
  v.autoplay = true;
  v.playsInline = true;
  v.muted = muted;
  const cap = document.createElement('div');
  cap.textContent = label;
  cap.style.textAlign = 'center';
  cap.style.fontSize = '0.8rem';
  wrap.append(v, cap);
  $('videos').appendChild(wrap);
}

function handleConn(conn) {
  conn.on('data', data => {
    if (data.type === 'join' && isHost) {
      const list = Object.keys(peers).map(pid => ({ id: pid, name: peers[pid].name }));
      conn.send({ type: 'peers', list });
      Object.values(peers).forEach(p => p.conn && p.conn.send({ type: 'newpeer', id: data.peerId, name: data.name }));
      peers[data.peerId] = { name: data.name, conn };
      if (localStream) peer.call(data.peerId, localStream);
    }
    if (data.type === 'peers') {
      data.list.forEach(p => {
        if (p.id !== peer.id) {
          const c = peer.connect(p.id);
          c.on('open', () => c.send({ type: 'hello', name: myName }));
          handleConn(c);
          peers[p.id] = { name: p.name, conn: c };
          if (localStream) peer.call(p.id, localStream);
        }
      });
    }
    if (data.type === 'newpeer') {
      peers[data.id] = { name: data.name };
      if (localStream) peer.call(data.id, localStream);
    }
    if (data.type === 'role') showRole(data.role, data.word);
  });
  peers[conn.peer] = peers[conn.peer] || { conn };
}

function handleCall(call) {
  call.answer(localStream);
  call.on('stream', remoteStream => {
    const name = peers[call.peer] && peers[call.peer].name || 'Player';
    addVideo(remoteStream, name);
  });
}

function showOnlineRoom() {
  $('home').classList.add('hidden');
  $('onlineRoom').classList.remove('hidden');
  $('displayRoom').textContent = roomCode;
  if (isHost) $('startOnline').classList.remove('hidden');
}

$('startOnline').onclick = () => {
  if (!isHost) return;
  const allPlayers = [peer.id].concat(Object.keys(peers));
  if (allPlayers.length < 2) return alert('Need at least 2 players');
  const imposterId = allPlayers[Math.floor(Math.random() * allPlayers.length)];
  const allWords = selectedCategories.flatMap(c => CATEGORIES[c] || []);
  const word = allWords[Math.floor(Math.random() * allWords.length)] || 'Apple';
  if (imposterId === peer.id) showRole('IMPOSTER', null);
  else showRole('CREW', word);
  Object.entries(peers).forEach(([id, p]) => {
    const role = id === imposterId ? 'IMPOSTER' : 'CREW';
    p.conn && p.conn.send({ type: 'role', role, word: role === 'CREW' ? word : null });
  });
};

function showRole(role, word) {
  $('roleDisplay').classList.remove('hidden');
  $('roleDisplay').innerHTML = role === 'IMPOSTER'
    ? '<strong style="color:#ef4444">YOU ARE THE IMPOSTER</strong><br>Blend in!'
    : '<strong style="color:#22c55e">You are Crew</strong><br>The word is: <em>' + word + '</em>';
}

const params = new URLSearchParams(location.search);
if (params.get('room')) {
  mode = 'online';
  updateTabs();
  $('joinCode').value = params.get('room');
  $('onlineName').focus();
}

setTimeout(() => {
  $('intro').style.display = 'none';
  $('app').classList.remove('hidden');
}, 2800);

let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  $('installBtn').classList.remove('hidden');
});
$('installBtn').onclick = async () => {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    $('installBtn').classList.add('hidden');
  } else {
    alert('On iPhone: Tap the Share button → Add to Home Screen');
  }
};

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js');
}
