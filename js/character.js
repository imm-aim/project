/* Страница персонажа: берёт из CARDS карточки, у которых series === body[data-char] */
const CHAR = document.body.dataset.char;
const ROOT = '../';   // страница лежит в pages/, картинки — на уровень выше
const RANKS = ['S', 'A', 'B', 'C', 'D', 'E', 'F'];
const NAMES = { gon: 'Гон', killua: 'Киллуа', hisoka: 'Хисока', kurapika: 'Курапика', leorio: 'Леорио' };

const catalog = document.getElementById('catalog');
const count = document.getElementById('count');

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const prettify = f => f.split('/').pop().replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();

const list = (typeof CARDS !== 'undefined' ? CARDS : [])
  .filter(c => c.series === CHAR)
  .sort((a, b) =>
    RANKS.indexOf(a.rank) - RANKS.indexOf(b.rank) ||
    a.file.localeCompare(b.file, 'ru', { numeric: true }));

if (!list.length) {
  catalog.innerHTML = '<p class="empty-note">Карточек этого персонажа пока нет.</p>';
} else {
  count.textContent = `(${list.length})`;
  catalog.innerHTML = list.map(c => `
    <article class="tile" data-rank="${c.rank}">
      <img src="${esc(encodeURI(ROOT + c.file))}" alt="${esc(prettify(c.file))}" loading="lazy">
      <div class="tile-info">
        <div><span class="tile-name">${esc(NAMES[CHAR] || c.name)}</span><span class="tile-char">${esc(prettify(c.file))}</span></div>
        <b class="tile-rank">${c.rank}</b>
      </div>
    </article>`).join('');
}
