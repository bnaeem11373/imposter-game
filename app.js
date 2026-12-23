// Imposter Game — Local + Online (improved)

const CATEGORIES = {
  Animals: ['Dog','Cat','Lion','Tiger','Elephant','Giraffe','Zebra','Monkey','Bear','Wolf','Fox','Deer','Rabbit','Horse','Cow','Pig','Sheep','Goat','Kangaroo','Penguin','Dolphin','Shark','Whale','Eagle','Owl','Parrot','Snake','Crocodile','Turtle','Frog','Panda','Koala','Leopard','Cheetah','Rhino','Hippo','Camel','Buffalo','Chicken','Duck','Goose','Turkey','Pigeon','Crow','Sparrow','Hawk','Falcon','Peacock','Swan','Seal','Walrus','Otter','Beaver','Squirrel','Hedgehog','Raccoon','Skunk','Bat','Mouse','Rat','Hamster','Chimpanzee','Gorilla','Sloth','Armadillo','Meerkat','Hyena','Coyote','Alpaca','Yak','Moose','Bison','Donkey','Llama','Ostrich','Flamingo','Hummingbird','Woodpecker','Seagull','Iguana','Lizard','Toad','Salamander','Alligator','Seahorse','Squid','Bee','Butterfly','Ant','Spider'],
  Food: ['Pizza','Burger','Sushi','Pasta','Taco','Steak','Salad','Ice Cream','Chocolate','Apple','Banana','Coffee','Cake','Sandwich','Hot Dog','French Fries','Noodles','Rice','Bread','Cheese','Egg','Bacon','Pancake','Waffle','Donut','Cookie','Brownie','Muffin','Soup','Chicken','Fish','Shrimp','Lobster','Crab','Ribs','BBQ','Burrito','Nachos','Quesadilla','Lasagna','Spaghetti','Ramen','Pho','Curry','Sashimi','Tempura','Dumpling','Spring Roll','Fried Rice','Pad Thai','Kebab','Shawarma','Falafel','Hummus','Bagel','Croissant','Toast','Cereal','Oatmeal','Yogurt','Milk','Juice','Smoothie','Pie','Cupcake','Candy','Popcorn','Chips','Pretzel','Guacamole','Salsa','Ketchup','Mustard','Mayo','Butter','Jam','Honey','Peanut Butter','Avocado','Tomato','Potato','Onion','Garlic','Carrot','Broccoli','Spinach','Lettuce','Corn','Beans'],
  Objects: ['Phone','Laptop','Book','Chair','Table','Car','Watch','Bottle','Lamp','Bag','Camera','Headphones','Key','Umbrella','Mirror','Clock','Pen','Pencil','Notebook','Backpack','Wallet','Glasses','Shoes','Jacket','Hat','Scarf','Gloves','Ring','Necklace','Bracelet','Pillow','Blanket','Towel','Soap','Toothbrush','Comb','Remote','Television','Speaker','Keyboard','Mouse','Charger','Battery','Flashlight','Hammer','Screwdriver','Scissors','Tape','Stapler','Paper','Envelope','Stamp','Calendar','Alarm','Fan','Heater','Refrigerator','Microwave','Oven','Toaster','Kettle','Blender','Plate','Bowl','Cup','Glass','Spoon','Fork','Knife','Pot','Pan','Cutting Board','Fridge','Washing Machine','Dryer','Vacuum','Broom','Mop','Bucket','Trash Can','Door','Window','Curtain','Rug','Carpet','Sofa','Bed','Desk','Shelf','Drawer','Cabinet','Picture Frame','Vase','Plant Pot','Basket','Box','Suitcase'],
  Movies: ['Inception','Titanic','Avatar','The Matrix','Star Wars','Jurassic Park','Frozen','Harry Potter','The Lion King','Finding Nemo','Toy Story','Shrek','The Avengers','Iron Man','Spider-Man','Batman','Superman','Wonder Woman','Black Panther','Thor','Captain America','Guardians of the Galaxy','Doctor Strange','Deadpool','The Dark Knight','Interstellar','Gravity','Arrival','Blade Runner','The Godfather','Pulp Fiction','Forrest Gump','The Shawshank Redemption','Fight Club','Goodfellas','Scarface','The Departed','Kill Bill','The Big Lebowski','Fargo','No Country for Old Men','There Will Be Blood','The Social Network','The Wolf of Wall Street','Whiplash','La La Land','Bohemian Rhapsody','Oppenheimer','Barbie','Dune','Top Gun','Mission Impossible','James Bond','Indiana Jones','Back to the Future','Jaws','Alien','The Terminator','Die Hard','Rocky','Predator','Ghostbusters','Home Alone','Mean Girls','The Notebook','Legally Blonde','Clueless','Pretty Woman','Notting Hill','Love Actually','The Proposal','Crazy Rich Asians','Twilight','The Hunger Games','Divergent','Maze Runner','Percy Jackson'],
  Locations: ['Beach','Mountain','Forest','City','Desert','Island','Park','Museum','Airport','Castle','Volcano','Lake','Jungle','Cave','Bridge','Hotel','Restaurant','School','Hospital','Library','Stadium','Mall','Market','Church','Temple','Palace','Tower','Pyramid','Lighthouse','Waterfall','Canyon','Valley','River','Ocean','Harbor','Station','Subway','Train Station','Highway','Street','Square','Plaza','Garden','Zoo','Aquarium','Theme Park','Ski Resort','Campground','Cabin','Cottage','Villa','Apartment','House','Mansion','Skyscraper','Office','Factory','Farm','Vineyard','Field','Meadow','Glacier','Reef','Lagoon','Bay','Gulf','Fountain','Statue','Monument','Ruins','Shrine','Cathedral'],
  Sports: ['Soccer','Basketball','Tennis','Swimming','Running','Boxing','Golf','Skiing','Cycling','Baseball','Volleyball','Hockey','Surfing','Yoga','Chess','Football','Rugby','Cricket','Badminton','Table Tennis','Squash','Handball','Water Polo','Diving','Gymnastics','Cheerleading','Marathon','Sprint','Hurdles','Pole Vault','Long Jump','High Jump','Shot Put','Discus','Javelin','Wrestling','Judo','Karate','Taekwondo','MMA','Kickboxing','Fencing','Archery','Shooting','Curling','Ice Skating','Figure Skating','Snowboarding','Sailing','Rowing','Kayaking','Canoeing','Climbing','Hiking','Triathlon','Ironman','CrossFit','Weightlifting','Powerlifting','Bodybuilding','Darts','Bowling','Billiards','Pool','Snooker','Foosball'],
  Jobs: ['Doctor','Teacher','Chef','Pilot','Artist','Engineer','Police','Firefighter','Musician','Actor','Scientist','Farmer','Lawyer','Nurse','Writer','Dentist','Surgeon','Pharmacist','Veterinarian','Psychologist','Therapist','Counselor','Accountant','Banker','Economist','Architect','Designer','Photographer','Journalist','Reporter','Editor','Librarian','Historian','Archaeologist','Biologist','Chemist','Physicist','Astronomer','Mathematician','Programmer','Developer','Data Scientist','Analyst','Consultant','Manager','Director','CEO','Entrepreneur','Salesperson','Marketer','Recruiter','Trainer','Coach','Athlete','Referee','Judge','Prosecutor','Detective','Soldier','Sailor','Diplomat','Politician','Mayor','Volunteer'],
  Countries: ['United States','Canada','Mexico','Brazil','Argentina','United Kingdom','France','Germany','Italy','Spain','Portugal','Netherlands','Belgium','Switzerland','Austria','Sweden','Norway','Denmark','Finland','Iceland','Ireland','Poland','Czech Republic','Hungary','Greece','Turkey','Russia','Ukraine','China','Japan','South Korea','India','Pakistan','Bangladesh','Thailand','Vietnam','Indonesia','Malaysia','Singapore','Philippines','Australia','New Zealand','South Africa','Egypt','Nigeria','Kenya','Morocco','Saudi Arabia','United Arab Emirates','Israel','Jordan','Lebanon','Iran','Iraq','Nepal','Sri Lanka','Taiwan','Hong Kong','Cuba','Jamaica','Costa Rica','Colombia','Peru','Chile','Ecuador'],
  Vehicles: ['Car','Truck','Bus','Train','Airplane','Helicopter','Boat','Ship','Motorcycle','Bicycle','Scooter','Skateboard','Subway','Tram','Taxi','Ambulance','Fire Truck','Police Car','SUV','Van','Pickup','Sedan','Convertible','Sports Car','Race Car','ATV','Dirt Bike','Snowmobile','Jet Ski','Yacht','Sailboat','Cruise Ship','Ferry','Submarine','Fighter Jet','Private Jet','Hot Air Balloon','Rocket','Tractor','Bulldozer','Excavator','Crane','Forklift','Dump Truck','School Bus','RV','Trailer','Semi Truck','Golf Cart','Tank','Jeep','Tesla','BMW','Mercedes','Ferrari','Lamborghini','Porsche'],
  Nature: ['Tree','Flower','Mountain','River','Lake','Ocean','Beach','Forest','Jungle','Desert','Valley','Canyon','Waterfall','Cave','Volcano','Island','Glacier','Reef','Coral','Seaweed','Moss','Fern','Grass','Leaf','Branch','Root','Seed','Fruit','Berry','Mushroom','Rock','Stone','Sand','Soil','Crystal','Diamond','Gold','Silver','Wind','Rain','Snow','Fog','Cloud','Sky','Sun','Moon','Star','Lightning','Thunder','Storm','Hurricane','Tornado','Earthquake','Tsunami','Rainbow','Aurora','Sunrise','Sunset']
};

const COLORS = ['#ef4444','#f97316','#eab308','#22c55e','#06b6d4','#3b82f6','#8b5cf6','#ec4899','#14b8a6','#f43f5e'];

let players = [];
let selectedCategories = ['Animals', 'Food', 'Objects'];
let impostersCount = 1;
let discussTime = 120;
let mode = 'local';
let darkMode = false;

let peer, localStream, roomCode, isHost = false;
let peers = {};
let myName = '';
let myColor = COLORS[0];
let onlinePlayers = [];
let votes = {};
let gameState = null;

const $ = id => document.getElementById(id);

$('themeBtn').onclick = () => {
  darkMode = !darkMode;
  document.body.classList.toggle('darker', darkMode);
  $('themeBtn').textContent = darkMode ? '☀️ Normal' : '🌙 Darker';
};

$('rulesBtn').onclick = () => $('rulesModal').classList.remove('hidden');
$('closeRules').onclick = () => $('rulesModal').classList.add('hidden');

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
function removePlayer(name) {
  players = players.filter(p => p !== name);
  renderPlayers();
}
function renderPlayers() {
  $('playerCount').textContent = players.length + ' PLAYERS';
  $('playerList').innerHTML = players.map((p, i) => {
    const color = COLORS[i % COLORS.length];
    return '<div class="player-chip"><span class="avatar" style="background:' + color + '">' + p[0].toUpperCase() + '</span>' + p + ' <span onclick="removePlayer(\'' + p + '\')">✕</span></div>';
  }).join('');
}

$('impostersBtn').onclick = () => {
  impostersCount = impostersCount === 1 ? 2 : 1;
  $('impostersBtn').innerHTML = impostersCount + '<br><small>Imposter' + (impostersCount > 1 ? 's' : '') + '</small>';
};
$('timerBtn').onclick = () => {
  discussTime = discussTime === 120 ? 180 : discussTime === 180 ? 60 : 120;
  const m = Math.floor(discussTime / 60);
  const s = (discussTime % 60).toString().padStart(2, '0');
  $('timerBtn').innerHTML = m + ':' + s + '<br><small>Discuss</small>';
};
$('categoriesBtn').onclick = () => { renderCategories(); $('categoriesModal').classList.remove('hidden'); };
$('closeCategories').onclick = () => $('categoriesModal').classList.add('hidden');
function renderCategories() {
  $('categoryList').innerHTML = Object.keys(CATEGORIES).map(cat =>
    '<button class="category-btn ' + (selectedCategories.includes(cat) ? 'selected' : '') + '" onclick="toggleCategory(\'' + cat + '\')">' + cat + '</button>'
  ).join('');
}
function toggleCategory(cat) {
  if (selectedCategories.includes(cat)) selectedCategories = selectedCategories.filter(c => c !== cat);
  else selectedCategories.push(cat);
  renderCategories();
}

$('startLocal').onclick = startLocalGame;
let localGameState = null;
let currentRevealIndex = 0;

function startLocalGame() {
  if (players.length < 3) return alert('Need at least 3 players');
  if (!selectedCategories.length) return alert('Select at least one category');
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
  $('startDiscussionBtn').classList.add('hidden');
  $('revealBtn').classList.remove('hidden');
}

$('revealBtn').onclick = () => {
  const isImposter = localGameState.imposterIndexes.has(currentRevealIndex);
  const category = Object.keys(CATEGORIES).find(cat => CATEGORIES[cat].includes(localGameState.word)) || 'Unknown';
  $('secretCard').classList.remove('hidden');
  $('secretCard').innerHTML = isImposter
    ? '<strong style="color:#ef4444">YOU ARE THE IMPOSTER</strong><br><span style="font-size:0.9rem;opacity:0.85">Hint: related to <em>' + category + '</em></span>'
    : '<strong style="color:#22c55e">The word is</strong><br><em>' + localGameState.word + '</em>';
  $('revealBtn').classList.add('hidden');
  $('nextPlayer').classList.remove('hidden');
  playSound('reveal');
};

$('nextPlayer').onclick = () => {
  currentRevealIndex++;
  if (currentRevealIndex >= players.length) {
    $('passTo').innerHTML = 'Everyone has seen their role';
    $('secretCard').classList.add('hidden');
    $('nextPlayer').classList.add('hidden');
    $('startDiscussionBtn').classList.remove('hidden');
  } else {
    showPassScreen();
  }
};

$('startDiscussionBtn').onclick = () => {
  startDiscussion();
};

function startDiscussion() {
  $('passPhone').classList.add('hidden');
  $('discussion').classList.remove('hidden');
  let time = discussTime;
  const update = () => {
    const m = Math.floor(time / 60);
    const s = (time % 60).toString().padStart(2, '0');
    $('timerDisplay').textContent = m + ':' + s;
  };
  update();
  const interval = setInterval(() => {
    time--;
    update();
    if (time <= 0) {
      clearInterval(interval);
      startVoting();
    }
  }, 1000);
  $('skipTimer').onclick = () => {
    clearInterval(interval);
    startVoting();
  };
}

function startVoting() {
  $('discussion').classList.add('hidden');
  $('voteSection').classList.remove('hidden');
  const voteList = $('voteList');
  voteList.innerHTML = players.map((p, i) => {
    const color = COLORS[i % COLORS.length];
    return '<button class="vote-btn" data-index="' + i + '"><span class="avatar" style="background:' + color + '">' + p[0].toUpperCase() + '</span>' + p + '</button>';
  }).join('');
  let selected = null;
  voteList.querySelectorAll('.vote-btn').forEach(btn => {
    btn.onclick = () => {
      voteList.querySelectorAll('.vote-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selected = parseInt(btn.dataset.index);
      $('finishVote').classList.remove('hidden');
    };
  });
  $('finishVote').onclick = () => {
    if (selected === null) return;
    const isCorrect = localGameState.imposterIndexes.has(selected);
    const imposterNames = [...localGameState.imposterIndexes].map(i => players[i]).join(', ');
    showResults(isCorrect, imposterNames);
  };
}

function showResults(isCorrect, imposterNames) {
  if (!isCorrect) {
    $('winImposterName').textContent = imposterNames;
    $('winReveal').classList.remove('hidden');
    playSound('lose');
    setTimeout(() => {
      $('winReveal').classList.add('hidden');
      finishResults(false, imposterNames);
    }, 3000);
  } else {
    playSound('win');
    finishResults(true, imposterNames);
  }
}

function finishResults(correct, names) {
  $('voteResults').classList.remove('hidden');
  $('voteResults').innerHTML = correct
    ? '<strong style="color:#22c55e">Correct!</strong><br>The Imposter was ' + names
    : '<strong style="color:#ef4444">Wrong!</strong><br>The Imposter was ' + names;
  $('finishVote').classList.add('hidden');
  $('playAgain').classList.remove('hidden');
}
$('playAgain').onclick = () => location.reload();

$('createOnline').onclick = () => {
  myName = $('onlineName').value.trim() || 'Host';
  myColor = COLORS[Math.floor(Math.random() * COLORS.length)];
  roomCode = Math.random().toString(36).slice(2, 6).toUpperCase();
  isHost = true;
  history.pushState(null, '', '?room=' + roomCode);
  setupPeer(roomCode);
};
$('joinOnline').onclick = () => {
  myName = $('onlineName').value.trim() || 'Player';
  myColor = COLORS[Math.floor(Math.random() * COLORS.length)];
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
      conn.on('open', () => conn.send({ type: 'join', name: myName, color: myColor, peerId: myId }));
      handleConn(conn);
    } else {
      onlinePlayers = [{ id: myId, name: myName, color: myColor }];
    }
    await getMedia();
    showOnlineRoom();
  });
  peer.on('connection', handleConn);
  peer.on('call', handleCall);
  peer.on('error', e => console.warn(e));
}

async function getMedia() {
  try {
    localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    localStream.getVideoTracks().forEach(t => t.enabled = false);
    localStream.getAudioTracks().forEach(t => t.enabled = false);
    addVideo(localStream, myName, true, myColor);
  } catch (e) { console.warn('Media not available'); }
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

function addVideo(stream, label, muted, color) {
  const wrap = document.createElement('div');
  wrap.style.position = 'relative';
  const v = document.createElement('video');
  v.srcObject = stream;
  v.autoplay = true;
  v.playsInline = true;
  v.muted = muted;
  const cap = document.createElement('div');
  cap.innerHTML = '<span class="avatar" style="background:' + (color || '#38bdf8') + ';width:18px;height:18px;font-size:0.65rem">' + label[0] + '</span> ' + label;
  cap.style.textAlign = 'center';
  cap.style.fontSize = '0.75rem';
  cap.style.marginTop = '0.3rem';
  wrap.append(v, cap);
  $('videos').appendChild(wrap);
}

function handleConn(conn) {
  conn.on('data', data => {
    if (data.type === 'join' && isHost) {
      peers[data.peerId] = { name: data.name, color: data.color, conn };
      onlinePlayers.push({ id: data.peerId, name: data.name, color: data.color });
      broadcastPlayers();
      if (localStream) peer.call(data.peerId, localStream);
    }
    if (data.type === 'players') {
      onlinePlayers = data.list;
    }
    if (data.type === 'role') showRole(data.role, data.word, data.category);
    if (data.type === 'startVote') startOnlineVote(data.players);
    if (data.type === 'vote') {
      votes[data.from] = data.target;
      updateVoteStatus();
    }
    if (data.type === 'results') showOnlineResults(data);
  });
  peers[conn.peer] = peers[conn.peer] || { conn };
}

function broadcastPlayers() {
  Object.values(peers).forEach(p => p.conn && p.conn.send({ type: 'players', list: onlinePlayers }));
}

function handleCall(call) {
  call.answer(localStream);
  call.on('stream', remoteStream => {
    const p = onlinePlayers.find(x => x.id === call.peer) || { name: 'Player', color: '#38bdf8' };
    addVideo(remoteStream, p.name, false, p.color);
  });
}

function showOnlineRoom() {
  $('home').classList.add('hidden');
  $('onlineRoom').classList.remove('hidden');
  $('displayRoom').textContent = roomCode;
  if (isHost) $('startOnline').classList.remove('hidden');
}

$('startOnline').onclick = () => {
  if (!isHost || onlinePlayers.length < 2) return alert('Need at least 2 players');
  const allWords = selectedCategories.flatMap(c => CATEGORIES[c] || []);
  const word = allWords[Math.floor(Math.random() * allWords.length)] || 'Apple';
  const category = Object.keys(CATEGORIES).find(c => CATEGORIES[c].includes(word)) || 'Unknown';
  const imposters = [];
  const ids = onlinePlayers.map(p => p.id);
  while (imposters.length < Math.min(impostersCount, ids.length - 1)) {
    const id = ids[Math.floor(Math.random() * ids.length)];
    if (!imposters.includes(id)) imposters.push(id);
  }
  gameState = { word, category, imposters };
  onlinePlayers.forEach(p => {
    const isImp = imposters.includes(p.id);
    if (p.id === peer.id) showRole(isImp ? 'IMPOSTER' : 'CREW', isImp ? null : word, category);
    else peers[p.id] && peers[p.id].conn && peers[p.id].conn.send({ type: 'role', role: isImp ? 'IMPOSTER' : 'CREW', word: isImp ? null : word, category });
  });
  setTimeout(() => {
    Object.values(peers).forEach(p => p.conn && p.conn.send({ type: 'startVote', players: onlinePlayers }));
    startOnlineVote(onlinePlayers);
  }, discussTime * 1000);
};

function showRole(role, word, category) {
  $('roleDisplay').classList.remove('hidden');
  $('roleDisplay').innerHTML = role === 'IMPOSTER'
    ? '<strong style="color:#ef4444">YOU ARE THE IMPOSTER</strong><br>Hint: related to <em>' + (category || 'unknown') + '</em>'
    : '<strong style="color:#22c55e">You are Crew</strong><br>The word is: <em>' + word + '</em>';
  playSound('reveal');
}

function startOnlineVote(playerList) {
  $('onlineRoom').classList.add('hidden');
  $('voteSection').classList.remove('hidden');
  $('voteStatus').textContent = 'Vote for the Imposter';
  const voteList = $('voteList');
  voteList.innerHTML = playerList.map(p =>
    '<button class="vote-btn" data-id="' + p.id + '"><span class="avatar" style="background:' + p.color + '">' + p.name[0] + '</span>' + p.name + '</button>'
  ).join('');
  voteList.querySelectorAll('.vote-btn').forEach(btn => {
    btn.onclick = () => {
      voteList.querySelectorAll('.vote-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      const target = btn.dataset.id;
      votes[peer.id] = target;
      Object.values(peers).forEach(p => p.conn && p.conn.send({ type: 'vote', from: peer.id, target }));
      updateVoteStatus();
    };
  });
}

function updateVoteStatus() {
  const total = onlinePlayers.length;
  const cast = Object.keys(votes).length;
  $('voteStatus').textContent = cast + ' / ' + total + ' voted';
  if (cast >= total && isHost) tallyVotes();
}

function tallyVotes() {
  const counts = {};
  Object.values(votes).forEach(t => counts[t] = (counts[t] || 0) + 1);
  let max = 0, votedId = null;
  Object.entries(counts).forEach(([id, c]) => { if (c > max) { max = c; votedId = id; } });
  const isImp = gameState.imposters.includes(votedId);
  const names = gameState.imposters.map(id => (onlinePlayers.find(p => p.id === id) || {}).name || 'Unknown').join(', ');
  const results = { correct: isImp, names };
  Object.values(peers).forEach(p => p.conn && p.conn.send({ type: 'results', correct: results.correct, names: results.names }));
  showOnlineResults(results);
}

function showOnlineResults(data) {
  if (!data.correct) {
    $('winImposterName').textContent = data.names;
    $('winReveal').classList.remove('hidden');
    playSound('lose');
    setTimeout(() => {
      $('winReveal').classList.add('hidden');
      finishOnlineResults(data);
    }, 3000);
  } else {
    playSound('win');
    finishOnlineResults(data);
  }
}
function finishOnlineResults(data) {
  $('voteResults').classList.remove('hidden');
  $('voteResults').innerHTML = data.correct
    ? '<strong style="color:#22c55e">Correct!</strong><br>Imposter: ' + data.names
    : '<strong style="color:#ef4444">Wrong!</strong><br>Imposter: ' + data.names;
  $('playAgain').classList.remove('hidden');
}

function playSound(type) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g);
    g.connect(ctx.destination);
    if (type === 'reveal') { o.frequency.value = 440; g.gain.value = 0.1; }
    else if (type === 'win') { o.frequency.value = 660; g.gain.value = 0.12; }
    else if (type === 'lose') { o.frequency.value = 220; g.gain.value = 0.12; }
    o.start();
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    o.stop(ctx.currentTime + 0.3);
  } catch (e) {}
}

setTimeout(() => {
  $('intro').style.display = 'none';
  $('app').classList.remove('hidden');
}, 2700);

let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
});
$('installBtn').onclick = async () => {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
  } else {
    alert('To add to Home Screen:\n\n• iPhone: Tap the Share button (square with arrow) → “Add to Home Screen”\n• Android: Tap the menu (⋮) → “Add to Home screen” or “Install app”');
  }
};

const params = new URLSearchParams(location.search);
if (params.get('room')) {
  mode = 'online';
  updateTabs();
  $('joinCode').value = params.get('room');
  $('onlineName').focus();
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');
