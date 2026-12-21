/* Коллекция карточек игрока. Хранится в браузере: { "путь/к/карточке.jpg": сколько_раз_выпала } */
const Collection = (() => {
  const KEY = 'hxh-collection';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const write = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch {} };
  return {
    all: read,
    add(file) {
      const o = read(); const isNew = !o[file];
      o[file] = (o[file] || 0) + 1; write(o);
      return { isNew, count: o[file] };
    },
    clear() { try { localStorage.removeItem(KEY); } catch {} },
  };
})();
