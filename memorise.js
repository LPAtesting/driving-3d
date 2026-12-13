// Stage 3 Step Memory Trainer. Data: memorise-data.js (window.MEMO_DATA, generated from the 3D app by mem-build.js).
// Progress is kept in localStorage on this device only.
(function () {
  'use strict';
  const DATA = window.MEMO_DATA;
  const app = document.getElementById('mm-app');
  if (!DATA || !Array.isArray(DATA.scenarios) || !DATA.scenarios.length) {
    app.innerHTML = '<div class="card" style="padding:20px">The step data (memorise-data.js) did not load. Reload the page.</div>';
    return;
  }
  const SC = DATA.scenarios;
  // The app's step text still carries map coordinates for some spots ("STOP LINE Z=83.2", "(X=37.6, p.161)"): useful in
  // the 3D scene, noise to memorise. Shown here without them; the data file keeps the app's text as it is.
  const COORD = '\\b[XZ]\\s*=\\s*-?\\d+(?:\\.\\d+)?(?:\\s*[–/-]\\s*-?\\d+(?:\\.\\d+)?)?';
  const RX = [
    [new RegExp('\\s*\\(\\s*' + COORD + '\\s*\\)', 'g'), ''],                                   // "(Z=42.3)"
    [new RegExp('\\(\\s*' + COORD + '\\s*[,;—]\\s*', 'g'), '('],                                   // "(X=39.6, p.167)" -> "(p.167)"
    [new RegExp('(\\d\\s*m\\s+)(behind|before)\\s+' + COORD, 'gi'), (m, a, b) => a + b + (b === b.toUpperCase() ? ' THE LINE' : ' the line')],
    [new RegExp('\\b(into|in|to)\\s+' + COORD, 'gi'), (m, a) => a + (a === a.toUpperCase() ? ' THE LANE' : ' the lane')], // lane centre lines
    [new RegExp('\\s+\\b(?:behind|before|past|beyond|at|on|of)\\s+' + COORD, 'gi'), ''],          // "stop behind Z=83.2!" -> "stop!"
    [new RegExp('\\s*' + COORD, 'g'), ''],                                                     // "Stop Line Z=83.2" -> "Stop Line"
    [/\(\s*\)/g, ''], [/[,;]\s*(?=[.!)])/g, ''], [/\s+([,.;!?)])/g, '$1'], [/\(\s+/g, '('], [/\s{2,}/g, ' ']
  ];
  const tx = (v) => { if (v == null || v === '') return v; let t = String(v); if (!/[XZ]\s*=\s*-?\d/.test(t)) return t; RX.forEach(([re, to]) => { t = t.replace(re, to); }); return t.trim(); };
  SC.forEach((sc) => {
    sc.title = tx(sc.title); sc.subtitle = tx(sc.subtitle); sc.short = tx(sc.short);
    sc.steps.forEach((st) => {
      ['title', 'desc', 'mark', 'mirrorNote', 'action'].forEach((k) => { st[k] = tx(st[k]); });
      if (st.sight && st.sight.label) st.sight.label = tx(st.sight.label);
    });
  });
  const byId = {};
  SC.forEach((s) => { byId[s.id] = s; });
  const TOTAL_STEPS = SC.reduce((a, s) => a + s.total, 0);
  const PHASE_COLORS = [
    ['#1d4ed8', '#eff6ff'], ['#b45309', '#fef7e6'], ['#0f766e', '#ecfdf8'],
    ['#be123c', '#fff1f3'], ['#6d28d9', '#f5f3ff'], ['#475569', '#f1f5f9']
  ];
  const SIG_TEXT = { '1': 'Left', '-1': 'Right', '0': 'Off' };
  const TILT_TEXT = { L: 'Left mirror down', R: 'Right mirror down', LR: 'Both mirrors down' };

  // ------------------------------------------------------------------ helpers
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rnd = (n) => Math.floor(Math.random() * n);
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  function phaseOf(sc, n) { const k = sc.phases.findIndex((p) => n >= p.from && n <= p.to); return k < 0 ? 0 : k; }
  function phaseVars(k) { const c = PHASE_COLORS[k % PHASE_COLORS.length]; return `--pc:${c[0]};--pb:${c[1]}`; }
  function stepLine(st, cls) {
    return `<span class="lbl">${esc(st.label)}</span><span class="ttl">${esc(st.title)}</span>`.replace('class="lbl"', `class="lbl${cls ? ' ' + cls : ''}"`);
  }
  function phaseSum(sc) { return sc.phases.map((p) => p.to - p.from + 1).join(' + ') + ' = ' + sc.total; }
  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
    setTimeout(() => t.remove(), 1800);
  }

  // ------------------------------------------------------------------ progress (spaced repetition)
  const KEY = 'bbdc-s3-memo-v1';
  const DAY = 86400000;
  const INTERVAL_DAYS = [0, 1, 2, 4, 8, 16]; // per box
  let store = (function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 1 && s.sc) return s; } catch (e) { /* private mode */ }
    return { v: 1, sc: {}, prefs: {} };
  })();
  store.prefs = store.prefs || {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* ignore */ } }
  function scStore(id) { return store.sc[id] || (store.sc[id] = { steps: {}, count: null, seen: [], last: 1 }); }
  function getItem(id, key) { const s = store.sc[id]; if (!s) return null; return key === 'count' ? s.count : s.steps[key] || null; }
  function record(id, key, ok) {
    const s = scStore(id);
    let it = key === 'count' ? s.count : s.steps[key];
    if (!it) { it = { b: 0, d: 0, r: 0, w: 0 }; if (key === 'count') s.count = it; else s.steps[key] = it; }
    if (ok) { it.b = Math.min(5, it.b + 1); it.r++; } else { it.b = 0; it.w++; }
    it.t = Date.now();
    it.d = it.t + INTERVAL_DAYS[it.b] * DAY;
    save();
    // keep the drill's status pill in the header up to date
    const pill = document.querySelector('.sc-head .pill');
    if (pill && byId[id] && document.querySelector('.sc-head h2') && location.hash.indexOf('#/s/' + id + '/') === 0) {
      const st = stats(byId[id]);
      pill.className = 'pill ' + st.status;
      pill.textContent = `${STATUS_TEXT[st.status]} · ${Math.round(st.mastery * 100)}%`;
    }
  }
  function stats(sc) {
    const now = Date.now();
    const items = sc.steps.map((st) => getItem(sc.id, st.n)).concat([getItem(sc.id, 'count')]);
    const tested = items.filter(Boolean);
    const due = tested.filter((it) => it.d <= now).length;
    const mastery = items.reduce((a, it) => a + (it ? it.b : 0), 0) / (items.length * 5);
    let status = 'new';
    if (tested.length) status = due ? 'due' : (tested.length === items.length && mastery >= 0.6 ? 'strong' : 'learning');
    return { tested: tested.length, items: items.length, due, mastery, status };
  }
  const STATUS_TEXT = { new: 'New', due: 'Due', learning: 'Learning', strong: 'Strong' };
  // weight for picking what to ask: due and weak items first, new ones next, known ones rarely
  function weight(id, key) {
    const it = getItem(id, key);
    if (!it) return 2.2;
    const due = it.d <= Date.now();
    return (due ? 4 : 0.5) * (1 + (5 - it.b) * 0.45);
  }
  function weightedPick(list, wfn, k) {
    const pool = list.map((x) => ({ x, w: Math.max(0.01, wfn(x)) }));
    const out = [];
    while (out.length < k && pool.length) {
      const tot = pool.reduce((a, p) => a + p.w, 0);
      let r = Math.random() * tot, i = 0;
      for (; i < pool.length - 1; i++) { r -= pool[i].w; if (r <= 0) break; }
      out.push(pool[i].x); pool.splice(i, 1);
    }
    return out;
  }

  // ------------------------------------------------------------------ view plumbing
  let current = { onKey: null, cleanup: null };
  function setView(v) {
    if (current.cleanup) { try { current.cleanup(); } catch (e) { /* ignore */ } }
    current = Object.assign({ onKey: null, cleanup: null }, v || {});
  }
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  function route() {
    const h = location.hash.replace(/^#\/?/, '');
    const parts = h.split('/').map((x) => { try { return decodeURIComponent(x); } catch (e) { return x; } });
    closeOverlays();
    if (parts[0] === 's' && byId[parts[1]]) return showScenario(byId[parts[1]], parts[2] || 'overview', parts[3]);
    if (parts[0] === 'mix') return showMix(parts[1] || store.prefs.mixScope || 'all');
    return showHome();
  }

  // ------------------------------------------------------------------ overlays
  const zoom = $('#mm-zoom'), zoomImg = $('#mm-zoom-img'), help = $('#mm-help');
  function openZoom(src, alt) { zoomImg.src = src; zoomImg.alt = alt || ''; zoom.classList.remove('hidden'); $('#mm-zoom-close').focus(); }
  function closeOverlays() { zoom.classList.add('hidden'); help.classList.add('hidden'); }
  zoom.addEventListener('click', closeOverlays);
  $('#mm-help-btn').addEventListener('click', () => { help.classList.remove('hidden'); $('#mm-help-close').focus(); });
  $('#mm-help-close').addEventListener('click', closeOverlays);
  help.addEventListener('click', (e) => { if (e.target === help) closeOverlays(); });
  document.addEventListener('click', (e) => {
    const img = e.target.closest && e.target.closest('img[data-zoom]');
    if (img) openZoom(img.currentSrc || img.src, img.alt);
  });
  // pictures that are not built yet: show a plain note instead of a broken image
  document.addEventListener('error', (e) => {
    const t = e.target;
    if (t && t.tagName === 'IMG' && t.dataset && t.dataset.zoom !== undefined && !t.dataset.failed) {
      t.dataset.failed = '1';
      const d = document.createElement('div');
      d.className = 'img-missing';
      d.textContent = navigator.onLine === false ? 'Picture not saved for offline use yet. Open it once while online.' : 'Picture not available.';
      t.replaceWith(d);
    }
  }, true);

  function picture(src, alt, w, h, eager) {
    return `<img src="${esc(src)}" alt="${esc(alt)}" width="${w}" height="${h}" ${eager ? '' : 'loading="lazy"'} decoding="async" data-zoom>`;
  }

  // ------------------------------------------------------------------ keyboard + swipe
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!zoom.classList.contains('hidden') || !help.classList.contains('hidden')) {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); closeOverlays(); }
      return;
    }
    if (current.onKey && current.onKey(e) === true) { e.preventDefault(); return; }
    if (e.key === '?') { e.preventDefault(); help.classList.remove('hidden'); return; }
    if (e.key === 'Escape') {
      const m = location.hash.match(/^#\/s\/([^/]+)\/(\w+)/);
      e.preventDefault();
      if (m && m[2] !== 'overview') go('#/s/' + m[1] + '/overview'); else go('#/');
      return;
    }
    const m = location.hash.match(/^#\/s\/([^/]+)/);
    if (m) {
      const map = { v: 'overview', l: 'learn', c: 'count', n: 'next', o: 'order', r: 'recall', m: 'missing' };
      const mode = map[e.key.toLowerCase()];
      if (mode) { e.preventDefault(); go('#/s/' + m[1] + '/' + mode); }
    }
  });
  function onSwipe(el, left, right) {
    let x0 = null, y0 = null, t0 = 0;
    el.addEventListener('touchstart', (e) => { if (e.touches.length !== 1) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); }, { passive: true });
    el.addEventListener('touchend', (e) => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Date.now() - t0 > 800 || Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
      if (dx < 0) left(); else right();
    }, { passive: true });
  }

  // ------------------------------------------------------------------ HOME
  function scCard(sc) {
    const st = stats(sc);
    return `<a class="sc-card ${sc.kind}" href="#/s/${encodeURIComponent(sc.id)}/overview">
      <div class="sc-code">${esc(sc.code)}</div>
      <div class="sc-count"><b>${sc.total}</b><span>steps</span></div>
      <div class="sc-title">${esc(sc.short)}</div>
      <div class="sc-foot"><span class="pill ${st.status}">${STATUS_TEXT[st.status]}</span><div class="bar" aria-hidden="true"><span style="width:${Math.round(st.mastery * 100)}%"></span></div><span class="pct">${Math.round(st.mastery * 100)}%</span></div>
    </a>`;
  }
  function showHome() {
    setView({});
    document.title = 'Stage 3 Step Memory Trainer · BBDC Class 3A';
    const courses = SC.filter((s) => s.kind === 'course'), spots = SC.filter((s) => s.kind !== 'course');
    const allStats = SC.map((s) => [s, stats(s)]);
    const due = allStats.filter(([, st]) => st.status === 'due');
    const strong = allStats.filter(([, st]) => st.status === 'strong').length;
    const started = allStats.filter(([, st]) => st.tested > 0).length;
    const scope = store.prefs.mixScope || 'all';
    app.innerHTML = `
      <section class="card hero">
        <div>
          <h2>Know every step, in order</h2>
          <p>All ${SC.length} Stage 3 drills from the 3D app: ${courses.length} manoeuvre courses and ${spots.length} circuit spots. Learn each one with its top view and driver view, then test yourself on the number of steps and what comes next.</p>
          <div class="hero-stats">
            <div class="hero-stat"><b>${TOTAL_STEPS}</b><span>steps in all</span></div>
            <div class="hero-stat"><b>${started}</b><span>of ${SC.length} drills started</span></div>
            <div class="hero-stat"><b>${strong}</b><span>strong</span></div>
            <div class="hero-stat"><b>${due.length}</b><span>due now</span></div>
          </div>
        </div>
        <div class="hero-actions">
          <button class="btn primary big" data-go="#/mix/${scope}">Test me on everything</button>
          <div class="seg" role="group" aria-label="What to include">
            <button data-scope="all" class="${scope === 'all' ? 'on' : ''}">All ${SC.length}</button>
            <button data-scope="course" class="${scope === 'course' ? 'on' : ''}">Courses</button>
            <button data-scope="spot" class="${scope === 'spot' ? 'on' : ''}">Spots</button>
          </div>
        </div>
        ${due.length ? `<div class="due-row"><span class="muted" style="align-self:center;font-size:15px;font-weight:700">Due for review:</span>${due.map(([s]) => `<button class="due-chip" data-go="#/s/${encodeURIComponent(s.id)}/next">${esc(s.code)} ${esc(s.short)}</button>`).join('')}</div>` : ''}
      </section>
      <div class="section-h"><h2>Manoeuvre courses</h2><span class="muted">${courses.length} drills · ${courses.reduce((a, s) => a + s.total, 0)} steps</span></div>
      <div class="grid">${courses.map(scCard).join('')}</div>
      <div class="section-h"><h2>Circuit spots</h2><span class="muted">${spots.length} drills · ${spots.reduce((a, s) => a + s.total, 0)} steps</span></div>
      <div class="grid">${spots.map(scCard).join('')}</div>
      ${offlineCard()}
      <p class="muted" style="font-size:15px;margin-top:26px">Steps, words and pictures come from the 3D app (built ${esc((DATA.built || '').slice(0, 10))}). The short memory labels and phase names are study aids written for this page; the full step title under each label is the app's own wording. Progress is saved on this device only.</p>`;
    $$('[data-go]', app).forEach((b) => b.addEventListener('click', () => go(b.dataset.go)));
    const sv = $('#save-offline', app);
    if (sv) sv.addEventListener('click', () => saveAllPictures(sv));
    $$('[data-scope]', app).forEach((b) => b.addEventListener('click', () => {
      store.prefs.mixScope = b.dataset.scope; save();
      $$('[data-scope]', app).forEach((x) => x.classList.toggle('on', x === b));
      $('[data-go^="#/mix"]', app).dataset.go = '#/mix/' + b.dataset.scope;
    }));
    window.scrollTo(0, 0);
  }

  // ------------------------------------------------------------------ OFFLINE
  // memorise-sw.js (scope: this page and its files only) serves the last copy when there is no signal. The page itself,
  // the steps and every quiz are kept after the first visit; pictures once seen, or all at once with this button.
  const OFFLINE_CACHE = 'bbdc-memorise-v1'; // same name as in memorise-sw.js
  const canSave = !!(window.isSecureContext && 'serviceWorker' in navigator && window.caches);
  function offlineCard() {
    if (!canSave) return '';
    const mb = DATA.imgBytes ? ` (about ${Math.max(1, Math.round(DATA.imgBytes / 1048576))} MB)` : '';
    return `<div class="card offline-card"><p><b>No signal at the centre?</b> After your first visit, this page with all its steps and quizzes works offline. Pictures are kept once you have opened them, or you can save them all now.</p><button class="btn" id="save-offline" type="button">Save all pictures${mb}</button></div>`;
  }
  async function saveAllPictures(btn) {
    const urls = [];
    SC.forEach((sc) => { urls.push(sc.map); sc.steps.forEach((st) => { urls.push(st.img.top, st.img.pov); st.img.mirrors.forEach((m) => urls.push(m.src)); }); });
    btn.disabled = true;
    let done = 0, bad = 0;
    const cache = await caches.open(OFFLINE_CACHE);
    const key = (u) => { const a = new URL(u, location.href); return a.origin + a.pathname; };
    let i = 0;
    const worker = async () => {
      while (i < urls.length) {
        const u = urls[i++];
        try { const r = await fetch(u); if (!r.ok) throw new Error(r.status); await cache.put(key(u), r); } catch (e) { bad++; }
        done++;
        if (done % 10 === 0 || done === urls.length) btn.textContent = `Saving pictures… ${done} / ${urls.length}`;
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
    btn.textContent = bad ? `Saved ${urls.length - bad} pictures · ${bad} failed (no signal?) · tap to retry` : `All ${urls.length} pictures saved for offline use ✓`;
    btn.disabled = !bad;
  }
  if (canSave) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('./memorise-sw.js', { scope: './memorise' }).catch(() => { /* offline extras only */ }); });
  }

  // ------------------------------------------------------------------ SCENARIO SHELL
  const MODES = [
    ['overview', 'Overview', 'V'], ['learn', 'Learn', 'L'], ['count', 'Count', 'C'], ['next', 'What’s next', 'N'],
    ['order', 'Order it', 'O'], ['recall', 'Recall', 'R'], ['missing', 'Missing step', 'M']
  ];
  function showScenario(sc, mode, arg) {
    if (!MODES.some((m) => m[0] === mode)) mode = 'overview';
    const st = stats(sc);
    document.title = `${sc.code} ${sc.short} · Step Memory Trainer`;
    app.innerHTML = `
      <div class="sc-head ${sc.kind}">
        <a class="btn ghost back" href="#/" style="min-height:42px" aria-label="All drills">← <span class="wide">All drills</span></a>
        <h2><small>${esc(sc.code)} · ${sc.kind === 'course' ? 'Manoeuvre course' : 'Circuit spot'}</small><span class="t-long">${esc(sc.title)}</span><span class="t-short">${esc(sc.short)}</span></h2>
        <span class="total-pill" title="Total number of steps"><b>${sc.total}</b><span>steps</span></span>
        <span class="pill ${st.status}">${STATUS_TEXT[st.status]} · ${Math.round(st.mastery * 100)}%</span>
      </div>
      <nav class="tabs" aria-label="Modes">${MODES.map(([m, label, k]) => `<a class="tab ${m === mode ? 'on' : ''}" href="#/s/${encodeURIComponent(sc.id)}/${m}" ${m === mode ? 'aria-current="page"' : ''}>${label} <span class="kbd">${k}</span></a>`).join('')}</nav>
      <div id="mode"></div>`;
    const box = $('#mode', app);
    const fn = { overview: modeOverview, learn: modeLearn, count: modeCount, next: modeNext, order: modeOrder, recall: modeRecall, missing: modeMissing }[mode];
    fn(sc, box, arg);
    const onTab = $('.tab.on', app);
    if (onTab && onTab.scrollIntoView) onTab.scrollIntoView({ block: 'nearest', inline: 'center' });
    if (mode !== 'learn') window.scrollTo(0, 0);
  }

  // ------------------------------------------------------------------ OVERVIEW (the chain)
  function modeOverview(sc, box) {
    setView({});
    box.innerHTML = `
      <div class="ov">
        <div>
          <div class="card ov-total">
            <div class="num">${sc.total}<small>steps</small></div>
            <div class="sum">${sc.phases.length} phase${sc.phases.length > 1 ? 's' : ''}: ${sc.phases.map((p) => esc(p.name)).join(' · ')}<span class="eq">${esc(phaseSum(sc))}</span></div>
          </div>
          ${sc.mnemonic ? `<p class="mnemonic">${esc(sc.mnemonic)}</p>` : ''}
          ${sc.phases.map((p, k) => `
            <section class="phase" style="${phaseVars(k)}">
              <div class="phase-h">${esc(p.name)} <span>${p.to - p.from + 1} step${p.to > p.from ? 's' : ''} · ${p.from}${p.to > p.from ? '–' + p.to : ''}</span></div>
              ${sc.steps.slice(p.from - 1, p.to).map((st) => `
                <button class="chain-row" data-n="${st.n}" title="Learn step ${st.n}">
                  <span class="num-badge">${st.n}</span>
                  <span><span class="lbl">${esc(st.label)}</span><span class="ttl" style="display:block">${esc(st.title)}</span></span>
                </button>`).join('')}
            </section>`).join('')}
          <div class="q-actions" style="justify-content:flex-start">
            <a class="btn primary" href="#/s/${encodeURIComponent(sc.id)}/learn/1">Learn step by step →</a>
            <a class="btn" href="#/s/${encodeURIComponent(sc.id)}/count">Quiz: how many?</a>
            <a class="btn" href="#/s/${encodeURIComponent(sc.id)}/order">Order it</a>
          </div>
        </div>
        <figure class="card ov-map" style="margin:0">
          ${picture(sc.map, `Top view of the whole ${sc.short} drive with step numbers`, 900, 640, true)}
          <figcaption>The whole drive from above, with the step numbers where each step starts. The car is at step 1, pointing up.
            <span class="legend"><span><i style="background:#f59e0b"></i>forwards</span><span><i style="background:#38bdf8"></i>reverse</span><span><i style="background:#0e7490;height:14px;width:14px;border-radius:50%"></i>step in R</span><span><i style="background:#047857;height:14px;width:14px;border-radius:50%"></i>last step</span></span>
          </figcaption>
        </figure>
      </div>`;
    $$('.chain-row', box).forEach((b) => b.addEventListener('click', () => go(`#/s/${encodeURIComponent(sc.id)}/learn/${b.dataset.n}`)));
  }

  // ------------------------------------------------------------------ LEARN
  function modeLearn(sc, box, arg) {
    const s = scStore(sc.id);
    let n = parseInt(arg, 10);
    if (!(n >= 1 && n <= sc.total)) n = (s.last >= 1 && s.last <= sc.total) ? s.last : 1;
    const wide = window.matchMedia('(min-width: 1001px)');
    const navBar = document.createElement('div');
    navBar.className = 'bottom-nav';
    document.body.appendChild(navBar);

    function views(st) {
      const v = [['top', 'Top view', st.img.top, 520, 520], ['pov', 'Driver view', st.img.pov, 800, 500]];
      st.img.mirrors.forEach((m) => v.push(['mirror_' + m.side, (m.side === 'left' ? 'Left mirror' : 'Right mirror') + (m.tilted ? ' (tilted down)' : ''), m.src, 600, 330]));
      return v;
    }
    function render() {
      const st = sc.steps[n - 1];
      const k = phaseOf(sc, n), p = sc.phases[k];
      s.last = n;
      if (s.seen.indexOf(n) < 0) s.seen.push(n);
      save();
      const vs = views(st);
      let pref = store.prefs.view || 'top';
      if (pref === 'mirror') pref = vs[2] ? vs[2][0] : 'top';
      if (!vs.some((v) => v[0] === pref)) pref = 'top';
      const next = sc.steps[n];
      const cues = [
        st.mark ? `<div class="cue mark"><b>MARK</b><span>${esc(st.mark)}</span></div>` : '',
        st.mirrorNote ? `<div class="cue mirror"><b>MIRROR</b><span>${esc(st.mirrorNote)}</span></div>` : '',
        st.action ? `<div class="cue action"><b>DO NOW</b><span>${esc(st.action)}</span></div>` : '',
        (!st.mark && st.sight && st.sight.label) ? `<div class="cue sight"><b>LOOK FOR</b><span>${esc(st.sight.label)}</span></div>` : ''
      ].join('');
      // gear / signal / handbrake / mirrors = the car once this step is done (worked out from the step's own words at
      // build time); "Look" = where the eyes go during the step
      const prevSt = n > 1 ? sc.steps[n - 2] : sc.start;
      const changed = (k) => (prevSt && prevSt[k] !== st[k] ? 'new" title="Changed by this step' : '');
      const chips = [
        `<span class="chips-h">After this step</span>`,
        `<span class="chip gear-${esc(st.gear)} ${changed('gear')}">Gear <b>${esc(st.gear)}</b></span>`,
        `<span class="chip ${st.sig ? 'sig' : ''} ${changed('sig')}">Signal <b>${SIG_TEXT[String(st.sig)] || 'Off'}</b></span>`,
        `<span class="chip ${changed('hb')}">Handbrake <b>${st.hb ? 'up' : 'down'}</b></span>`,
        st.mirrorTilt ? `<span class="chip">Mirrors <b>${esc(TILT_TEXT[st.mirrorTilt] || st.mirrorTilt)}</b></span>` : '',
        `<span class="chips-h">During the step</span>`,
        `<span class="chip">Look <b>${esc(st.focusText)}</b></span>`
      ].join('');
      const hide = !!store.prefs.hideWords;
      box.innerHTML = `
        <div class="dots" role="list" aria-label="Steps">${sc.steps.map((x) => `<button role="listitem" class="dot ${x.n === n ? 'on' : ''} ${s.seen.indexOf(x.n) >= 0 ? 'seen' : ''}" style="${phaseVars(phaseOf(sc, x.n))}" data-n="${x.n}" aria-label="Step ${x.n}: ${esc(x.label)}" ${x.n === n ? 'aria-current="step"' : ''}>${x.n}</button>`).join('')}</div>
        <div class="learn ${hide ? 'hidewords' : ''}" id="learnbox" style="${phaseVars(k)}">
          <article class="card step-card step-head" id="stepcard">
            <div class="step-kicker"><span class="of">Step ${n} of ${sc.total}</span><span class="phase-chip">${esc(p.name)} · ${p.from}${p.to > p.from ? '–' + p.to : ''}</span></div>
            <h3 class="step-label">${esc(st.label)}</h3>
            <div class="step-title">${esc(st.title)}</div>
            <span class="reveal-tip">Words hidden. Say the step out loud, then tap here to check.</span>
          </article>
          <div class="card step-card step-details" id="stepdetails">
            ${cues}
            ${st.desc ? `<p class="step-desc">${esc(st.desc)}</p>` : ''}
            <div class="chips" aria-label="The car after this step, and where to look">${chips}</div>
            <div class="next-hint">${next ? `Next → <b>${next.n}. ${esc(next.label)}</b>` : `<b>Last step.</b> ${esc(sc.short)} has <b>${sc.total} steps</b> (${esc(phaseSum(sc))}).`}</div>
            <div class="toggles">
              <button class="tgl ${hide ? 'on' : ''}" id="tgl-hide" title="H">${hide ? 'Words hidden' : 'Hide words'} <span class="kbd">H</span></button>
            </div>
          </div>
          <section class="card views ${wide.matches ? 'all' : ''}" aria-label="Pictures">
            <div class="view-tabs" role="tablist">${vs.map((v) => `<button class="view-tab ${v[0] === pref ? 'on' : ''}" role="tab" data-v="${v[0]}" aria-selected="${v[0] === pref}">${esc(v[1])}</button>`).join('')}</div>
            <div class="view-grid">${vs.map((v) => `<div class="view-pane ${v[0] === pref ? 'on' : ''} ${v[0]}" data-v="${v[0]}">${picture(v[2], `${v[1]} at step ${n} of ${sc.short}`, v[3], v[4], v[0] === pref || wide.matches)}<div class="view-cap">${esc(v[1])}${v[0] === 'top' ? ' · grey = driven so far · orange / blue = next part (forwards / reverse)' : ''}</div></div>`).join('')}</div>
          </section>
        </div>`;
      navBar.innerHTML = `
        <button class="btn" id="ln-prev" ${n <= 1 ? 'disabled' : ''} aria-label="Previous step">← Prev</button>
        <span class="pos" aria-live="polite">${n} / ${sc.total}</span>
        ${n < sc.total ? '<button class="btn primary" id="ln-next" aria-label="Next step">Next →</button>' : `<a class="btn primary" href="#/s/${encodeURIComponent(sc.id)}/next">Test me →</a>`}`;
      $$('.dot', box).forEach((b) => b.addEventListener('click', () => setN(+b.dataset.n)));
      $$('.view-tab', box).forEach((b) => b.addEventListener('click', () => setView2(b.dataset.v)));
      $('#tgl-hide', box).addEventListener('click', (e) => { e.stopPropagation(); toggleHide(); });
      const unhide = () => { const c = $('#learnbox', box); if (c && c.classList.contains('hidewords')) c.classList.remove('hidewords'); };
      $('#stepcard', box).addEventListener('click', unhide);
      $('#stepdetails', box).addEventListener('click', unhide);
      const p1 = $('#ln-prev'), p2 = $('#ln-next');
      if (p1) p1.addEventListener('click', () => setN(n - 1));
      if (p2) p2.addEventListener('click', () => setN(n + 1));
      onSwipe($('#stepcard', box), () => setN(n + 1), () => setN(n - 1));
      onSwipe($('#stepdetails', box), () => setN(n + 1), () => setN(n - 1));
      onSwipe($('.views', box), () => setN(n + 1), () => setN(n - 1));
      // warm the next step's pictures
      if (next) views(next).slice(0, 2).forEach((v) => { const im = new Image(); im.src = v[2]; });
      history.replaceState(null, '', `#/s/${encodeURIComponent(sc.id)}/learn/${n}`);
    }
    function setN(m) {
      if (m < 1 || m > sc.total || m === n) return;
      n = m; render();
      const card = $('#stepcard', box);
      if (card && card.getBoundingClientRect().top < 60) window.scrollTo({ top: Math.max(0, window.scrollY + card.getBoundingClientRect().top - 140) });
    }
    function setView2(v) {
      store.prefs.view = v.indexOf('mirror') === 0 ? 'mirror' : v; save();
      $$('.view-tab', box).forEach((b) => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      $$('.view-pane', box).forEach((p) => p.classList.toggle('on', p.dataset.v === v));
      const img = $(`.view-pane[data-v="${v}"] img`, box);
      if (img) img.loading = 'eager';
    }
    function cycleView() {
      const tabs = $$('.view-tab', box);
      const i = tabs.findIndex((b) => b.classList.contains('on'));
      const nx = tabs[(i + 1) % tabs.length];
      if (nx) setView2(nx.dataset.v);
    }
    function toggleHide() { store.prefs.hideWords = !store.prefs.hideWords; save(); render(); }
    const onWide = () => render();
    if (wide.addEventListener) wide.addEventListener('change', onWide); else if (wide.addListener) wide.addListener(onWide);
    setView({
      onKey(e) {
        if (e.key === 'ArrowRight') { setN(n + 1); return true; }
        if (e.key === 'ArrowLeft') { setN(n - 1); return true; }
        if (e.key === 'Home') { setN(1); return true; }
        if (e.key === 'End') { setN(sc.total); return true; }
        if (e.key === 't' || e.key === 'T') { cycleView(); return true; }
        if (e.key === 'h' || e.key === 'H') { toggleHide(); return true; }
        if ((e.key === ' ' || e.key === 'Enter') && e.target === document.body) {
          const c = $('#learnbox', box);
          if (c && c.classList.contains('hidewords')) c.classList.remove('hidewords'); else setN(n + 1);
          return true;
        }
        return false;
      },
      cleanup() {
        navBar.remove();
        if (wide.removeEventListener) wide.removeEventListener('change', onWide); else if (wide.removeListener) wide.removeListener(onWide);
      }
    });
    render();
    window.scrollTo(0, 0);
  }

  // ------------------------------------------------------------------ QUESTION BUILDERS
  // steps of the same drill as wrong answers, nearest neighbours first (the ones that get mixed up)
  function stepDistractors(sc, ans, exclude, k) {
    const ansSt = sc.steps[ans - 1];
    const cands = sc.steps.filter((st) => st.n !== ans && exclude.indexOf(st.n) < 0 &&
      st.label.toLowerCase() !== ansSt.label.toLowerCase() && st.title !== ansSt.title);
    const near = cands.map((st) => ({ st, d: Math.abs(st.n - ans) + Math.random() * 2.5 })).sort((a, b) => a.d - b.d);
    return near.slice(0, k).map((x) => x.st);
  }
  function numberOptions(ans, lo, hi) {
    const set = new Set([ans]);
    const cand = [];
    for (let d = 1; d <= 4; d++) { if (ans - d >= lo) cand.push(ans - d); if (ans + d <= hi) cand.push(ans + d); }
    shuffle(cand.slice(0, 6)).forEach((x) => { if (set.size < 4) set.add(x); });
    cand.forEach((x) => { if (set.size < 4) set.add(x); });
    return Array.from(set).sort((a, b) => a - b);
  }
  function stepOpt(st, correct) { return { html: stepLine(st), correct, n: st.n }; }
  function givenBox(st, sc, hideNum) {
    return `<div class="q-given" style="${phaseVars(phaseOf(sc, st.n))}">${hideNum ? '' : `<span class="n">Step ${st.n}</span>`}<span class="lbl">${esc(st.label)}</span><span class="ttl">${esc(st.title)}</span></div>`;
  }
  const scTag = (sc) => `${sc.code} · ${sc.short}`;

  function qTotal(sc) {
    const opts = numberOptions(sc.total, 3, Math.max(sc.total + 4, 9));
    return {
      sc, tag: scTag(sc), text: `How many steps in ${esc(sc.short)}?`, numeric: true,
      options: opts.map((x) => ({ html: String(x), correct: x === sc.total })),
      explain: () => `<b>${sc.total} steps</b>: ${sc.phases.map((p) => `${esc(p.name)} ${p.to - p.from + 1}`).join(' + ')}.`,
      record: (ok) => record(sc.id, 'count', ok)
    };
  }
  function qPosition(sc, n) {
    const st = sc.steps[n - 1];
    return {
      sc, tag: scTag(sc), text: `Which step number is this?`, given: givenBox(st, sc, true), numeric: true,
      options: numberOptions(n, 1, sc.total).map((x) => ({ html: String(x), correct: x === n })),
      explain: () => { const p = sc.phases[phaseOf(sc, n)]; return `“${esc(st.label)}” is <b>step ${n} of ${sc.total}</b>, in “${esc(p.name)}” (steps ${p.from}–${p.to}).`; },
      record: (ok) => record(sc.id, n, ok)
    };
  }
  function qNext(sc, n) { // given n-1, answer n
    const g = sc.steps[n - 2], a = sc.steps[n - 1];
    const ds = stepDistractors(sc, n, [n - 1], 3);
    return {
      sc, tag: scTag(sc), text: 'What comes next?', given: givenBox(g, sc),
      options: shuffle([stepOpt(a, true)].concat(ds.map((d) => stepOpt(d, false)))),
      explain: () => `Step ${n - 1} → <b>step ${n}: ${esc(a.label)}</b>.`,
      record: (ok) => record(sc.id, n, ok)
    };
  }
  function qBefore(sc, n) { // given n+1, answer n
    const g = sc.steps[n], a = sc.steps[n - 1];
    const ds = stepDistractors(sc, n, [n + 1], 3);
    return {
      sc, tag: scTag(sc), text: 'What comes just <u>before</u> this step?', given: givenBox(g, sc),
      options: shuffle([stepOpt(a, true)].concat(ds.map((d) => stepOpt(d, false)))),
      explain: () => `<b>Step ${n}: ${esc(a.label)}</b> → step ${n + 1}.`,
      record: (ok) => record(sc.id, n, ok)
    };
  }
  function qBetween(sc, n) {
    const a = sc.steps[n - 1];
    const ds = stepDistractors(sc, n, [n - 1, n + 1], 3);
    return {
      sc, tag: scTag(sc), text: 'Which step goes in between?',
      given: givenBox(sc.steps[n - 2], sc) + `<div class="q-given" style="text-align:center;font-weight:800;color:var(--amber-ink)">Step ${n} = ?</div>` + givenBox(sc.steps[n], sc),
      options: shuffle([stepOpt(a, true)].concat(ds.map((d) => stepOpt(d, false)))),
      explain: () => `<b>Step ${n}: ${esc(a.label)}</b>.`,
      record: (ok) => record(sc.id, n, ok)
    };
  }
  function qEnd(sc, first) {
    const n = first ? 1 : sc.total, a = sc.steps[n - 1];
    const ds = stepDistractors(sc, n, [], 3);
    return {
      sc, tag: scTag(sc), text: `What is the <u>${first ? 'first' : 'last'}</u> step of ${esc(sc.short)}?`,
      options: shuffle([stepOpt(a, true)].concat(ds.map((d) => stepOpt(d, false)))),
      explain: () => `${first ? 'Step 1' : 'Step ' + n + ' (the last one)'}: <b>${esc(a.label)}</b>.`,
      record: (ok) => record(sc.id, n, ok)
    };
  }
  function qOrderMini(sc, n) { // order up to 4 steps in a row around n
    const len = Math.min(4, sc.total);
    let from = Math.max(1, Math.min(n - rnd(len), sc.total - len + 1));
    const steps = sc.steps.slice(from - 1, from - 1 + len);
    return {
      sc, tag: scTag(sc), text: `Put steps ${from}–${from + len - 1} in order`, custom: true,
      render(host, done) { orderBoard(host, sc, steps, { compact: true, onChecked: (res) => done(res.correct === res.total, res) }); },
      explain: (ok, res) => ok ? 'All in the right order.' : `${res.correct} of ${res.total} in the right place. Right order: ${steps.map((s) => `<b>${s.n}</b> ${esc(s.label)}`).join(' → ')}.`,
      record: () => {} // orderBoard records each step itself
    };
  }

  // ------------------------------------------------------------------ ROUND RUNNER (multiple choice + custom)
  function runRound(host, questions, opts) {
    opts = opts || {};
    let i = 0, score = 0, answered = false, chosen = null;
    const missed = [];
    function show() {
      answered = false; chosen = null;
      if (i >= questions.length) return finish();
      const q = questions[i];
      host.innerHTML = `
        <div class="quiz">
          <div class="q-head"><span>Question ${i + 1} of ${questions.length}</span><div class="bar q-progress"><span style="width:${Math.round(i / questions.length * 100)}%"></span></div><span>Score ${score}</span></div>
          <div class="card q-card">
            ${opts.showTag ? `<div class="q-scn">${esc(q.tag)}</div>` : ''}
            <h3 class="q-text">${q.text}</h3>
            ${q.given || ''}
            <div id="q-body"></div>
            <div id="q-fb"></div>
            <div class="q-actions"><button class="btn primary hidden" id="q-go">${i + 1 < questions.length ? 'Continue' : 'See score'} <span class="kbd" style="background:transparent;color:#fff;border-color:rgba(255,255,255,0.5)">Enter</span></button></div>
          </div>
        </div>`;
      const body = $('#q-body', host);
      $('#q-go', host).addEventListener('click', () => { i++; show(); });
      if (q.custom) {
        q.render(body, (ok, res) => answer(ok, res));
      } else {
        body.innerHTML = `<div class="opts ${q.numeric ? 'nums' : ''}">${q.options.map((o, k) => `<button class="opt" data-k="${k}"><span class="k">${k + 1}</span><span>${o.html}</span></button>`).join('')}</div>`;
        $$('.opt', body).forEach((b) => b.addEventListener('click', () => pick(+b.dataset.k)));
      }
      const first = $('.opt', host);
      if (first && window.matchMedia('(hover: hover)').matches) first.focus({ preventScroll: true });
    }
    function pick(k) {
      if (answered) return;
      const q = questions[i];
      if (!q.options || !q.options[k]) return;
      chosen = k;
      const ok = !!q.options[k].correct;
      $$('.opt', host).forEach((b, j) => { b.disabled = true; if (q.options[j].correct) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
      answer(ok);
    }
    function answer(ok, res) {
      if (answered) return;
      answered = true;
      const q = questions[i];
      q._res = res;
      if (ok) score++; else missed.push(q);
      q.record(ok);
      $('#q-fb', host).innerHTML = `<div class="feedback ${ok ? 'ok' : 'no'}">${ok ? '<b>Right.</b> ' : '<b>Not quite.</b> '}${q.explain(ok, res)}</div>`;
      const g = $('#q-go', host); g.classList.remove('hidden'); g.focus({ preventScroll: true });
      const fb = $('#q-fb', host);
      if (fb.getBoundingClientRect().bottom > window.innerHeight - 20) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function finish() {
      const pct = Math.round(score / questions.length * 100);
      host.innerHTML = `
        <div class="quiz"><div class="card result">
          <div class="score">${score} / ${questions.length}</div>
          <p>${pct >= 90 ? 'Excellent. These will come back in a few days.' : pct >= 60 ? 'Good. The ones you missed will come back first.' : 'Keep going: go through Learn again, then try once more.'}</p>
          ${missed.length ? `<ul class="miss-list">${missed.map((q) => `<li>${opts.showTag ? `<b>${esc(q.sc.code)}</b> ` : ''}${q.explain(false, q._res || { correct: 0, total: 0 })}</li>`).join('')}</ul>` : ''}
          <div class="q-actions" style="justify-content:center">
            <button class="btn primary big" id="q-again">Another round</button>
            ${opts.backHref ? `<a class="btn big" href="${opts.backHref}">${esc(opts.backText || 'Back')}</a>` : ''}
          </div>
        </div></div>`;
      $('#q-again', host).addEventListener('click', () => { if (opts.again) opts.again(); });
      $('#q-again', host).focus({ preventScroll: true });
    }
    setView({
      onKey(e) {
        if (i >= questions.length) { if (e.key === 'Enter' || e.key === ' ') { if (opts.again) opts.again(); return true; } return false; }
        const q = questions[i];
        if (q.custom && !answered) return q.onKey ? q.onKey(e) : (current.subKey ? current.subKey(e) : false);
        if (!answered && /^[1-4]$/.test(e.key)) { pick(+e.key - 1); return true; }
        if (answered && (e.key === 'Enter' || e.key === ' ')) { i++; show(); return true; }
        return false;
      }
    });
    show();
  }

  // ------------------------------------------------------------------ COUNT
  function modeCount(sc, box) {
    function start() {
      const ns = weightedPick(sc.steps.map((s) => s.n), (n) => weight(sc.id, n), Math.min(5, sc.total));
      runRound(box, [qTotal(sc)].concat(ns.map((n) => qPosition(sc, n))), { again: start, backHref: `#/s/${encodeURIComponent(sc.id)}/overview`, backText: 'Overview' });
    }
    start();
  }

  // ------------------------------------------------------------------ WHAT COMES NEXT
  function modeNext(sc, box) {
    function start() {
      const before = !!store.prefs.askBefore;
      const ns = weightedPick(sc.steps.slice(1).map((s) => s.n), (n) => weight(sc.id, n), Math.min(8, sc.total - 1));
      const qs = ns.map((n) => (before && Math.random() < 0.35 && n < sc.total) ? qBefore(sc, n) : qNext(sc, n));
      box.innerHTML = '';
      const bar = document.createElement('div');
      bar.className = 'q-opts-row quiz';
      bar.innerHTML = `<button class="tgl ${before ? 'on' : ''}" id="tgl-before">${before ? '✓ ' : ''}Also ask “what comes before”</button><span>Given one step, pick the step that follows it.</span>`;
      const host = document.createElement('div');
      box.append(bar, host);
      $('#tgl-before', bar).addEventListener('click', () => { store.prefs.askBefore = !store.prefs.askBefore; save(); start(); });
      runRound(host, qs, { again: start, backHref: `#/s/${encodeURIComponent(sc.id)}/overview`, backText: 'Overview' });
    }
    start();
  }

  // ------------------------------------------------------------------ ORDER IT (tap to place, drag to reorder)
  // steps: the steps to order (consecutive). opts.onChecked(res) is called after each check.
  function orderBoard(host, sc, steps, opts) {
    opts = opts || {};
    const base = steps[0].n;
    let pool = shuffle(steps);
    let tries = 0;
    while (steps.length > 1 && pool.every((s, k) => s.n === base + k) && tries++ < 10) pool = shuffle(steps);
    let ans = [];
    let checked = null; // null or array of booleans per answer slot
    let doneOnce = false;
    function render() {
      const full = ans.length === steps.length;
      host.innerHTML = `
        <div class="order-wrap">
          <div class="order-col">
            <h3>Your order</h3>
            <ol class="olist answer">${steps.map((_, k) => {
              const st = ans[k];
              if (!st) return `<li class="empty-slot">${base + k}. tap a card to put it here</li>`;
              const cls = checked ? (checked[k] ? 'right' : 'wrong') : '';
              return `<li><div class="ocard ${cls}" data-a="${k}" role="button" tabindex="0" aria-label="Slot ${base + k}: ${esc(st.label)}. Tap to take it back.">
                <span class="slot">${base + k}</span><span>${stepLine(st)}${checked && !checked[k] ? `<span class="fix">Should be step ${st.n}</span>` : ''}</span>
                <span class="handle" aria-hidden="true" title="Drag to move">⠿</span></div></li>`;
            }).join('')}</ol>
          </div>
          <div class="order-col pool ${pool.length ? '' : 'hidden'}">
            <h3>Cards (${pool.length})${ans.length ? ` <span class="last-placed">· last placed: ${base + ans.length - 1}. ${esc(ans[ans.length - 1].label)}</span>` : ''}</h3>
            <div class="olist">${pool.map((st, k) => `<button class="ocard" data-p="${k}"><span class="slot">?</span><span>${stepLine(st)}</span><span class="handle"></span></button>`).join('')}</div>
          </div>
        </div>
        <div class="q-actions">
          ${opts.compact ? '' : '<button class="btn" id="ob-reset">Start again</button>'}
          <button class="btn" id="ob-undo" ${ans.length ? '' : 'disabled'}>Take back <span class="kbd">⌫</span></button>
          ${checked && checked.some((x) => !x) && !opts.compact ? '<button class="btn" id="ob-fix">Fix the red ones</button>' : ''}
          <button class="btn primary" id="ob-check" ${full && !checked ? '' : 'disabled'}>Check <span class="kbd" style="background:transparent;color:#fff;border-color:rgba(255,255,255,0.5)">Enter</span></button>
        </div>
        <div id="ob-fb"></div>`;
      $$('[data-p]', host).forEach((b) => b.addEventListener('click', () => place(+b.dataset.p)));
      $$('[data-a]', host).forEach((c) => {
        c.addEventListener('click', (e) => { if (e.target.closest('.handle')) return; takeBack(+c.dataset.a); });
        c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); takeBack(+c.dataset.a); } });
        const h = $('.handle', c);
        if (h) dragify(c, h);
      });
      const u = $('#ob-undo', host); if (u) u.addEventListener('click', undo);
      const r = $('#ob-reset', host); if (r) r.addEventListener('click', () => { pool = shuffle(steps); ans = []; checked = null; render(); });
      const f = $('#ob-fix', host); if (f) f.addEventListener('click', fix);
      const c = $('#ob-check', host); if (c) c.addEventListener('click', check);
    }
    function place(k) {
      if (checked && opts.compact && doneOnce) return;
      checked = null;
      ans.push(pool[k]); pool.splice(k, 1); render();
      if (ans.length === steps.length) { const c = $('#ob-check', host); if (c) c.focus({ preventScroll: true }); }
    }
    function takeBack(k) {
      if (checked && opts.compact && doneOnce) return;
      checked = null;
      pool.push(ans[k]); ans.splice(k, 1); render();
    }
    function undo() { if (!ans.length) return; takeBack(ans.length - 1); }
    function fix() {
      const keep = [];
      ans.forEach((st, k) => { if (checked[k]) keep[k] = st; else pool.push(st); });
      // keep correct cards in their slots: rebuild ans as a dense list only if the correct ones form a prefix
      ans = [];
      for (let k = 0; k < steps.length && keep[k]; k++) ans.push(keep[k]);
      for (let k = ans.length; k < steps.length; k++) if (keep[k]) pool.push(keep[k]);
      pool = shuffle(pool);
      checked = null; render();
    }
    function check() {
      if (ans.length !== steps.length || checked) return;
      checked = ans.map((st, k) => st.n === base + k);
      const correct = checked.filter(Boolean).length;
      if (!doneOnce) ans.forEach((st, k) => record(sc.id, st.n, checked[k]));
      doneOnce = true;
      render();
      const res = { correct, total: steps.length };
      if (!opts.compact) {
        $('#ob-fb', host).innerHTML = `<div class="feedback ${correct === steps.length ? 'ok' : 'no'}">${correct === steps.length ? `<b>Perfect.</b> All ${steps.length} in order.` : `<b>${correct} of ${steps.length}</b> in the right place. Red cards show where they belong.`}</div>`;
      }
      if (opts.onChecked) opts.onChecked(res);
    }
    // pointer drag on the handle reorders the answer list
    function dragify(card, handle) {
      handle.addEventListener('pointerdown', (e) => {
        if (checked && opts.compact) return;
        e.preventDefault();
        handle.setPointerCapture(e.pointerId);
        const items = $$('.olist.answer .ocard', host);
        const from = +card.dataset.a;
        const rects = items.map((it) => it.getBoundingClientRect());
        const y0 = e.clientY;
        let to = from;
        card.classList.add('dragging');
        const move = (ev) => {
          const dy = ev.clientY - y0;
          card.style.transform = `translateY(${dy}px)`;
          const cy = rects[from].top + rects[from].height / 2 + dy;
          to = 0;
          rects.forEach((r, k) => { if (k !== from && cy > r.top + r.height / 2) to++; });
        };
        const up = () => {
          handle.removeEventListener('pointermove', move);
          handle.removeEventListener('pointerup', up);
          handle.removeEventListener('pointercancel', up);
          card.classList.remove('dragging'); card.style.transform = '';
          if (to !== from && to >= 0) { const [st] = ans.splice(from, 1); ans.splice(to, 0, st); checked = null; }
          render();
        };
        handle.addEventListener('pointermove', move);
        handle.addEventListener('pointerup', up);
        handle.addEventListener('pointercancel', up);
      });
    }
    current.subKey = (e) => {
      if (e.key === 'Backspace') { undo(); return true; }
      if (e.key === 'Enter' && ans.length === steps.length && !checked) { check(); return true; }
      return false;
    };
    render();
  }
  function modeOrder(sc, box, arg) {
    const ranges = [['all', `All ${sc.total}`, 1, sc.total]];
    sc.phases.forEach((p, k) => { if (p.to - p.from >= 2) ranges.push(['p' + k, p.name, p.from, p.to]); });
    if (sc.total > 8) ranges.push(['first', `Steps 1–${Math.ceil(sc.total / 2)}`, 1, Math.ceil(sc.total / 2)], ['second', `Steps ${Math.ceil(sc.total / 2) + 1}–${sc.total}`, Math.ceil(sc.total / 2) + 1, sc.total]);
    let sel = ranges.find((r) => r[0] === (arg || store.prefs.orderRange)) || ranges[0];
    function start() {
      setView({});
      box.innerHTML = `
        <div class="q-opts-row"><span>Order:</span><div class="seg">${ranges.map((r) => `<button data-r="${r[0]}" class="${r === sel ? 'on' : ''}">${esc(r[1])}</button>`).join('')}</div></div>
        <p class="muted" style="margin:0 0 12px">Tap the cards in the order you do them. Tap a placed card to take it back; drag ⠿ to move it.</p>
        <div id="ob"></div>`;
      $$('[data-r]', box).forEach((b) => b.addEventListener('click', () => { sel = ranges.find((r) => r[0] === b.dataset.r); store.prefs.orderRange = sel[0]; save(); start(); }));
      const host = $('#ob', box);
      orderBoard(host, sc, sc.steps.slice(sel[2] - 1, sel[3]), {
        onChecked(res) {
          if (res.correct === res.total) {
            const fb = $('#ob-fb', host);
            fb.insertAdjacentHTML('beforeend', '<div class="q-actions"><button class="btn primary" id="ob-new">Shuffle again</button></div>');
            $('#ob-new', fb).addEventListener('click', start);
          }
        }
      });
      const sub = current.subKey;
      setView({ onKey: (e) => (sub ? sub(e) : false) });
    }
    start();
  }

  // ------------------------------------------------------------------ RECALL
  function modeRecall(sc, box) {
    let idx = 0;
    let revealed = false;
    const res = [];
    function render() {
      const hints = store.prefs.phaseHints !== false;
      let html = `<div class="quiz">
        <div class="q-opts-row"><button class="tgl ${hints ? 'on' : ''}" id="tgl-hints">${hints ? '✓ ' : ''}Show phase names</button><span>Say each step out loud before you reveal it.</span></div>
        <div class="card q-card" style="padding:14px 16px"><b>${esc(sc.short)}: ${sc.total} steps.</b> <span class="muted">Recall them in order.</span></div>
        <div class="rec-list">`;
      sc.steps.forEach((st, k) => {
        const p = sc.phases[phaseOf(sc, st.n)];
        if (hints && st.n === p.from) html += `<div class="rec-phase">${esc(p.name)} · ${p.from}–${p.to}</div>`;
        const state = res[k] === true ? 'got' : res[k] === false ? 'missed' : '';
        const show = k < idx || (k === idx && revealed);
        html += `<div class="rec-row ${state} ${k === idx ? 'cur' : ''}" style="${phaseVars(phaseOf(sc, st.n))}">
          <span class="num-badge">${st.n}</span>
          <span>${show ? stepLine(st) : `<span class="blank">${k === idx ? 'Step ' + st.n + ': what is it?' : '…'}</span>`}</span>
          <span>${k === idx && !revealed ? '<button class="btn primary" id="rc-reveal">Reveal <span class="kbd" style="background:transparent;color:#fff;border-color:rgba(255,255,255,0.5)">Space</span></button>' : ''}
            ${k === idx && revealed ? '<span style="display:inline-flex;gap:6px;flex-wrap:wrap;justify-content:flex-end"><button class="btn" id="rc-got" style="border-color:#059669;color:#047857">✓ Had it <span class="kbd">1</span></button><button class="btn" id="rc-miss" style="border-color:var(--crimson);color:var(--crimson)">✗ Missed <span class="kbd">2</span></button></span>' : ''}</span>
        </div>`;
      });
      html += '</div>';
      if (idx >= sc.total) {
        const got = res.filter(Boolean).length;
        html += `<div class="card result" style="margin-top:14px"><div class="score">${got} / ${sc.total}</div><p>${got === sc.total ? 'You recalled every step in order.' : 'Missed steps come back first next time.'}</p>
          <div class="q-actions" style="justify-content:center"><button class="btn primary big" id="rc-again">Again</button><a class="btn big" href="#/s/${encodeURIComponent(sc.id)}/learn/${(res.indexOf(false) + 1) || 1}">Learn ${res.indexOf(false) >= 0 ? 'the first missed step' : 'again'}</a></div></div>`;
      }
      html += '</div>';
      box.innerHTML = html;
      const g = (id) => $(id, box);
      g('#tgl-hints').addEventListener('click', () => { store.prefs.phaseHints = !hints; save(); render(); });
      if (g('#rc-reveal')) g('#rc-reveal').addEventListener('click', reveal);
      if (g('#rc-got')) g('#rc-got').addEventListener('click', () => grade(true));
      if (g('#rc-miss')) g('#rc-miss').addEventListener('click', () => grade(false));
      if (g('#rc-again')) g('#rc-again').addEventListener('click', () => { idx = 0; revealed = false; res.length = 0; render(); window.scrollTo(0, 0); });
      const cur = $('.rec-row.cur', box);
      if (cur) { const r = cur.getBoundingClientRect(); if (r.bottom > window.innerHeight - 30 || r.top < 120) cur.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    }
    function reveal() { if (idx < sc.total && !revealed) { revealed = true; render(); } }
    function grade(ok) {
      if (!revealed || idx >= sc.total) return;
      res[idx] = ok; record(sc.id, sc.steps[idx].n, ok);
      idx++; revealed = false; render();
    }
    setView({
      onKey(e) {
        if ((e.key === ' ' || e.key === 'Enter') && !revealed && idx < sc.total) { reveal(); return true; }
        if (revealed && (e.key === '1' || e.key === 'y')) { grade(true); return true; }
        if (revealed && (e.key === '2')) { grade(false); return true; }
        if (idx >= sc.total && (e.key === 'Enter' || e.key === ' ')) { const a = $('#rc-again', box); if (a) a.click(); return true; }
        return false;
      }
    });
    render();
  }

  // ------------------------------------------------------------------ MISSING STEP
  function modeMissing(sc, box) {
    let miss = 0, list, gap, choice, opts, checked, streak = 0, rounds = 0, wins = 0;
    function newPuzzle() {
      const last = miss;
      [miss] = weightedPick(sc.steps.map((s) => s.n).filter((n) => n !== last), (n) => weight(sc.id, n), 1);
      list = sc.steps.filter((s) => s.n !== miss);
      gap = -1; choice = -1; checked = false;
      // wrong answers: similar-sounding steps from other drills of the same kind (every step of this drill is already in the list)
      const own = new Set(sc.steps.map((s) => s.label.toLowerCase()));
      const others = SC.filter((x) => x.id !== sc.id && x.kind === sc.kind).flatMap((x) => x.steps.map((s) => ({ s, x })))
        .filter((o) => !own.has(o.s.label.toLowerCase()));
      const ans = sc.steps[miss - 1];
      const words = new Set(ans.label.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2));
      const scored = shuffle(others).map((o) => ({ o, sc: o.s.label.toLowerCase().split(/[^a-z0-9]+/).filter((w) => words.has(w)).length + Math.random() * 0.8 }));
      scored.sort((a, b) => b.sc - a.sc);
      const picked = [];
      const seen = new Set();
      for (const { o } of scored) { const k = o.s.label.toLowerCase(); if (seen.has(k)) continue; seen.add(k); picked.push(o); if (picked.length === 3) break; }
      opts = shuffle([{ s: ans, x: sc, correct: true }].concat(picked.map((o) => ({ s: o.s, x: o.x, correct: false }))));
      render();
    }
    function render() {
      const ansIdx = miss - 1; // gap index where it belongs
      let html = `<div class="quiz">
        <div class="card q-card">
          <h3 class="q-text">One step is missing. Where does it go, and which is it?</h3>
          <p class="muted" style="margin:0">${esc(sc.short)} has ${sc.total} steps; ${sc.total - 1} are shown. Tap the gap, then pick the step. ${rounds ? `Score ${wins} / ${rounds}.` : ''}</p>
          <div class="ms-list">`;
      for (let g = 0; g <= list.length; g++) {
        let cls = '';
        if (checked) { if (g === ansIdx) cls = 'right'; else if (g === gap) cls = 'wrongsel'; } else if (g === gap) cls = 'sel';
        html += `<button class="gap ${cls}" data-g="${g}" aria-label="Missing step goes here (position ${g + 1})"></button>`;
        if (checked && g === ansIdx) html += `<div class="ms-row answer"><span class="lbl">${miss}. ${esc(sc.steps[miss - 1].label)}</span><span class="ttl">${esc(sc.steps[miss - 1].title)}</span></div><div style="height:6px"></div>`;
        if (g < list.length) html += `<div class="ms-row"><span class="lbl">${esc(list[g].label)}</span><span class="ttl">${esc(list[g].title)}</span></div>`;
      }
      html += `</div>
          <h3 class="q-text" style="font-size:20px;margin-top:18px">Which step is missing?</h3>
          <div class="opts">${opts.map((o, k) => {
            let cls = '';
            if (checked) { if (o.correct) cls = 'right'; else if (k === choice) cls = 'wrong'; } else if (k === choice) cls = 'sel'; // neutral until Check
            return `<button class="opt ${cls}" data-o="${k}" ${checked ? 'disabled' : `aria-pressed="${k === choice}"`}><span class="k">${k + 1}</span><span>${stepLine(o.s)}${checked && !o.correct ? `<span class="ttl">(from ${esc(o.x.code)} ${esc(o.x.short)})</span>` : ''}</span></button>`;
          }).join('')}</div>
          <div id="ms-fb"></div>
          <div class="q-actions">${checked ? '<button class="btn primary" id="ms-next">Next puzzle <span class="kbd" style="background:transparent;color:#fff;border-color:rgba(255,255,255,0.5)">Enter</span></button>' : `<button class="btn primary" id="ms-check" ${gap >= 0 && choice >= 0 ? '' : 'disabled'}>Check <span class="kbd" style="background:transparent;color:#fff;border-color:rgba(255,255,255,0.5)">Enter</span></button>`}</div>
        </div></div>`;
      box.innerHTML = html;
      if (checked) {
        const posOk = gap === ansIdx, idOk = opts[choice] && opts[choice].correct;
        $('#ms-fb', box).innerHTML = `<div class="feedback ${posOk && idOk ? 'ok' : 'no'}">${posOk && idOk ? '<b>Right on both.</b> ' : ''}${posOk ? 'Place: right. ' : (miss === 1 ? 'Place: it is the <b>first</b> step. ' : `Place: it goes <b>after “${esc(sc.steps[miss - 2].label)}”</b>. `)}${idOk ? 'Step: right.' : `Step: <b>${miss}. ${esc(sc.steps[miss - 1].label)}</b>.`}${streak > 1 ? ` Streak ${streak}.` : ''}</div>`;
        $('#ms-next', box).addEventListener('click', newPuzzle);
      } else {
        $$('.gap', box).forEach((b) => b.addEventListener('click', () => { gap = +b.dataset.g; render(); }));
        $$('[data-o]', box).forEach((b) => b.addEventListener('click', () => { choice = +b.dataset.o; render(); }));
        $('#ms-check', box).addEventListener('click', check);
      }
    }
    function check() {
      if (checked || gap < 0 || choice < 0) return;
      checked = true;
      const ok = gap === miss - 1 && opts[choice].correct;
      rounds++; if (ok) { wins++; streak++; } else streak = 0;
      record(sc.id, miss, ok);
      render();
      const fb = $('#ms-fb', box); if (fb) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    setView({
      onKey(e) {
        if (checked) { if (e.key === 'Enter' || e.key === ' ') { newPuzzle(); return true; } return false; }
        if (/^[1-4]$/.test(e.key) && opts[+e.key - 1]) { choice = +e.key - 1; render(); return true; }
        if (e.key === 'ArrowDown') { gap = Math.min(list.length, gap + 1); render(); return true; }
        if (e.key === 'ArrowUp') { gap = Math.max(0, gap < 0 ? list.length : gap - 1); render(); return true; }
        if (e.key === 'Enter' && gap >= 0 && choice >= 0) { check(); return true; }
        return false;
      }
    });
    newPuzzle();
  }

  // ------------------------------------------------------------------ TEST ME ON EVERYTHING
  function showMix(scope) {
    if (['all', 'course', 'spot'].indexOf(scope) < 0) scope = 'all';
    store.prefs.mixScope = scope; save();
    document.title = 'Test me on everything · Step Memory Trainer';
    const pool = SC.filter((s) => scope === 'all' || s.kind === scope);
    function build() {
      // items: each step of each drill plus each drill's total; due and weak ones first
      const items = [];
      pool.forEach((sc) => { items.push([sc, 'count']); sc.steps.forEach((st) => items.push([sc, st.n])); });
      const picked = weightedPick(items, ([sc, key]) => weight(sc.id, key) * (key === 'count' ? 2.2 : 1), 12);
      return picked.map(([sc, key]) => {
        if (key === 'count') return qTotal(sc);
        const n = key, N = sc.total, r = Math.random();
        if (n === 1) return r < 0.5 ? qEnd(sc, true) : qPosition(sc, 1);
        if (n === N && r < 0.3) return qEnd(sc, false);
        if (r < 0.45) return qNext(sc, n);
        if (r < 0.64 && n < N) return qBetween(sc, n);
        if (r < 0.85) return qPosition(sc, n);
        return qOrderMini(sc, n);
      });
    }
    function start() {
      app.innerHTML = `
        <div class="sc-head"><a class="btn ghost" href="#/" style="min-height:42px">← All drills</a>
          <h2><small>Mixed test</small>Test me on everything</h2>
          <div class="seg" role="group" aria-label="What to include">
            <button data-scope="all" class="${scope === 'all' ? 'on' : ''}">All ${SC.length}</button>
            <button data-scope="course" class="${scope === 'course' ? 'on' : ''}">Courses</button>
            <button data-scope="spot" class="${scope === 'spot' ? 'on' : ''}">Spots</button>
          </div></div>
        <p class="muted" style="margin:0 0 12px">12 questions from ${pool.length} drills: totals, what comes next, step numbers, gaps and short orders. Due and weak steps come up first.</p>
        <div id="mix"></div>`;
      $$('[data-scope]', app).forEach((b) => b.addEventListener('click', () => go('#/mix/' + b.dataset.scope)));
      runRound($('#mix', app), build(), { showTag: true, again: start, backHref: '#/', backText: 'All drills' });
      window.scrollTo(0, 0);
    }
    start();
  }

  window.addEventListener('hashchange', route);
  route();
  // dev/test hook: counts per drill, so the page can be checked against the app
  window.__memo = { data: DATA, counts: () => SC.map((s) => [s.id, s.total, s.steps.length]) };
})();
