// dashboard-plus.js - load AFTER app.js. Adds interactivity without touching app.js logic.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const goView = v => $(`.nav-item[data-view="${v}"]`)?.click();

  function toast(msg) {
    const t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.remove('hidden');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.add('hidden'), 2200);
  }

  /* 1. Count-up animation whenever a KPI value changes */
  function countUp(el) {
    const finalText = el.textContent;
    const nums = finalText.match(/\d[\d,]*(\.\d+)?/g);
    if (!nums || el._busy) return;
    el._busy = true;
    const targets = nums.map(n => parseFloat(n.replace(/,/g, '')));
    const t0 = performance.now(), dur = 900;
    (function frame(now) {
      const p = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      let i = 0;
      el.textContent = finalText.replace(/\d[\d,]*(\.\d+)?/g, () => Math.round(targets[i++] * e).toLocaleString('en-US'));
      if (p < 1) requestAnimationFrame(frame);
      else { el.textContent = finalText; setTimeout(() => (el._busy = false), 50); }
    })(t0);
  }
  const kpiObs = new MutationObserver(m => m.forEach(x => { const el = x.target.nodeType === 3 ? x.target.parentElement : x.target; if (el && !el._busy) countUp(el); }));
  [1, 2, 3, 4].forEach(n => { const el = $(`#kpi${n}Value`); if (el) { countUp(el); kpiObs.observe(el, { childList: true, characterData: true, subtree: true }); } });

  /* 2. Welcome strip: greeting, live clock, online status, quick actions */
  const grid = $('.kpi-grid');
  if (grid) {
    const strip = document.createElement('div');
    strip.className = 'welcome-strip';
    strip.innerHTML = `
      <div><h2 id="wsGreet"></h2><small><span class="live-dot" id="wsDot"></span><span id="wsClock"></span></small></div>
      <div class="quick-actions">
        <button class="qa-chip" data-go="admit">+ Admission</button>
        <button class="qa-chip" data-go="fees-view">💳 Fees</button>
        <button class="qa-chip" data-go="exams-view">📝 Exams</button>
        <button class="qa-chip" data-go="email">✉️ Email</button>
        <button class="qa-chip" data-go="search-dir">🔍 Search (Ctrl+K)</button>
      </div>`;
    grid.before(strip);
    strip.addEventListener('click', e => {
      const g = e.target.closest('[data-go]')?.dataset.go; if (!g) return;
      if (g === 'admit') $('#openAdmissionBtn')?.click();
      else if (g === 'email') $('#sendEmailBtn')?.click();
      else goView(g);
    });
    const tick = () => {
      const d = new Date(), h = d.getHours();
      $('#wsGreet').textContent = `${h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'} 👋`;
      $('#wsClock').textContent = d.toLocaleString('en-GB', { weekday: 'long', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    };
    tick(); setInterval(tick, 1000);
    const net = () => { $('#wsDot').classList.toggle('offline', !navigator.onLine); toast(navigator.onLine ? '🟢 Back online' : '🔴 You are offline'); };
    addEventListener('online', net); addEventListener('offline', net);
  }

  /* 3. KPI cards: click-through + 3D tilt */
  const kpiRoutes = { kpiCard2: 'fees-view', kpiCard4: 'search-dir' };
  $$('.kpi-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => (card.style.transform = ''));
    card.addEventListener('click', () => goView(kpiRoutes[card.id] || 'fees-view'));
  });

  /* 4. Collapsible sidebar */
  const bar = $('.controls-bar');
  if (bar) {
    const b = document.createElement('button');
    b.className = 'theme-btn'; b.type = 'button'; b.title = 'Collapse sidebar'; b.textContent = '☰';
    b.onclick = () => $('.sidebar').classList.toggle('collapsed');
    bar.prepend(b);
  }

  /* 5. Keyboard shortcuts: Ctrl/Cmd+K = search, Esc = close modals */
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault(); goView('search-dir'); setTimeout(() => $('#dirSearchInput')?.focus(), 50);
    }
    if (e.key === 'Escape') $$('.modal:not(.hidden):not(#loginModal)').forEach(m => m.classList.add('hidden'));
  });

  /* 6. Button ripple */
  document.addEventListener('click', e => {
    const b = e.target.closest('.btn-primary, .btn-secondary, .qa-chip, .nav-item'); if (!b) return;
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) / 4, sp = document.createElement('span');
    sp.className = 'ripple'; sp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    b.appendChild(sp); setTimeout(() => sp.remove(), 600);
  });

  /* 7. Chatbot: suggestion chips + typing indicator (no change to your submit logic) */
  const form = $('#chat-form'), msgs = $('#chat-messages');
  if (form && msgs) {
    const chips = document.createElement('div');
    chips.className = 'chat-chips';
    ['Total students?', 'Revenue summary', 'Who has pending fees?'].forEach(q => {
      const c = document.createElement('button'); c.type = 'button'; c.textContent = q;
      c.onclick = () => { $('#chat-input').value = q; form.requestSubmit(); };
      chips.appendChild(c);
    });
    form.before(chips);

    form.addEventListener('submit', () => {
      const t = document.createElement('div');
      t.id = 'typingBubble';
      t.style.cssText = 'padding:8px;border-radius:6px;background:#e2e8f0;align-self:flex-start';
      t.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
      msgs.appendChild(t); msgs.scrollTop = msgs.scrollHeight;
    });
    new MutationObserver(() => {
      const t = $('#typingBubble');
      if (t && msgs.lastElementChild !== t) t.remove();   // remove once the reply arrives
    }).observe(msgs, { childList: true });
  }
})();
