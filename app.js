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
let stream = null, peer = null, roomCode = '', isHost = false, roster = [], myName = '', names = {}, conns = {}, camOn = false, micOn = false, ready = {}, called = {};
const $ = id => document.getElementById(id);

function init() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
  setTimeout(() => { $('intro').style.display = 'none'; $('app').classList.remove('hidden'); }, 2800);
  $('installBtn').onclick = () => deferredPrompt ? (deferredPrompt.prompt(), deferredPrompt = null) : alert('Use browser menu to Add to Home Screen');
  $('rulesBtn').onclick = () => $('rulesModal').classList.remove('hidden');
  $('closeRules').onclick = () => $('rulesModal').classList.add('hidden');
  $('themeBtn').onclick = () => document.body.classList.toggle('darker');
  const saved = localStorage.getItem('imposterName');
  if (saved) $('onlineName').value = saved;
  $('newPlayer').addEventListener('keypress', e => { if (e.key === 'Enter') { e.preventDefault(); addPlayer(); } });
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
function addPlayer() {
  const name = $('newPlayer').value.trim();
  if (!name || players.includes(name)) return;
  players.push(name); $('newPlayer').value = ''; renderPlayers();
  $('newPlayer').focus();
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
  window.revealIdx < window.localGame.players.length - 1 ? $('nextPlayer').classList.remove('hidden') : $('startDiscussionBtn').classList.remove('hidden');
};
$('nextPlayer').onclick = () => { window.revealIdx++; showPass(); };
$('startDiscussionBtn').onclick = () => {
  $('passPhone').classList.add('hidden'); $('discussion').classList.remove('hidden');
  let r = discussTime; $('timerDisplay').textContent = fmt(r);
  window.timerInterval = setInterval(() => { r--; $('timerDisplay').textContent = fmt(r); if (r <= 0) { clearInterval(window.timerInterval); startVote(); } }, 1000);
};
function fmt(s) { return Math.floor(s/60) + ':' + (s%60).toString().padStart(2,'0'); }
$('skipTimer').onclick = () => { clearInterval(window.timerInterval); startVote(); };
function startVote() {
  $('discussion').classList.add('hidden'); $('voteSection').classList.remove('hidden');
  $('voteList').innerHTML = window.localGame.players.map(p => '<button class="vote-btn" onclick="castVote(\'' + p + '\')">' + p + '</button>').join('');
  $('finishVote').classList.add('hidden'); $('voteResults').classList.add('hidden'); $('playAgain').classList.add('hidden');
}
function castVote(t) { document.querySelectorAll('.vote-btn').forEach(b => b.classList.remove('selected')); event.target.classList.add('selected'); window.vote = t; $('finishVote').classList.remove('hidden'); }
$('finishVote').onclick = () => {
  const was = window.localGame.imposters.includes(window.vote);
  $('voteResults').innerHTML = was ? '<div style="color:#4ade80;font-size:1.4rem">Crew wins!</div>' : '<div style="color:#f87171;font-size:1.4rem">Imposter wins!</div><div>' + window.localGame.imposters.join(', ') + '</div>';
  $('voteResults').classList.remove('hidden'); $('finishVote').classList.add('hidden'); $('playAgain').classList.remove('hidden');
  if (!was) { $('winImposterName').textContent = window.localGame.imposters[0]; $('winReveal').classList.remove('hidden'); setTimeout(() => $('winReveal').classList.add('hidden'), 3000); }
};
$('playAgain').onclick = () => { $('voteSection').classList.add('hidden'); $('home').classList.remove('hidden'); };

function genCode() {
  const c = 'abcdefghjkmnpqrstuvwxyz23456789';
  return Array.from({length: 6}, () => c[Math.floor(Math.random() * c.length)]).join('');
}
function alien(seed) {
  const c = ['#38bdf8','#7dd3fc','#0ea5e9','#22d3ee','#67e8f9'][seed % 5];
  const ant = seed % 2 === 0;
  return '<svg viewBox="0 0 100 100"><ellipse cx="50" cy="55" rx="26" ry="30" fill="' + c + '" opacity="0.85"/>' +
    (ant ? '<line x1="32" y1="30" x2="22" y2="10" stroke="#7dd3fc" stroke-width="2"/><circle cx="22" cy="8" r="3" fill="#7dd3fc"/><line x1="68" y1="30" x2="78" y2="10" stroke="#7dd3fc" stroke-width="2"/><circle cx="78" cy="8" r="3" fill="#7dd3fc"/>' : '') +
    '<ellipse cx="38" cy="50" rx="5" ry="7" fill="#020a14"/><ellipse cx="62" cy="50" rx="5" ry="7" fill="#020a14"/><path d="M42 68 Q50 75 58 68" fill="none" stroke="#020a14" stroke-width="2"/></svg>';
}
function slot(id, name) {
  if (document.getElementById('s-' + id)) return;
  names[id] = name;
  const w = document.createElement('div');
  w.className = 'video-wrap'; w.id = 's-' + id;
  w.innerHTML = '<div class="alien-portrait">' + alien((name||'X').charCodeAt(0)) + '</div><video autoplay playsinline' + (id === peer.id ? ' muted' : '') + ' style="display:none"></video><div class="name-tag">' + name + '</div><div class="ready-dot hidden"></div>';
  w._a = w.querySelector('.alien-portrait'); w._v = w.querySelector('video'); w._t = w.querySelector('.name-tag'); w._r = w.querySelector('.ready-dot');
  $('videos').appendChild(w);
}
function setName(id, name) { names[id] = name; const s = document.getElementById('s-' + id); if (s) s._t.textContent = name; }
function showVid(id, s) { const el = document.getElementById('s-' + id); if (!el || !s) return; el._v.srcObject = s; el._v.style.display = 'block'; el._a.style.display = 'none'; }
function hideVid(id) { const el = document.getElementById('s-' + id); if (!el) return; el._v.style.display = 'none'; el._a.style.display = 'flex'; }
function updateCam() { camOn && stream ? showVid(peer.id, stream) : hideVid(peer.id); }
function setReady(id, isReady) {
  ready[id] = isReady;
  const s = document.getElementById('s-' + id);
  if (s && s._r) s._r.classList.toggle('hidden', !isReady);
}
function updateReadyCount() {
  const count = Object.values(ready).filter(Boolean).length;
  $('readyCount').textContent = count + '/' + roster.length + ' ready';
}
function sendStream() {
  if (!stream || !camOn) return;
  Object.keys(conns).forEach(id => {
    if (id !== peer.id && !called[id]) {
      called[id] = true;
      peer.call(id, stream);
    }
  });
}

function stopStream() {
  if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
  hideVid(peer.id);
  called = {};
}
async function startStream() {
  if (stream) return;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    stream.getVideoTracks().forEach(t => t.enabled = camOn);
    stream.getAudioTracks().forEach(t => t.enabled = micOn);
    updateCam();
    sendStream();
  } catch (e) { alert('Camera/mic denied'); }
}
$('micBtn').onclick = async () => {
  micOn = !micOn;
  $('micBtn').textContent = micOn ? 'Mic On' : 'Mic Off';
  if (stream) stream.getAudioTracks().forEach(t => t.enabled = micOn);
  else if (micOn || camOn) await startStream();
};
$('camBtn').onclick = async () => {
  camOn = !camOn;
  $('camBtn').textContent = camOn ? 'Camera On' : 'Camera Off';
  if (stream) {
    stream.getVideoTracks().forEach(t => t.enabled = camOn);
    updateCam();
    if (camOn) sendStream();
  } else if (camOn || micOn) await startStream();
};

function onConn(conn) {
  conns[conn.peer] = conn;
  conn.on('data', d => {
    if (d.type === 'hello') {
      setName(conn.peer, d.name);
      if (!document.getElementById('s-' + conn.peer)) slot(conn.peer, d.name);
      if (!roster.find(p => p.id === conn.peer)) roster.push({ id: conn.peer, name: d.name });
      conn.send({ type: 'welcome', name: myName });
      if (stream && camOn) { called[conn.peer] = true; peer.call(conn.peer, stream); }
      updateStart();
    }
    if (d.type === 'welcome') { setName(conn.peer, d.name); if (!document.getElementById('s-' + conn.peer)) slot(conn.peer, d.name); }
    if (d.type === 'role') { showRole(d.role, d.word, d.category); $('readyBtn').classList.remove('hidden'); }
    if (d.type === 'ready') { setReady(conn.peer, true); updateReadyCount(); }
  });
}
function onCall(call) {
  call.answer(stream || null);
  call.on('stream', s => {
    if (!document.getElementById('s-' + call.peer)) slot(call.peer, names[call.peer] || 'Player');
    showVid(call.peer, s);
    if (stream && camOn && !called[call.peer]) {
      called[call.peer] = true;
      peer.call(call.peer, stream);
    }
  });
}
function updateStart() { $('startGameBtn').classList.toggle('hidden', !(isHost && roster.length >= 2)); }

$('createOnline').onclick = () => {
  myName = $('onlineName').value.trim() || 'Host';
  localStorage.setItem('imposterName', myName);
  roomCode = genCode();
  peer = new Peer(roomCode);
  peer.on('open', id => {
    isHost = true; names[id] = myName; roster = [{ id, name: myName }];
    showOnline(); slot(id, myName);
    peer.on('connection', onConn); peer.on('call', onCall); updateStart();
  });
  peer.on('error', () => alert('Could not create room'));
};
$('joinOnline').onclick = () => {
  myName = $('onlineName').value.trim() || 'Player';
  localStorage.setItem('imposterName', myName);
  const code = $('joinCode').value.trim().toLowerCase();
  if (!code) return alert('Enter room code');
  peer = new Peer();
  peer.on('open', id => {
    names[id] = myName;
    const conn = peer.connect(code);
    conns[code] = conn;
    conn.on('open', () => { conn.send({ type: 'hello', name: myName }); roomCode = code; showOnline(); slot(id, myName); });
    conn.on('data', d => {
      if (d.type === 'welcome') { setName(code, d.name); if (!document.getElementById('s-' + code)) slot(code, d.name); }
      if (d.type === 'role') { showRole(d.role, d.word, d.category); $('readyBtn').classList.remove('hidden'); }
    });
    conn.on('error', () => alert('Could not join'));
    peer.on('call', onCall);
  });
};
function showOnline() {
  $('home').classList.add('hidden'); $('onlineRoom').classList.remove('hidden');
  $('displayRoom').textContent = roomCode; $('roleDisplay').textContent = 'Waiting for game to start...';
  $('readyBtn').classList.add('hidden');
}
$('copyLink').onclick = () => { navigator.clipboard.writeText(roomCode); alert('Copied: ' + roomCode); };
$('leaveBtn').onclick = () => { stopStream(); location.reload(); };
$('readyBtn').onclick = () => {
  setReady(peer.id, true);
  $('readyBtn').textContent = 'Ready!';
  $('readyBtn').disabled = true;
  Object.values(conns).forEach(c => c.send({ type: 'ready' }));
  updateReadyCount();
};
$('startGameBtn').onclick = () => {
  if (!isHost || roster.length < 2) return;
  const cat = selectedCategories[Math.floor(Math.random() * selectedCategories.length)];
  const word = CATEGORIES[cat][Math.floor(Math.random() * CATEGORIES[cat].length)];
  const shuffled = [...roster].sort(() => Math.random() - 0.5);
  const imps = shuffled.slice(0, Math.min(impostersCount, shuffled.length - 1)).map(p => p.id);
  roster.forEach(p => {
    const isImp = imps.includes(p.id);
    if (p.id === peer.id) { showRole(isImp ? 'imposter' : 'crew', word, cat); $('readyBtn').classList.remove('hidden'); }
    else conns[p.id]?.send({ type: 'role', role: isImp ? 'imposter' : 'crew', word, category: cat });
  });
  $('startGameBtn').classList.add('hidden');
  $('readyCount').classList.remove('hidden');
};
function showRole(role, word, cat) {
  const el = $('roleDisplay');
  el.classList.add('role-reveal');
  el.innerHTML = role === 'imposter' ? '<div style="color:#f87171;font-size:1.4rem;font-weight:800">IMPOSTER</div><div class="hint">Category: ' + cat + '</div>' : '<div style="font-size:1.6rem;font-weight:700">' + word + '</div><div class="hint">' + cat + '</div>';
  setTimeout(() => el.classList.remove('role-reveal'), 600);
}
const p = new URLSearchParams(location.search); if (p.get('room')) { $('tabOnline').click(); $('joinCode').value = p.get('room'); }
init();
