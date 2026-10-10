/* NovaPS — front-end only. All data lives in the browser (localStorage / sessionStorage). */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- storage ---------- */
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  };
  const draft = {
    get() { try { return JSON.parse(sessionStorage.getItem('novaps.draft')); } catch (e) { return null; } },
    set(v) { sessionStorage.setItem('novaps.draft', JSON.stringify(v)); },
    clear() { sessionStorage.removeItem('novaps.draft'); }
  };

  const UNITS = { PS4: { name: 'PS4', price: 50000 }, PS5: { name: 'PS5', price: 200000 } };
  const MAX_DAYS = 7;
  const OPEN = '10:00', CLOSE = '22:00';

  const rp = n => 'Rp ' + Number(n).toLocaleString('id-ID');
  const pad = n => String(n).padStart(4, '0');
  const fmtDate = iso => { if (!iso) return '--/--/----'; const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };
  const todayISO = () => { const t = new Date(); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- icons (heroicons / lucide / tabler look-alikes, inline) ---------- */
  const H = d => `<path stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
  const ICONS = {
    user: H('M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z'),
    clock: H('M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z'),
    check: H('M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z'),
    arrow: H('M17 8l4 4m0 0l-4 4m4-4H3'),
    photo: H('M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.41a2.25 2.25 0 013.182 0l2.909 2.91m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z'),
    map: H('M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z'),
    badge: H('M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z'),
    qr: '<rect x="3.75" y="3.75" width="6" height="6" rx="1"/><rect x="14.25" y="3.75" width="6" height="6" rx="1"/><rect x="3.75" y="14.25" width="6" height="6" rx="1"/>' + H('M14.25 14.25h2.25v2.25h-2.25zM19.5 14.25v.01M14.25 19.5h.01M17.25 19.5h3v-3'),
    gamepad: H('M6 12h4M8 10v4M15 13h.01M18 11h.01M17.32 5H6.68a4 4 0 00-3.978 3.59C2.604 9.416 2 14.456 2 16a3 3 0 003 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 019.828 16h4.344a2 2 0 011.414.586L17 18c.5.5 1 1 2 1a3 3 0 003-3c0-1.545-.604-6.584-.685-7.258A4 4 0 0017.32 5z'),
    pad3: '<circle cx="12" cy="6" r="2.2"/><circle cx="12" cy="18" r="2.2"/><circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="12" r="2.2"/>',
    bike: '<circle cx="5" cy="16" r="3"/><circle cx="19" cy="16" r="3"/>' + H('M7.5 14h5l4-4H10.5M12 14l4-4M13 6h2l1.5 3 2.5 5')
  };
  function icon(name, size, sw) {
    return `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw || 1.5}" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  }
  function mountIcons(root) {
    $$('[data-icon]', root).forEach(el => {
      el.innerHTML = icon(el.dataset.icon, el.dataset.size || 24, el.dataset.sw);
    });
  }

  /* ---------- session / data ---------- */
  const users = () => store.get('novaps.users', []);
  const orders = () => store.get('novaps.orders', []);
  const getUser = () => { const e = store.get('novaps.session', null); return e ? users().find(u => u.email === e) || null : null; };
  const login = email => store.set('novaps.session', email);
  const logout = () => { localStorage.removeItem('novaps.session'); draft.clear(); };
  const userOrders = () => { const u = getUser(); return u ? orders().filter(o => o.email === u.email) : []; };

  function requireLogin() {
    if (getUser()) return true;
    const here = location.pathname.split('/').pop() || 'index.html';
    location.replace('login.html?next=' + encodeURIComponent(here + location.search));
    return false;
  }

  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }

  /* ---------- layout: navbar + footer ---------- */
  function renderNav() {
    const host = $('#nav'); if (!host) return;
    const variant = host.dataset.variant || 'inner';
    const user = getUser();
    const hasActive = userOrders().some(o => o.status !== 'Done');
    const bookingLink = `<a href="booking.html" class="${document.body.dataset.page === 'booking' ? 'active' : ''}">Booking Status${hasActive ? '<i class="dot" title="You have an active booking"></i>' : ''}</a>`;

    let links = '', right = '';
    if (variant === 'home') {
      links = `<a href="index.html" class="active">Home</a><a href="index.html#units">Unit</a>${bookingLink}`;
      right = user
        ? `<button class="acct" id="acctBtn" aria-label="Account">${icon('user', 24)}</button><a class="btn btn-cyan" href="order.html">Order Now</a>`
        : `<a class="btn btn-outline-white" href="login.html">Login</a><a class="btn btn-cyan" href="order.html">Order Now</a>`;
    } else if (variant === 'login') {
      links = `<a href="index.html">Home</a>`;
      right = `<a class="btn btn-outline-white" href="signup.html">Sign Up</a>`;
    } else if (variant === 'signup') {
      links = `<a href="index.html">Home</a>`;
      right = `<a class="btn btn-outline-white" href="login.html">Login</a>`;
    } else {
      links = `<a href="index.html">Home</a>${bookingLink}`;
      right = `<button class="acct" id="acctBtn" aria-label="Account">${icon('user', 24)}</button>`;
    }

    host.className = 'nav';
    host.innerHTML = `<div class="nav-in">
      <a class="brand" href="index.html" aria-label="NovaPS home">
        <span class="brand-icon">${icon('gamepad', 20, 2)}</span>
        <span class="brand-name">Nova<span>PS</span></span>
      </a>
      <nav class="nav-links">${links}</nav>
      <div class="nav-right">${right}</div>
    </div>`;

    const btn = $('#acctBtn');
    if (btn) {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const old = $('.acct-menu'); if (old) { old.remove(); return; }
        const m = document.createElement('div');
        m.className = 'acct-menu';
        m.innerHTML = user
          ? `<div class="who"><b>${esc(user.name)}</b>${esc(user.email)}</div><button data-act="bookings">My bookings</button><button data-act="logout">Log out</button>`
          : `<button data-act="login">Login</button><button data-act="signup">Sign up</button>`;
        $('.nav-right').appendChild(m);
        m.addEventListener('click', ev => {
          const a = ev.target.dataset.act; if (!a) return;
          if (a === 'logout') { logout(); location.href = 'index.html'; }
          if (a === 'bookings') location.href = 'booking.html';
          if (a === 'login') location.href = 'login.html';
          if (a === 'signup') location.href = 'signup.html';
        });
      });
      document.addEventListener('click', () => { const m = $('.acct-menu'); if (m) m.remove(); });
    }
  }

  function renderFooter() {
    const host = $('#footer'); if (!host) return;
    host.className = 'footer';
    host.innerHTML = `<div class="footer-in">
      <div class="footer-cols">
        <div class="about"><h4>NovaPS</h4>PlayStation rental shop that offers PS4 and PS5 consoles and has a large selection of games you can play with friends.</div>
        <div><h4>Quick Link</h4><ul><li><a href="index.html">Home</a></li><li><a href="index.html#units">Unit</a></li><li><a href="booking.html">Booking Status</a></li></ul></div>
        <div><h4>Contact Us</h4>WA: +62 812-3347-1034<br>Time: 10:00 a.m. - 10:00 p.m.</div>
      </div>
      <div>© 2026 PS Rental. All rights reserved.</div>
    </div>`;
  }

  /* ---------- helpers for forms ---------- */
  function setErr(input, msg) {
    const f = input.closest('.field');
    let e = f && $('.err', f);
    if (f && !e) { e = document.createElement('div'); e.className = 'err'; f.appendChild(e); }
    if (e) e.textContent = msg || '';
    input.classList.toggle('invalid', !!msg);
  }
  const clearOnInput = form => form.addEventListener('input', e => { if (e.target.classList) { e.target.classList.remove('invalid'); const f = e.target.closest('.field'); const er = f && $('.err', f); if (er) er.textContent = ''; } });

  function nextParam() {
    const n = new URLSearchParams(location.search).get('next');
    return n && /^[a-z]+\.html/i.test(n) ? n : 'index.html';
  }

  /* ---------- pages ---------- */
  const pages = {};

  pages.home = function () {
    $$('[data-rent]').forEach(a => a.setAttribute('href', 'order.html?unit=' + a.dataset.rent));
    const how = $('#howBtn'); if (how) how.addEventListener('click', () => $('#how').scrollIntoView({ behavior: 'smooth' }));
  };

  pages.login = function () {
    const form = $('#loginForm'); clearOnInput(form);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const email = form.email.value.trim().toLowerCase(), pw = form.password.value;
      const msg = $('#formErr'); msg.textContent = '';
      let bad = false;
      if (!email) { setErr(form.email, 'Enter your email'); bad = true; }
      if (!pw) { setErr(form.password, 'Enter your password'); bad = true; }
      if (bad) return;
      const u = users().find(x => x.email === email && x.password === pw);
      if (!u) { msg.textContent = 'Email or password is incorrect.'; return; }
      login(u.email);
      location.href = nextParam();
    });
    const su = $('#toSignup'); if (su) su.href = 'signup.html' + location.search;
  };

  pages.signup = function () {
    const form = $('#signupForm'); clearOnInput(form);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const v = { name: form.name.value.trim(), wa: form.wa.value.trim(), email: form.email.value.trim().toLowerCase(), password: form.password.value };
      let bad = false;
      const need = (el, cond, msg) => { if (!cond) { setErr(el, msg); bad = true; } };
      need(form.name, v.name.length >= 2, 'Enter your full name');
      need(form.wa, /^\+?[0-9\s-]{8,16}$/.test(v.wa), 'Enter a valid WhatsApp number');
      need(form.email, /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email), 'Enter a valid email');
      need(form.password, /^(?=.*\d).{8,}$/.test(v.password), 'Must have 8 characters & number.');
      need(form.confirm, form.confirm.value === v.password && v.password, 'Passwords do not match');
      if (!bad && users().some(u => u.email === v.email)) { setErr(form.email, 'This email is already registered'); bad = true; }
      if (bad) return;
      const all = users(); all.push(v); store.set('novaps.users', all);
      login(v.email);
      location.href = nextParam();
    });
    const li = $('#toLogin'); if (li) li.href = 'login.html' + location.search;
  };

  pages.order = function () {
    if (!requireLogin()) return;
    const user = getUser();
    const form = $('#orderForm'); clearOnInput(form);
    const d = draft.get() || {};
    const qUnit = new URLSearchParams(location.search).get('unit');
    let unit = (qUnit && UNITS[qUnit.toUpperCase()] ? qUnit.toUpperCase() : null) || d.unit || '';
    let idPhotoName = d.idPhotoName || '';

    form.name.value = d.name || user.name;
    form.wa.value = d.wa || user.wa;
    form.email.value = d.email || user.email;
    form.address.value = d.address || '';
    form.notes.value = d.notes || '';
    form.date.min = todayISO(); form.date.value = d.date || '';
    form.time.min = OPEN; form.time.max = CLOSE; form.time.value = d.time || '';
    form.days.value = d.days || '';

    const addrWrap = $('.addr-wrap');
    const syncAddr = () => addrWrap.classList.toggle('filled', !!form.address.value || document.activeElement === form.address);
    form.address.addEventListener('input', syncAddr); form.address.addEventListener('focus', syncAddr); form.address.addEventListener('blur', syncAddr); syncAddr();

    // unit cards
    const opts = $$('.unit-opt', form);
    const selectUnit = u => { unit = u; opts.forEach(o => { o.classList.toggle('selected', o.dataset.unit === u); o.classList.remove('invalid'); o.setAttribute('aria-pressed', o.dataset.unit === u); }); updateTotal(); };
    opts.forEach(o => o.addEventListener('click', () => selectUnit(o.dataset.unit)));

    // ID photo
    const drop = $('#idDrop'), file = $('#idFile');
    const showFile = (name, url) => {
      $$('img,.fname', drop).forEach(n => n.remove());
      if (url) { const im = document.createElement('img'); im.alt = 'ID card preview'; im.src = url; drop.appendChild(im); }
      if (name) { const f = document.createElement('div'); f.className = 'fname'; f.textContent = name; drop.appendChild(f); }
      $('.ico', drop).style.display = name ? 'none' : '';
    };
    if (idPhotoName) showFile(idPhotoName, null);
    file.addEventListener('change', () => {
      const f = file.files[0]; if (!f) return;
      if (!/^image\//.test(f.type)) { toast('Please choose an image file'); file.value = ''; return; }
      if (f.size > 5 * 1024 * 1024) { toast('Image must be under 5 MB'); file.value = ''; return; }
      idPhotoName = f.name; drop.classList.remove('invalid');
      showFile(f.name, URL.createObjectURL(f));
    });

    const totalEl = $('#liveTotal');
    function updateTotal() {
      const days = parseInt(form.days.value, 10);
      totalEl.textContent = unit && days ? `Estimated total: ${rp(UNITS[unit].price * days)}` : '';
    }
    form.days.addEventListener('change', updateTotal);
    if (unit) selectUnit(unit); else updateTotal();

    $('#cancelBtn').addEventListener('click', e => { e.preventDefault(); draft.clear(); location.href = 'index.html'; });

    form.addEventListener('submit', e => {
      e.preventDefault();
      let bad = false, first = null;
      const need = (el, cond, msg) => { if (!cond) { setErr(el, msg); bad = true; first = first || el; } };
      need(form.name, form.name.value.trim().length >= 2, 'Enter your full name');
      need(form.wa, /^\+?[0-9\s-]{8,16}$/.test(form.wa.value.trim()), 'Enter a valid WhatsApp number');
      need(form.email, /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.value.trim()), 'Enter a valid email');
      if (!idPhotoName) { drop.classList.add('invalid'); bad = true; first = first || drop; }
      need(form.address, form.address.value.trim().length >= 10, 'Enter your full delivery address');
      if (!unit) { opts.forEach(o => o.classList.add('invalid')); bad = true; first = first || opts[0]; }
      need(form.date, form.date.value && form.date.value >= todayISO(), 'Choose a rental date (today or later)');
      need(form.time, form.time.value && form.time.value >= OPEN && form.time.value <= CLOSE, `Delivery time must be between ${OPEN} and ${CLOSE}`);
      need(form.days, form.days.value, 'Choose a rental duration');
      if (bad) { first.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      draft.set({
        unit, name: form.name.value.trim(), wa: form.wa.value.trim(), email: form.email.value.trim(),
        idPhotoName, address: form.address.value.trim(), date: form.date.value, time: form.time.value,
        days: parseInt(form.days.value, 10), notes: form.notes.value.trim()
      });
      location.href = 'payment.html';
    });
  };

  pages.payment = function () {
    if (!requireLogin()) return;
    const d = draft.get();
    if (!d || !UNITS[d.unit]) { location.replace('order.html'); return; }
    const total = UNITS[d.unit].price * d.days;
    $('#sumName').textContent = d.name;
    $('#sumUnit').textContent = d.unit;
    $('#sumDate').textContent = fmtDate(d.date);
    $('#sumTime').textContent = d.time;
    $('#sumDays').textContent = `${d.days} day${d.days > 1 ? 's' : ''}`;
    $('#sumAddr').textContent = d.address;
    $('#sumTotal').textContent = rp(total);
    $('#payTotal').textContent = rp(total);

    const q = $('#qrisBox'), img = $('img', q);
    const miss = () => q.classList.add('missing');
    img.addEventListener('error', miss);
    if (img.complete && img.naturalWidth === 0) miss();

    const drop = $('#proofDrop'), file = $('#proofFile'); let proof = '';
    file.addEventListener('change', () => {
      const f = file.files[0]; if (!f) return;
      if (!/^image\//.test(f.type)) { toast('Please choose an image file'); file.value = ''; return; }
      if (f.size > 5 * 1024 * 1024) { toast('Image must be under 5 MB'); file.value = ''; return; }
      proof = f.name; drop.classList.remove('invalid');
      $$('img,.fname', drop).forEach(n => n.remove());
      const im = document.createElement('img'); im.alt = 'Payment proof preview'; im.src = URL.createObjectURL(f); drop.appendChild(im);
      const fn = document.createElement('div'); fn.className = 'fname'; fn.textContent = f.name; drop.appendChild(fn);
      $('.ico', drop).style.display = 'none';
    });

    $('#backBtn').addEventListener('click', e => { e.preventDefault(); location.href = 'order.html'; });
    $('#sendBtn').addEventListener('click', e => {
      e.preventDefault();
      if (!proof) { drop.classList.add('invalid'); drop.scrollIntoView({ behavior: 'smooth', block: 'center' }); toast('Please upload your proof of payment'); return; }
      const all = orders();
      const seq = all.length + 1;
      const order = {
        seq, code: `${d.unit}-${pad(seq)}`, status: 'Pending', createdAt: Date.now(),
        unit: d.unit, price: UNITS[d.unit].price, total, name: d.name, wa: d.wa, email: getUser().email,
        address: d.address, date: d.date, time: d.time, days: d.days, notes: d.notes, proof, idPhotoName: d.idPhotoName
      };
      all.push(order); store.set('novaps.orders', all);
      sessionStorage.setItem('novaps.lastOrder', String(seq));
      draft.clear();
      location.href = 'confirmation.html';
    });
  };

  pages.confirmation = function () {
    if (!requireLogin()) return;
    const seq = parseInt(sessionStorage.getItem('novaps.lastOrder'), 10);
    const o = orders().find(x => x.seq === seq && x.email === getUser().email);
    if (!o) { location.replace('booking.html'); return; }
    $('#cId').textContent = '#PS-' + pad(o.seq);
    const st = $('#cStatus'); st.textContent = o.status; st.className = 'status-' + o.status.toLowerCase().replace('...', '');
    $('#cName').textContent = o.name;
    $('#cUnit').textContent = o.unit;
    $('#cDate').textContent = fmtDate(o.date);
    $('#cTime').textContent = o.time;
    $('#cDays').textContent = `${o.days} day${o.days > 1 ? 's' : ''}`;
    $('#cAddr').textContent = o.address;
  };

  pages.booking = function () {
    if (!requireLogin()) return;
    const list = $('#bkList'), empty = $('#bkEmpty'), demo = $('#demoNote');
    const STATUS = ['Pending', 'Shipping...', 'Done'];
    const cls = s => 'status-' + s.toLowerCase().replace('...', '');

    function render() {
      const mine = userOrders().sort((a, b) => b.createdAt - a.createdAt);
      empty.hidden = mine.length > 0; list.hidden = mine.length === 0; demo.hidden = mine.length === 0;
      list.innerHTML = mine.map(o => `
        <article class="card bk-card">
          <div class="bk-top"><span class="bk-id">#${esc(o.code)}</span><span class="${cls(o.status)}">${esc(o.status)}</span></div>
          <div class="bk-meta">${esc(o.unit)}, ${fmtDate(o.date)}, ${esc(o.time)}, ${o.days} day${o.days > 1 ? 's' : ''}</div>
          <div class="bk-meta">Total ${rp(o.total)}</div>
          <div class="bk-act">${o.status === 'Done'
            ? `<a class="btn btn-sm solid" href="order.html?unit=${esc(o.unit)}">Order Again</a>`
            : `<button class="btn btn-sm outline" data-detail="${o.seq}">Look Detail</button>`}</div>
        </article>`).join('');
    }

    list.addEventListener('click', e => {
      const b = e.target.closest('[data-detail]'); if (!b) return;
      const o = orders().find(x => x.seq === +b.dataset.detail); if (!o) return;
      const m = document.createElement('div'); m.className = 'modal-bg';
      m.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="Booking detail">
        <h3>#${esc(o.code)}</h3>
        <div class="summary">
          <div class="row"><span>Status</span><span class="${cls(o.status)}">${esc(o.status)}</span></div>
          <div class="row"><span>Customer</span><span>${esc(o.name)}</span></div>
          <div class="row"><span>WhatsApp</span><span>${esc(o.wa)}</span></div>
          <div class="row"><span>Unit</span><span>${esc(o.unit)} · ${rp(o.price)}/day</span></div>
          <div class="row"><span>Date</span><span>${fmtDate(o.date)}</span></div>
          <div class="row"><span>Delivery Time</span><span>${esc(o.time)}</span></div>
          <div class="row"><span>Duration</span><span>${o.days} day${o.days > 1 ? 's' : ''}</span></div>
          <div class="row"><span>Address</span><span>${esc(o.address)}</span></div>
          ${o.notes ? `<div class="row"><span>Notes</span><span>${esc(o.notes)}</span></div>` : ''}
          <div class="row total"><span>Total</span><span>${rp(o.total)}</span></div>
        </div>
        <div class="actions"><button class="btn btn-dark-outline" data-close>Close</button></div></div>`;
      document.body.appendChild(m);
      const close = () => m.remove();
      m.addEventListener('click', ev => { if (ev.target === m || ev.target.hasAttribute('data-close')) close(); });
      document.addEventListener('keydown', function esc_(ev) { if (ev.key === 'Escape') { close(); document.removeEventListener('keydown', esc_); } });
    });

    // Demo helper: in a real build the admin changes these after verifying payment.
    $('#advance').addEventListener('click', () => {
      const u = getUser(); const all = orders();
      all.forEach(o => { if (o.email === u.email) { const i = STATUS.indexOf(o.status); if (i < STATUS.length - 1) o.status = STATUS[i + 1]; } });
      store.set('novaps.orders', all); render(); renderNav();
    });
    render();
  };

  /* ---------- boot ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    renderNav(); renderFooter(); mountIcons(document);
    const p = document.body.dataset.page;
    if (pages[p]) pages[p]();
  });
})();
