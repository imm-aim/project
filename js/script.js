/* ===== Колонка «Карточки» на главной: те же карточки, что на странице карточек ===== */
if (typeof CARDS !== 'undefined' && CARDS.length) {
  const RANKS = ['S', 'A', 'B', 'C', 'D', 'E', 'F'];
  const ORDER = ['gon', 'killua', 'hisoka', 'kurapika', 'leorio'];
  const ci = c => { const i = ORDER.indexOf(c); return i < 0 ? 99 : i; };
  const sorted = [...CARDS].sort((a, b) =>
    RANKS.indexOf(a.rank) - RANKS.indexOf(b.rank) || ci(a.series) - ci(b.series) ||
    a.file.localeCompare(b.file, 'ru', { numeric: true }));
  document.querySelector('#cards .reel-track').innerHTML = sorted.map(c =>
    `<img class="reel-item" data-rank="${c.rank}" src="${encodeURI(c.file)}" alt="${c.name || ''}">`).join('');
}

/* ===== Каталоги: дублируем элементы для бесшовной прокрутки ===== */
document.querySelectorAll('.reel-track').forEach(track => {
  const n = track.children.length;
  [...track.children].forEach(el => {
    const copy = el.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    track.appendChild(copy);
  });
  track.style.animationDuration = n * 6.5 + 's';   // одинаковая скорость при любом количестве
});

/* ===== Тест на охотника ===== */
const QUESTIONS = [
  { q: 'Как называется сила, которой пользуются охотники?', a: ['Чакра', 'Нэн', 'Ки'], right: 1 },
  { q: 'Как зовут отца Гона?', a: ['Гин Фрикс', 'Куроро', 'Нетеро'], right: 0 },
  { q: 'Какого цвета глаза Курапики в гневе?', a: ['Синие', 'Зелёные', 'Алые'], right: 2 },
  { q: 'Какой номер был у Хисоки на экзамене охотников?', a: ['44', '99', '405'], right: 0 },
  { q: 'Как называется техника, позволяющая скрывать ауру?', a: ['Ин', 'Гё', 'Кэн'], right: 0 },
  { q: 'Какой член Призрачной труппы использует предсказания?', a: ['Шалнарк', 'Пакунода', 'Мачи'], right: 1 },
  { q: 'Как называется способность Киллуа, основанная на электричестве?', a: ['Бунги-гам', 'Джаджанкэн', 'Канмулу'], right: 2 },
  { q: 'Кто из королевской гвардии муравьёв-химер отвечает за музыку и манипуляции?', a: ['Юпи', 'Шайапуф', 'Питу'], right: 1 },
  { q: 'Как называется город, где проходит крупный аукцион и разворачивается арка Призрачной труппы?', a: ['Падоке', 'Йоркнью', 'Метеор-сити'], right: 1 },
  { q: 'Как называется континент, за пределами которого находится мир, известный людям?', a: ['Тёмный континент', 'Забытый материк', 'Новый мир'], right: 0 },

];

const RANK_COLORS = { S: '#e928b5', A: '#d0143a', B: '#3f2f94', C: '#0b8f46', D: '#479bc9', E: '#a9b024', F:'#936128'};
const SERIES_NAMES = { gon: 'Гон', killua: 'Киллуа', hisoka: 'Хисока', kurapika: 'Курапика', leorio: 'Леорио' };

let lastCard = null;
function pickReward(rank) {
  let pool = CARDS.filter(c => c.rank === rank);
  if (!pool.length) pool = CARDS;   // если у ранга нет карточек, выдаём любую
  if (pool.length > 1) pool = pool.filter(c => c.file !== lastCard);
  const card = pool[Math.floor(Math.random() * pool.length)];
  lastCard = card.file;
  return card;
}

const panel = document.getElementById('examPanel');
let step = 0, score = 0;

function showQuestion() {
  const { q, a } = QUESTIONS[step];
  panel.innerHTML = `<p class="exam-step">Вопрос ${step + 1} из ${QUESTIONS.length}</p>
    <h2>${q}</h2><div class="answers">${a.map((t, i) => `<button class="btn" data-i="${i}">${t}</button>`).join('')}</div>`;
}

// ранг зависит от доли верных ответов, поэтому работает при любом числе вопросов
function rankFor(score, total) {
  const p = score / total;
  if (p >= 1)   return 'S';
  if (p >= 0.9) return 'A';
  if (p >= 0.8) return 'B';
  if (p >= 0.7) return 'C';
  if (p >= 0.6) return 'D';
  if (p >= 0.5) return 'E'
  return 'F';
}

function showResult() {
  const rank = rankFor(score, QUESTIONS.length);
  const c = pickReward(rank);
  const saved = Collection.add(c.file);
  const note = saved.isNew
    ? 'Новая карточка! Она добавлена в «Мои карточки».'
    : `Такая уже есть в коллекции (×${saved.count}).`;
  panel.innerHTML = `<h2>Результат: ${score} из ${QUESTIONS.length}</h2>
    <div class="result-card" style="--rank:${RANK_COLORS[rank]}">
      <img src="${encodeURI(c.file)}" alt="">
      <div><span class="result-rank">${rank}</span><b>${SERIES_NAMES[c.series] || c.name}</b></div>
    </div>
    <p class="exam-note">${note}</p>
    <button class="btn" id="examStart">Пройти ещё раз</button>`;
}

panel.addEventListener('click', e => {
  if (e.target.id === 'examStart') { step = 0; score = 0; showQuestion(); return; }
  const b = e.target.closest('[data-i]');
  if (!b) return;
  if (+b.dataset.i === QUESTIONS[step].right) score++;
  step++;
  step < QUESTIONS.length ? showQuestion() : showResult();
});

/* ===== Опенинг: старт сразу со звуком, если браузер позволит ===== */
const v = document.getElementById('opening');
const playBtn = document.getElementById('vPlay');
const muteBtn = document.getElementById('vMute');
const hint = document.getElementById('vHint');

const sync = () => {
  playBtn.textContent = v.paused ? 'Играть' : 'Пауза';
  muteBtn.textContent = v.muted ? 'Включить звук' : 'Выключить звук';
};

function unlock(e) {
  if (e.target.closest('.video-controls')) { cleanup(); hint.hidden = true; return; }
  v.muted = false; hint.hidden = true; sync(); cleanup();
}
function cleanup() {
  document.removeEventListener('pointerdown', unlock);
  document.removeEventListener('keydown', unlock);
}

async function startOpening() {
  v.muted = false;
  try { await v.play(); }
  catch {
    v.muted = true;
    try { await v.play(); } catch {}
    hint.hidden = false;
    document.addEventListener('pointerdown', unlock);
    document.addEventListener('keydown', unlock);
  }
  sync();
}

playBtn.addEventListener('click', () => { v.paused ? v.play() : v.pause(); });
muteBtn.addEventListener('click', () => { v.muted = !v.muted; sync(); });
v.addEventListener('play', sync);
v.addEventListener('pause', sync);
startOpening();
