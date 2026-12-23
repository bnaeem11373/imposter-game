// Imposter Game - Local + Online

const CATEGORIES = {
  Animals: ['Dog', 'Cat', 'Lion', 'Elephant', 'Penguin', 'Shark', 'Giraffe', 'Kangaroo', 'Dolphin', 'Owl', 'Tiger', 'Bear', 'Monkey', 'Zebra', 'Rabbit'],
  Food: ['Pizza', 'Burger', 'Sushi', 'Pasta', 'Ice Cream', 'Taco', 'Salad', 'Steak', 'Noodles', 'Chocolate', 'Apple', 'Banana', 'Coffee', 'Cake', 'Sandwich'],
  Objects: ['Phone', 'Book', 'Chair', 'Car', 'Laptop', 'Watch', 'Bottle', 'Lamp', 'Bag', 'Camera', 'Headphones', 'Key', 'Umbrella', 'Mirror', 'Clock'],
  Movies: ['Inception', 'Titanic', 'Avatar', 'The Matrix', 'Star Wars', 'Jurassic Park', 'Frozen', 'Harry Potter', 'The Lion King', 'Finding Nemo'],
  Locations: ['Beach', 'Mountain', 'Forest', 'City', 'Desert', 'Island', 'Park', 'Museum', 'Airport', 'Castle', 'Volcano', 'Lake', 'Jungle', 'Cave', 'Bridge'],
  Sports: ['Soccer', 'Basketball', 'Tennis', 'Swimming', 'Running', 'Boxing', 'Golf', 'Skiing', 'Cycling', 'Baseball', 'Volleyball', 'Hockey', 'Surfing', 'Yoga', 'Chess'],
  Jobs: ['Doctor', 'Teacher', 'Chef', 'Pilot', 'Artist', 'Engineer', 'Police', 'Firefighter', 'Musician', 'Actor', 'Scientist', 'Farmer', 'Lawyer', 'Nurse', 'Writer'],
  Christmas: ['Santa', 'Reindeer', 'Snowman', 'Gift', 'Tree', 'Cookie', 'Sleigh', 'Elf', 'Lights', 'Star']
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
  $('secretCard').classList.remove('hidden');
  $('secretCard').innerHTML = isImposter
    ? '<strong style="color:#ef4444">YOU ARE THE IMPOSTER</strong><br>Blend in!'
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
    $('voteResults').classList.remove('hidden');
    $('voteResults').innerHTML = isCorrect
      ? '<strong style="color:#22c55e">Correct!</strong><br>The Imposter was ' + imposterNames
      : '<strong style="color:#ef4444">Wrong!</strong><br>The Imposter was ' + imposterNames;
    $('finishVote').classList.add('hidden');
    $('playAgain').classList.remove('hidden');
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
    addVideo(localStream, 'You', true);
  } catch (e) {
    alert('Camera/mic needed for online mode');
  }
}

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

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js');
}
