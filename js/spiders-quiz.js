/* Тест по Паукам: 7 вопросов (1-й и 7-й с вариантами, между ними ввод ответа) */
const QUIZ = [
  { type: 'choice', q: 'Какое правильное название группировки злодеев?', a: ['Гёней Рёдан', 'Пауки ', 'Фантомная труппа'], right: 0 },
  { type: 'text', q: 'Сколько человек входит в призрачную труппу?', ok: ['13', 'тринадцать'] },
  { type: 'text', q: 'Имя лидера', ok: ['куроро', 'куроро люцифер'] },
  { type: 'text', q: 'Чей номер совпадает с заповедью "не укради"?', ok: ['шизуку', 'шизуку мурасаки', 'мурасаки'] },
  { type: 'text', q: 'Какой номер она носит?', ok: ['8', 'восьмой', 'восемь', '№8'] },
  { type: 'text', q: 'Кому принадлежат слова "Если назову причину, я скажу то, чего как раз и не смогу сказать, поэтому не могу сказать. Не то, чтобы не хотел, не могу. Это всё, что я могу вам сказать"?', ok: ['хисока', 'хисока морроу'] },
  { type: 'choice', q: 'Какой номер у Хисоки?', a: ['4', '0', '-'], right: 2 },
];
const NEXT_DELAY = 900;   // пауза после ответа, мс

(function () {
  const box = document.getElementById('quiz');
  if (!box) return;
  const bar = document.getElementById('qBar');
  const stepEl = document.getElementById('qStep');
  const body = document.getElementById('qBody');
  let i = 0, correct = 0, locked = false;

  const norm = s => s.toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9№ ]/g, '').replace(/\s+/g, ' ').trim();
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function show() {
    const Q = QUIZ[i]; locked = false;
    stepEl.textContent = `Вопрос ${i + 1} из ${QUIZ.length}`;
    body.innerHTML = `<h2>${esc(Q.q)}</h2>` + (Q.type === 'choice'
      ? `<div class="answers">${Q.a.map((t, n) => `<button type="button" class="btn" data-n="${n}">${esc(t)}</button>`).join('')}</div>`
      : `<form class="q-form" autocomplete="off"><input class="q-input" type="text" aria-label="Ответ" placeholder="Твой ответ" maxlength="60"><button class="btn" type="submit">Ответить</button></form>`);
    body.querySelector('.q-input')?.focus();
  }

  function answer(ok, el) {
    if (locked) return; locked = true;
    el.classList.add(ok ? 'ok' : 'bad');
    if (ok) { correct++; bar.style.width = (correct / QUIZ.length * 100) + '%'; }   // шкала растёт только за верный ответ
    body.querySelectorAll('button, input').forEach(x => x.disabled = true);
    setTimeout(() => { ++i < QUIZ.length ? show() : result(); }, NEXT_DELAY);
  }

  function result() {
    stepEl.textContent = 'Тест завершён';
    const msg = correct === QUIZ.length ? 'Ты знаешь Пауков лучше самого Куроро.' : correct >= 4 ? 'Неплохо. Сеть тебя узнаёт.' : 'Паутина ещё не приняла тебя. Попробуй снова.';
    body.innerHTML = `<h2>Результат: ${correct} из ${QUIZ.length}</h2><p class="q-msg">${msg}</p><button type="button" class="btn" id="qAgain">Пройти ещё раз</button>`;
  }

  body.addEventListener('click', e => {
    const b = e.target.closest('[data-n]');
    if (b && !locked) answer(+b.dataset.n === QUIZ[i].right, b);
    if (e.target.id === 'qAgain') { i = 0; correct = 0; bar.style.width = '0%'; show(); }
  });
  body.addEventListener('submit', e => {
    e.preventDefault();
    const inp = body.querySelector('.q-input'); if (!inp || locked) return;
    const v = norm(inp.value); if (!v) return;
    answer(QUIZ[i].ok.map(norm).includes(v), inp);
  });
  show();
})();
