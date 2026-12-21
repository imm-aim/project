/* Страница «Мои карточки»: показывает карточки, которые выпали в тесте */
const ROOT = '../';   // страница лежит в pages/, картинки — на уровень выше
const RANKS = ['S', 'A', 'B', 'C', 'D', 'E', 'F'];
const NAMES = { gon: 'Гон', killua: 'Киллуа', hisoka: 'Хисока', kurapika: 'Курапика', leorio: 'Леорио' };
const SERIES_ORDER = Object.keys(NAMES);

const catalog = document.getElementById('catalog');
const info = document.getElementById('info');
const resetBtn = document.getElementById('reset');

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const prettify = f => f.split('/').pop().replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
const idx = s => { const i = SERIES_ORDER.indexOf(s); return i < 0 ? 99 : i; };

function render() {
  const own = Collection.all();
  const byFile = new Map((typeof CARDS !== 'undefined' ? CARDS : []).map(c => [c.file, c]));
  const list = Object.keys(own).map(f => byFile.get(f)).filter(Boolean).sort((a, b) =>
    RANKS.indexOf(a.rank) - RANKS.indexOf(b.rank) || idx(a.series) - idx(b.series) ||
    a.file.localeCompare(b.file, 'ru', { numeric: true }));

  info.textContent = `Собрано: ${list.length} из ${byFile.size}`;
  resetBtn.hidden = !list.length;

  if (!list.length) {
    catalog.innerHTML = '<p class="empty-note">Пока пусто. Пройди <a href="../index.html"><b>тест на охотника</b></a> на главной, и выпавшая карточка появится здесь.</p>';
    return;
  }
  catalog.innerHTML = `<div class="tiles">${list.map(c => `
    <article class="tile" data-rank="${c.rank}">
      ${own[c.file] > 1 ? `<span class="tile-count">×${own[c.file]}</span>` : ''}
      <img src="${esc(encodeURI(ROOT + c.file))}" alt="${esc(prettify(c.file))}" loading="lazy">
      <div class="tile-info">
        <div><span class="tile-name">${esc(NAMES[c.series] || c.name)}</span><span class="tile-char">${esc(prettify(c.file))}</span></div>
        <b class="tile-rank">${c.rank}</b>
      </div>
    </article>`).join('')}</div>`;
}

resetBtn.addEventListener('click', () => {
  if (confirm('Удалить всю коллекцию? Это нельзя отменить.')) { Collection.clear(); render(); }
});
render();
