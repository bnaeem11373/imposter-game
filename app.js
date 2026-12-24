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
let localStream = null, peer = null, roomCode = '', isHost = false, onlinePlayers = [], myName = '', peers = {}, votes = {}, timerInterval = null, camOn = false, micOn = false;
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
  return '<div class="alien-portrait"><svg viewBox="0 0 100 100"><ellipse cx="50" cy="55" rx="26" ry="30" fill="' + c + '" opacity="0.85"/>' +
    (ant ? '<line x1="32" y1="30" x2="22" y2="10" stroke="#7dd3fc" stroke-width="2"/><circle cx="22" cy="8" r="3" fill="#7dd3fc"/><line x1="68" y1="30" x2="78" y2="10" stroke="#7dd3fc" stroke-width="2"/><circle cx="78" cy="8" r="3" fill="#7dd3fc"/>' : '') +
    '<ellipse cx="38" cy="50" rx="5" ry="7" fill="#020a14"/><ellipse cx="62" cy="50" rx="5" ry="7" fill="#020a14"/><path d="M42 68 Q50 75 58 68" fill="none" stroke="#020a14" stroke-width="2"/></svg></div>';
}

function addPlayerSlot(peerId, name, stream) {
  if (document.getElementById('slot-' + peerId)) return;
  const wrap = document.createElement('div');
  wrap.className = 'video-wrap';
  wrap.id = 'slot-' + peerId;
  const v = document.createElement('video');
  v.autoplay = true; v.playsInline = true; v.muted = (peerId === peer.id);
  if (stream) v.srcObject = stream;
  v.style.display = (stream && camOn) ? 'block' : 'none';
  const a = document.createElement('div');
  a.innerHTML = makeAlien((name || 'X').charCodeAt(0) + (name || '').length);
  a.style.display = (stream && camOn) ? 'none' : 'block';
  const t = document.createElement('div');
  t.className = 'name-tag'; t.textContent = name;
  wrap.append(v, a, t);
  wrap._v = v; wrap._a = a;
  $('videos').appendChild(wrap);
}
function updateSlot(peerId, stream) {
  const slot = document.getElementById('slot-' + peerId);
  if (!slot) return;
  if (stream && slot._v) { slot._v.srcObject = stream; slot._v.style.display = camOn ? 'block' : 'none'; }
  if (slot._a) slot._a.style.display = (stream && camOn) ? 'none' : 'block';
}
function updateCam() {
  document.querySelectorAll('.video-wrap').forEach(w => {
    const hasStream = w._v && w._v.srcObject;
    if (w._v) w._v.style.display = (hasStream && camOn) ? 'block' : 'none';
    if (w._a) w._a.style.display = (hasStream && camOn) ? 'none' : 'block';
  });
}
async function getMedia() {
  try {
    localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    localStream.getVideoTracks().forEach(t => t.enabled = false);
    localStream.getAudioTracks().forEach(t => t.enabled = false);
    updateSlot(peer.id, localStream);
  } catch (e) {}
}
$('micBtn').onclick = () => { if (!localStream) return getMedia().then(() => $('micBtn').click()); micOn = !micOn; localStream.getAudioTracks().forEach(t => t.enabled = micOn); $('micBtn').textContent = micOn ? 'Mic On' : 'Mic Off'; };
$('camBtn').onclick = () => { if (!localStream) return getMedia().then(() => $('camBtn').click()); camOn = !camOn; localStream.getVideoTracks().forEach(t => t.enabled = camOn); $('camBtn').textContent = camOn ? 'Camera On' : 'Camera Off'; updateCam(); };

function handleConn(conn) {
  conn.on('data', d => {
    if (d.type === 'join' && isHost) {
      peers[d.peerId] = { name: d.name, conn };
      onlinePlayers.push({ id: d.peerId, name: d.name });
      addPlayerSlot(d.peerId, d.name, null);
      if (localStream) peer.call(d.peerId, localStream);
      updateStartBtn();
    }
    if (d.type === 'role') showRole(d.role, d.word, d.category);
    if (d.type === 'start') { $('startGameBtn').classList.add('hidden'); }
  });
}
function handleCall(call) {
  call.answer(localStream);
  call.on('stream', s => {
    const name = peers[call.peer]?.name || 'Player';
    if (!document.getElementById('slot-' + call.peer)) addPlayerSlot(call.peer, name, s);
    else updateSlot(call.peer, s);
  });
}
function updateStartBtn() {
  if (isHost && onlinePlayers.length >= 3) $('startGameBtn').classList.remove('hidden');
  else $('startGameBtn').classList.add('hidden');
}

$('createOnline').onclick = () => {
  myName = $('onlineName').value.trim() || 'Host';
  roomCode = genCode();
  peer = new Peer(roomCode);
  peer.on('open', id => {
    isHost = true;
    onlinePlayers = [{ id, name: myName }];
    showOnline();
    addPlayerSlot(id, myName, null);
    peer.on('connection', handleConn);
    peer.on('call', handleCall);
    updateStartBtn();
  });
  peer.on('error', err => alert('Room error. Try again.'));
};
$('joinOnline').onclick = () => {
  myName = $('onlineName').value.trim() || 'Player';
  const code = $('joinCode').value.trim().toLowerCase();
  if (!code) return alert('Enter room code');
  peer = new Peer();
  peer.on('open', id => {
    const conn = peer.connect(code);
    conn.on('open', () => {
      conn.send({ type: 'join', peerId: id, name: myName });
      peers[code] = { name: 'Host', conn };
      roomCode = code;
      showOnline();
      addPlayerSlot(id, myName, null);
      addPlayerSlot(code, 'Host', null);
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
  getMedia();
}
$('copyLink').onclick = () => {
  navigator.clipboard.writeText(roomCode);
  alert('Copied: ' + roomCode);
};
$('leaveBtn').onclick = () => location.reload();
$('startGameBtn').onclick = () => {
  if (!isHost || onlinePlayers.length < 3) return;
  const cat = selectedCategories[Math.floor(Math.random() * selectedCategories.length)];
  const word = CATEGORIES[cat][Math.floor(Math.random() * CATEGORIES[cat].length)];
  const shuffled = [...onlinePlayers].sort(() => Math.random() - 0.5);
  const imposters = shuffled.slice(0, impostersCount).map(p => p.id);
  onlinePlayers.forEach(p => {
    const isImp = imposters.includes(p.id);
    if (p.id === peer.id) showRole(isImp ? 'imposter' : 'crew', word, cat);
    else if (peers[p.id]) peers[p.id].conn.send({ type: 'role', role: isImp ? 'imposter' : 'crew', word, category: cat });
  });
  $('startGameBtn').classList.add('hidden');
};
function showRole(role, word, cat) {
  $('roleDisplay').innerHTML = role === 'imposter' ? '<div style="color:#f87171;font-size:1.4rem;font-weight:800">IMPOSTER</div><div class="hint">Category: ' + cat + '</div>' : '<div style="font-size:1.6rem;font-weight:700">' + word + '</div><div class="hint">' + cat + '</div>';
}
const p = new URLSearchParams(location.search); if (p.get('room')) { $('tabOnline').click(); $('joinCode').value = p.get('room'); }
init();
