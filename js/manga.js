/* ===== Настройки ===== */
const CHAPTERS = 5;            // глав
const PAGES = 5;               // страниц в каждой главе
const DIR = '../img/manga/';   // страницы: img/manga/chapter1/p1.jpeg ... img/manga/chapter5/p5.jpeg

const $ = id => document.getElementById(id);
const panel = document.querySelector('.manga');
const overview = $('overview'), reader = $('reader'), img = $('rdImg'), stage = $('rdStage');
const prevBtn = $('rdPrev'), nextBtn = $('rdNext'), fitBtn = $('rdFit'), title = $('rdTitle');
let ch = 1, p = 1;

/* ===== Вкладки «О тайтле» / «Главы» ===== */
function tab(name) {
  $('tabAbout').classList.toggle('on', name === 'about');
  $('tabChapters').classList.toggle('on', name === 'chapters');
  $('about').hidden = name !== 'about';
  $('chapters').hidden = name !== 'chapters';
}
$('tabAbout').addEventListener('click', () => tab('about'));
$('tabChapters').addEventListener('click', () => tab('chapters'));

/* ===== Список глав ===== */
$('chList').innerHTML = Array.from({ length: CHAPTERS }, (_, i) =>
  `<li><button type="button" class="ch-row" data-ch="${i + 1}"><span>${i + 1} глава</span><span class="ch-arrow">›</span></button></li>`).join('');
$('chList').addEventListener('click', e => {
  const b = e.target.closest('[data-ch]'); if (b) openReader(+b.dataset.ch, 1);
});

/* ===== Режим страницы: по высоте (целиком в экране) или по ширине (крупно, с прокруткой) ===== */
let fit = 'h';
try { fit = localStorage.getItem('hxh-fit') === 'w' ? 'w' : 'h'; } catch {}
function setFit(f) {
  fit = f;
  reader.classList.toggle('fit-w', f === 'w');
  reader.classList.toggle('fit-h', f !== 'w');
  fitBtn.textContent = f === 'w' ? '↕ По высоте' : '↔ По ширине';
  try { localStorage.setItem('hxh-fit', f); } catch {}
  toTop();
}
fitBtn.addEventListener('click', () => setFit(fit === 'w' ? 'h' : 'w'));

/* ===== Читалка ===== */
const file = (c, n) => `${DIR}chapter${c}/p${n}.jpg`;
// прокрутка к началу читалки (а не к верху страницы, где обложка)
const toTop = () => reader.scrollIntoView({ block: 'start', behavior: 'instant' });

function openReader(c, n) {
  ch = c; p = n;
  overview.hidden = true; reader.hidden = false;
  panel.classList.add('reading');
  setFit(fit);
  draw();
}
function draw() {
  stage.querySelector('.rd-missing')?.remove();
  img.hidden = false; img.src = file(ch, p); img.alt = `Глава ${ch}, страница ${p}`;
  title.textContent = `Глава ${ch} · страница ${p} из ${PAGES}`;
  prevBtn.disabled = ch === 1 && p === 1;
  nextBtn.disabled = ch === CHAPTERS && p === PAGES;
  prevBtn.textContent = p === 1 && ch > 1 ? '‹ Пред. глава' : '‹ Назад';
  nextBtn.textContent = p === PAGES && ch < CHAPTERS ? 'След. глава ›' : 'Вперёд ›';
  if (!(ch === CHAPTERS && p === PAGES)) new Image().src = p < PAGES ? file(ch, p + 1) : file(ch + 1, 1);
  toTop();
}
// после загрузки картинки высота страницы меняется, поэтому прокручиваем ещё раз
img.addEventListener('load', toTop);
img.addEventListener('error', () => {
  img.hidden = true;
  stage.insertAdjacentHTML('beforeend', `<p class="rd-missing">Не найден файл ${file(ch, p)}</p>`);
});

function next() {
  if (p < PAGES) p++; else if (ch < CHAPTERS) { ch++; p = 1; } else return;
  draw();
}
function prev() {
  if (p > 1) p--; else if (ch > 1) { ch--; p = PAGES; } else return;
  draw();
}
function back() {
  reader.hidden = true; overview.hidden = false;
  panel.classList.remove('reading');
  tab('chapters'); window.scrollTo({ top: 0, behavior: 'instant' });
}

nextBtn.addEventListener('click', next);
prevBtn.addEventListener('click', prev);
// клик по левой трети страницы листает назад, по остальной — вперёд
img.addEventListener('click', e => {
  const r = img.getBoundingClientRect();
  (e.clientX - r.left) < r.width * 0.33 ? prev() : next();
});
$('rdBack').addEventListener('click', back);
document.addEventListener('keydown', e => {
  if (reader.hidden) return;
  if (e.key === 'ArrowRight') next();
  else if (e.key === 'ArrowLeft') prev();
  else if (e.key === 'Escape') back();
});

tab('about');
