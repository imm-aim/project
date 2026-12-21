/* ===== НАСТРОЙКИ ===== */
const PASSWORD = 'phantom';   // пароль (регистр не важен)
const LOAD_MS  = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1500 : 7500;  // длина загрузки; последняя анимация (паук) заканчивается на ~6,8 с

/* ===== Загрузка фиксированной длины ===== */
(function runLoader() {
  const loader = document.getElementById('loader');
  const pct = document.getElementById('pct');
  const t0 = performance.now();

  function tick(now) {
    const p = Math.min((now - t0) / LOAD_MS, 1);
    pct.textContent = Math.floor(p * 100) + '%';
    if (p < 1) { requestAnimationFrame(tick); return; }
    loader.classList.add('done');
    document.body.classList.remove('loading');
    setTimeout(() => loader.remove(), 1000);
  }
  requestAnimationFrame(tick);
})();

/* ===== Пароль ===== */
(function gateInit() {
  const gate = document.getElementById('gate');
  const vault = document.getElementById('vault');
  const form = document.getElementById('gateForm');
  const input = document.getElementById('pass');
  const err = document.getElementById('err');

  const show = () => { gate.hidden = true; vault.hidden = false; };

  let saved = false;
  try { saved = sessionStorage.getItem('spiders-open') === '1'; } catch {}
  if (saved) { show(); return; }

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (input.value.trim().toLowerCase() === PASSWORD.toLowerCase()) {
      try { sessionStorage.setItem('spiders-open', '1'); } catch {}
      err.textContent = '';
      gate.classList.add('open');            // глаз открывается
      setTimeout(show, 1200);
    } else {
      err.textContent = 'Неверный пароль. Паук наблюдает за тобой.';
      gate.classList.remove('shake'); void gate.offsetWidth; gate.classList.add('shake');
      input.select();
    }
  });
})();
