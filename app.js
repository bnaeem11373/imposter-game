// Imposter Remote Game - PeerJS + PWA starter
// Host creates room, others join. Mesh video via PeerJS data+media.

const words = ['Apple', 'Banana', 'Pizza', 'Dog', 'Cat', 'Car', 'Beach', 'Mountain', 'Coffee', 'Book'];

let peer, localStream, roomCode, isHost = false;
let peers = {}; // peerId -> {name, conn, call}
let myName = '';

const lobby = document.getElementById('lobby');
const room = document.getElementById('room');
const videos = document.getElementById('videos');
const roleDisplay = document.getElementById('roleDisplay');
const startGameBtn = document.getElementById('startGame');

document.getElementById('createBtn').onclick = createRoom;
document.getElementById('joinBtn').onclick = joinRoom;
document.getElementById('copyCode').onclick = () => navigator.clipboard.writeText(roomCode);
document.getElementById('leaveBtn').onclick = leave;
document.getElementById('muteBtn').onclick = toggleMute;
document.getElementById('camBtn').onclick = toggleCam;
startGameBtn.onclick = startGame;

async function getMedia() {
  try {
    localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    addVideo(localStream, 'You', true);
  } catch (err) {
    alert('Camera/mic access needed for the game. Please allow and refresh.');
  }
}

function addVideo(stream, label, muted = false) {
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
  videos.appendChild(wrap);
  return v;
}

function createRoom() {
  myName = document.getElementById('playerName').value.trim() || 'Host';
  roomCode = Math.random().toString(36).slice(2, 8).toUpperCase();
  isHost = true;
  setupPeer(roomCode);
}

function joinRoom() {
  myName = document.getElementById('playerName').value.trim() || 'Player';
  roomCode = document.getElementById('roomCode').value.trim().toUpperCase();
  if (!roomCode) return alert('Enter room code');
  setupPeer();
}

function setupPeer(id) {
  peer = new Peer(id); // if id given, we are host

  peer.on('open', async (myId) => {
    if (!id) {
      // joiner: connect to host
      const conn = peer.connect(roomCode);
      conn.on('open', () => {
        conn.send({ type: 'join', name: myName, peerId: myId });
      });
      handleConn(conn);
    }
    await getMedia();
    showRoom();
  });

  peer.on('connection', handleConn);
  peer.on('call', handleCall);
  peer.on('error', err => console.error(err));
}

function handleConn(conn) {
  conn.on('data', data => {
    if (data.type === 'join' && isHost) {
      // host receives join, send back peer list and connect others
      const list = Object.keys(peers).map(pid => ({ id: pid, name: peers[pid].name }));
      conn.send({ type: 'peers', list, myName });
      // tell existing peers about new one
      Object.values(peers).forEach(p => p.conn?.send({ type: 'newpeer', id: data.peerId, name: data.name }));
      peers[data.peerId] = { name: data.name, conn };
      // call the new peer
      if (localStream) peer.call(data.peerId, localStream);
    }
    if (data.type === 'peers') {
      // joiner receives list of existing peers and connects to them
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
    if (data.type === 'role') {
      showRole(data.role, data.word);
    }
    if (data.type === 'hello') {
      peers[conn.peer].name = data.name;
    }
  });
  peers[conn.peer] = peers[conn.peer] || { conn };
}

function handleCall(call) {
  call.answer(localStream);
  call.on('stream', remoteStream => {
    const name = peers[call.peer]?.name || 'Player';
    addVideo(remoteStream, name);
  });
}

function showRoom() {
  lobby.classList.add('hidden');
  room.classList.remove('hidden');
  document.getElementById('displayRoom').textContent = roomCode;
  if (isHost) startGameBtn.classList.remove('hidden');
}

function startGame() {
  if (!isHost) return;
  const players = [peer.id, ...Object.keys(peers)];
  if (players.length < 2) return alert('Need at least 2 players');
  const imposterId = players[Math.floor(Math.random() * players.length)];
  const word = words[Math.floor(Math.random() * words.length)];

  // send roles
  if (imposterId === peer.id) {
    showRole('IMPOSTER', null);
  } else {
    showRole('CREW', word);
  }
  Object.entries(peers).forEach(([id, p]) => {
    const role = id === imposterId ? 'IMPOSTER' : 'CREW';
    p.conn?.send({ type: 'role', role, word: role === 'CREW' ? word : null });
  });
}

function showRole(role, word) {
  roleDisplay.classList.remove('hidden');
  roleDisplay.innerHTML = role === 'IMPOSTER'
    ? '<strong style="color:#e74c3c">YOU ARE THE IMPOSTER</strong><br>Blend in! You don\'t know the word.'
    : `<strong style="color:#2ecc71">You are Crew</strong><br>The word is: <em>${word}</em>`;
}

function toggleMute() {
  if (!localStream) return;
  const track = localStream.getAudioTracks()[0];
  track.enabled = !track.enabled;
  document.getElementById('muteBtn').textContent = track.enabled ? 'Mute' : 'Unmute';
}

function toggleCam() {
  if (!localStream) return;
  const track = localStream.getVideoTracks()[0];
  track.enabled = !track.enabled;
  document.getElementById('camBtn').textContent = track.enabled ? 'Camera Off' : 'Camera On';
}

function leave() {
  if (peer) peer.destroy();
  if (localStream) localStream.getTracks().forEach(t => t.stop());
  location.reload();
}

// PWA
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js');
}
