/* ===== PSP enhancements: save as js/enhancements.js, add <script src="js/enhancements.js" defer></script> to every page ===== */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const safe = (fn) => { try { return fn(); } catch (e) { return null; } };

  // Backend URL: localhost in dev, same origin in production
  const API = ['localhost', '127.0.0.1'].includes(location.hostname) ? 'http://localhost:3000' : '';

  /* ---------- Toast ---------- */
  function toast(msg, type) {
    let wrap = $('#toast-wrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.id = 'toast-wrap'; document.body.appendChild(wrap); }
    const t = document.createElement('div');
    t.className = 'toast-x ' + (type || '');
    t.textContent = msg;
    wrap.appendChild(t);
    setTimeout(() => t.remove(), 4000);
  }
  window.pspToast = toast;

  /* ---------- Theme (dark mode, persisted + respects OS) ---------- */
  const saved = safe(() => localStorage.getItem('psp-theme'));
  const prefersDark = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.setAttribute('data-theme', saved || (prefersDark ? 'dark' : 'light'));

  /* ---------- Floating buttons, progress bar ---------- */
  function injectChrome() {
    const bar = document.createElement('div'); bar.id = 'scroll-progress'; document.body.appendChild(bar);

    const top = document.createElement('button');
    top.id = 'to-top'; top.className = 'fab'; top.setAttribute('aria-label', 'Back to top');
    top.innerHTML = '<svg class="st" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>'; top.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
    document.body.appendChild(top);

    const th = document.createElement('button');
    th.id = 'theme-toggle'; th.className = 'fab'; th.setAttribute('aria-label', 'Toggle dark mode');
    const SUN = '<svg class="st" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
    const MOON = '<svg class="st" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
    const paint = () => th.innerHTML = document.documentElement.getAttribute('data-theme') === 'dark' ? SUN : MOON;
    paint();
    th.onclick = () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      safe(() => localStorage.setItem('psp-theme', next)); paint();
    };
    document.body.appendChild(th);

    const wa = document.createElement('a');
    wa.id = 'wa-fab'; wa.className = 'fab'; wa.href = 'https://api.whatsapp.com/send/?phone=919765335758';
    wa.target = '_blank'; wa.rel = 'noopener'; wa.setAttribute('aria-label', 'Chat on WhatsApp');
    wa.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.5 15.2L2 22l4.9-1.4A10 10 0 1 0 12 2zm0 18.2c-1.5 0-2.9-.4-4.2-1.2l-.3-.2-2.9.8.8-2.8-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-1.5-.7-2.4-1.3-3.4-2.9-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.7.8-1 1.6-1 2.6s.7 2 .8 2.1c.1.1 1.8 2.8 4.5 3.9 1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2-.1-.1-.2-.2-.5-.3z"/></svg>';
    document.body.appendChild(wa);

    const nav = $('.navbar-fixed-top');
    const onScroll = () => {
      const h = document.documentElement;
      const pct = (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) * 100;
      bar.style.width = pct + '%';
      top.classList.toggle('show', h.scrollTop > 400);
      if (nav) nav.classList.toggle('scrolled', h.scrollTop > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    // highlight current page in navbar
    const here = location.pathname.split('/').pop() || 'index.html';
    $$('.navbar-nav a[href]').forEach(a => { if (a.getAttribute('href') === here) a.classList.add('active'); });
  }

  /* ---------- Scroll reveal ---------- */
  function reveal() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window)) return els.forEach(e => e.classList.add('visible'));
    const io = new IntersectionObserver((entries) => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
    }), { threshold: .12 });
    els.forEach((e, i) => { e.style.transitionDelay = (i % 4) * 80 + 'ms'; io.observe(e); });
  }

  /* ---------- Animated counters ---------- */
  function counters() {
    const els = $$('[data-count]');
    if (!els.length) return;
    const run = (el) => {
      const target = +el.dataset.count, dur = 1800, start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / dur);
        el.textContent = Math.floor(target * (1 - Math.pow(1 - p, 3))).toLocaleString('en-IN') + (el.dataset.suffix || '');
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((en) => en.forEach(x => { if (x.isIntersecting) { run(x.target); io.unobserve(x.target); } }), { threshold: .5 });
    els.forEach(e => io.observe(e));
  }

  /* ---------- Typed headline ---------- */
  function typed() {
    const el = $('.typed'); if (!el) return;
    const words = (el.dataset.words || '').split('|').filter(Boolean); if (!words.length) return;
    let w = 0, c = 0, del = false;
    (function tick() {
      const word = words[w];
      el.textContent = word.slice(0, c);
      if (!del && c === word.length) { del = true; return setTimeout(tick, 1400); }
      if (del && c === 0) { del = false; w = (w + 1) % words.length; }
      c += del ? -1 : 1;
      setTimeout(tick, del ? 45 : 90);
    })();
  }

  /* ---------- Project filter ---------- */
  function filters() {
    const btns = $$('.filter-btn'); if (!btns.length) return;
    btns.forEach(b => b.addEventListener('click', () => {
      btns.forEach(x => x.classList.remove('active')); b.classList.add('active');
      const f = b.dataset.filter;
      $$('.proj').forEach(p => p.classList.toggle('hide', f !== 'all' && p.dataset.cat !== f));
    }));
  }

  /* ---------- Testimonial rotator ---------- */
  function testimonials() {
    const box = $('#quote'); if (!box) return;
    const q = [
      ['Pasaydan Seva Prakalp has been a beacon of hope for homeless orphan children.', 'Amarsinh Maske, Donor'],
      ['I have witnessed the incredible impact of Pasaydan Seva Prakalp on homeless orphan children firsthand.', 'Dada Saheb Lande, Donor'],
      ['Pasaydan Seva Prakalp is a shining example of what genuine empathy and dedication can achieve.', 'Seema Deshpande, Donor']
    ];
    let i = 0;
    const show = () => { box.style.opacity = 0; setTimeout(() => {
      box.innerHTML = '&ldquo;' + q[i][0] + '&rdquo;<small>' + q[i][1] + '</small>'; box.style.opacity = 1; i = (i + 1) % q.length; }, 300); };
    box.style.transition = 'opacity .3s'; show(); setInterval(show, 5000);
  }

  /* ---------- FAQ accordion ---------- */
  function faq() {
    $$('.faq-q').forEach(q => q.addEventListener('click', () => {
      const item = q.parentElement, open = item.classList.contains('open');
      $$('.faq-item.open').forEach(i => i.classList.remove('open'));
      if (!open) item.classList.add('open');
      q.setAttribute('aria-expanded', String(!open));
    }));
  }

  /* ---------- Donation amount selector with impact text ---------- */
  function donate() {
    const chips = $$('.chip'); if (!chips.length) return;
    const out = $('#impact-text');
    const impact = (a) => a >= 5000 ? 'Funds a month of free health camps for a village.'
      : a >= 2000 ? 'Provides school bags and uniforms for ' + Math.floor(a / 500) + ' children.'
      : a >= 500 ? 'Feeds ' + Math.floor(a / 50) + ' people for a day.' : 'Every rupee counts. Thank you!';
    chips.forEach(c => c.addEventListener('click', () => {
      chips.forEach(x => x.classList.remove('active')); c.classList.add('active');
      const a = +c.dataset.amount; if (out) out.textContent = '\u20B9' + a.toLocaleString('en-IN') + ' \u2192 ' + impact(a);
    }));
  }

  /* ---------- Form validation + submit ---------- */
  const rules = {
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Enter a valid email address',
    tel: v => /^[6-9]\d{9}$/.test(v.replace(/\D/g, '').slice(-10)) || 'Enter a valid 10-digit Indian mobile number',
    text: v => v.trim().length >= 2 || 'This field is required',
    textarea: v => v.trim().length >= 10 || 'Please write at least 10 characters'
  };
  function validateField(el) {
    const type = el.tagName === 'TEXTAREA' ? 'textarea' : (el.type in rules ? el.type : 'text');
    const res = rules[type](el.value);
    let err = el.nextElementSibling;
    if (!err || !err.classList.contains('err')) { err = document.createElement('div'); err.className = 'err'; el.after(err); }
    el.classList.toggle('invalid', res !== true); err.textContent = res === true ? '' : res;
    return res === true;
  }
  function submitForm(form, endpoint, payload) {
    const btn = $('button[type=submit]', form); btn.disabled = true; const label = btn.textContent; btn.textContent = 'Sending...';
    return fetch(API + endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(r => r.json().then(j => { if (!r.ok) throw new Error(j.message || 'Request failed'); return j; }))
      .then(j => { toast(j.message || 'Thank you! We will get back to you soon.'); form.reset(); })
      .catch(e => toast(e.message === 'Failed to fetch' ? 'Server unreachable. Please try again later.' : e.message, 'error'))
      .finally(() => { btn.disabled = false; btn.textContent = label; });
  }
  window.pspForm = function (formId, endpoint, build) {
    const form = document.getElementById(formId); if (!form) return;
    const fields = $$('input,textarea', form);
    fields.forEach(f => f.addEventListener('blur', () => validateField(f)));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const ok = fields.map(validateField).every(Boolean);
      if (!ok) return toast('Please fix the highlighted fields', 'error');
      submitForm(form, endpoint, build());
    });
  };

  /* ---------- Newsletter ---------- */
  function newsletter() {
    const f = $('#newsletter'); if (!f) return;
    f.addEventListener('submit', (e) => {
      e.preventDefault(); const i = $('input', f);
      if (rules.email(i.value) !== true) return toast('Enter a valid email', 'error');
      submitForm(f, '/api/newsletter', { email: i.value });
    });
  }

  /* ---------- Gallery: build from data, then lightbox ---------- */
  function gallery() {
    const grid = $('#gallery-grid'); if (!grid) return;
    const files = (grid.dataset.images || '').split(',').map(s => s.trim()).filter(Boolean);
    const dir = grid.dataset.dir || 'images/';
    grid.innerHTML = files.map((f, i) =>
      '<a class="g-item reveal" href="' + dir + f + '" data-i="' + i + '" aria-label="Open photo ' + (i + 1) + '">' +
      '<img src="' + dir + f + '" alt="Pasaydan Seva Prakalp photo ' + (i + 1) + '" loading="lazy">' +
      '<span class="g-zoom"><svg viewBox="0 0 24 24" class="st" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3M11 8v6M8 11h6"/></svg></span></a>').join('');
    const items = $$('.g-item', grid);
    const count = $('#g-count'); if (count) count.textContent = files.length;

    const lb = document.createElement('div');
    lb.id = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photo viewer');
    lb.innerHTML = '<button class="lb-btn lb-close" aria-label="Close">&times;</button>' +
      '<button class="lb-btn lb-prev" aria-label="Previous photo">&#8249;</button>' +
      '<figure><img alt=""><figcaption></figcaption></figure>' +
      '<button class="lb-btn lb-next" aria-label="Next photo">&#8250;</button>';
    document.body.appendChild(lb);
    const img = $('img', lb), cap = $('figcaption', lb);
    let cur = 0, lastFocus = null;

    const show = (i) => {
      cur = (i + items.length) % items.length;
      img.src = items[cur].getAttribute('href');
      img.alt = $('img', items[cur]).alt;
      cap.textContent = (cur + 1) + ' / ' + items.length;
    };
    const open = (i) => { lastFocus = document.activeElement; show(i); lb.classList.add('open'); document.body.style.overflow = 'hidden'; $('.lb-close', lb).focus(); };
    const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };

    items.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); open(i); }));
    $('.lb-close', lb).onclick = close;
    $('.lb-prev', lb).onclick = () => show(cur - 1);
    $('.lb-next', lb).onclick = () => show(cur + 1);
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(cur - 1);
      else if (e.key === 'ArrowRight') show(cur + 1);
    });
    // swipe on touch screens
    let x0 = null;
    lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
    });
  }

  /* ---------- Videos: click-to-play player + playlist (loads YouTube only on click) ---------- */
  function videos() {
    const list = $('#video-list'), stage = $('#video-stage'); if (!list || !stage) return;
    // data-videos="youtubeId:Title,youtubeId:Title"
    const vids = (list.dataset.videos || '').split(',').map(s => s.trim()).filter(Boolean).map(s => {
      const [id, ...t] = s.split(':'); return { id, title: t.join(':').trim() };
    });
    const thumb = (id) => 'https://img.youtube.com/vi/' + id + '/hqdefault.jpg';
    const title = $('#video-title'); let cur = 0;

    const play = (autoplay) => {
      stage.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + vids[cur].id + '?rel=0' + (autoplay ? '&autoplay=1' : '') +
        '" title="' + (vids[cur].title || 'Pasaydan Seva Prakalp video') + '" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
    };
    const select = (i, autoplay) => {
      cur = i; title.textContent = vids[i].title; title.hidden = !vids[i].title;
      stage.innerHTML = '<button class="v-play" aria-label="Play video"><img src="' + thumb(vids[i].id) + '" alt="">' +
        '<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span></button>';
      $('.v-play', stage).onclick = () => play(true);
      $$('.v-card', list).forEach((c, k) => c.classList.toggle('active', k === i));
      if (autoplay) play(true);
    };

    list.innerHTML = vids.map((v, i) =>
      '<button class="v-card reveal" data-i="' + i + '" aria-label="Watch video ' + (i + 1) + '"><span class="v-thumb"><img src="' + thumb(v.id) + '" alt="" loading="lazy">' +
      '<span class="v-badge"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span></span>' + (v.title ? '<span class="v-name">' + v.title + '</span>' : '') + '</button>').join('');
    $$('.v-card', list).forEach((c, i) => c.addEventListener('click', () => {
      select(i, true); stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }));
    const count = $('#v-count'); if (count) count.textContent = vids.length;
    select(0, false);
  }

  /* ---------- Cause cards: funding progress bars (data-raised / data-goal) ---------- */
  function causes() {
    const cards = $$('.cause-card'); if (!cards.length) return;
    const fmt = (n) => '\u20B9' + n.toLocaleString('en-IN');
    cards.forEach((c) => {
      const r = +c.dataset.raised, g = +c.dataset.goal, pct = g ? (r / g) * 100 : 0;
      $('.js-raised', c).textContent = fmt(r);
      $('.js-goal', c).textContent = fmt(g);
      $('.js-pct', c).textContent = pct === 0 ? '0% funded' : pct < 1 ? '<1% funded' : Math.round(pct) + '% funded';
      $('.prog-fill', c).dataset.w = r > 0 ? Math.max(pct, 1.5) : 0;
    });
    const fill = (c) => { const f = $('.prog-fill', c); f.style.width = f.dataset.w + '%'; };
    if (!('IntersectionObserver' in window)) return cards.forEach(fill);
    const io = new IntersectionObserver((en) => en.forEach(x => { if (x.isIntersecting) { fill(x.target); io.unobserve(x.target); } }), { threshold: .3 });
    cards.forEach(c => io.observe(c));
  }

  document.addEventListener('DOMContentLoaded', () => {
    injectChrome(); gallery(); videos(); causes(); reveal(); counters(); typed(); filters(); testimonials(); faq(); donate(); newsletter();
  });
})();