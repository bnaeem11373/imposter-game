// Imposter Game
const LANG = {
  en: {
    title: 'Imposter', onePhone: 'One phone', online: 'Online', addPlayer: 'Add player', imposters: 'Imposter', categories: 'Categories', select: 'Select', discuss: 'Discuss', startGame: 'Start game', howToPlay: 'How to Play', addHome: 'Add to Home Screen', yourName: 'Your name', createRoom: 'Create Room', or: 'or', roomCode: 'Room code', joinRoom: 'Join Room', passPhone: 'Pass the phone', passTo: 'Pass to', reveal: 'Press to reveal', nextPlayer: 'Next player', startDiscuss: 'Start Discussion', discussion: 'Discussion', skipVote: 'Skip to Vote', vote: 'Vote', whoImposter: 'Who is the Imposter?', seeResults: 'See Results', playAgain: 'Play Again', crewWins: 'Crew wins!', imposterWins: 'Imposter wins!', waiting: 'Waiting for game to start...', ready: 'Ready', start: 'Start Game', copy: 'Copy', micOff: 'Mic Off', micOn: 'Mic On', camOff: 'Camera Off', camOn: 'Camera On', leave: 'Leave', darker: 'Darker', players: 'PLAYERS',
    cats: { Animals: ['Dog','Cat','Lion','Tiger','Elephant','Giraffe','Zebra','Monkey','Bear','Wolf','Fox','Deer','Rabbit','Horse','Cow','Pig','Sheep','Goat','Kangaroo','Penguin','Dolphin','Shark','Whale','Eagle','Owl','Parrot','Snake','Crocodile','Turtle','Frog','Panda','Koala'], Food: ['Pizza','Burger','Sushi','Pasta','Taco','Steak','Salad','Ice Cream','Chocolate','Apple','Banana','Coffee','Cake','Sandwich','Hot Dog','French Fries','Noodles','Rice','Bread','Cheese','Egg','Bacon','Pancake','Waffle','Donut','Cookie'], Objects: ['Phone','Laptop','Book','Chair','Table','Car','Watch','Bottle','Lamp','Bag','Camera','Headphones','Key','Umbrella','Mirror','Clock','Pen','Pencil','Notebook','Backpack','Wallet','Glasses','Shoes','Jacket','Hat'], Places: ['Beach','Mountain','Forest','City','Desert','Island','Lake','River','Park','Museum','Airport','Hospital','School','Library','Restaurant','Cafe','Mall','Stadium','Theater','Cinema','Zoo','Aquarium'], Sports: ['Soccer','Basketball','Tennis','Baseball','Football','Golf','Swimming','Running','Cycling','Boxing','Wrestling','Skiing','Snowboarding','Surfing','Skateboarding','Volleyball','Hockey','Cricket','Rugby','Badminton'], Movies: ['Star Wars','Harry Potter','Lord of the Rings','The Matrix','Inception','Titanic','Avatar','Jurassic Park','The Lion King','Frozen','Toy Story','Finding Nemo','Shrek','Spider-Man','Batman','Superman','Iron Man','Avengers'] }
  },
  ur: {
    title: 'امپوسٹر', onePhone: 'ایک فون', online: 'آن لائن', addPlayer: 'کھلاڑی شامل کریں', imposters: 'امپوسٹر', categories: 'زمرے', select: 'چنیں', discuss: 'بحث', startGame: 'کھیل شروع', howToPlay: 'کھیلنے کا طریقہ', addHome: 'ہوم سکرین پر لگائیں', yourName: 'آپ کا نام', createRoom: 'کمرہ بنائیں', or: 'یا', roomCode: 'کمرہ کوڈ', joinRoom: 'کمرے میں شامل ہوں', passPhone: 'فون دیں', passTo: 'دیں', reveal: 'دکھنے کے لیے دبائیں', nextPlayer: 'اگلا کھلاڑی', startDiscuss: 'بحث شروع', discussion: 'بحث', skipVote: 'ووٹ پر جائیں', vote: 'ووٹ', whoImposter: 'امپوسٹر کون ہے؟', seeResults: 'نتیجہ دیکھیں', playAgain: 'دوبارہ کھیلیں', crewWins: 'کرو جیت گئی!', imposterWins: 'امپوسٹر جیت گیا!', waiting: 'کھیل شروع ہونے کا انتظار...', ready: 'تیار', start: 'کھیل شروع', copy: 'کاپی', micOff: 'مائیک بند', micOn: 'مائیک چالو', camOff: 'کیمرا بند', camOn: 'کیمرا چالو', leave: 'چھوڑیں', darker: 'اندھیرا', players: 'کھلاڑی',
    cats: { 'جانور': ['کتا','بلی','شیر','چیتہ','ہاتھی','زرافہ','زیبرا','بندر','ریچھ','بھےڑیا','لومڑی','ہرن','خرگوش','گھوڑا','گائے','سور','بھیڑ','بکری','کینگرو','پنگون','ڈالفن','شارک','وہیل','عقاب','الو','طوطا','سانپ','مگرمچ','کچھوا','میڑک','پانڈا','کوالا'], 'کھانا': ['پیٹزا','برگر','سوشی','پاستا','ٹاکو','سٹیک','سلاد','آئس کریم','چاکلیٹ','سیب','کیلا','قہوہ','کیک','سینڈوچ','ہاٹ ڈاگ','فرنچ فرائیز','نوڈلز','چاول','روٹی','پنیر','انڈہ','بیکن','پین کیک','وافل','ڈونٹ','کوکی'], 'چیزیں': ['فون','لیپ ٹاپ','کتاب','کرسی','میز','گاڑی','گھڑی','بوتل','لیمپ','بیگ','کیمرا','ہیڈفون','چابی','چھتری','آئینہ','گھڑی','قلم','پنسل','نوٹ بک','بیگ','بٹوہ','عینک','جوتے','جاکٹ','ٹوپی'], 'جگہیں': ['بیچ','پہاڑ','جنگل','شہر','ریگستاں','جزیرہ','جھیل','دریا','پارک','عجائب گھر','ایرپورٹ','ہسپتال','سکول','لائبریری','ریسٹورنٹ','کیفے','مال','سٹیڈیم','تھیٹر','سینما','چڑیا گھر','کواریم'], 'کھیل': ['فٹبال','باسکٹ بال','ٹینس','بیس بال','فٹبال','گالف','تیراکی','دوڑ','سائیکل','باکسنگ','کشتی','سکینگ','سنو بورڈ','سرفنگ','سکیٹ بورڈ','والی بال','ہاکی','کرکٹ','رگبی','بیڈمنٹن'], 'فلمیں': ['سٹار وارز','ہیری پاٹر','لارڈ آف دی رنگز','میٹرکس','انسپشن','ٹائٹینک','اویٹار','جراسک پارک','لائن کنگ','فروزن','ٹائی سٹوری','فانڈنگ نیمو','شرک','سپائیڈر مین','بیٹ مین','سوپر مین','آئرن مین','اوینجرز'] }
  },
  ar: {
    title: 'المتسلل', onePhone: 'هاتف واحد', online: 'عبر الإنترنت', addPlayer: 'أضف لاعب', imposters: 'متسلل', categories: 'الفئات', select: 'اختر', discuss: 'نقاش', startGame: 'ابدأ اللعبة', howToPlay: 'كيفية اللعب', addHome: 'أضف للشاشة', yourName: 'اسمك', createRoom: 'إنشاء غرفة', or: 'أو', roomCode: 'رمز الغرفة', joinRoom: 'انضم للغرفة', passPhone: 'مرر الهاتف', passTo: 'مرر إلى', reveal: 'اضغط للكشف', nextPlayer: 'اللاعب التالي', startDiscuss: 'ابدأ النقاش', discussion: 'نقاش', skipVote: 'انتقل للتصويت', vote: 'تصويت', whoImposter: 'من هو المتسلل؟', seeResults: 'عرض النتائج', playAgain: 'العب مجددا', crewWins: 'الفريق فاز!', imposterWins: 'المتسلل فاز!', waiting: 'في انتظار بدء اللعبة...', ready: 'جاهز', start: 'ابدأ اللعبة', copy: 'نسخ', micOff: 'المايك مغلق', micOn: 'المايك مفتوح', camOff: 'الكاميرا مغلقة', camOn: 'الكاميرا مفتوحة', leave: 'مغادرة', darker: 'أغمق', players: 'لاعبين',
    cats: { 'حيوانات': ['كلب','قطة','أسد','نمر','فيل','زرافة','حمار وحشي','قرد','دب','ذئب','ثعلب','غزال','أرنب','حصان','بقرة','خنزير','خروف','ماعز','كنغر','بطريق','دلفين','قرش','حوت','نسر','بومة','ببغاء','ثعبان','تمساح','سلحفاة','ضفدع','باندا','كوالا'], 'طعام': ['بيتزا','برغر','سوشي','مكرونة','تاكو','ستيك','سلطة','آيس كريم','شوكولاتة','تفاح','موز','قهوة','كعكة','ساندويش','هوت دوغ','بطاطس مقلية','نودلز','أرز','خبز','جبن','بيضة','بيكون','بانكيك','وافل','دونت','كوكيز'], 'أشياء': ['هاتف','لابتوب','كتاب','كرسي','طاولة','سيارة','ساعة','زجاجة','مصباح','حقيبة','كاميرا','سماعات','مفتاح','مظلة','مرآة','ساعة','قلم','قلم رصاص','دفتر','حقيبة ظهر','محفظة','نظارات','حذاء','سترة','قبعة'], 'أماكن': ['شاطئ','جبل','غابة','مدينة','صحراء','جزيرة','بحيرة','نهر','حديقة','متحف','مطار','مستشفى','مدرسة','مكتبة','مطعم','مقهى','مول','ملعب','مسرح','سينما','حديقة حيوان','حوض أسماك'], 'رياضة': ['كرة قدم','كرة سلة','تنس','بيسبول','كرة قدم أمريكية','جولف','سباحة','جري','دراجة','ملاكمة','مصارعة','تزلج','تزحلق','ركوب الأمواج','تزلج على الألواح','كرة طائرة','هوكي','كريكت','رغبي','بدمنتون'], 'أفلام': ['حرب النجوم','هاري بوتر','سيد الخواتم','المصفوفة','البداية','تايتانك','أفاتار','جوراسك بارك','الأسد الملك','المتجمدة','حكاية لعبة','البحث عن نيمو','شرك','الرجل العنكبوت','باتمان','سوبرمان','الرجل الحديدي','المنتقمون'] }
  }
};
let lang = localStorage.getItem('imposterLang') || 'en';
const COLORS = ['#38bdf8','#f472b6','#a78bfa','#34d399','#fbbf24','#fb7185','#60a5fa','#c084fc'];
let mode = 'local', players = [], selectedCategories = [], impostersCount = 1, discussTime = 120;
let stream = null, peer = null, roomCode = '', isHost = false, roster = [], myName = '', names = {}, conns = {}, camOn = false, micOn = false, ready = {}, called = {};
const $ = id => document.getElementById(id);
function t(key) { return LANG[lang][key] || key; }
function getCats() { return LANG[lang].cats; }
function isRTL() { return lang === 'ur' || lang === 'ar'; }

function init() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
  setTimeout(() => { $('intro').style.display = 'none'; $('app').classList.remove('hidden'); }, 2800);
  $('installBtn').onclick = () => deferredPrompt ? (deferredPrompt.prompt(), deferredPrompt = null) : alert(isRTL() ? (lang === 'ar' ? 'استخدم قائمة المتصفح للإضافة' : 'براؤزر مینیو سے ہوم سکرین پر لگائیں') : 'Use browser menu to Add to Home Screen');
  $('rulesBtn').onclick = () => $('rulesModal').classList.remove('hidden');
  $('closeRules').onclick = () => $('rulesModal').classList.add('hidden');
  $('themeBtn').onclick = () => document.body.classList.toggle('darker');
  $('langEn').onclick = () => setLang('en');
  $('langUr').onclick = () => setLang('ur');
  $('langAr').onclick = () => setLang('ar');
  const saved = localStorage.getItem('imposterName');
  if (saved) $('onlineName').value = saved;
  $('newPlayer').addEventListener('keypress', e => { if (e.key === 'Enter') { e.preventDefault(); addPlayer(); } });
  selectedCategories = Object.keys(getCats());
  applyLang();
}
let deferredPrompt;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; });

function setLang(newLang) {
  lang = newLang;
  localStorage.setItem('imposterLang', lang);
  selectedCategories = Object.keys(getCats());
  applyLang();
  renderPlayers();
}
function applyLang() {
  document.body.dir = isRTL() ? 'rtl' : 'ltr';
  document.documentElement.lang = lang;
  document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
  $('lang' + lang.charAt(0).toUpperCase() + lang.slice(1)).classList.add('active');
  $('tabLocal').textContent = t('onePhone');
  $('tabOnline').textContent = t('online');
  $('newPlayer').placeholder = t('addPlayer');
  $('impostersBtn').innerHTML = impostersCount + '<br><small>' + t('imposters') + '</small>';
  $('categoriesBtn').innerHTML = t('categories') + '<br><small>' + t('select') + '</small>';
  $('timerBtn').innerHTML = Math.floor(discussTime/60) + ':' + (discussTime%60).toString().padStart(2,'0') + '<br><small>' + t('discuss') + '</small>';
  $('startLocal').textContent = t('startGame');
  $('rulesBtn').textContent = t('howToPlay');
  $('installBtn').textContent = t('addHome');
  $('onlineName').placeholder = t('yourName');
  $('createOnline').textContent = t('createRoom');
  $('joinCode').placeholder = t('roomCode');
  $('joinOnline').textContent = t('joinRoom');
  document.querySelector('.or').textContent = t('or');
  $('startGameBtn').textContent = t('start');
  $('readyBtn').textContent = t('ready');
  $('copyLink').textContent = t('copy');
  $('micBtn').textContent = micOn ? t('micOn') : t('micOff');
  $('camBtn').textContent = camOn ? t('camOn') : t('camOff');
  $('leaveBtn').textContent = t('leave');
  $('revealBtn').textContent = t('reveal');
  $('nextPlayer').textContent = t('nextPlayer');
  $('startDiscussionBtn').textContent = t('startDiscuss');
  $('skipTimer').textContent = t('skipVote');
  $('finishVote').textContent = t('seeResults');
  $('playAgain').textContent = t('playAgain');
  $('roleDisplay').textContent = t('waiting');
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
function addPlayer() {
  const name = $('newPlayer').value.trim();
  if (!name || players.includes(name)) return;
  players.push(name); $('newPlayer').value = ''; renderPlayers();
  $('newPlayer').focus();
}
function removePlayer(name) { players = players.filter(p => p !== name); renderPlayers(); }
function renderPlayers() {
  $('playerCount').textContent = players.length + ' ' + t('players');
  $('playerList').innerHTML = players.map((p, i) => '<div class="player-chip"><span class="avatar" style="background:' + COLORS[i % COLORS.length] + '">' + p[0].toUpperCase() + '</span>' + p + ' <span onclick="removePlayer(\'' + p + '\')">✕</span></div>').join('');
}
$('impostersBtn').onclick = () => { impostersCount = impostersCount === 1 ? 2 : 1; $('impostersBtn').innerHTML = impostersCount + '<br><small>' + t('imposters') + '</small>'; };
$('timerBtn').onclick = () => { discussTime = discussTime === 120 ? 180 : discussTime === 180 ? 60 : 120; $('timerBtn').innerHTML = Math.floor(discussTime/60) + ':' + (discussTime%60).toString().padStart(2,'0') + '<br><small>' + t('discuss') + '</small>'; };
$('categoriesBtn').onclick = () => { renderCategories(); $('categoriesModal').classList.remove('hidden'); };
$('closeCategories').onclick = () => $('categoriesModal').classList.add('hidden');
function renderCategories() { $('categoryList').innerHTML = Object.keys(getCats()).map(c => '<button class="category-btn ' + (selectedCategories.includes(c) ? 'selected' : '') + '" onclick="toggleCategory(\'' + c + '\')">' + c + '</button>').join(''); }
function toggleCategory(c) { selectedCategories = selectedCategories.includes(c) ? selectedCategories.filter(x => x !== c) : [...selectedCategories, c]; renderCategories(); }

$('startLocal').onclick = () => {
  if (players.length < 3) return alert(lang === 'ar' ? 'يحتاج 3 لاعبين على الأقل' : lang === 'ur' ? 'کم از کم 3 کھلاڑی چاہیں' : 'Need at least 3 players');
  const cats = getCats();
  const cat = selectedCategories[Math.floor(Math.random() * selectedCategories.length)];
  const word = cats[cat][Math.floor(Math.random() * cats[cat].length)];
  const shuffled = [...players].sort(() => Math.random() - 0.5);
  window.localGame = { word, category: cat, imposters: shuffled.slice(0, impostersCount), players: [...players] };
  window.revealIdx = 0; showPass();
};
function showPass() {
  $('home').classList.add('hidden'); $('passPhone').classList.remove('hidden');
  $('passTo').innerHTML = t('passTo') + ' <strong>' + window.localGame.players[window.revealIdx] + '</strong>';
  $('revealBtn').classList.remove('hidden'); $('secretCard').classList.add('hidden'); $('nextPlayer').classList.add('hidden'); $('startDiscussionBtn').classList.add('hidden');
}
$('revealBtn').onclick = () => {
  const n = window.localGame.players[window.revealIdx];
  const imp = window.localGame.imposters.includes(n);
  $('secretCard').innerHTML = imp ? '<div style="color:#f87171;font-size:1.5rem;font-weight:800">' + t('imposters').toUpperCase() + '</div><div class="hint">' + t('categories') + ': ' + window.localGame.category + '</div>' : '<div style="font-size:1.8rem;font-weight:700">' + window.localGame.word + '</div><div class="hint">' + window.localGame.category + '</div>';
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
  $('voteResults').innerHTML = was ? '<div style="color:#4ade80;font-size:1.4rem">' + t('crewWins') + '</div>' : '<div style="color:#f87171;font-size:1.4rem">' + t('imposterWins') + '</div><div>' + window.localGame.imposters.join(', ') + '</div>';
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
  $('readyCount').textContent = count + '/' + roster.length + ' ' + t('ready').toLowerCase();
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
  } catch (e) { alert(lang === 'ar' ? 'تم رفض الكاميرا/المايك' : lang === 'ur' ? 'کیمرا/مائیک رد' : 'Camera/mic denied'); }
}
$('micBtn').onclick = async () => {
  micOn = !micOn;
  $('micBtn').textContent = micOn ? t('micOn') : t('micOff');
  if (stream) stream.getAudioTracks().forEach(t => t.enabled = micOn);
  else if (micOn || camOn) await startStream();
};
$('camBtn').onclick = async () => {
  camOn = !camOn;
  $('camBtn').textContent = camOn ? t('camOn') : t('camOff');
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
  myName = $('onlineName').value.trim() || (lang === 'ar' ? 'المضيف' : lang === 'ur' ? 'ہوسٹ' : 'Host');
  localStorage.setItem('imposterName', myName);
  roomCode = genCode();
  peer = new Peer(roomCode);
  peer.on('open', id => {
    isHost = true; names[id] = myName; roster = [{ id, name: myName }];
    showOnline(); slot(id, myName);
    peer.on('connection', onConn); peer.on('call', onCall); updateStart();
  });
  peer.on('error', () => alert(lang === 'ar' ? 'لم يتم إنشاء الغرفة' : lang === 'ur' ? 'کمرہ نہیں بن سکا' : 'Could not create room'));
};
$('joinOnline').onclick = () => {
  myName = $('onlineName').value.trim() || (lang === 'ar' ? 'لاعب' : lang === 'ur' ? 'کھلاڑی' : 'Player');
  localStorage.setItem('imposterName', myName);
  const code = $('joinCode').value.trim().toLowerCase();
  if (!code) return alert(lang === 'ar' ? 'أدخل رمز الغرفة' : lang === 'ur' ? 'کمرہ کوڈ درج کریں' : 'Enter room code');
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
    conn.on('error', () => alert(lang === 'ar' ? 'لم يتم الانضمام' : lang === 'ur' ? 'شامل نہیں ہو سکے' : 'Could not join'));
    peer.on('call', onCall);
  });
};
function showOnline() {
  $('home').classList.add('hidden'); $('onlineRoom').classList.remove('hidden');
  $('displayRoom').textContent = roomCode; $('roleDisplay').textContent = t('waiting');
  $('readyBtn').classList.add('hidden');
}
$('copyLink').onclick = () => { navigator.clipboard.writeText(roomCode); alert(t('copy') + ': ' + roomCode); };
$('leaveBtn').onclick = () => { stopStream(); location.reload(); };
$('readyBtn').onclick = () => {
  setReady(peer.id, true);
  $('readyBtn').textContent = t('ready') + '!';
  $('readyBtn').disabled = true;
  Object.values(conns).forEach(c => c.send({ type: 'ready' }));
  updateReadyCount();
};
$('startGameBtn').onclick = () => {
  if (!isHost || roster.length < 2) return;
  const cats = getCats();
  const cat = selectedCategories[Math.floor(Math.random() * selectedCategories.length)];
  const word = cats[cat][Math.floor(Math.random() * cats[cat].length)];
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
  el.innerHTML = role === 'imposter' ? '<div style="color:#f87171;font-size:1.4rem;font-weight:800">' + t('imposters').toUpperCase() + '</div><div class="hint">' + t('categories') + ': ' + cat + '</div>' : '<div style="font-size:1.6rem;font-weight:700">' + word + '</div><div class="hint">' + cat + '</div>';
  setTimeout(() => el.classList.remove('role-reveal'), 600);
}
const p = new URLSearchParams(location.search); if (p.get('room')) { $('tabOnline').click(); $('joinCode').value = p.get('room'); }
init();
