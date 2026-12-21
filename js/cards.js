const ROOT = '../';   // страница лежит в pages/, картинки на уровень выше
const RANKS = ['S', 'A', 'B', 'C', 'D', 'E', 'F'];
const SERIES_ORDER = ['gon', 'killua', 'hisoka', 'kurapika', 'leorio'];
const NAMES = { gon: 'Гон', killua: 'Киллуа', hisoka: 'Хисока', kurapika: 'Курапика', leorio: 'Леорио' };
const seriesIdx = s => { const i = SERIES_ORDER.indexOf(s); return i < 0 ? 99 : i; };
const catalog = document.getElementById('catalog');
const legend = document.getElementById('legend');

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const prettify = f => f.split('/').pop().replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();

if (typeof CARDS === 'undefined' || !CARDS.length) {
  catalog.innerHTML = '<p class="empty-note">Список карточек пуст: не загрузился файл cards_data.js. Проверь путь в теге &lt;script&gt;.</p>';
} else {
  // все карточки одним списком: по рангу, внутри ранга по персонажу
  const sorted = [...CARDS].sort((a, b) =>
    RANKS.indexOf(a.rank) - RANKS.indexOf(b.rank) ||
    seriesIdx(a.series) - seriesIdx(b.series) ||
    a.file.localeCompare(b.file, 'ru', { numeric: true }));
  const have = new Set(sorted.map(c => c.rank));   // ранги, у которых есть карточки

  const tile = c => {
    const name = NAMES[c.series] || c.name || prettify(c.file);
    return `<article class="tile" data-rank="${c.rank}">
      <img src="${esc(encodeURI(ROOT + c.file))}" alt="${esc(name)}" loading="lazy">
      <div class="tile-info">
        <div><span class="tile-name">${esc(name)}</span><span class="tile-char">${esc(prettify(c.file))}</span></div>
        <b class="tile-rank">${c.rank}</b>
      </div>
    </article>`;
  };

  // выбранный ранг (null = показать все); при обновлении страницы берётся из адреса: cards.html#S
  let current = have.has(location.hash.slice(1)) ? location.hash.slice(1) : null;

  function render() {
    const list = current ? sorted.filter(c => c.rank === current) : sorted;
    catalog.innerHTML = `<div class="tiles">${list.map(tile).join('')}</div>`;
    legend.classList.toggle('filtered', !!current);
    legend.querySelectorAll('a').forEach(a => a.classList.toggle('active', a.dataset.rank === current));
  }

  // буквы рангов сверху: клик показывает карточки только этого ранга, повторный клик возвращает все
  legend.innerHTML = RANKS.map(r => have.has(r)
    ? `<a href="#" data-rank="${r}" title="Показать только ранг ${r}">${r}</a>`
    : `<span class="off" data-rank="${r}">${r}</span>`).join('');

  legend.addEventListener('click', e => {
    const a = e.target.closest('a[data-rank]');
    if (!a) return;
    e.preventDefault();
    current = current === a.dataset.rank ? null : a.dataset.rank;
    history.replaceState(null, '', current ? '#' + current : location.pathname + location.search);
    render();
  });

  render();
}