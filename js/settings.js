/* Настройки: панель справа, тема и «аккаунт». Подключается в <head> на каждой странице. */
(function () {
  const root = document.documentElement;
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };

  // тема применяется сразу, чтобы страница не мигала тёмным
  root.dataset.theme = get('hxh-theme') === 'light' ? 'light' : 'dark';

  const USER_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4.2"/><path d="M3.5 21c.6-4.6 4-7 8.5-7s7.9 2.4 8.5 7z"/></svg>';

  document.addEventListener('DOMContentLoaded', () => {
    document.body.insertAdjacentHTML('beforeend', `
      <div class="st-overlay" id="stOverlay"></div>
      <aside class="st-panel" id="stPanel" aria-label="Настройки">
        <header class="st-head"><h2>Настройки</h2><button type="button" class="st-close" aria-label="Закрыть">✕</button></header>
        <button type="button" class="st-row" id="stAccBtn" aria-expanded="false"><span>Аккаунт</span><span class="st-arrow">›</span></button>
        <div class="st-acc" id="stAcc" hidden></div>
        <label class="st-row st-theme"><span>Светлая тема</span><input type="checkbox" id="stTheme" class="st-switch"></label>
      </aside>`);

    const panel = document.getElementById('stPanel');
    const overlay = document.getElementById('stOverlay');
    const accBtn = document.getElementById('stAccBtn');
    const acc = document.getElementById('stAcc');
    const themeBox = document.getElementById('stTheme');

    const open = (showAcc) => {
      panel.classList.add('open'); overlay.classList.add('open');
      if (showAcc) toggleAcc(true);
      panel.querySelector('.st-close').focus();
    };
    const close = () => { panel.classList.remove('open'); overlay.classList.remove('open'); };
    overlay.addEventListener('click', close);
    panel.querySelector('.st-close').addEventListener('click', close);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

    document.querySelectorAll('.topnav a').forEach(a => {
      if (a.textContent.trim() === 'Настройки') a.addEventListener('click', e => { e.preventDefault(); open(); });
    });

    themeBox.checked = root.dataset.theme === 'light';
    themeBox.addEventListener('change', () => {
      root.dataset.theme = themeBox.checked ? 'light' : 'dark';
      put('hxh-theme', root.dataset.theme);
    });

    function toggleAcc(force) {
      const show = force ?? acc.hidden;
      acc.hidden = !show;
      accBtn.setAttribute('aria-expanded', show);
      accBtn.classList.toggle('on', show);
    }
    accBtn.addEventListener('click', () => toggleAcc());

    const badge = document.createElement('button');
    badge.type = 'button'; badge.className = 'acc-badge'; badge.hidden = true;
    badge.addEventListener('click', () => open(true));
    document.querySelector('.topbar')?.appendChild(badge);

    function renderAcc() {
      const name = get('hxh-user');
      if (name) {
        acc.innerHTML = `<div class="st-card">
            <div class="st-hero">${USER_ICON}</div>
            <b class="st-name"></b>
            <span class="st-status">Аккаунт активен</span>
          </div>
          <button type="button" class="btn st-wide" id="stOut">Выйти</button>`;
        acc.querySelector('.st-name').textContent = name;
        acc.querySelector('#stOut').addEventListener('click', () => { put('hxh-user', null); renderAcc(); });
        badge.innerHTML = USER_ICON + '<span></span>';
        badge.querySelector('span').textContent = name;
        badge.hidden = false;
      } else {
        acc.innerHTML = `<form class="st-card st-form" autocomplete="off">
            <div class="st-hero">${USER_ICON}</div>
            <h3>Добро пожаловать</h3>
            <p class="st-sub">Войдите или создайте аккаунт. Достаточно никнейма.</p>
            <label class="st-field"><span>Никнейм</span>
              <input type="text" id="stNick" maxlength="20" placeholder="Например, Hunter_01" autocomplete="off"></label>
            <button class="btn st-wide st-fill" type="submit">Войти</button>
            <p class="st-err" id="stErr" role="alert"></p>
            <p class="st-note"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2zm-7-2a2 2 0 0 1 4 0v2h-4z"/></svg>Аккаунт хранится только в этом браузере</p>
          </form>`;
        badge.hidden = true;
        acc.querySelector('form').addEventListener('submit', e => {
          e.preventDefault();
          const v = acc.querySelector('#stNick').value.trim();
          if (v.length < 2) { acc.querySelector('#stErr').textContent = 'Никнейм: от 2 до 20 символов.'; return; }
          put('hxh-user', v); renderAcc();
        });
      }
    }
    renderAcc();
  });
})();
