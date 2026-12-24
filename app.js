// Imposter Game — Local + Online (improved)

const CATEGORIES = {
  Animals: ['Dog','Cat','Lion','Tiger','Elephant','Giraffe','Zebra','Monkey','Bear','Wolf','Fox','Deer','Rabbit','Horse','Cow','Pig','Sheep','Goat','Kangaroo','Penguin','Dolphin','Shark','Whale','Eagle','Owl','Parrot','Snake','Crocodile','Turtle','Frog','Panda','Koala','Leopard','Cheetah','Rhino','Hippo','Camel','Buffalo','Chicken','Duck','Goose','Turkey','Pigeon','Crow','Sparrow','Hawk','Falcon','Peacock','Swan','Seal','Walrus','Otter','Beaver','Squirrel','Hedgehog','Raccoon','Skunk','Bat','Mouse','Rat','Hamster','Chimpanzee','Gorilla','Sloth','Armadillo','Meerkat','Hyena','Coyote','Alpaca','Yak','Moose','Bison','Donkey','Llama','Ostrich','Flamingo','Hummingbird','Woodpecker','Seagull','Iguana','Lizard','Toad','Salamander','Alligator','Seahorse','Squid','Bee','Butterfly','Ant','Spider'],
  Food: ['Pizza','Burger','Sushi','Pasta','Taco','Steak','Salad','Ice Cream','Chocolate','Apple','Banana','Coffee','Cake','Sandwich','Hot Dog','French Fries','Noodles','Rice','Bread','Cheese','Egg','Bacon','Pancake','Waffle','Donut','Cookie','Brownie','Muffin','Soup','Chicken','Fish','Shrimp','Lobster','Crab','Ribs','BBQ','Burrito','Nachos','Quesadilla','Lasagna','Spaghetti','Ramen','Pho','Curry','Sashimi','Tempura','Dumpling','Spring Roll','Fried Rice','Pad Thai','Kebab','Shawarma','Falafel','Hummus','Bagel','Croissant','Toast','Cereal','Oatmeal','Yogurt','Milk','Juice','Smoothie','Pie','Cupcake','Candy','Popcorn','Chips','Pretzel','Guacamole','Salsa','Ketchup','Mustard','Mayo','Butter','Jam','Honey','Peanut Butter','Avocado','Tomato','Potato','Onion','Garlic','Carrot','Broccoli','Spinach','Lettuce','Corn','Beans'],
  Objects: ['Phone','Laptop','Book','Chair','Table','Car','Watch','Bottle','Lamp','Bag','Camera','Headphones','Key','Umbrella','Mirror','Clock','Pen','Pencil','Notebook','Backpack','Wallet','Glasses','Shoes','Jacket','Hat','Scarf','Gloves','Ring','Necklace','Bracelet','Pillow','Blanket','Towel','Soap','Toothbrush','Comb','Remote','Television','Speaker','Keyboard','Mouse','Charger','Battery','Flashlight','Hammer','Screwdriver','Scissors','Tape','Stapler','Paper','Envelope','Stamp','Calendar','Alarm','Fan','Heater','Refrigerator','Microwave','Oven','Toaster','Kettle','Blender','Plate','Bowl','Cup','Glass','Spoon','Fork','Knife','Pot','Pan','Cutting Board','Fridge','Washing Machine','Dryer','Vacuum','Broom','Mop','Bucket','Trash Can','Door','Window','Curtain','Rug','Carpet','Sofa','Bed','Desk','Shelf','Drawer','Closet','Mirror','Painting','Vase','Plant','Candle','Matches','Lighter','Toolbox','Drill','Saw','Nail','Screw'],
  Places: ['Beach','Mountain','Forest','City','Desert','Island','Lake','River','Park','Museum','Airport','Hospital','School','Library','Restaurant','Cafe','Mall','Stadium','Theater','Cinema','Zoo','Aquarium','Castle','Temple','Church','Mosque','Bridge','Tunnel','Highway','Train Station','Bus Stop','Port','Harbor','Farm','Ranch','Village','Town','Suburb','Downtown','Skyline','Harbor','Waterfall','Canyon','Valley','Cliff','Cave','Volcano','Glacier','Jungle','Savanna','Oasis','Swamp','Marsh','Prairie','Meadow','Garden','Playground','Amusement Park','Water Park','Ski Resort','Beach Resort','Cruise Ship','Hotel','Motel','Hostel','Campground','Cabin','Cottage','Mansion','Apartment','Office','Factory','Warehouse','Market','Bazaar','Plaza','Square','Alley','Street','Avenue','Boulevard'],
  Sports: ['Soccer','Basketball','Tennis','Baseball','Football','Golf','Swimming','Running','Cycling','Boxing','Wrestling','Skiing','Snowboarding','Surfing','Skateboarding','Volleyball','Hockey','Cricket','Rugby','Badminton','Table Tennis','Bowling','Archery','Fencing','Gymnastics','Diving','Rowing','Kayaking','Climbing','Hiking','Yoga','Pilates','Martial Arts','Karate','Judo','Taekwondo','Weightlifting','CrossFit','Marathon','Triathlon','Decathlon','Pole Vault','High Jump','Long Jump','Shot Put','Discus','Javelin','Relay','Sprint','Hurdles','Figure Skating','Speed Skating','Curling','Bobsled','Luge','Skeleton','Biathlon','Pentathlon','Equestrian','Dressage','Show Jumping','Polo','Water Polo','Synchronized Swimming','Artistic Swimming','Open Water','Diving Platform','Springboard','Rhythmic Gymnastics','Trampoline','Balance Beam','Uneven Bars','Parallel Bars','Rings','Pommel Horse','Vault'],
  Movies: ['Star Wars','Harry Potter','Lord of the Rings','The Matrix','Inception','Titanic','Avatar','Jurassic Park','The Lion King','Frozen','Toy Story','Finding Nemo','Shrek','Spider-Man','Batman','Superman','Iron Man','Avengers','Black Panther','Wonder Woman','Joker','The Dark Knight','Pulp Fiction','Fight Club','The Godfather','Forrest Gump','Shawshank Redemption','Goodfellas','Scarface','Casino','The Departed','Interstellar','Gravity','The Martian','Arrival','Blade Runner','Alien','Predator','Terminator','Die Hard','Indiana Jones','Back to the Future','E.T.','Jaws','The Exorcist','Halloween','Friday the 13th','Nightmare on Elm Street','Scream','Saw','Paranormal Activity','Conjuring','Insidious','Hereditary','Get Out','Us','Midsommar','A Quiet Place','Bird Box','The Shining','Psycho','Rear Window','Vertigo','North by Northwest','Citizen Kane','Casablanca','Gone with the Wind','Wizard of Oz','Singing in the Rain','Sound of Music','Mary Poppins','Aladdin','Beauty and the Beast','Cinderella','Snow White','Sleeping Beauty','Little Mermaid','Mulan','Pocahontas','Tangled','Moana','Encanto','Coco','Up','Inside Out','Soul','Turning Red','Luca','Raya']
};

const COLORS = ['#38bdf8','#f472b6','#a78bfa','#34d399','#fbbf24','#fb7185','#60a5fa','#c084fc','#4ade80','#f59e0b'];

let mode = 'local';
let players = [];
let selectedCategories = Object.keys(CATEGORIES);
let impostersCount = 1;
let discussTime = 120;
let localStream = null;
let peer = null;
let roomCode = '';
let isHost = false;
let onlinePlayers = [];
let myName = '';
let myColor = COLORS[0];
let peers = {};
let votes = {};
let gameStarted = false;
let timerInterval = null;
let camOn = false;
let micOn = false;

const $ = id => document.getElementById(id);

function init() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
  setTimeout(() => { $('intro').style.display = 'none'; $('app').classList.remove('hidden'); }, 2800);
  $('installBtn').onclick = installPrompt;
  $('rulesBtn').onclick = () => $('rulesModal').classList.remove('hidden');
  $('closeRules').onclick = () => $('rulesModal').classList.add('hidden');
  $('themeBtn').onclick = () => document.body.classList.toggle('darker');
}

let deferredPrompt;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; });
function installPrompt() {
  if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt.userChoice.then(() => deferredPrompt = null); }
  else alert('Use your browser menu to Add to Home Screen');
}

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
  const cat = selectedCategories[Math.floor(Math.random() * selectedCategories.length)];
  const words = CATEGORIES[cat];
  const word = words[Math.floor(Math.random() * words.length)];
  const shuffled = [...players].sort(() => Math.random() - 0.5);
  const imposters = shuffled.slice(0, impostersCount);
  localGameState = { word, category: cat, imposters, players: [...players] };
  currentRevealIndex = 0;
  showPassPhone();
}

function showPassPhone() {
  $('home').classList.add('hidden');
  $('passPhone').classList.remove('hidden');
  const name = localGameState.players[currentRevealIndex];
  $('passTo').innerHTML = 'Pass to <strong>' + name + '</strong>';
  $('revealBtn').classList.remove('hidden');
  $('secretCard').classList.add('hidden');
  $('nextPlayer').classList.add('hidden');
  $('startDiscussionBtn').classList.add('hidden');
}

$('revealBtn').onclick = () => {
  const name = localGameState.players[currentRevealIndex];
  const isImp = localGameState.imposters.includes(name);
  $('secretCard').innerHTML = isImp
    ? '<div style="color:#f87171;font-size:1.5rem;font-weight:800">IMPOSTER</div><div class="hint">Category: ' + localGameState.category + '</div>'
    : '<div style="font-size:1.8rem;font-weight:700">' + localGameState.word + '</div><div class="hint">' + localGameState.category + '</div>';
  $('secretCard').classList.remove('hidden');
  $('revealBtn').classList.add('hidden');
  if (currentRevealIndex < localGameState.players.length - 1) {
    $('nextPlayer').classList.remove('hidden');
  } else {
    $('startDiscussionBtn').classList.remove('hidden');
  }
};

$('nextPlayer').onclick = () => { currentRevealIndex++; showPassPhone(); };
$('startDiscussionBtn').onclick = startDiscussion;

function startDiscussion() {
  $('passPhone').classList.add('hidden');
  $('discussion').classList.remove('hidden');
  let remaining = discussTime;
  $('timerDisplay').textContent = formatTime(remaining);
  timerInterval = setInterval(() => {
    remaining--;
    $('timerDisplay').textContent = formatTime(remaining);
    if (remaining <= 0) { clearInterval(timerInterval); startVote(); }
  }, 1000);
}
function formatTime(s) { return Math.floor(s / 60) + ':' + (s % 60).toString().padStart(2, '0'); }

$('skipTimer').onclick = () => { clearInterval(timerInterval); startVote(); };

function startVote() {
  $('discussion').classList.add('hidden');
  $('voteSection').classList.remove('hidden');
  $('voteList').innerHTML = localGameState.players.map(p =>
    '<button class="vote-btn" onclick="castVote(\'' + p + '\')">' + p + '</button>'
  ).join('');
  $('finishVote').classList.add('hidden');
  $('voteResults').classList.add('hidden');
  $('playAgain').classList.add('hidden');
}

function castVote(target) {
  document.querySelectorAll('.vote-btn').forEach(b => b.classList.remove('selected'));
  event.target.classList.add('selected');
  votes['local'] = target;
  $('finishVote').classList.remove('hidden');
}

$('finishVote').onclick = () => {
  const voted = votes['local'];
  const wasImp = localGameState.imposters.includes(voted);
  $('voteResults').innerHTML = wasImp
    ? '<div style="color:#4ade80;font-size:1.4rem">Crew wins!</div><div>' + voted + ' was the Imposter</div>'
    : '<div style="color:#f87171;font-size:1.4rem">Imposter wins!</div><div>' + localGameState.imposters.join(', ') + ' was the Imposter</div>';
  $('voteResults').classList.remove('hidden');
  $('finishVote').classList.add('hidden');
  $('playAgain').classList.remove('hidden');
  if (!wasImp) showWinReveal(localGameState.imposters[0]);
};

function showWinReveal(name) {
  $('winImposterName').textContent = name;
  $('winReveal').classList.remove('hidden');
  setTimeout(() => $('winReveal').classList.add('hidden'), 3000);
}

$('playAgain').onclick = () => {
  $('voteSection').classList.add('hidden');
  $('home').classList.remove('hidden');
  votes = {};
};

// Online
$('createOnline').onclick = createRoom;
$('joinOnline').onclick = joinRoom;

async function getMedia() {
  try {
    localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    localStream.getVideoTracks().forEach(t => t.enabled = false);
    localStream.getAudioTracks().forEach(t => t.enabled = false);
    addVideo(localStream, myName, true, myColor);
  } catch (e) { console.warn('Media not available'); }
}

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
  updateCamDisplay();
};

function makeAlienPortrait(seed) {
  const colors = ['#38bdf8','#7dd3fc','#0ea5e9','#22d3ee','#67e8f9','#a5f3fc'];
  const c1 = colors[seed % colors.length];
  const c2 = colors[(seed + 3) % colors.length];
  const eyes = seed % 3 === 0 ? 3 : 2;
  const antenna = seed % 2 === 0;
  return `<div class="alien-portrait"><svg viewBox="0 0 100 100">
    <ellipse cx="50" cy="55" rx="28" ry="32" fill="${c1}" opacity="0.9"/>
    ${antenna ? '<line x1="35" y1="28" x2="28" y2="12" stroke="' + c2 + '" stroke-width="2"/><circle cx="28" cy="10" r="4" fill="' + c2 + '"/>' : ''}
    ${antenna ? '<line x1="65" y1="28" x2="72" y2="12" stroke="' + c2 + '" stroke-width="2"/><circle cx="72" cy="10" r="4" fill="' + c2 + '"/>' : ''}
    <ellipse cx="38" cy="50" rx="6" ry="8" fill="#020a14"/>
    <ellipse cx="62" cy="50" rx="6" ry="8" fill="#020a14"/>
    ${eyes === 3 ? '<ellipse cx="50" cy="38" rx="4" ry="5" fill="#020a14"/>' : ''}
    <path d="M 40 68 Q 50 76, 60 68" fill="none" stroke="#020a14" stroke-width="2"/>
  </svg></div>`;
}

function addVideo(stream, label, muted, color) {
  const wrap = document.createElement('div');
  wrap.className = 'video-wrap';
  wrap.dataset.label = label;
  const v = document.createElement('video');
  v.srcObject = stream;
  v.autoplay = true;
  v.playsInline = true;
  v.muted = muted;
  v.style.display = camOn ? 'block' : 'none';
  const alien = document.createElement('div');
  alien.innerHTML = makeAlienPortrait(label.charCodeAt(0) + label.length);
  alien.style.display = camOn ? 'none' : 'block';
  const tag = document.createElement('div');
  tag.className = 'name-tag';
  tag.textContent = label;
  wrap.append(v, alien, tag);
  wrap._video = v;
  wrap._alien = alien;
  $('videos').appendChild(wrap);
  return wrap;
}
function updateCamDisplay() {
  document.querySelectorAll('.video-wrap').forEach(w => {
    if (w._video) w._video.style.display = camOn ? 'block' : 'none';
    if (w._alien) w._alien.style.display = camOn ? 'none' : 'block';
  });
}

function handleConn(conn) {
  conn.on('data', data => {
    if (data.type === 'join' && isHost) {
      peers[data.peerId] = { name: data.name, color: data.color, conn };
      onlinePlayers.push({ id: data.peerId, name: data.name, color: data.color });
      broadcastPlayers();
      if (localStream) peer.call(data.peerId, localStream);
    }
    if (data.type === 'players') onlinePlayers = data.list;
    if (data.type === 'role') showRole(data.role, data.word, data.category);
    if (data.type === 'startVote') startOnlineVote(data.players);
    if (data.type === 'vote') { votes[data.from] = data.target; updateVoteStatus(); }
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
    const name = peers[call.peer]?.name || 'Player';
    addVideo(remoteStream, name, false, peers[call.peer]?.color);
  });
}

async function createRoom() {
  myName = $('onlineName').value.trim() || 'Host';
  myColor = COLORS[Math.floor(Math.random() * COLORS.length)];
  peer = new Peer();
  peer.on('open', id => {
    roomCode = id.slice(0, 6).toUpperCase();
    isHost = true;
    onlinePlayers = [{ id, name: myName, color: myColor }];
    showOnlineRoom();
    peer.on('connection', handleConn);
    peer.on('call', handleCall);
  });
}

async function joinRoom() {
  myName = $('onlineName').value.trim() || 'Player';
  myColor = COLORS[Math.floor(Math.random() * COLORS.length)];
  const code = $('joinCode').value.trim().toUpperCase();
  if (!code) return alert('Enter a room code');
  peer = new Peer();
  peer.on('open', id => {
    const conn = peer.connect(code);
    conn.on('open', () => {
      conn.send({ type: 'join', peerId: id, name: myName, color: myColor });
      peers[code] = { conn };
      showOnlineRoom();
    });
    peer.on('call', handleCall);
  });
}

function showOnlineRoom() {
  $('home').classList.add('hidden');
  $('onlineRoom').classList.remove('hidden');
  $('displayRoom').textContent = roomCode || 'Joined';
  getMedia();
}

$('copyLink').onclick = () => {
  const url = location.origin + location.pathname + '?room=' + roomCode;
  navigator.clipboard.writeText(url);
  alert('Link copied!');
};

$('leaveBtn').onclick = () => location.reload();

function showRole(role, word, category) {
  $('roleDisplay').innerHTML = role === 'imposter'
    ? '<div style="color:#f87171;font-size:1.3rem">You are the IMPOSTER</div><div class="hint">Category: ' + category + '</div>'
    : '<div style="font-size:1.5rem">' + word + '</div><div class="hint">' + category + '</div>';
  $('roleDisplay').classList.remove('hidden');
}

function startOnlineVote(players) {
  $('voteSection').classList.remove('hidden');
  $('voteList').innerHTML = players.map(p => '<button class="vote-btn" onclick="castOnlineVote(\'' + p.id + '\',\'' + p.name + '\')">' + p.name + '</button>').join('');
}
function castOnlineVote(id, name) {
  document.querySelectorAll('.vote-btn').forEach(b => b.classList.remove('selected'));
  event.target.classList.add('selected');
  Object.values(peers).forEach(p => p.conn && p.conn.send({ type: 'vote', from: myName, target: name }));
}
function updateVoteStatus() {}
function showOnlineResults(data) {}

const params = new URLSearchParams(location.search);
if (params.get('room')) { $('tabOnline').click(); $('joinCode').value = params.get('room'); }

init();
