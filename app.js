// Imposter Game
const CATEGORIES = {
  Animals: ['Dog','Cat','Lion','Tiger','Elephant','Giraffe','Zebra','Monkey','Bear','Wolf','Fox','Deer','Rabbit','Horse','Cow','Pig','Sheep','Goat','Kangaroo','Penguin','Dolphin','Shark','Whale','Eagle','Owl','Parrot','Snake','Crocodile','Turtle','Frog','Panda','Koala'],
  Food: ['Pizza','Burger','Sushi','Pasta','Taco','Steak','Salad','Ice Cream','Chocolate','Apple','Banana','Coffee','Cake','Sandwich','Hot Dog','French Fries','Noodles','Rice','Bread','Cheese','Egg','Bacon','Pancake','Waffle','Donut','Cookie'],
  Objects: ['Phone','Laptop','Book','Chair','Table','Car','Watch','Bottle','Lamp','Bag','Camera','Headphones','Key','Umbrella','Mirror','Clock','Pen','Pencil','Notebook','Backpack','Wallet','Glasses','Shoes','Jacket','Hat'],
  Places: ['Beach','Mountain','Forest','City','Desert','Island','Lake','River','Park','Museum','Airport','Hospital','School','Library','Restaurant','Cafe','Mall','Stadium','Theater','Cinema','Zoo','Aquarium'],
  Sports: ['Soccer','Basketball','Tennis','Baseball','Football','Golf','Swimming','Running','Cycling','Boxing','Wrestling','Skiing','Snowboarding','Surfing','Skateboarding','Volleyball','Hockey','Cricket','Rugby','Badminton'],
  Movies: ['Star Wars','Harry Potter','Lord of the Rings','The Matrix','Inception','Titanic','Avatar','Jurassic Park','The Lion King','Frozen','Toy Story','Finding Nemo','Shrek','Spider-Man','Batman','Superman','Iron Man','Avengers']
};
const COLORS = ['#38bdf8','#f472b6','#a78bfa','#34d399','#fbbf24','#fb7185','#60a5fa','#c084fc'];
let mode = 'local', players = [], selectedCategories = Object.keys(CATEGORIES), impostersCount = 1, discussTime = 120;
let localStream = null, peer = null, roomCode = '', isHost = false, onlinePlayers = [], myName = '', nameMap = {}, votes = {}, timerInterval = null, camOn = false, micOn = false;
const $ = id => document.getElementById(id);

function init() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
  setTimeout(() => { $('intro').style.display = 'none'; $('app').classList.remove('hidden'); }, 2800);
  $('installBtn').onclick = () => { if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt = null; } else alert('Use browser menu to Add to Home Screen'); };
  $('rulesBtn').onclick = () => $('rulesModal').classList.remove('hidden');
  $('closeRules').onclick = () => $('rulesModal').classList.add('hidden');
  $('themeBtn').onclick = () => document.body.classList.toggle('darker');
}
let deferredPrompt;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; });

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
  players.push(name); $('newPlayer').value = ''; renderPlayers();
}
function removePlayer(name) { players = players.filter(p => p !== name); renderPlayers(); }
function renderPlayers() {
  $('playerCount').textContent = players.length + ' PLAYERS';
  $('playerList').innerHTML = players.map((p, i) => '<div class="player-chip"><span class="avatar" style="background:' + COLORS[i % COLORS.length] + '">' + p[0].toUpperCase() + '</span>' + p + ' <span onclick="removePlayer(\'' + p + '\')">✕</span></div>').join('');
}
$('impostersBtn').onclick = () => { impostersCount = impostersCount === 1 ? 2 : 1; $('impostersBtn').innerHTML = impostersCount + '<br><small>Imposter' + (impostersCount > 1 ? 's' : '') + '</small>'; };
$('timerBtn').onclick = () => { discussTime = discussTime === 120 ? 180 : discussTime === 180 ? 60 : 120; $('timerBtn').innerHTML = Math.floor(discussTime/60) + ':' + (discussTime%60).toString().padStart(2,'0') + '<br><small>Discuss</small>'; };
$('categoriesBtn').onclick = () => { renderCategories(); $('categoriesModal').classList.remove('hidden'); };
$('closeCategories').onclick = () => $('categoriesModal').classList.add('hidden');
function renderCategories() { $('categoryList').innerHTML = Object.keys(CATEGORIES).map(c => '<button class="category-btn ' + (selectedCategories.includes(c) ? 'selected' : '') + '" onclick="toggleCategory(\'' + c + '\')">' + c + '</button>').join(''); }
function toggleCategory(c) { selectedCategories = selectedCategories.includes(c) ? selectedCategories.filter(x => x !== c) : [...selectedCategories, c]; renderCategories(); }

$('startLocal').onclick = () => {
  if (players.length < 3) return alert('Need at least 3 players');
  const cat = selectedCategories[Math.floor(Math.random() * selectedCategories.length)];
  const word = CATEGORIES[cat][Math.floor(Math.random() * CATEGORIES[cat].length)];
  const shuffled = [...players].sort(() => Math.random() - 0.5);
  window.localGame = { word, category: cat, imposters: shuffled.slice(0, impostersCount), players: [...players] };
  window.revealIdx = 0; showPass();
};
function showPass() {
  $('home').classList.add('hidden'); $('passPhone').classList.remove('hidden');
  $('passTo').innerHTML = 'Pass to <strong>' + window.localGame.players[window.revealIdx] + '</strong>';
  $('revealBtn').classList.remove('hidden'); $('secretCard').classList.add('hidden'); $('nextPlayer').classList.add('hidden'); $('startDiscussionBtn').classList.add('hidden');
}
$('revealBtn').onclick = () => {
  const n = window.localGame.players[window.revealIdx];
  const imp = window.localGame.imposters.includes(n);
  $('secretCard').innerHTML = imp ? '<div style="color:#f87171;font-size:1.5rem;font-weight:800">IMPOSTER</div><div class="hint">Category: ' + window.localGame.category + '</div>' : '<div style="font-size:1.8rem;font-weight:700">' + window.localGame.word + '</div><div class="hint">' + window.localGame.category + '</div>';
  $('secretCard').classList.remove('hidden'); $('revealBtn').classList.add('hidden');
  if (window.revealIdx < window.localGame.players.length - 1) $('nextPlayer').classList.remove('hidden');
  else $('startDiscussionBtn').classList.remove('hidden');
};
$('nextPlayer').onclick = () => { window.revealIdx++; showPass(); };
$('startDiscussionBtn').onclick = () => {
  $('passPhone').classList.add('hidden'); $('discussion').classList.remove('hidden');
  let r = discussTime; $('timerDisplay').textContent = Math.floor(r/60) + ':' + (r%60).toString().padStart(2,'0');
  timerInterval = setInterval(() => { r--; $('timerDisplay').textContent = Math.floor(r/60) + ':' + (r%60).toString().padStart(2,'0'); if (r <= 0) { clearInterval(timerInterval); startVote(); } }, 1000);
};
$('skipTimer').onclick = () => { clearInterval(timerInterval); startVote(); };
function startVote() {
  $('discussion').classList.add('hidden'); $('voteSection').classList.remove('hidden');
  $('voteList').innerHTML = window.localGame.players.map(p => '<button class="vote-btn" onclick="castVote(\'' + p + '\')">' + p + '</button>').join('');
  $('finishVote').classList.add('hidden'); $('voteResults').classList.add('hidden'); $('playAgain').classList.add('hidden');
}
function castVote(t) { document.querySelectorAll('.vote-btn').forEach(b => b.classList.remove('selected')); event.target.classList.add('selected'); votes.local = t; $('finishVote').classList.remove('hidden'); }
$('finishVote').onclick = () => {
  const was = window.localGame.imposters.includes(votes.local);
  $('voteResults').innerHTML = was ? '<div style="color:#4ade80;font-size:1.4rem">Crew wins!</div>' : '<div style="color:#f87171;font-size:1.4rem">Imposter wins!</div><div>' + window.localGame.imposters.join(', ') + '</div>';
  $('voteResults').classList.remove('hidden'); $('finishVote').classList.add('hidden'); $('playAgain').classList.remove('hidden');
  if (!was) { $('winImposterName').textContent = window.localGame.imposters[0]; $('winReveal').classList.remove('hidden'); setTimeout(() => $('winReveal').classList.add('hidden'), 3000); }
};
$('playAgain').onclick = () => { $('voteSection').classList.add('hidden'); $('home').classList.remove('hidden'); votes = {}; };

function genCode() {
  const c = 'abcdefghjkmnpqrstuvwxyz23456789';
  let s = ''; for (let i = 0; i < 6; i++) s += c[Math.floor(Math.random() * c.length)];
  return s;
}

function makeAlien(seed) {
  const c = ['#38bdf8','#7dd3fc','#0ea5e9','#22d3ee','#67e8f9'][seed % 5];
  const ant = seed % 2 === 0;
  return '<svg viewBox="0 0 100 100"><ellipse cx="50" cy="55" rx="26" ry="30" fill="' + c + '" opacity="0.85"/>' +
    (ant ? '<line x1="32" y1="30" x2="22" y2="10" stroke="#7dd3fc" stroke-width="2"/><circle cx="22" cy="8" r="3" fill="#7dd3fc"/><line x1="68" y1="30" x2="78" y2="10" stroke="#7dd3fc" stroke-width="2"/><circle cx="78" cy="8" r="3" fill="#7dd3fc"/>' : '') +
    '<ellipse cx="38" cy="50" rx="5" ry="7" fill="#020a14"/><ellipse cx="62" cy="50" rx="5" ry="7" fill="#020a14"/><path d="M42 68 Q50 75 58 68" fill="none" stroke="#020a14" stroke-width="2"/></svg>';
}

function addSlot(id, name) {
  if (document.getElementById('slot-' + id)) return;
  nameMap[id] = name;
  const wrap = document.createElement('div');
  wrap.className = 'video-wrap';
  wrap.id = 'slot-' + id;
  const alien = document.createElement('div');
  alien.className = 'alien-portrait';
  alien.innerHTML = makeAlien((name || 'X').charCodeAt(0));
  const v = document.createElement('video');
  v.autoplay = true; v.playsInline = true; v.muted = (id === peer.id);
  v.style.display = 'none';
  const tag = document.createElement('div');
  tag.className = 'name-tag';
  tag.textContent = name;
  wrap.append(alien, v, tag);
  wrap._alien = alien;
  wrap._video = v;
  wrap._tag = tag;
  $('videos').appendChild(wrap);
}
function updateSlotName(id, name) {
  nameMap[id] = name;
  const slot = document.getElementById('slot-' + id);
  if (slot && slot._tag) slot._tag.textContent = name;
}
function setSlotStream(id, stream) {
  const slot = document.getElementById('slot-' + id);
  if (!slot || !stream) return;
  slot._video.srcObject = stream;
  slot._video.style.display = 'block';
  slot._alien.style.display = 'none';
}
function hideSlotStream(id) {
  const slot = document.getElementById('slot-' + id);
  if (!slot) return;
  slot._video.style.display = 'none';
  slot._alien.style.display = 'flex';
}
function updateMyCam() {
  if (camOn && localStream) setSlotStream(peer.id, localStream);
  else hideSlotStream(peer.id);
}

async function enableMedia() {
  if (localStream) return;
  try {
    localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    localStream.getVideoTracks().forEach(t => t.enabled = camOn);
    localStream.getAudioTracks().forEach(t => t.enabled = micOn);
    updateMyCam();
  } catch (e) { alert('Camera/mic access denied'); }
}
$('micBtn').onclick = async () => {
  if (!localStream) await enableMedia();
  if (!localStream) return;
  micOn = !micOn;
  localStream.getAudioTracks().forEach(t => t.enabled = micOn);
  $('micBtn').textContent = micOn ? 'Mic On' : 'Mic Off';
};
$('camBtn').onclick = async () => {
  if (!localStream) await enableMedia();
  if (!localStream) return;
  camOn = !camOn;
  localStream.getVideoTracks().forEach(t => t.enabled = camOn);
  $('camBtn').textContent = camOn ? 'Camera On' : 'Camera Off';
  updateMyCam();
};

let conns = {};
function handleConn(conn) {
  conns[conn.peer] = conn;
  conn.on('data', d => {
    if (d.type === 'hello') {
      nameMap[conn.peer] = d.name;
      if (!document.getElementById('slot-' + conn.peer)) addSlot(conn.peer, d.name);
      else updateSlotName(conn.peer, d.name);
      if (!onlinePlayers.find(p => p.id === conn.peer)) onlinePlayers.push({ id: conn.peer, name: d.name });
      conn.send({ type: 'welcome', name: myName, hostId: peer.id });
      if (localStream && camOn) peer.call(conn.peer, localStream);
      updateStartBtn();
    }
    if (d.type === 'welcome') {
      nameMap[conn.peer] = d.name;
      if (!document.getElementById('slot-' + conn.peer)) addSlot(conn.peer, d.name);
      else updateSlotName(conn.peer, d.name);
    }
    if (d.type === 'role') showRole(d.role, d.word, d.category);
  });
}
function handleCall(call) {
  call.answer(localStream);
  call.on('stream', s => {
    const n = nameMap[call.peer] || 'Player';
    if (!document.getElementById('slot-' + call.peer)) addSlot(call.peer, n);
    setSlotStream(call.peer, s);
  });
}
function updateStartBtn() {
  const btn = $('startGameBtn');
  if (isHost && onlinePlayers.length >= 2) btn.classList.remove('hidden');
  else btn.classList.add('hidden');
}

$('createOnline').onclick = () => {
  myName = $('onlineName').value.trim() || 'Host';
  roomCode = genCode();
  peer = new Peer(roomCode);
  peer.on('open', id => {
    isHost = true;
    nameMap[id] = myName;
    onlinePlayers = [{ id, name: myName }];
    showOnline();
    addSlot(id, myName);
    peer.on('connection', handleConn);
    peer.on('call', handleCall);
    updateStartBtn();
  });
  peer.on('error', () => alert('Could not create room. Try again.'));
};
$('joinOnline').onclick = () => {
  myName = $('onlineName').value.trim() || 'Player';
  const code = $('joinCode').value.trim().toLowerCase();
  if (!code) return alert('Enter room code');
  peer = new Peer();
  peer.on('open', id => {
    nameMap[id] = myName;
    const conn = peer.connect(code);
    conns[code] = conn;
    conn.on('open', () => {
      conn.send({ type: 'hello', name: myName });
      roomCode = code;
      showOnline();
      addSlot(id, myName);
    });
    conn.on('data', d => {
      if (d.type === 'welcome') {
        nameMap[code] = d.name;
        if (!document.getElementById('slot-' + code)) addSlot(code, d.name);
        else updateSlotName(code, d.name);
      }
      if (d.type === 'role') showRole(d.role, d.word, d.category);
    });
    conn.on('error', () => alert('Could not join. Check the code.'));
    peer.on('call', handleCall);
  });
};
function showOnline() {
  $('home').classList.add('hidden');
  $('onlineRoom').classList.remove('hidden');
  $('displayRoom').textContent = roomCode;
  $('roleDisplay').textContent = 'Waiting for game to start...';
}
$('copyLink').onclick = () => {
  navigator.clipboard.writeText(roomCode);
  alert('Copied: ' + roomCode);
};
$('leaveBtn').onclick = () => location.reload();
$('startGameBtn').onclick = () => {
  if (!isHost || onlinePlayers.length < 2) return;
  const cat = selectedCategories[Math.floor(Math.random() * selectedCategories.length)];
  const word = CATEGORIES[cat][Math.floor(Math.random() * CATEGORIES[cat].length)];
  const shuffled = [...onlinePlayers].sort(() => Math.random() - 0.5);
  const imposters = shuffled.slice(0, Math.min(impostersCount, shuffled.length - 1)).map(p => p.id);
  onlinePlayers.forEach(p => {
    const isImp = imposters.includes(p.id);
    if (p.id === peer.id) showRole(isImp ? 'imposter' : 'crew', word, cat);
    else if (conns[p.id]) conns[p.id].send({ type: 'role', role: isImp ? 'imposter' : 'crew', word, category: cat });
  });
  $('startGameBtn').classList.add('hidden');
};
function showRole(role, word, cat) {
  $('roleDisplay').innerHTML = role === 'imposter' ? '<div style="color:#f87171;font-size:1.4rem;font-weight:800">IMPOSTER</div><div class="hint">Category: ' + cat + '</div>' : '<div style="font-size:1.6rem;font-weight:700">' + word + '</div><div class="hint">' + cat + '</div>';
}
const p = new URLSearchParams(location.search); if (p.get('room')) { $('tabOnline').click(); $('joinCode').value = p.get('room'); }
init();
