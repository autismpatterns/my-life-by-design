/* My Life by Design — the app. Plain JS, no build step.
   Everything typed is saved in this browser under the same keys the book used. */
{
  const { CH, ONES, TERMS, BREAKS, MONTHS, DAYS } = window.MLBD;
  const $ = (s, r) => (r || document).querySelector(s);
  const main = $('#main');

  /* ── storage ── */
  const S = {
    get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } },
    set(k, v) {
      try { if (v === '' || v === null || v === undefined) localStorage.removeItem(k); else localStorage.setItem(k, v); }
      catch (e) { toast('Could not save — storage is full or switched off'); }
      flashSaved();
    },
    on(k) { return S.get(k) === '1'; }
  };
  let savedT;
  function flashSaved() {
    const el = $('#saved'); if (!el) return;
    el.classList.add('show'); clearTimeout(savedT); savedT = setTimeout(() => el.classList.remove('show'), 1200);
  }
  function toast(msg) {
    const el = $('#toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 3200);
  }

  /* ── tiny DOM helper ── */
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const [a, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (a === 'class') el.className = v;
      else if (a === 'text') el.textContent = v;
      else if (a.startsWith('on')) el.addEventListener(a.slice(2), v);
      else el.setAttribute(a, v === true ? '' : v);
    }
    for (const k of kids.flat(Infinity)) if (k !== null && k !== undefined && k !== false) el.append(k.nodeType ? k : document.createTextNode(String(k)));
    return el;
  }

  /* ── dates (local, never UTC) ── */
  const pad = n => (n < 10 ? '0' : '') + n;
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const ym = d => d.getFullYear() + '-' + pad(d.getMonth() + 1);
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1, 12); };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
  const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate(), 12); };
  const monday = d => addDays(d, -((d.getDay() + 6) % 7));
  const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const ZI = ['Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă'];
  const LUNA = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'];
  const nice = d => DOW[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()];
  function termOf(s) {
    for (const t of TERMS) if (s >= t.from && s <= t.to) return t;
    return null;
  }
  function breakOf(s) { for (const b of BREAKS) if (s >= b[0] && s <= b[1]) return b[2]; return null; }
  /* the continuous reading plan from 1 September: Gospels, then Psalms */
  function reading(d) {
    let n = Math.floor((d - new Date(2026, 8, 1, 12)) / 86400000); if (n < 0) n = 0;
    for (const [name, ch] of [['Matei', 28], ['Marcu', 16], ['Luca', 24], ['Ioan', 21]]) { if (n < ch) return name + ' ' + (n + 1); n -= ch; }
    return 'Psalmul ' + (n + 1);
  }

  /* ── fields ── */
  function autosize(t) { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; }
  let fid = 0;
  function text(key, label, ph, o) {
    o = o || {};
    const id = 'f' + (++fid);
    const ta = h('textarea', { id, rows: o.tall ? 6 : 2, placeholder: ph || '', class: o.serif ? 'serif' : null });
    ta.value = S.get(key);
    let t;
    ta.addEventListener('input', () => { autosize(ta); clearTimeout(t); t = setTimeout(() => S.set(key, ta.value), 250); });
    ta.addEventListener('blur', () => { clearTimeout(t); if (ta.value !== S.get(key)) S.set(key, ta.value); });
    requestAnimationFrame(() => autosize(ta));
    return h('div', { class: 'fld' + (o.alarm ? ' alarm' : '') }, label ? h('label', { for: id, text: label }) : null, ta);
  }
  function line(key, label, ph, o) {
    o = o || {};
    const id = 'f' + (++fid);
    const inp = h('input', { id, type: o.type || 'text', placeholder: ph || '', inputmode: o.inputmode || null, enterkeyhint: 'done' });
    inp.value = S.get(key);
    let t;
    inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => S.set(key, inp.value), 250); });
    inp.addEventListener('blur', () => { clearTimeout(t); if (inp.value !== S.get(key)) S.set(key, inp.value); });
    return h('div', { class: 'fld line' + (o.compact ? ' compact' : '') }, label ? h('label', { for: id, text: label }) : null, inp);
  }
  function box(key, label, o) {
    o = o || {};
    const cb = h('input', { type: 'checkbox', class: 'tk' + (o.sq ? ' sq' : ''), 'aria-label': label || key });
    cb.checked = S.on(key);
    cb.addEventListener('change', () => S.set(key, cb.checked ? '1' : ''));
    if (o.bare) return cb;
    return h('label', { class: 'chk' }, cb, h('span', { text: label }));
  }
  function tickRow(base, n, label, o) {
    o = o || {};
    const row = h('div', { class: 'ticks', role: 'group', 'aria-label': label || '' });
    for (let i = 1; i <= n; i++) row.append(box(base + i, (label || '') + ' ' + i, { bare: true, sq: o.sq }));
    return h('div', { class: 'fld' }, label ? h('span', { class: 'lab', text: label }) : null, row);
  }

  /* ── schema items ── */
  function item(ch, it) {
    const ns = ch.ns;
    switch (it.t) {
      case 'text': return text(ns + it.k, it.label, it.ph, it);
      case 'line': return line(ns + it.k, it.label, it.ph);
      case 'ticks': return tickRow(ns + it.base, it.n, it.label, it);
      case 'check': return box(ns + it.c, it.label);
      case 'group': return h('div', { class: 'card' + (it.alarm ? ' alarm' : '') + (it.row ? ' rowcard' : '') },
        h('div', { class: 'card-h', text: it.label }), h('div', { class: 'card-b' }, it.items.map(x => item(ch, x))));
      case 'ledger': return ledger(ch, it);
      case 'months': return monthCards(ch, it);
      case 'weeks': return h('div', { class: 'fld' }, h('span', { class: 'lab', text: it.label }),
        h('div', { class: 'weeks' }, it.names.map((nm, i) => h('div', { class: 'wk' },
          box(ns + it.base + (i + 1), nm), line(ns + it.word + (i + 1), '', it.wordPh || 'a word', { compact: true })))));
      case 'steps': {
        const rows = [];
        for (let k = 1; k <= it.n; k++) rows.push(h('div', { class: 'step' }, box(ns + it.c(k), 'Step ' + k + ' done', { bare: true }),
          line(ns + it.k(k), '', k === 1 ? it.ph : '', { compact: true })));
        return h('div', { class: 'fld' }, h('span', { class: 'lab', text: it.label || 'Steps' }), h('div', { class: 'steps' }, rows));
      }
      case 'wheel': return wheel(ch);
      case 'healthdays': return healthDays();
      case 'cycle': return cycleYear();
      case 'days31': {
        const g = h('div', { class: 'days31' });
        for (let d = 1; d <= 31; d++) g.append(h('div', { class: 'd31' }, h('span', { class: 'num', text: d }), line(ns + it.p + d, '', '', { compact: true })));
        return g;
      }
      case 'faithweeks': return faithWeeks(ch, it);
    }
    return h('div', { text: '?' });
  }

  function ledger(ch, it) {
    const kf = it.kf || ((i, c) => it.p + '.' + i + '.' + c);
    const filled = i => it.cols.some(([c]) => S.get(ch.ns + kf(i, c)));
    let shown = 1;
    for (let i = 1; i <= it.n; i++) if (filled(i)) shown = i;
    shown = Math.min(it.n, shown + (filled(shown) ? 1 : 0));
    const list = h('div', { class: 'ledger' });
    const addBtn = h('button', { class: 'ghost', type: 'button', text: '+ Add a row' });
    const draw = () => {
      list.replaceChildren();
      for (let i = 1; i <= shown; i++) list.append(h('div', { class: 'lrow' }, h('span', { class: 'lnum', text: i }),
        h('div', { class: 'lcells' }, it.cols.map(([c, lab]) => line(ch.ns + kf(i, c), lab, '', { compact: true })))));
      addBtn.hidden = shown >= it.n;
    };
    addBtn.addEventListener('click', () => { shown = Math.min(it.n, shown + 1); draw(); const ins = list.querySelectorAll('.lrow:last-child input'); if (ins[0]) ins[0].focus(); });
    draw();
    return h('div', { class: 'fld' }, it.label ? h('span', { class: 'lab', text: it.label + ' · up to ' + it.n }) : null, list, addBtn);
  }

  function monthCards(ch, it) {
    const now = ym(today());
    return h('div', { class: 'months' }, MONTHS.map(([m, name]) => {
      const d = h('details', { class: 'mcard' }, h('summary', {},
        h('span', { text: name }), h('span', { class: 'mfill', text: it.cols.filter(([c]) => S.get(ch.ns + it.p + '.' + m + '.' + c)).length ? '•' : '' })));
      if (m === now) d.open = true;
      const body = () => { if (!d._b) { d._b = 1; d.append(h('div', { class: 'card-b' }, it.cols.map(([c, lab]) =>
        lab.length > 24 || c === 'n' ? text(ch.ns + it.p + '.' + m + '.' + c, lab) : line(ch.ns + it.p + '.' + m + '.' + c, lab, '', { compact: true })))); } };
      if (d.open) body();
      d.addEventListener('toggle', () => { if (d.open) body(); });
      return d;
    }));
  }

  /* chapter 01 — the life wheel, eight areas scored 0–10 four times a year */
  function wheel(ch) {
    const AREAS = ['Faith', 'Family', 'Marriage', 'Health', 'Mind', 'Home', 'Money', 'Purpose'];
    const KEY = ch.ns + 'scores';
    const read = () => { try { return JSON.parse(S.get(KEY) || '{}'); } catch (e) { return {}; } };
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute("viewBox", "-36 -10 372 320"); svg.setAttribute('class', 'wheel'); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Life wheel');
    const pt = (i, v) => { const a = (-90 + i * 45) * Math.PI / 180, r = v / 10 * 110; return [150 + r * Math.cos(a), 150 + r * Math.sin(a)]; };
    const draw = () => {
      const s = read();
      const filled = [0, 1, 2, 3].filter(q => AREAS.some(a => +(s[a + '.' + q] || 0) > 0));
      let out = '';
      for (const r of [2.5, 5, 7.5, 10]) out += '<polygon points="' + AREAS.map((a, i) => pt(i, r).join(',')).join(' ') + '" class="ring"/>';
      AREAS.forEach((a, i) => { const [x, y] = pt(i, 10); const [lx, ly] = pt(i, 12.6);
        out += '<line x1="150" y1="150" x2="' + x + '" y2="' + y + '" class="spoke"/><text x="' + lx + '" y="' + ly + '" class="wl">' + a + '</text>'; });
      const poly = q => AREAS.map((a, i) => pt(i, Math.max(0, Math.min(10, +(s[a + '.' + q] || 0)))).join(',')).join(' ');
      if (filled.length) out += '<polygon points="' + poly(filled[0]) + '" class="wa"/>';
      if (filled.length > 1) out += '<polygon points="' + poly(filled[filled.length - 1]) + '" class="wb"/>';
      svg.innerHTML = out;
    };
    const s0 = read();
    const grid = h('div', { class: 'wgrid' }, h('span'), [0, 1, 2, 3].map(q => h('span', { class: 'lab', text: 'Q' + (q + 1) })),
      AREAS.map(a => [h('span', { class: 'warea', text: a }), [0, 1, 2, 3].map(q => {
        const inp = h('input', { type: 'number', min: 0, max: 10, inputmode: 'numeric', 'aria-label': a + ' quarter ' + (q + 1) });
        inp.value = s0[a + '.' + q] || '';
        inp.addEventListener('input', () => {
          const s = read(); const v = inp.value === '' ? '' : Math.max(0, Math.min(10, +inp.value));
          if (v === '') delete s[a + '.' + q]; else s[a + '.' + q] = v;
          S.set(KEY, JSON.stringify(s)); draw();
        });
        return inp;
      })]));
    draw();
    return h('div', { class: 'wheelwrap' }, svg, h('p', { class: 'hint', text: 'Gold is your first quarter, burgundy your latest. Score each area 0–10.' }), grid);
  }

  /* chapter 03 — the daily line, a month at a time */
  function monthPicker(cur, onPick) {
    const bar = h('div', { class: 'chips', role: 'tablist' });
    MONTHS.forEach(([m, name]) => bar.append(h('button', { type: 'button', class: 'chip' + (m === cur ? ' on' : ''), text: name,
      onclick: e => { bar.querySelectorAll('.chip').forEach(c => c.classList.remove('on')); e.currentTarget.classList.add('on'); onPick(m); } })));
    return bar;
  }
  function healthDay(d) {
    const ns = 'mlbd.ch03.', k = ns + 'd.' + ym(d) + '.' + pad(d.getDate());
    return h('div', { class: 'hday' + (ymd(d) === ymd(today()) ? ' now' : '') },
      h('div', { class: 'hd' }, h('b', { text: d.getDate() }), h('span', { text: DOW[d.getDay()].slice(0, 3) })),
      h('div', { class: 'hb' },
        h('div', { class: 'hrow' }, line(k + '.kg', 'kg', '', { compact: true, inputmode: 'decimal' }), line(k + '.sl', 'Slept', 'hrs', { compact: true, inputmode: 'decimal' }),
          h('label', { class: 'chk mini' }, box(k + '.cy', 'Cycle', { bare: true, sq: true }), h('span', { text: 'Cycle' }))),
        tickRow(k + '.e', 5, 'Energy', { sq: true }), tickRow(k + '.w', 8, 'Water'),
        line(k + '.n', '', 'Ate, felt, noticed — one line.', { compact: true })));
  }
  function healthDays() {
    const now = today(), cur = MONTHS.some(m => m[0] === ym(now)) ? ym(now) : MONTHS[0][0];
    const list = h('div', { class: 'hdays' });
    const show = m => {
      const first = parse(m + '-01'), out = [];
      for (let d = first; d.getMonth() === first.getMonth(); d = addDays(d, 1)) out.push(healthDay(d));
      list.replaceChildren(...out);
      const n = list.querySelector('.now'); if (n) setTimeout(() => n.scrollIntoView({ block: 'center' }), 50);
    };
    show(cur);
    return h('div', {}, monthPicker(cur, show), list);
  }
  function cycleYear() {
    const wrap = h('div', { class: 'cyc' });
    MONTHS.forEach(([m, name]) => {
      const first = parse(m + '-01'), row = h('div', { class: 'cycrow' }, h('span', { class: 'lab', text: name }));
      const cells = h('div', { class: 'cyccells' });
      for (let d = first; d.getMonth() === first.getMonth(); d = addDays(d, 1))
        cells.append(h('label', { class: 'cyd', title: nice(d) }, box('mlbd.ch03.cy.' + m + '.' + pad(d.getDate()), nice(d), { bare: true, sq: true }), h('span', { text: d.getDate() })));
      row.append(cells); wrap.append(row);
    });
    return wrap;
  }

  /* chapter 02 — Săptămâna în Scriptură, as many weeks as she adds */
  function faithWeeks(ch, it) {
    const ns = ch.ns, wrap = h('div', {});
    const count = () => Math.max(1, +(S.get(ns + 'weeks') || 1));
    const week = (n, open) => {
      const p = 'wk-' + n + '-';
      const d = h('details', { class: 'mcard' }, h('summary', {}, h('span', { text: 'Săptămâna ' + n }), h('span', { class: 'mfill', text: S.get(ns + p + 'dates') })));
      d.open = !!open;
      const body = () => { if (d._b) return; d._b = 1; d.append(h('div', { class: 'card-b' },
        line(ns + p + 'dates', 'Între', 'datele săptămânii'), line(ns + p + 'ref', 'Capitolul citit săptămâna asta', 'carte, capitol'),
        text(ns + p + 'stayed', 'Ce a rămas cu mine', 'Două rânduri sunt de ajuns.'),
        h('div', { class: 'fdays' }, h('span'), h('span', { class: 'lab', text: 'dim.' }), h('span', { class: 'lab', text: 'seara' }), h('span', { class: 'lab', text: 'Un rând, dacă ai unul' }),
          it.days.map((z, i) => [h('span', { class: 'fz', text: z }), box(ns + p + 'd' + i + 'm', z + ' dimineața', { bare: true }), box(ns + p + 'd' + i + 's', z + ' seara', { bare: true }),
            line(ns + p + 'd' + i, '', '', { compact: true })])),
        text(ns + p + 'asked', 'Ce mi-a cerut — un singur lucru, săptămâna asta', 'Destul de mic ca să se poată face până duminică.', { alarm: true }))); };
      if (d.open) body(); d.addEventListener('toggle', () => { if (d.open) body(); });
      return d;
    };
    const draw = () => { wrap.replaceChildren(); const n = count(); for (let i = n; i >= 1; i--) wrap.append(week(i, i === n));
      wrap.append(h('button', { class: 'ghost', type: 'button', text: '+ Adaugă săptămâna următoare', onclick: () => { S.set(ns + 'weeks', String(count() + 1)); draw(); } })); };
    draw();
    return wrap;
  }

  /* ── views ── */
  function head(title, sub, extra) {
    return h('header', { class: 'vhead' }, h('div', {}, sub ? h('p', { class: 'eyebrow', text: sub }) : null, h('h1', { text: title })), extra || null);
  }
  function card(title, body, o) {
    o = o || {};
    return h('section', { class: 'card big' + (o.alarm ? ' alarm' : '') + (o.cls ? ' ' + o.cls : ''), lang: o.lang || null },
      h('div', { class: 'card-h' }, h('span', { text: title }), o.link ? h('a', { href: o.link, text: o.linkText || 'Open →' }) : null),
      h('div', { class: 'card-b' }, body));
  }
  function onesList() {
    return h('div', { class: 'ones' }, ONES.map(([ns, k, label, id]) => {
      const v = S.get(ns + k).trim();
      const ch = CH.find(c => c.id === id), pi = ch ? ch.parts.length : 1;
      return h('a', { class: 'one' + (v ? '' : ' empty'), href: '#ch-' + id + '-' + pi },
        h('span', { class: 'lab', text: label }), h('span', { class: 'ov', text: v || 'Not written yet' }));
    }));
  }
  function dayChip(s) {
    const t = termOf(s), b = breakOf(s);
    if (t) return h('span', { class: 'pill', style: 'background:' + t.tint + ';color:' + t.ink, text: 'Term ' + t.n + ' · ' + t.name });
    if (b) return h('span', { class: 'pill', text: b });
    return null;
  }

  function viewToday() {
    const d = today(), k = ymd(d), dd = pad(d.getDate());
    const fk = 'mlbd.ch02d.' + k, hk = 'mlbd.ch03.d.' + ym(d) + '.' + dd, gi = (d.getDay() + 6) % 7;
    main.replaceChildren(
      head('Today', nice(d) + ' ' + d.getFullYear(), dayChip(k)),
      h('div', { class: 'cols' },
        h('div', { class: 'col' },
          card('What is on today', text('mlbd.cal.d.' + k, '', 'Appointments, the school run, the one thing that must happen.'), { link: '#calendar' }),
          card('Credință & Duh · azi', [
            h('p', { class: 'meta', text: ZI[d.getDay()] + ', ' + d.getDate() + ' ' + LUNA[d.getMonth()] + ' · ' + reading(d) }),
            box(fk + '.dim', 'Rugăciunea de dimineață — spusă'),
            text(fk + '.ram', 'Ce a rămas cu mine din ' + reading(d), 'Un rând e de ajuns. Nu în fiecare zi are ce.', { serif: true }),
            line(fk + '.mul', 'Mulțumesc pentru', 'un lucru'),
            box(fk + '.sea', 'Rugăciunea de seară — spusă'),
            text(fk + '.gri', 'Grijile de azi — lăsate aici', 'Scrie-le, ca să nu le mai porți până mâine.')], { lang: 'ro', link: '#ch-02-1', linkText: 'Capitolul →' }),
          card('The day box', healthDay(d), { link: '#ch-03-1', linkText: 'Health →' })),
        h('div', { class: 'col' },
          card('The hour that is mine', [h('p', { class: 'meta', text: DOW[d.getDay()] + ' — the hour that belongs to your own work.' }),
            h('div', { class: 'hrow' }, line('mlbd.ch08.w.' + gi + '.when', 'When', 'the hour', { compact: true }), box('mlbd.ch08.w.' + gi + '.k', 'Kept')),
            line('mlbd.ch08.w.' + gi + '.what', 'What', 'what you will do in it')], { link: '#ch-08-4', linkText: 'The week →' }),
          card('The one changes', onesList(), { cls: 'ones-card' }),
          card('Caught on the way past', text('mlbd.today.scratch', '', 'Anything at all. Only you read this box, and it is the same box tomorrow.', { tall: true })))));
  }

  /* the weekly sit-down: one week, start to finish */
  let weekAt = monday(today());
  function viewWeek() {
    const mon = weekAt, key = ymd(mon), W = 'mlbd.week.' + key + '.';
    const sun = addDays(mon, 6);
    const nav = h('div', { class: 'wnav' },
      h('button', { type: 'button', class: 'ghost', 'aria-label': 'Previous week', text: '←', onclick: () => { weekAt = addDays(weekAt, -7); viewWeek(); } }),
      h('button', { type: 'button', class: 'ghost', text: 'This week', onclick: () => { weekAt = monday(today()); viewWeek(); } }),
      h('button', { type: 'button', class: 'ghost', 'aria-label': 'Next week', text: '→', onclick: () => { weekAt = addDays(weekAt, 7); viewWeek(); } }));

    const last = [];
    for (let i = -7; i < 0; i++) { const d = addDays(mon, i), v = S.get('mlbd.cal.d.' + ymd(d)); if (v) last.push(h('li', {}, h('b', { text: DOW[d.getDay()].slice(0, 3) + ' ' + d.getDate() + ' ' }), v)); }

    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(mon, i), s = ymd(d);
      days.push(h('div', { class: 'wday' + (s === ymd(today()) ? ' now' : '') },
        h('div', { class: 'wdh' }, h('b', { text: DOW[d.getDay()] }), h('span', { text: d.getDate() + ' ' + MON[d.getMonth()].slice(0, 3) }), dayChip(s)),
        text('mlbd.cal.d.' + s, '', 'What is on'),
        h('div', { class: 'hrow' }, line('mlbd.ch08.w.' + i + '.when', 'My hour', '', { compact: true }), line('mlbd.ch08.w.' + i + '.what', 'For', '', { compact: true }), box('mlbd.ch08.w.' + i + '.k', 'Kept'))));
    }

    const bills = [];
    for (let i = 1; i <= 14; i++) { const w = S.get('mlbd.ch06.b.' + i + '.w'); if (w) bills.push(h('li', {}, h('b', { text: (S.get('mlbd.ch06.b.' + i + '.d') || '—') + ' ' }), w + (S.get('mlbd.ch06.b.' + i + '.a') ? ' · £' + S.get('mlbd.ch06.b.' + i + '.a') : ''))); }
    const dates = [];
    for (let i = 1; i <= 14; i++) { const w = S.get('mlbd.ch05.d.' + i + '.w'); if (w) dates.push(h('li', {}, h('b', { text: (S.get('mlbd.ch05.d.' + i + '.d') || '—') + ' ' }), w + ' — ' + (S.get('mlbd.ch05.d.' + i + '.t') || '') + (S.get('mlbd.ch05.d.' + i + '.p') ? ' · ' + S.get('mlbd.ch05.d.' + i + '.p') : ''))); }
    const m = ym(mon);

    main.replaceChildren(
      head('The weekly sit-down', mon.getDate() + ' ' + MON[mon.getMonth()] + ' – ' + sun.getDate() + ' ' + MON[sun.getMonth()] + ' ' + sun.getFullYear(), nav),
      h('p', { class: 'lede', text: 'Twenty quiet minutes. Look back, choose three, walk through the days, check money and family, then empty your head.' }),
      h('div', { class: 'cols' },
        h('div', { class: 'col' },
          card('Step 1 · Look back', [last.length ? h('ul', { class: 'mini' }, last) : h('p', { class: 'meta', text: 'Nothing written in the calendar last week.' }),
            text(W + 'well', 'What went well'), text(W + 'hard', 'What was hard')]),
          card('Step 2 · This week’s three', [line(W + 'top1', '1', 'The one that matters most'), line(W + 'top2', '2'), line(W + 'top3', '3')], { alarm: true }),
          card('Step 3 · The days', days, { cls: 'days-card' })),
        h('div', { class: 'col' },
          card('Step 4 · Money', [bills.length ? h('ul', { class: 'mini' }, bills) : h('p', { class: 'meta', text: 'Add your bills in Finances and they show here.' }),
            h('div', { class: 'hrow' }, line('mlbd.ch06.y.' + m + '.i', 'In this month (£)', '', { compact: true, inputmode: 'decimal' }),
              line('mlbd.ch06.y.' + m + '.o', 'Out (£)', '', { compact: true, inputmode: 'decimal' }), line('mlbd.ch06.y.' + m + '.s', 'Saved (£)', '', { compact: true, inputmode: 'decimal' })),
            text(W + 'money', 'Money jobs this week', 'Pay, check, cancel, move into a pot.')], { link: '#ch-06-2', linkText: 'Bills →' }),
          card('Step 5 · Family', [dates.length ? h('ul', { class: 'mini' }, dates) : h('p', { class: 'meta', text: 'Birthdays and name days from Family show here.' }),
            line('mlbd.ch05.c.ring', 'Ring this week', 'Two names. Not five.'),
            text(W + 'family', 'For the family this week', 'One-to-one time, a call, a plan for Saturday.')], { link: '#ch-05-3', linkText: 'Dates →' }),
          card('Step 6 · The one changes', onesList(), { cls: 'ones-card' }),
          card('Step 7 · Brain dump', [text(W + 'dump', '', 'Get it all out of your head. Nothing is too small, nothing is too big.', { tall: true }),
            box(W + 'done', 'Sit-down done for this week')]))));
  }

  /* the calendar: a month at a time, every day writable */
  let calAt = today(), calSel = ymd(today());
  function viewCalendar() {
    const first = new Date(calAt.getFullYear(), calAt.getMonth(), 1, 12), m = ym(first);
    const nav = h('div', { class: 'wnav' },
      h('button', { type: 'button', class: 'ghost', 'aria-label': 'Previous month', text: '←', onclick: () => { calAt = new Date(first.getFullYear(), first.getMonth() - 1, 1, 12); viewCalendar(); } }),
      h('button', { type: 'button', class: 'ghost', text: 'Today', onclick: () => { calAt = today(); calSel = ymd(today()); viewCalendar(); } }),
      h('button', { type: 'button', class: 'ghost', 'aria-label': 'Next month', text: '→', onclick: () => { calAt = new Date(first.getFullYear(), first.getMonth() + 1, 1, 12); viewCalendar(); } }));
    const grid = h('div', { class: 'cal' }, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(x => h('span', { class: 'cdow', text: x })));
    const lead = (first.getDay() + 6) % 7;
    for (let i = 0; i < lead; i++) grid.append(h('span', { class: 'cnil' }));
    const editor = h('div', {});
    const pick = s => {
      calSel = s; grid.querySelectorAll('.cday').forEach(b => b.classList.toggle('sel', b.dataset.d === s));
      const d = parse(s);
      editor.replaceChildren(card(nice(d), [dayChip(s), text('mlbd.cal.d.' + s, '', 'What is happening this day?', { tall: true })].filter(Boolean)));
      const ta = editor.querySelector('textarea');
      ta.addEventListener('input', () => { const b = grid.querySelector('[data-d="' + s + '"] .cnote'); if (b) b.textContent = ta.value.split('\n')[0]; });
    };
    for (let d = first; d.getMonth() === first.getMonth(); d = addDays(d, 1)) {
      const s = ymd(d), t = termOf(s), b = breakOf(s), note = S.get('mlbd.cal.d.' + s);
      grid.append(h('button', { type: 'button', class: 'cday' + (s === ymd(today()) ? ' now' : '') + (note ? ' has' : ''), 'data-d': s,
        style: t ? 'background:' + t.tint : (b ? 'background:var(--brk)' : null), 'aria-label': nice(d) + (note ? ': ' + note : ''), onclick: () => pick(s) },
        h('span', { class: 'cn', text: d.getDate() }), h('span', { class: 'cnote', text: note.split('\n')[0] })));
    }
    const legend = h('div', { class: 'legend' }, TERMS.filter(t => t.from.slice(0, 7) <= m && t.to.slice(0, 7) >= m).map(t =>
      h('span', { class: 'pill', style: 'background:' + t.tint + ';color:' + t.ink, text: 'Term ' + t.n + ' · ' + t.name })),
      BREAKS.filter(b => b[0].slice(0, 7) <= m && b[1].slice(0, 7) >= m).map(b => h('span', { class: 'pill brk', text: b[2] })));
    main.replaceChildren(head(MON[first.getMonth()] + ' ' + first.getFullYear(), 'The calendar', nav), legend,
      h('div', { class: 'cols cal-cols' }, h('div', { class: 'col' }, grid),
        h('div', { class: 'col' }, editor, card('What must happen this month', text('mlbd.cal.m.' + m + '.must', '', 'Three at the most. If everything is on this line, nothing is.'), { alarm: true }))));
    pick(calSel.slice(0, 7) === m ? calSel : (m === ym(today()) ? ymd(today()) : m + '-01'));
  }

  function viewBook() {
    main.replaceChildren(head('My life, by design', 'The book · September 2026 – August 2027'),
      h('div', { class: 'shelf' }, CH.map(c => h('a', { class: 'spine' + (['04', '05', '07', '10'].includes(c.id) ? ' light' : ''), href: '#ch-' + c.id, style: '--sp:' + c.spine },
        h('span', { class: 'snum', text: c.id }), h('span', { class: 'stitle', text: c.title }), h('span', { class: 'smotto', lang: c.lang || null, text: c.motto })))));
  }
  function viewChapter(id, open) {
    const ch = CH.find(c => c.id === id); if (!ch) return viewBook();
    const i = CH.indexOf(ch), prev = CH[i - 1], next = CH[i + 1];
    const parts = ch.parts.map((p, pi) => {
      const d = h('details', { class: 'part', id: 'part-' + (pi + 1) }, h('summary', {},
        h('span', { class: 'pnum', text: 'Part ' + (pi + 1) }), h('span', { class: 'ptitle', text: p.title }), p.sub ? h('span', { class: 'psub', text: p.sub }) : null));
      const body = () => { if (d._b) return; d._b = 1; d.append(h('div', { class: 'pbody' }, p.items.map(x => item(ch, x)))); };
      if (open === pi + 1) { d.open = true; body(); }
      d.addEventListener('toggle', () => { if (d.open) body(); });
      return d;
    });
    main.replaceChildren(
      head(ch.title, 'Chapter ' + ch.id + (ch.en ? ' · ' + ch.en : ''), h('a', { class: 'ghost btn', href: '#book', text: '← Library' })),
      h('p', { class: 'motto', lang: ch.lang || null, text: ch.motto }),
      h('div', { class: 'parts', lang: ch.lang || null }, parts),
      h('nav', { class: 'chnav' }, prev ? h('a', { href: '#ch-' + prev.id, text: '← ' + prev.title }) : h('span'), next ? h('a', { href: '#ch-' + next.id, text: next.title + ' →' }) : h('span')));
    if (open) setTimeout(() => { const el = $('#part-' + open); if (el) el.scrollIntoView({ block: 'start' }); }, 30);
  }

  /* backup and import */
  function allKeys() { const o = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^mlbd\./.test(k)) o[k] = localStorage.getItem(k); } } catch (e) {} return o; }
  function backupJSON() { return JSON.stringify({ app: 'my-life-by-design', saved: new Date().toISOString(), keys: allKeys() }, null, 1); }
  function nsFor(o) {
    const name = String(o.chapter || o.capitol || '');
    if (/calendar/i.test(name)) return 'mlbd.cal.';
    const m = name.match(/^(\d\d)/); if (m) return 'mlbd.ch' + m[1] + '.';
    if (/book itself/i.test(name)) return 'mlbd.book.';
    return null;
  }
  function importObj(o) {
    if (o && o.keys && typeof o.keys === 'object') { let n = 0; for (const [k, v] of Object.entries(o.keys)) if (/^mlbd\./.test(k) && typeof v === 'string') { localStorage.setItem(k, v); n++; } return n; }
    const ns = nsFor(o); if (!ns) throw new Error('not a My Life by Design file');
    let n = 0;
    for (const [k, v] of Object.entries(o.text || {})) if (typeof v === 'string') { localStorage.setItem(ns + k, v); n++; }
    for (const [k, v] of Object.entries(o.ticks || o.bife || {})) if (v) { localStorage.setItem(ns + k, '1'); n++; }
    if (o.scores && typeof o.scores === 'object') { localStorage.setItem(ns + 'scores', JSON.stringify(o.scores)); n++; }
    return n;
  }
  function viewMore() {
    const count = Object.keys(allKeys()).length;
    const file = h('input', { type: 'file', accept: '.json,application/json', multiple: true, id: 'imp', class: 'sr' });
    const report = h('p', { class: 'meta', 'aria-live': 'polite' });
    file.addEventListener('change', async () => {
      const lines = [];
      for (const f of file.files) {
        try { const n = importObj(JSON.parse(await f.text())); lines.push(f.name + ': ' + n + ' entries brought in'); }
        catch (e) { lines.push(f.name + ': skipped (' + e.message + ')'); }
      }
      report.textContent = lines.join(' · '); file.value = '';
    });
    const ta = h('textarea', { rows: 3, readonly: true, class: 'mono', 'aria-label': 'Backup text' });
    main.replaceChildren(head('Keep it safe', 'Backup & settings'),
      h('div', { class: 'cols' },
        h('div', { class: 'col' },
          card('Where your words live', [h('p', { text: 'Everything you type is saved on this device, in this browser, as you type. There is no account and nothing is sent anywhere. Your phone and your iPad each keep their own copy.' }),
            h('p', { class: 'meta', text: count + ' entries saved on this device.' })]),
          card('Save a backup', [h('p', { text: 'Do this every Sunday after the sit-down. The file holds every chapter, the calendar and every week.' }),
            h('button', { type: 'button', class: 'primary', text: 'Download backup', onclick: () => {
              const a = h('a', { href: URL.createObjectURL(new Blob([backupJSON()], { type: 'application/json' })), download: 'my-life-by-design-' + ymd(today()) + '.json' });
              document.body.append(a); a.click(); a.remove(); S.set('mlbd.app.backup', ymd(today())); toast('Backup saved to your downloads'); } }),
            h('button', { type: 'button', class: 'ghost', text: 'Copy backup as text', onclick: async () => {
              ta.value = backupJSON(); ta.hidden = false; ta.select();
              try { await navigator.clipboard.writeText(ta.value); toast('Copied — paste it into a note or an email to yourself'); } catch (e) { toast('Select the text below and copy it'); } } }),
            ta, h('p', { class: 'meta', text: S.get('mlbd.app.backup') ? 'Last backup: ' + S.get('mlbd.app.backup') : 'No backup yet.' })])),
        h('div', { class: 'col' },
          card('Bring your words in', [h('p', { text: 'Choose a backup from this app, or the files the Claude Design chapters made with “Save a copy”. You can pick several at once. Anything already here with the same name is replaced.' }),
            h('label', { for: 'imp', class: 'primary btn', text: 'Choose files to import' }), file, report]),
          card('Put it on your home screen', [h('p', { text: 'iPhone or iPad: open the link in Safari, tap Share, then “Add to Home Screen”. It opens like an app and works without internet.' }),
            h('p', { text: 'Android: open it in Chrome, tap ⋮, then “Add to Home screen”.' })]))));
    ta.hidden = true;
  }

  /* ── router ── */
  const TABS = ['today', 'week', 'calendar', 'book', 'more'];
  function route() {
    const hsh = (location.hash || '#today').slice(1);
    const m = hsh.match(/^ch-(\d\d)(?:-(\d+))?$/);
    const tab = m ? 'book' : (TABS.includes(hsh) ? hsh : 'today');
    document.querySelectorAll('.tabs a').forEach(a => a.setAttribute('aria-current', a.dataset.tab === tab ? 'page' : 'false'));
    if (m) viewChapter(m[1], m[2] ? +m[2] : 0);
    else ({ today: viewToday, week: viewWeek, calendar: viewCalendar, book: viewBook, more: viewMore })[tab]();
    if (!m || !m[2]) window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();

  /* a gentle nudge if the last backup is more than a week old */
  const lb = S.get('mlbd.app.backup');
  if (Object.keys(allKeys()).length > 5 && (!lb || (today() - parse(lb)) / 86400000 > 7)) setTimeout(() => toast('It has been a while — save a backup in Keep it safe'), 1500);

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
