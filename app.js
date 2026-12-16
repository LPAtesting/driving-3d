// app.js — Interactive UI Controller for BBDC Class 3A Stage 3 Circuit & Stage 4 Test Routes (1–8)
(function () {
  const D = window.BBDC_STAGE3;
  const DIAG = window.STAGE3_DIAGRAMS;
  const R = window.BBDC_ROUTES || { ROUTES: [] };
  const SEQ = window.BBDC_SEQUENCES || { sequences: [] };
  const SEQUI = window.BBDC_SEQ_UI;
  const DRV = window.BBDC_SEQ_DRIVES;
  const LC = window.BBDC_LANE_CHANGES || { clips: [] };

  // Build ordered navigation list for Prev/Next and progress tracking
  const NAV_PAGES = [
    { id: 'overview', kind: 'overview', code: 'MAP', title: 'Stage 3 & 4 Master Map & Audit' },
    ...D.stage31Spots.map((s) => ({ id: s.id, kind: 'spot', code: s.code, title: s.shortTitle, item: s })),
    ...D.courses.map((c) => ({ id: c.id, kind: 'course', code: c.code, title: c.title, item: c })),
    ...(SEQUI ? SEQ.sequences : []).map((q) => ({ id: q.id, kind: 'seq', code: q.code, title: q.shortTitle, item: q })),
    ...(DRV ? DRV.drives : []).map((dv) => ({ id: dv.id, kind: 'drive', code: dv.code, title: dv.shortTitle, item: dv })),
    ...LC.clips.map((lc) => ({ id: lc.id, kind: 'lc', code: lc.code, title: lc.shortTitle, item: lc })),
    { id: 'checklist', kind: 'checklist', code: '3.11', title: 'Official TP Checklist & Scorer' },
    { id: 'quiz', kind: 'quiz', code: 'QUIZ', title: 'Stage 3 Mastery Quiz (16 Qs)' },
    ...R.ROUTES.map((rt) => ({ id: 'route-' + rt.id, kind: 'route', code: rt.code, title: rt.shortTitle, item: rt }))
  ];

  // Persistent progress
  let state = {
    cur: 'spot-01', // Start immediately on the #1 Stage 3.1 Small Yellow Box trap or overview
    reviewed: {},
    tpCounts: {},   // checklist item id -> count of faults ticked in mock scorer
    quizAns: {}     // qIdx -> optIdx
  };

  try {
    const saved = JSON.parse(localStorage.getItem('bbdc_stage3_v2') || '{}');
    if (saved.reviewed) state.reviewed = saved.reviewed;
    if (saved.quizAns) state.quizAns = saved.quizAns;
    if (saved.cur && NAV_PAGES.some((p) => p.id === saved.cur)) state.cur = saved.cur;
  } catch (e) {}

  function persist() {
    try {
      localStorage.setItem('bbdc_stage3_v2', JSON.stringify({
        cur: state.cur,
        reviewed: state.reviewed,
        quizAns: state.quizAns
      }));
    } catch (e) {}
  }

  let engine = null;
  let lastStepIdx = -1;
  let routesFrameLoaded = false;
  let routesFrameReady = false;
  let lastIframeRouteId = null;
  let pendingIframeRouteId = null;

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function getPage(id) {
    return NAV_PAGES.find((p) => p.id === id) || NAV_PAGES[0];
  }

  function renderSidebar() {
    const trackable = NAV_PAGES.filter((p) => p.kind === 'spot' || (p.kind === 'course' && !p.item.parent) || p.kind === 'seq' || p.kind === 'drive' || p.kind === 'lc' || p.kind === 'route');
    const doneCount = trackable.filter((p) => state.reviewed[p.id]).length;
    const pct = trackable.length ? Math.round((doneCount / trackable.length) * 100) : 0;
    document.getElementById('prog-text').textContent = `${doneCount} / ${trackable.length} reviewed`;
    document.getElementById('prog-pct').textContent = `${pct}%`;
    document.getElementById('prog-fill').style.width = `${pct}%`;

    const nav = document.getElementById('sidebar-nav');
    let html = '';

    // Overview
    html += `<div class="nav-section-hdr"><span>Start Here</span></div>`;
    html += navBtn(getPage('overview'));

    // Stage 3.01 (Real-Circuit High-Risk Spots)
    html += `<div class="nav-section-hdr"><span>Stage 3.01 · Circuit Spots (${D.stage31Spots.length})</span><span class="nav-section-badge">HARDEST</span></div>`;
    D.stage31Spots.forEach((sp, i) => {
      const active = state.cur === sp.id ? 'active' : '';
      const done = state.reviewed[sp.id] ? '<span class="nav-check">✓</span>' : '';
      const pill = sp.priority ? `<span class="nav-pill if-pill">${esc(sp.badge)}</span>` : '';
      html += `<button class="nav-item spot-item ${active}" data-nav="${sp.id}">
        <span class="nav-code">#${String(i + 1).padStart(2, '0')}</span>
        <span class="nav-label">${esc(sp.shortTitle)}</span>
        ${pill}${done}
      </button>`;
    });

    // Stage 3.02 - 3.10 Courses
    html += `<div class="nav-section-hdr"><span>Stage 3.02–3.10 · Manoeuvres</span></div>`;
    const curPage = getPage(state.cur);
    const openFamily = curPage.kind === 'course' ? (curPage.item.parent || curPage.item.id) : null;
    D.courses.forEach((c) => {
      const active = state.cur === c.id ? 'active' : '';
      const done = state.reviewed[c.id] ? '<span class="nav-check">✓</span>' : '';
      if (c.parent) {
        if (c.parent !== openFamily) return;
        html += `<button class="nav-item sub-item ${active}" data-nav="${c.id}">
          <span class="nav-code">${esc(c.code)}</span>
          <span class="nav-label">${esc(c.title.replace(/^Fix:\s*/, ''))}</span>
          ${done}
        </button>`;
        return;
      }
      const nFix = D.courses.filter((x) => x.parent === c.id).length;
      const pill = nFix ? `<span class="nav-pill fix-pill" title="${nFix} correction drills">${nFix} ${nFix === 1 ? "fix" : "fixes"}</span>` : '';
      html += `<button class="nav-item ${active}" data-nav="${c.id}">
        <span class="nav-code">${esc(c.code)}</span>
        <span class="nav-label">${esc(c.title.replace(/ \(.*\)/, ''))}</span>
        ${pill}${done}
      </button>`;
    });

    // Stage 3.12 Test sequences (14 Dec 2026): ten hard station orders, each step linked to its 3D drill
    if (SEQ.sequences.length && SEQUI) {
      html += `<div class="nav-section-hdr"><span>Stage 3.12 · Test Sequences (${SEQ.sequences.length})</span><span class="nav-section-badge">CHAINS</span></div>`;
      SEQ.sequences.forEach((q) => {
        const active = state.cur === q.id ? 'active' : '';
        const done = state.reviewed[q.id] ? '<span class="nav-check">✓</span>' : '';
        html += `<button class="nav-item ${active}" data-nav="${q.id}">
          <span class="nav-code">${esc(q.code.replace('SEQ ', 'Q'))}</span>
          <span class="nav-label">${esc(q.shortTitle)}</span>
          ${done}
        </button>`;
      });
    }

    // Stage 3.13 Full sequence drives (15 Dec 2026): each test sequence driven from its start to the gate in one clip
    if (DRV && DRV.drives.length) {
      html += `<div class="nav-section-hdr"><span>Stage 3.13 · Full Sequence Drives (${DRV.drives.length})</span><span class="nav-section-badge">DRIVE</span></div>`;
      DRV.drives.forEach((dv) => {
        const active = state.cur === dv.id ? 'active' : '';
        const done = state.reviewed[dv.id] ? '<span class="nav-check">✓</span>' : '';
        html += `<button class="nav-item ${active}" data-nav="${dv.id}">
          <span class="nav-code">${esc(dv.code)}</span>
          <span class="nav-label">${esc(dv.shortTitle)}</span>
          ${done}
        </button>`;
      });
    }

    // Stage 3.14 Short lane changes (16 Dec 2026): every lane change in the circuit with little room before a turn or stop line
    if (LC.clips.length) {
      html += `<div class="nav-section-hdr"><span>Stage 3.14 · Short Lane Changes (${LC.clips.length})</span><span class="nav-section-badge">LANES</span></div>`;
      LC.clips.forEach((lc) => {
        const active = state.cur === lc.id ? 'active' : '';
        const done = state.reviewed[lc.id] ? '<span class="nav-check">✓</span>' : '';
        html += `<button class="nav-item ${active}" data-nav="${lc.id}">
          <span class="nav-code">${esc(lc.code)}</span>
          <span class="nav-label">${esc(lc.shortTitle)}</span>
          ${done}
        </button>`;
      });
    }

    // Stage 3.11 Checklist & Quiz
    html += `<div class="nav-section-hdr"><span>Stage 3.11 · Evaluation</span></div>`;
    html += navBtn(getPage('checklist'));
    html += navBtn(getPage('quiz'));

    // Stage 4 Road Test Routes (1–8)
    if (R.ROUTES && R.ROUTES.length) {
      html += `<div class="nav-section-hdr"><span>Stage 4 · Test Routes (1–8)</span><span class="nav-section-badge" style="background:var(--blue-bg);color:var(--blue);border-color:var(--blue-border);">ROAD</span></div>`;
      R.ROUTES.forEach((rt) => {
        const pid = 'route-' + rt.id;
        const active = state.cur === pid ? 'active' : '';
        const done = state.reviewed[pid] ? '<span class="nav-check">✓</span>' : '';
        const cleanLabel = rt.shortTitle.replace(/^Route\s+\d+\s*·\s*/, '');
        html += `<button class="nav-item ${active}" data-nav="${pid}">
          <span class="route-dot" style="background:${esc(rt.color)}"></span>
          <span class="nav-code">${esc(rt.code)}</span>
          <span class="nav-label">${esc(cleanLabel)}</span>
          ${done}
        </button>`;
      });
    }

    nav.innerHTML = html;
    nav.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', () => openPage(el.getAttribute('data-nav')));
    });
  }

  function navBtn(p) {
    const active = state.cur === p.id ? 'active' : '';
    return `<button class="nav-item ${active}" data-nav="${p.id}">
      <span class="nav-code">${esc(p.code)}</span>
      <span class="nav-label">${esc(p.title)}</span>
    </button>`;
  }

  function postToRoutesFrame(payload) {
    const frame = document.getElementById('routes-sim-frame');
    if (frame && frame.contentWindow) {
      try { frame.contentWindow.postMessage(payload, '*'); } catch (e) {}
    }
  }

  let routesViewportVisible = false;

  function updateRoutesViewport(showRoutes, routeId) {
    const rtCard = document.getElementById('routes-viewport-card');
    if (!rtCard) return;
    routesViewportVisible = !!showRoutes;
    rtCard.style.display = showRoutes ? 'block' : 'none';
    if (!showRoutes) {
      if (routesFrameLoaded) {
        postToRoutesFrame({ type: 'bbdc-set-active', active: false });
      }
      return;
    }

    const rid = String(routeId || '1');
    const popout = document.getElementById('rt-btn-popout');
    if (popout) popout.href = './routes-sim.html?route=' + encodeURIComponent(rid);

    const frame = document.getElementById('routes-sim-frame');
    if (!frame) return;

    if (!routesFrameLoaded) {
      routesFrameLoaded = true;
      routesFrameReady = false;
      pendingIframeRouteId = rid;
      frame.addEventListener('load', () => {
        routesFrameReady = true;
        postToRoutesFrame({ type: 'bbdc-set-active', active: routesViewportVisible });
        if (pendingIframeRouteId && pendingIframeRouteId !== lastIframeRouteId) {
          postToRoutesFrame({ type: 'bbdc-select-route', route: pendingIframeRouteId });
        }
      }, { once: true });
      frame.src = './routes-sim.html?route=' + encodeURIComponent(rid) + '&embed=1&v=11';
    } else {
      pendingIframeRouteId = rid;
      postToRoutesFrame({ type: 'bbdc-set-active', active: true });
      if (routesFrameReady && rid !== lastIframeRouteId) {
        postToRoutesFrame({ type: 'bbdc-select-route', route: rid });
      }
    }
  }

  function updateViewportVisibility(show3D, scenario, overviewCam) {
    const vpCard = document.getElementById('viewport-card');
    vpCard.style.display = show3D ? 'block' : 'none';
    if (!show3D) {
      if (engine) {
        if (engine.playing) {
          engine.setPlaying(false);
          const btn = document.getElementById('btn-play');
          if (btn) btn.textContent = '▶';
        }
        if (typeof engine.setActive === 'function') engine.setActive(false);
      }
      return;
    }
    if (!engine) return;
    if (typeof engine.setActive === 'function') engine.setActive(true);

    if (scenario) {
      engine.setMode('watch');
      syncModeUI('watch');
      engine.loadScenario(scenario);
      if (overviewCam) {
        engine.setCameraMode('overview', true);
        syncCamUI('overview');
      } else {
        engine.setCameraMode('orbit', true);
        syncCamUI('orbit');
      }
      renderStepPills(scenario);
      const scrub = document.getElementById('vp-scrubber');
      scrub.max = String(scenario.duration);
      scrub.value = '0';
      document.getElementById('btn-play').textContent = engine.playing ? '⏸' : '▶';
    }
    setTimeout(() => engine.resize(), 30);
  }

  function renderStepPills(sc) {
    const strip = document.getElementById('step-strip');
    if (!sc || !sc.frames) { strip.innerHTML = ''; return; }
    strip.innerHTML = sc.frames.map((f, i) => `
      <button class="step-chip ${i === 0 ? 'active' : ''}" data-step="${i}">
        <span class="step-num">${String(i + 1).padStart(2, '0')}</span>
        <span>${esc(f[12].split('·')[0].trim())}</span>
      </button>
    `).join('');
    strip.querySelectorAll('[data-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-step'), 10);
        engine.jumpToStep(idx);
      });
    });
  }

  // Stage 3.13 drive pages switch Step-by-Step off; this remembers what it was so it can be put back
  let driveStepPrev = null;
  function setStepMode(on) {
    if (!engine) return;
    if (!!engine.stepByStep !== !!on) engine.setStepByStep(!!on);
    const b = document.getElementById('btn-step-mode');
    if (b) { b.classList.toggle('active', !!on); b.textContent = on ? '⏸ Step-by-Step: ON' : '▶ Continuous'; }
  }
  function leaveDrivePages() {
    if (driveStepPrev != null) { setStepMode(driveStepPrev); driveStepPrev = null; }
    const strip = document.getElementById('step-strip'); if (strip) strip.classList.remove('drv-strip');
    if (engine && engine.speedMult > 1.5) { engine.setSpeed(1.0); const sb = document.getElementById('btn-speed'); if (sb) sb.textContent = '1×'; }
  }

  function renderPageContent() {
    const page = getPage(state.cur);
    if (page.kind !== 'drive') leaveDrivePages();
    const body = document.getElementById('page-content');
    const hdr = document.getElementById('page-header');
    const idx = NAV_PAGES.findIndex((p) => p.id === state.cur);
    const prev = NAV_PAGES[idx - 1];
    const next = NAV_PAGES[idx + 1];

    // Header
    if (page.kind === 'overview') {
      hdr.innerHTML = `
        <div>
          <div class="lesson-kicker">BBDC Class 3A · Stage 3 Circuit &amp; Stage 4 Test Routes <span class="kicker-tag red">${D.stage31Spots.length} Stage 3.1 Spots</span> <span class="kicker-tag blue">8 Road Test Routes</span> <span class="kicker-tag green">1:1 Real-Scale 3D</span></div>
          <h1 class="lesson-title">Stage 3 Circuit &amp; Stage 4 Test Routes (1–8)</h1>
          <p class="lesson-subtitle">Interactive 1:1 BBDC Bukit Batok Circuit, Honda Jazz GK3 cockpit, and Bukit Batok / Choa Chu Kang Road Test Routes 1–8 — aligned with the Official BBDC Class 3A Handbook &amp; 2026 BTT/FTT rules.</p>
        </div>
        <div class="header-actions">
          <button class="btn amber-btn" id="jump-s31">Start Stage 3.1 #1 →</button>
          <button class="btn primary" id="jump-r1">Launch Test Route 1 →</button>
        </div>`;
      updateRoutesViewport(false);
      updateViewportVisibility(true, D.stage31Spots[0], true);
      body.innerHTML = buildOverviewHTML();
      document.getElementById('jump-s31').addEventListener('click', () => openPage('spot-01'));
      document.getElementById('jump-r1').addEventListener('click', () => openPage('route-1'));
      bindOverviewEvents(body);
    } else if (page.kind === 'spot') {
      const sp = page.item;
      const done = !!state.reviewed[sp.id];
      hdr.innerHTML = `
        <div>
          <div class="lesson-kicker">Stage 3.01 · Driving in Circuit · ${esc(sp.code)} <span class="kicker-tag red">${esc(sp.badge)}</span> <span class="kicker-tag blue">${esc(sp.handbookRef)}</span></div>
          <h1 class="lesson-title">${esc(sp.title)}</h1>
          <p class="lesson-subtitle">${esc(sp.location)}</p>
        </div>
        <div class="header-actions">
          <button class="btn ${done ? 'reviewed' : ''}" id="btn-review">${done ? '✓ Reviewed' : 'Mark Reviewed'}</button>
        </div>`;
      updateRoutesViewport(false);
      updateViewportVisibility(true, sp, false);
      body.innerHTML = buildSpotHTML(sp);
      bindReviewButton(sp.id);
    } else if (page.kind === 'course') {
      const c = page.item;
      const done = !!state.reviewed[c.id];
      const par = c.parent ? D.courses.find((x) => x.id === c.parent) : null;
      hdr.innerHTML = par ? `
        <div>
          <div class="lesson-kicker">Correction drill ${esc(c.code)} · ${esc(par.code)} ${esc(par.title.replace(/ \(.*\)/, ''))} <span class="kicker-tag red">MISTAKE → FIX</span> <span class="kicker-tag green">${esc(c.stationLabel)}</span></div>
          <h1 class="lesson-title">${esc(c.title)}</h1>
          <p class="lesson-subtitle">${esc(c.subtitle)}</p>
        </div>
        <div class="header-actions">
          <button class="btn" data-nav-to="${esc(par.id)}">← Back to ${esc(par.code)}</button>
          <button class="btn ${done ? 'reviewed' : ''}" id="btn-review">${done ? '✓ Reviewed' : 'Mark Reviewed'}</button>
        </div>` : `
        <div>
          <div class="lesson-kicker">Stage 3 · Subject ${esc(c.code)} <span class="kicker-tag blue">${esc(c.handbookRef)}</span> <span class="kicker-tag green">${esc(c.stationLabel)}</span></div>
          <h1 class="lesson-title">${esc(c.title)}</h1>
          <p class="lesson-subtitle">${esc(c.subtitle)}</p>
        </div>
        <div class="header-actions">
          <button class="btn ${done ? 'reviewed' : ''}" id="btn-review">${done ? '✓ Reviewed' : 'Mark Reviewed'}</button>
        </div>`;
      updateRoutesViewport(false);
      updateViewportVisibility(true, c, false);
      body.innerHTML = buildCourseHTML(c);
      bindReviewButton(c.id);
      document.querySelectorAll('[data-nav-to]').forEach((el) => el.addEventListener('click', () => openPage(el.getAttribute('data-nav-to'))));
    } else if (page.kind === 'seq') {
      const q = page.item;
      const done = !!state.reviewed[q.id];
      hdr.innerHTML = `
        <div>
          <div class="lesson-kicker">Stage 3.12 · Test Sequences · ${esc(q.code)} <span class="kicker-tag red">${q.tight} tight moves</span> <span class="kicker-tag blue">Handbook p. 128–131 &amp; p. 208</span></div>
          <h1 class="lesson-title">${esc(q.title)}</h1>
          <p class="lesson-subtitle">${esc(SEQUI.orderLine(q))}</p>
        </div>
        <div class="header-actions">
          <button class="btn ${done ? 'reviewed' : ''}" id="btn-review">${done ? '✓ Reviewed' : 'Mark Reviewed'}</button>
        </div>`;
      updateRoutesViewport(false);
      const first = SEQUI.firstClip(q);
      updateViewportVisibility(true, SEQUI.scenById(D, first.scen) || D.stage31Spots[0], false);
      body.innerHTML = SEQUI.build(q, { D, DIAG, active: first.idx });
      bindReviewButton(q.id);
      // Play another step's drill in the same viewport, keeping the camera the user chose
      const playClip = (id) => {
        const sc = SEQUI.scenById(D, id);
        if (!sc || !engine) return;
        lastStepIdx = -1;
        engine.setMode('watch');
        syncModeUI('watch');
        engine.loadScenario(sc);
        renderStepPills(sc);
        const scrub = document.getElementById('vp-scrubber');
        scrub.max = String(sc.duration);
        scrub.value = '0';
        document.getElementById('btn-play').textContent = engine.playing ? '⏸' : '▶';
      };
      SEQUI.bind(body, q, { D, play: playClip, open: openPage, active: first.idx });
    } else if (page.kind === 'drive') {
      const dv = page.item;
      const done = !!state.reviewed[dv.id];
      hdr.innerHTML = `
        <div>
          <div class="lesson-kicker">Stage 3.13 · Full Sequence Drives · ${esc(dv.code)} <span class="kicker-tag red">${dv.tight} tight moves</span> <span class="kicker-tag blue">about ${Math.round(dv.approxDur / 60)} min at 1×</span> <span class="kicker-tag green">SEQ ${dv.n} · start to gate</span></div>
          <h1 class="lesson-title">${esc(dv.title)}</h1>
          <p class="lesson-subtitle">${esc(DRV.orderLine(dv))}</p>
        </div>
        <div class="header-actions">
          <button class="btn ${done ? 'reviewed' : ''}" id="btn-review">${done ? '✓ Reviewed' : 'Mark Reviewed'}</button>
        </div>`;
      updateRoutesViewport(false);
      // the drive runs without stopping: Step-by-Step goes off here and comes back when you leave the 3.13 pages
      const wasDrive = !!(engine && engine.activeScenario && engine.activeScenario.isDrive);
      const camBefore = engine ? engine.camMode : '';
      if (engine && driveStepPrev == null) driveStepPrev = !!engine.stepByStep;
      setStepMode(false);
      updateViewportVisibility(true, dv, false);
      if (engine) {
        const cm = (wasDrive && ['chase', 'driver', 'top', 'orbit'].includes(camBefore)) ? camBefore : 'chase';
        engine.setCameraMode(cm, true);
        syncCamUI(cm);
      }
      body.innerHTML = DRV.build(dv);
      bindReviewButton(dv.id);
      DRV.bind(body, dv, { engine: () => engine, open: openPage });
    } else if (page.kind === 'lc') {
      const lc = page.item;
      const done = !!state.reviewed[lc.id];
      hdr.innerHTML = `
        <div>
          <div class="lesson-kicker">Stage 3.14 · Short Lane Changes · ${esc(lc.code)} <span class="kicker-tag red">${esc(lc.badge)}</span> <span class="kicker-tag blue">${esc(lc.handbookRef)}</span> <span class="kicker-tag green">${esc(lc.distance)} to get across</span></div>
          <h1 class="lesson-title">${esc(lc.title)}</h1>
          <p class="lesson-subtitle">${esc(lc.location)}</p>
        </div>
        <div class="header-actions">
          <button class="btn ${done ? 'reviewed' : ''}" id="btn-review">${done ? '✓ Reviewed' : 'Mark Reviewed'}</button>
        </div>`;
      updateRoutesViewport(false);
      updateViewportVisibility(true, lc, false);
      body.innerHTML = buildLaneHTML(lc);
      bindReviewButton(lc.id);
      document.querySelectorAll('[data-nav-to]').forEach((el) => el.addEventListener('click', () => openPage(el.getAttribute('data-nav-to'))));
    } else if (page.kind === 'checklist') {
      hdr.innerHTML = `
        <div>
          <div class="lesson-kicker">Stage 3.11 · Official Final Assessment <span class="kicker-tag red">1 IF or ≥ 20 DP = FAIL</span> <span class="kicker-tag blue">Handbook p. 204–207</span></div>
          <h1 class="lesson-title">Official BBDC Class 3A TP Checklist &amp; Mock Scorer</h1>
          <p class="lesson-subtitle">Audited directly against scanned Handbook pages 204–207 — including every Immediate Failure circle and free diagonal warning box (1st reverse in S-Course/Crank/Dir. Change = 0 DP!). Click + / − to simulate a test run.</p>
        </div>
        <div class="header-actions">
          <button class="btn" id="btn-reset-tp">Reset Scorer</button>
        </div>`;
      updateRoutesViewport(false);
      updateViewportVisibility(false);
      body.innerHTML = buildChecklistHTML();
      bindChecklistEvents(body);
    } else if (page.kind === 'quiz') {
      hdr.innerHTML = `
        <div>
          <div class="lesson-kicker">Stage 3.11 · Self-Test <span class="kicker-tag red">Heavy Stage 3.1 Focus</span></div>
          <h1 class="lesson-title">Stage 3 Comprehensive Mastery Quiz</h1>
          <p class="lesson-subtitle">16 scenario-based questions testing the Small Yellow Box, sudden pre/post-turn lane switches, blind-wall stop lines, number-sign rules, Honda Jazz sighting points, and official TP penalties.</p>
        </div>
        <div class="header-actions">
          <button class="btn" id="btn-reset-quiz">Reset Quiz</button>
        </div>`;
      updateRoutesViewport(false);
      updateViewportVisibility(false);
      body.innerHTML = buildQuizHTML();
      bindQuizEvents(body);
    } else if (page.kind === 'route') {
      const rt = page.item;
      const pid = page.id;
      const done = !!state.reviewed[pid];
      hdr.innerHTML = `
        <div>
          <div class="lesson-kicker">Stage 4 · Road Test Routes · ${esc(rt.code)} <span class="kicker-tag blue">${esc(rt.handbookRef)}</span> <span class="kicker-tag green">Max ${esc(rt.maxSpeed)}</span></div>
          <h1 class="lesson-title"><span class="route-dot" style="background:${esc(rt.color)};width:12px;height:12px;margin-right:8px;vertical-align:middle;"></span>${esc(rt.title)}</h1>
          <p class="lesson-subtitle">Real-scale 3D Bukit Batok / Choa Chu Kang road network linked straight out of BBDC Gate 50 (90° perpendicular to Bukit Batok West Ave 5). Drive manually (WASD / pedals) or run Auto Playback with reactive LTA traffic lights, buses, cyclists &amp; pedestrians.</p>
        </div>
        <div class="header-actions">
          <button class="btn ${done ? 'reviewed' : ''}" id="btn-review">${done ? '✓ Reviewed' : 'Mark Reviewed'}</button>
        </div>`;
      updateViewportVisibility(false);
      updateRoutesViewport(true, rt.id);
      body.innerHTML = buildRouteHTML(rt);
      bindReviewButton(pid);
    }

    // Footer Prev/Next navigation
    const fnav = document.getElementById('footer-nav');
    fnav.innerHTML = `
      <div>${prev ? `<button class="btn" id="btn-prev">← ${esc(prev.code)} ${esc(prev.title)}</button>` : ''}</div>
      <div>${next ? `<button class="btn primary" id="btn-next">${esc(next.code)} ${esc(next.title)} →</button>` : ''}</div>
    `;
    if (prev) document.getElementById('btn-prev').addEventListener('click', () => openPage(prev.id));
    if (next) document.getElementById('btn-next').addEventListener('click', () => openPage(next.id));
  }

  function buildOverviewHTML() {
    const spotsGrid = D.stage31Spots.map((sp, i) => `
      <div class="spot-card ${sp.priority ? 'priority' : ''}" data-open-spot="${sp.id}">
        <div class="spot-card-top">
          <span class="spot-num">SPOT #${String(i + 1).padStart(2, '0')} · ${esc(sp.code)}</span>
          <span class="pen-tag ${sp.priority ? 'if' : 'dp'}">${esc(sp.badge)}</span>
        </div>
        <div class="spot-title">${esc(sp.title)}</div>
        <div class="spot-loc">${esc(sp.handbookRef)}</div>
        <div class="spot-desc">${esc(sp.summary.slice(0, 140))}…</div>
      </div>
    `).join('');

    return `
      <div class="alert-banner crimson">
        <div class="alert-icon">⚠️</div>
        <div class="alert-body">
          <h4>Why Stage 3.1 Is the Hardest &amp; Most Frequently Tested Part of BBDC Circuit Driving</h4>
          <p>Stage 3.01 applies continuously between EVERY station across <strong>${D.stage31Spots.length} distinct high-risk spots</strong>. Unlike parking bays where you pause and think, Stage 3.1 compresses narrow 3.5 m lanes, <strong>two small yellow boxes + straight-through large yellow box traps</strong>, <strong>sudden lane switches before and after turns</strong> (West 4-Lane → Stn 3/38, Stn 41 → Right BEFORE 45, <strong>17 Right → 46 Right</strong>, North WB → Central SB Arrow), <strong>2.35 m blind walls with stop lines that have NO stop sign</strong>, and short 2–3 car traffic lights.</p>
        </div>
      </div>

      <div class="section-block">
        <div class="section-title"><span>Interactive BBDC Circuit Map — Click Any of the ${D.stage31Spots.length} Stage 3.1 Pins to Drill in 3D</span><span>Handbook p. 208 (1:1 Scale)</span></div>
        <div class="grid-2" style="grid-template-columns: 1.05fr 1fr; align-items: start;">
          <div class="diagram-frame">
            ${DIAG.renderCircuitMapSVG(null)}
            <div class="diagram-caption"><strong>Interactive 1:1 Circuit Map.</strong> Click any red (IF / Extreme) or amber (Hazard) numbered pin to jump straight into that spot’s step-by-step 3D drill &amp; live mirror view. Double-click the 3D scene to proceed step by step!</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div class="card">
              <h3>The 5 Golden Laws of BBDC Stage 3.1</h3>
              <div class="sighting-row"><span class="sighting-badge warn">LAW 1</span><div><strong>Small Yellow Box Rule (Stn 31 &amp; Stn 4/5):</strong> Never enter unless space PAST the box is empty. One car queued at the central stop line = STOP BEFORE Z=117.6 so Station 31 cars exit freely!</div></div>
              <div class="sighting-row"><span class="sighting-badge warn">LAW 2</span><div><strong>Sudden Pre/Post-Turn Lane Switch:</strong> Slow down to ~10–12 km/h to expand reaction distance, then ALWAYS run full <em>Center Mirror → Signal → Side Mirror → Blind Spot (~1s)</em>. Skipping checks = IF (#38)!</div></div>
              <div class="sighting-row"><span class="sighting-badge">LAW 3</span><div><strong>Number Sign Turn Rule:</strong> Turn <strong>LEFT AFTER</strong> the blue number sign (p.129: 25, 41, 19); turn <strong>RIGHT BEFORE</strong> the blue number sign (p.130: 45). Never turn right from the left lane (IF #53)!</div></div>
              <div class="sighting-row"><span class="sighting-badge">LAW 4</span><div><strong>Outer → Outer Dual Turns:</strong> Turning left from an outer lane MUST land in the outer lane first (4 DP #51c / 6 DP #31 if you drift inner). Straighten first, then switch lanes!</div></div>
              <div class="sighting-row"><span class="sighting-badge warn">LAW 5</span><div><strong>Blind Wall 2-Stage Stop:</strong> Complete 0 km/h stop behind ANY solid white stop line even with NO stop sign (IF #52!), then inch forward slowly past the 2.35 m wall to scan!</div></div>
            </div>
            <div class="card">
              <h3>Quick Jump: Stage 3.02–3.10 Courses</h3>
              <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">
                ${D.courses.filter((c) => !c.parent).map((c) => `<button class="btn sm" data-open-course="${c.id}">${esc(c.code)} ${esc(c.title.split('(')[0].trim())}</button>`).join('')}
              </div>
            </div>
            ${R.ROUTES && R.ROUTES.length ? `
            <div class="card">
              <h3>Stage 4 · Road Test Routes (1–8) — 3D Simulator</h3>
              <p>Exit Station 50 <strong>straight out (90° perpendicular)</strong> to Bukit Batok West Ave 5; returning turns <strong>left into the straight road</strong>, then <strong>left into the circuit</strong>.</p>
              <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
                ${R.ROUTES.map((rt) => `<button class="btn sm" data-open-route="route-${rt.id}"><span class="route-dot" style="background:${esc(rt.color)};margin-right:5px;"></span>${esc(rt.code)} ${esc(rt.shortTitle.replace(/^Route\s+\d+\s*·\s*/, ''))}</button>`).join('')}
              </div>
            </div>` : ''}
          </div>
        </div>
      </div>

      <div class="section-block">
        <div class="section-title"><span>All ${D.stage31Spots.length} Stage 3.1 High-Risk Circuit Spots (Click Any Card to Launch 3D Drill)</span><span>Red = Immediate Failure / Extreme Priority</span></div>
        <div class="grid-3">${spotsGrid}</div>
      </div>
    `;
  }

  // The lesson's own corrections, kept apart from its steps: one row per step that has a correction.
  // Click a row to jump the 3D drill to that step.
  function buildCorrectionsHTML(l) {
    const rows = (l.steps || []).map((st, i) => ({ st: st || {}, i })).filter((r) => r.st.fix);
    if (!rows.length) return '';
    const fr = l.frames || [];
    const name = (st) => st.mistake || String(st.fix).split('?')[0];
    return `
      <div class="section-block">
        <div class="section-title"><span>If It Goes Wrong in the Test: Corrections for This Lesson</span><span>Click a row to see that step in 3D</span></div>
        <div class="card">
          ${rows.map(({ st, i }) => `
            <div class="sighting-row corr-row" style="cursor:pointer;" data-jump-step="${i}">
              <span class="sighting-badge warn">STEP ${i + 1}</span>
              <div>
                <strong>${esc(name(st))}</strong>${fr[i] ? ` <span class="step-meta">(${esc(String(fr[i][12] || '').split('·')[0].trim())})</span>` : ''}
                <div class="corr-fix">${esc(st.fix)}</div>
              </div>
            </div>`).join('')}
        </div>
      </div>`;
  }

  // Stage 3.14 short lane change page: briefing, the routine, the clip's steps, faults
  function buildLaneHTML(lc) {
    const whyHtml = lc.whyHard.map((t, i) => `
      <div class="kp-row"><span class="kp-num">${String(i + 1).padStart(2, '0')}</span><span class="kp-text">${esc(t)}</span></div>`).join('');
    const routine = ['Centre mirror and ease off', 'Signal', 'Side mirror on that side', 'Blind spot (about 1 second)', 'Move across smoothly, no diagonal sweep', 'Straighten in the new lane', 'Blind spot again before the turn']
      .map((t, i) => `<div class="kp-row"><span class="kp-num">${i + 1}</span><span class="kp-text">${esc(t)}</span></div>`).join('');
    const frames = lc.frames || [];
    const stepsHtml = lc.steps.map((st, i) => {
      const f = frames[i];
      const markLine = st.mark ? `<div class="cue-line mark"><span class="cue-k">👁️ Mark</span><span>${esc(st.mark)}</span></div>` : '';
      const mirLine = st.mirrorNote ? `<div class="cue-line mirror"><span class="cue-k">🪞 Mirror</span><span>${esc(st.mirrorNote)}</span></div>` : '';
      const actLine = st.action ? `<div class="cue-line action"><span class="cue-k">🎯 Do now</span><span>${esc(st.action)}</span></div>` : '';
      const meta = f ? `<span class="step-meta">(${f[0].toFixed(1)}s · ${String(f[11] || 'none').toUpperCase()})</span>` : '';
      const warn = f && String(f[11] || '').startsWith('bs_') ? 'warn' : '';
      return `
      <div class="sighting-row" style="cursor:pointer;" data-jump-step="${i}">
        <span class="sighting-badge ${warn}">STEP ${i + 1}</span>
        <div><strong>${esc(st.title)}</strong> ${meta}${markLine}${mirLine}${actLine}<div class="step-desc">${esc(st.desc)}</div></div>
      </div>`;
    }).join('');
    const penRows = lc.tpPenalties.map((p) => `
      <tr><td style="font-family:var(--font-mono);font-weight:700;width:72px;">${esc(p.item)}</td><td>${esc(p.text)}</td>
      <td style="text-align:right;width:130px;"><span class="pen-tag ${p.pen.includes('IF') ? 'if' : 'dp'}">${esc(p.pen)}</span></td></tr>`).join('');
    const rel = D.stage31Spots.find((s) => s.id === lc.related);
    const others = LC.clips.map((c) => `<button class="btn ${c.id === lc.id ? 'reviewed' : ''}" data-nav-to="${esc(c.id)}">${esc(c.code)} ${esc(c.shortTitle)}</button>`).join(' ');
    return `
      <div class="alert-banner crimson">
        <div class="alert-icon">🚨</div>
        <div class="alert-body">
          <h4>Short lane change · ${esc(lc.distance)} to get across</h4>
          <p>${esc(lc.summary)}</p>
          <p><strong>Tester:</strong> "${esc(lc.say)}"</p>
        </div>
      </div>
      <div class="section-block">
        <div class="section-title"><span>The routine, every time, however short the gap</span><span>Mirror · signal · mirror · blind spot</span></div>
        <div class="kp-grid">${routine}</div>
      </div>
      <div class="section-block">
        <div class="section-title"><span>Why this one catches learners</span></div>
        <div class="kp-grid">${whyHtml}</div>
      </div>
      <div class="section-block">
        <div class="section-title"><span>Step-by-Step 3D Clip (Click Any Step to Scrub 3D Scene)</span><span>${lc.steps.length} Steps</span></div>
        <div class="card">${stepsHtml}</div>
      </div>
      <div class="section-block">
        <div class="section-title"><span>Diagram</span><span>${rel ? `<button class="btn" data-nav-to="${esc(rel.id)}">Circuit spot ${esc(rel.code)}</button>` : ''}</span></div>
        <div class="grid-2" style="grid-template-columns: 1.35fr 0.85fr; align-items: start;">
          <div>${DIAG.renderDiagram(lc.diagram)}</div>
          <div class="diagram-frame">${DIAG.renderCircuitMapSVG(lc.related)}</div>
        </div>
      </div>
      <div class="section-block">
        <div class="section-title"><span>Faults the tester marks here</span><span>Handbook p. 204–207</span></div>
        <table class="tp-table"><tbody>${penRows}</tbody></table>
      </div>
      <div class="section-block">
        <div class="section-title"><span>All short lane changes</span></div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">${others}</div>
      </div>`;
  }

  function buildSpotHTML(sp) {
    const whyHtml = sp.whyHard.map((t, i) => `
      <div class="kp-row">
        <span class="kp-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="kp-text">${esc(t)}</span>
      </div>
    `).join('');

    const stepsHtml = sp.frames.map((f, i) => {
      const st = (sp.steps && sp.steps[i]) || {};
      const markLine = st.mark ? `<div class="cue-line mark"><span class="cue-k">👁️ Mark</span><span>${esc(st.mark)}</span></div>` : '';
      const mirLine = st.mirrorNote ? `<div class="cue-line mirror"><span class="cue-k">🪞 Mirror</span><span>${esc(st.mirrorNote)}</span></div>` : '';
      const actLine = st.action ? `<div class="cue-line action"><span class="cue-k">🎯 Do now</span><span>${esc(st.action)}</span></div>` : '';
      return `
      <div class="sighting-row" style="cursor:pointer;" data-jump-step="${i}">
        <span class="sighting-badge ${f[11].startsWith('bs_') ? 'warn' : ''}">STEP ${i + 1}</span>
        <div>
          <strong>${esc(f[12])}</strong> <span class="step-meta">(${f[0].toFixed(1)}s · Gear ${f[9]} · ${f[11].toUpperCase()})</span>
          ${markLine}${mirLine}${actLine}
          <div class="step-desc">${esc(f[13])}</div>
        </div>
      </div>`;
    }).join('');

    const penRows = sp.tpPenalties.map((p) => `
      <tr>
        <td style="font-family:var(--font-mono);font-weight:700;width:72px;">${esc(p.item)}</td>
        <td>${esc(p.text)}</td>
        <td style="text-align:right;width:130px;"><span class="pen-tag ${p.pen.includes('IF') ? 'if' : 'dp'}">${esc(p.pen)}</span></td>
      </tr>
    `).join('');

    return `
      <div class="alert-banner ${sp.priority ? 'crimson' : 'amber'}">
        <div class="alert-icon">${sp.priority ? '🚨' : '⚡'}</div>
        <div class="alert-body">
          <h4>Scenario Briefing — ${esc(sp.shortTitle)}</h4>
          <p>${esc(sp.summary)}</p>
        </div>
      </div>

      <div class="section-block">
        <div class="section-title"><span>Why Learners Fail Here &amp; How to Master It</span><span>Tip: Switch 3D camera to Driver POV + Live Mirrors!</span></div>
        <div class="kp-grid">${whyHtml}</div>
      </div>

      <div class="section-block">
        <div class="section-title"><span>Tactical Diagram &amp; Exact Circuit Position</span><span>${esc(sp.handbookRef)}</span></div>
        <div class="grid-2" style="grid-template-columns: 1.35fr 0.85fr; align-items: start;">
          <div>${DIAG.renderDiagram(sp.diagram)}</div>
          <div class="diagram-frame">
            ${DIAG.renderCircuitMapSVG(sp.id)}
            <div class="diagram-caption"><strong>Current Spot Highlighted.</strong> Click any other pin to switch immediately.</div>
          </div>
        </div>
      </div>

      <div class="section-block">
        <div class="section-title"><span>Step-by-Step 3D Drill Breakdown (Click Any Step to Scrub 3D Scene)</span><span>${sp.frames.length} Steps</span></div>
        <div class="card">${stepsHtml}</div>
      </div>

      ${buildCorrectionsHTML(sp)}

      <div class="section-block">
        <div class="section-title"><span>Exact Official BBDC TP Penalties at This Spot</span><span>Handbook p. 204–207</span></div>
        <table class="tp-table">
          <thead><tr><th>Item</th><th>Test Assessment Criterion</th><th style="text-align:right;">Official Penalty</th></tr></thead>
          <tbody>${penRows}</tbody>
        </table>
      </div>
    `;
  }

  function buildCourseHTML(c) {
    const kpHtml = c.keyPoints.map((t, i) => `
      <div class="kp-row">
        <span class="kp-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="kp-text">${esc(t)}</span>
      </div>
    `).join('');

    const sightHtml = (c.sightings || []).map((s) => `
      <div class="sighting-row">
        <span class="sighting-badge">${esc(s.tag)}</span>
        <div><strong>${esc(s.title)}</strong><div style="font-size:14.5px;color:var(--ink-muted);margin-top:2px;">${esc(s.desc)}</div></div>
      </div>
    `).join('');

    const corrHtml = (c.corrective || []).length ? `
      <div class="section-block">
        <div class="section-title"><span>Official Corrective Actions (Stop BEFORE Kerb Contact!)</span><span>1st Reverse = FREE in Narrow Courses!</span></div>
        <div class="card">
          ${c.corrective.map((x) => `
            <div class="sighting-row">
              <span class="sighting-badge warn">${esc(x.tag)}</span>
              <div style="flex:1;"><strong>${esc(x.title)}</strong><div style="font-size:14.5px;color:var(--ink-muted);margin-top:2px;">${esc(x.desc)}</div></div>
              ${x.drill ? `<button class="btn sm drill-btn" data-nav-to="${esc(x.drill)}">▶ Watch ${esc(x.drill)}</button>` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    ` : '';

    const stepsHtml = buildCorrectionsHTML(c);
    const drills = D.courses.filter((x) => x.parent === c.id);
    const drillsHtml = drills.length ? `
      <div class="section-block">
        <div class="section-title"><span>Correction Drills: Watch Each Fix in 3D</span><span>${drills.length} drills · ${esc(drills[0].code)}–${esc(drills[drills.length - 1].code)}</span></div>
        <div class="card drill-list">
          ${drills.map((d) => `
            <button class="drill-row" data-nav-to="${esc(d.id)}">
              <span class="drill-code">${esc(d.code)}</span>
              <span class="drill-body"><strong>${esc(d.title.replace(/^Fix:\s*/, ''))}</strong><span>${esc(d.subtitle)}</span></span>
              <span class="drill-go">▶ Watch</span>
            </button>
          `).join('')}
        </div>
      </div>` : '';

    const penRows = c.tpPenalties.map((p) => `
      <tr>
        <td style="font-family:var(--font-mono);font-weight:700;width:88px;">${esc(p.item)}</td>
        <td>${esc(p.text)}</td>
        <td style="text-align:right;width:140px;"><span class="pen-tag ${p.pen.includes('IF') ? 'if' : (p.pen.startsWith('0') ? 'free' : 'dp')}">${esc(p.pen)}</span></td>
      </tr>
    `).join('');

    return `
      <div class="alert-banner emerald">
        <div class="alert-icon">⏱️</div>
        <div class="alert-body">
          <h4>Stipulated Limit &amp; Real Circuit Location</h4>
          <p><strong>${esc(c.timeLimit)}</strong> &middot; Practised at: ${esc(c.stationLabel)}. Use <strong>Driver POV</strong> in the 3D scene above to inspect actual Honda Jazz GK3 sighting angles, or switch to <strong>Drive Circuit</strong> to practise it yourself!</p>
        </div>
      </div>

      <div class="section-block">
        <div class="section-title"><span>${c.parent ? 'The Mistake, How You Notice It, and the Fix' : 'Official Handbook Procedure &amp; Key Points'}</span><span>${esc(c.handbookRef)}</span></div>
        <div class="kp-grid">${kpHtml}</div>
      </div>

      <div class="section-block">
        <div class="section-title"><span>Honda Jazz GK3 Sighting Points &amp; Tactical Diagram</span><span>Switch 3D view to Driver POV to verify!</span></div>
        <div class="grid-2" style="align-items: start;">
          <div class="card">${sightHtml}</div>
          <div>${DIAG.renderDiagram(c.diagram)}</div>
        </div>
      </div>

      ${stepsHtml}

      ${drillsHtml}

      ${corrHtml}

      <div class="section-block">
        <div class="section-title"><span>Official TP Demerit &amp; Immediate Failure Items</span><span>Handbook p. 204–207</span></div>
        <table class="tp-table">
          <thead><tr><th>Item</th><th>Test Assessment Criterion</th><th style="text-align:right;">Official Penalty</th></tr></thead>
          <tbody>${penRows}</tbody>
        </table>
      </div>
    `;
  }

  function calcTPScore() {
    let totalDP = 0;
    let totalIF = 0;
    D.checklist.forEach((grp) => {
      grp.items.forEach((it) => {
        const cnt = state.tpCounts[it.id] || 0;
        if (!cnt) return;
        if (it.type === 'IF') {
          totalIF += cnt;
        } else if (it.type === 'DP_IF4') {
          if (cnt >= 4) totalIF += 1;
          const billable = Math.max(0, Math.min(cnt, 3) - (it.free || 0));
          totalDP += billable * it.pts;
        } else {
          const billable = Math.max(0, cnt - (it.free || 0));
          totalDP += billable * it.pts;
        }
      });
    });
    return { totalDP, totalIF, passed: totalIF === 0 && totalDP < 20 };
  }

  function buildChecklistHTML() {
    const sc = calcTPScore();
    let html = `
      <div class="score-summary">
        <div class="score-metric"><span>Immediate Failures</span><strong style="color:${sc.totalIF ? '#f87171' : '#34d399'}">${sc.totalIF}</strong></div>
        <div class="score-metric"><span>Accumulated Demerit Points</span><strong style="color:${sc.totalDP >= 20 ? '#f87171' : '#fbbf24'}">${sc.totalDP} / 19 max</strong></div>
        <div class="score-status ${sc.passed ? 'pass' : 'fail'}">${sc.passed ? '✓ PASSING MOCK RUN' : '✕ FAILED (1 IF or ≥ 20 DP)'}</div>
      </div>
    `;

    D.checklist.forEach((grp) => {
      html += `<div class="section-block"><div class="section-title"><span>${esc(grp.group)}</span><span>Click + to log mock fault</span></div><table class="tp-table"><thead><tr><th style="width:52px;">#</th><th>Official Assessment Item</th><th style="width:165px;">Penalty Rule</th><th style="width:118px;text-align:right;">Mock Count</th></tr></thead><tbody>`;
      grp.items.forEach((it) => {
        const cnt = state.tpCounts[it.id] || 0;
        let badge = it.type === 'IF'
          ? '<span class="pen-tag if">IMMEDIATE FAILURE</span>'
          : `<span class="pen-tag dp">${it.pts} DP${it.free ? ` (${it.free} free)` : ''}</span>`;
        if (it.note) badge += `<div style="font-size:12.5px;color:var(--ink-soft);margin-top:2px;">${esc(it.note)}</div>`;
        html += `<tr style="${cnt > 0 ? 'background:#fff9eb;' : ''}">
          <td style="font-family:var(--font-mono);font-weight:700;">#${it.id}</td>
          <td>${esc(it.text)} ${it.stage31 ? '<span class="nav-pill" style="margin-left:6px;">S3.1</span>' : ''}</td>
          <td>${badge}</td>
          <td style="text-align:right;white-space:nowrap;">
            <button class="btn sm" data-tp-dec="${it.id}">−</button>
            <span style="display:inline-block;width:24px;text-align:center;font-family:var(--font-mono);font-weight:700;">${cnt}</span>
            <button class="btn sm" data-tp-inc="${it.id}">+</button>
          </td>
        </tr>`;
      });
      html += `</tbody></table></div>`;
    });
    return html;
  }

  function buildQuizHTML() {
    const qs = D.quiz;
    const answered = Object.keys(state.quizAns).length;
    const correct = qs.filter((q, i) => state.quizAns[i] === q.a).length;

    let html = `
      <div class="score-summary">
        <div class="score-metric"><span>Questions Answered</span><strong>${answered} / ${qs.length}</strong></div>
        <div class="score-metric"><span>Correct Score</span><strong style="color:#34d399">${correct} / ${qs.length}</strong></div>
        <div class="score-status ${correct >= 14 ? 'pass' : 'fail'}" style="${answered < qs.length ? 'background:#1e3a5f;color:#bae6fd;' : ''}">${answered < qs.length ? 'IN PROGRESS' : (correct >= 14 ? '✓ STAGE 3 READY!' : 'REVIEW MISSED SPOTS')}</div>
      </div>
    `;

    qs.forEach((q, qi) => {
      const picked = state.quizAns[qi];
      const hasAns = picked !== undefined;
      html += `<div class="quiz-card">
        <div style="font-size:12.5px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--amber);margin-bottom:4px;">Q${qi + 1} · ${esc(q.tag)}</div>
        <div class="quiz-q">${esc(q.q)}</div>
        ${q.opts.map((op, oi) => {
          let cls = '';
          let mark = String.fromCharCode(65 + oi) + '.';
          if (hasAns) {
            if (oi === q.a) { cls = 'correct'; mark = '✓'; }
            else if (oi === picked) { cls = 'wrong'; mark = '✕'; }
          }
          return `<button class="quiz-opt ${cls}" data-q="${qi}" data-o="${oi}" ${hasAns ? 'disabled' : ''}>
            <span style="font-family:var(--font-mono);font-weight:700;width:18px;flex:none;">${mark}</span>
            <span>${esc(op)}</span>
          </button>`;
        }).join('')}
        ${hasAns ? `<div class="quiz-why"><strong>Explanation:</strong> ${esc(q.why)}</div>` : ''}
      </div>`;
    });
    return html;
  }

  function buildRouteHTML(rt) {
    const hlHtml = (rt.highlights || []).map((t, i) => `
      <div class="kp-row">
        <span class="kp-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="kp-text">${esc(t)}</span>
      </div>
    `).join('');

    const turnsHtml = (rt.turns || []).map((t, i) => `
      <div class="sighting-row">
        <span class="sighting-badge ${i === 0 || i === rt.turns.length - 1 ? 'ok' : ''}">STEP ${i + 1}</span>
        <div>
          <div style="font-size:15px;color:var(--ink);line-height:1.45;">${esc(t)}</div>
        </div>
      </div>
    `).join('');

    const trapRows = (rt.traps || []).map((p) => `
      <tr>
        <td style="font-family:var(--font-mono);font-weight:700;width:72px;">${esc(p.item)}</td>
        <td>${esc(p.text)}</td>
        <td style="text-align:right;width:130px;"><span class="pen-tag ${p.pen.includes('IF') ? 'if' : 'dp'}">${esc(p.pen)}</span></td>
      </tr>
    `).join('');

    return `
      <div class="route-metrics-strip">
        <div class="route-metric-card"><div class="rm-k">Route Length</div><div class="rm-v">${esc(rt.distanceKm)}</div></div>
        <div class="route-metric-card"><div class="rm-k">Max Speed Limit</div><div class="rm-v">${esc(rt.maxSpeed)}</div></div>
        <div class="route-metric-card"><div class="rm-k">U-Turn Zone</div><div class="rm-v">${esc(rt.uturns)}</div></div>
        <div class="route-metric-card"><div class="rm-k">Official Source</div><div class="rm-v">${esc(rt.handbookRef)}</div></div>
      </div>

      <div class="gate50-grid">
        <div class="alert-banner emerald" style="margin-bottom:0;">
          <div class="alert-icon">🚪</div>
          <div class="alert-body">
            <h4>Gate 50 Exit (Straight Out 90° Perpendicular)</h4>
            <p>${esc(rt.gate50Exit)}</p>
          </div>
        </div>
        <div class="alert-banner amber" style="margin-bottom:0;">
          <div class="alert-icon">↩️</div>
          <div class="alert-body">
            <h4>Gate 50 Return (Left into Straight Road → Left into Circuit)</h4>
            <p>${esc(rt.gate50Return)}</p>
          </div>
        </div>
      </div>

      <div class="section-block">
        <div class="section-title"><span>Key Road Hazards &amp; LTA Discipline</span><span>Tip: Click "Inspect Gate 50" or press Play / WASD above</span></div>
        <div class="kp-grid">${hlHtml}</div>
      </div>

      <div class="section-block">
        <div class="section-title"><span>Official Turn-by-Turn Test Route Sequence</span><span>${(rt.turns || []).length} Checkpoints</span></div>
        <div class="card">${turnsHtml}</div>
      </div>

      <div class="section-block">
        <div class="section-title"><span>High-Risk TP Road Faults on ${esc(rt.code)}</span><span>Handbook p. 204–207 &amp; pp. 209–212</span></div>
        <table class="tp-table">
          <thead><tr><th>Item</th><th>Test Assessment Criterion</th><th style="text-align:right;">Official Penalty</th></tr></thead>
          <tbody>${trapRows}</tbody>
        </table>
      </div>
    `;
  }

  function bindOverviewEvents(container) {
    container.querySelectorAll('[data-open-spot]').forEach((el) => {
      el.addEventListener('click', () => openPage(el.getAttribute('data-open-spot')));
    });
    container.querySelectorAll('[data-open-course]').forEach((el) => {
      el.addEventListener('click', () => openPage(el.getAttribute('data-open-course')));
    });
    container.querySelectorAll('[data-open-route]').forEach((el) => {
      el.addEventListener('click', () => openPage(el.getAttribute('data-open-route')));
    });
    container.querySelectorAll('.map-pin').forEach((el) => {
      el.addEventListener('click', () => openPage(el.getAttribute('data-spot-id')));
    });
  }

  function bindReviewButton(id) {
    const b = document.getElementById('btn-review');
    if (b) b.addEventListener('click', () => {
      state.reviewed[id] = !state.reviewed[id];
      persist();
      renderSidebar();
      renderPageContent();
    });
    document.querySelectorAll('[data-jump-step]').forEach((el) => {
      el.addEventListener('click', () => {
        engine.jumpToStep(parseInt(el.getAttribute('data-jump-step'), 10));
        document.getElementById('viewport-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    document.querySelectorAll('.map-pin').forEach((el) => {
      el.addEventListener('click', () => openPage(el.getAttribute('data-spot-id')));
    });
  }

  function bindChecklistEvents(container) {
    container.querySelectorAll('[data-tp-inc]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.getAttribute('data-tp-inc');
        state.tpCounts[id] = (state.tpCounts[id] || 0) + 1;
        renderPageContent();
      });
    });
    container.querySelectorAll('[data-tp-dec]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.getAttribute('data-tp-dec');
        state.tpCounts[id] = Math.max(0, (state.tpCounts[id] || 0) - 1);
        renderPageContent();
      });
    });
    const rst = document.getElementById('btn-reset-tp');
    if (rst) rst.addEventListener('click', () => { state.tpCounts = {}; renderPageContent(); });
  }

  function bindQuizEvents(container) {
    container.querySelectorAll('[data-q]').forEach((el) => {
      el.addEventListener('click', () => {
        const qi = parseInt(el.getAttribute('data-q'), 10);
        const oi = parseInt(el.getAttribute('data-o'), 10);
        state.quizAns[qi] = oi;
        persist();
        renderPageContent();
      });
    });
    const rst = document.getElementById('btn-reset-quiz');
    if (rst) rst.addEventListener('click', () => { state.quizAns = {}; persist(); renderPageContent(); });
  }

  function openPage(id) {
    state.cur = id;
    if (window.Stage3Voice) window.Stage3Voice.stop();
    lastStepIdx = -1;
    persist();
    renderSidebar();
    renderPageContent();
    document.getElementById('main-pane').scrollTop = 0;
  }

  function syncModeUI(mode) {
    document.getElementById('mode-watch').classList.toggle('active', mode === 'watch');
    document.getElementById('mode-drive').classList.toggle('drive-active', mode === 'drive');
    document.getElementById('viewport-controls').classList.toggle('hidden', mode !== 'watch');
    document.getElementById('step-strip').classList.toggle('hidden', mode !== 'watch');
    document.getElementById('drive-help-bar').classList.toggle('hidden', mode !== 'drive');
  }

  let mirrorsUserPref = true;
  const hudCache = {};

  function syncMirrorsVisibility(camMode) {
    // Only show 3-mirror HUD in driving perspectives (Driver POV / Chase) so Orbit / Top / Overview stay uncluttered & fast
    const show = mirrorsUserPref && (camMode === 'driver' || camMode === 'chase');
    if (engine) engine.setMirrors(show);
    const hud = document.getElementById('mirrors-hud');
    if (hud) hud.classList.toggle('hidden', !show);
    const stage = document.querySelector('.viewport-stage');
    if (stage) stage.classList.toggle('mirrors-hidden', !show);
  }

  function syncCamUI(cm) {
    document.querySelectorAll('[data-cam]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-cam') === cm);
    });
    const stage = document.querySelector('.viewport-stage');
    if (stage) stage.classList.toggle('cam-driver', cm === 'driver');
    syncMirrorsVisibility(cm);
  }

  function updateHUD(t) {
    if (window.Stage3Voice) window.Stage3Voice.onTelemetry(t, engine);
    // Active Callout Banner (cached to avoid unnecessary DOM writes every frame)
    const isBS = t.focus === 'bs_left' || t.focus === 'bs_right';
    const isWarn = (t.title || '').includes('⚠️') || (t.title || '').includes('DO NOT') || (t.title || '').includes('STOP');
    const boxCls = 'vp-callout' + (isBS ? ' blindspot' : (isWarn ? ' danger' : ''));
    if (hudCache.boxCls !== boxCls) {
      hudCache.boxCls = boxCls;
      document.getElementById('vp-callout').className = boxCls;
    }
    const stepTxt = t.mode === 'watch'
      ? `STEP ${(t.stepIdx || 0) + 1} OF ${t.totalSteps || 1} · ACTIVE CHECK: ${(t.focus || 'NONE').toUpperCase().replace('_', ' ')}`
      : `DRIVE MODE · BBDC #150 HONDA JAZZ GK3`;
    if (hudCache.stepTxt !== stepTxt) {
      hudCache.stepTxt = stepTxt;
      document.getElementById('vp-callout-step').textContent = stepTxt;
    }
    const titleTxt = t.title || '';
    if (hudCache.titleTxt !== titleTxt) {
      hudCache.titleTxt = titleTxt;
      document.getElementById('vp-callout-title').textContent = titleTxt;
    }
    const descTxt = t.desc || '';
    if (hudCache.descTxt !== descTxt) {
      hudCache.descTxt = descTxt;
      document.getElementById('vp-callout-desc').textContent = descTxt;
    }

    // Structured Sighting Mark / Mirror Mark / Do-Now cues inside coaching card (hide redundant paragraph desc when both MARK & DO NOW are shown!)
    const cueKey = `${t.mode}|${t.mark || ''}|${t.mirrorNote || ''}|${t.action || ''}|${t.fix || ''}|${t.desc || ''}`;
    if (hudCache.cueKey !== cueKey) {
      hudCache.cueKey = cueKey;
      const isW = t.mode === 'watch';
      const elM = document.getElementById('vp-cue-mark');
      const elR = document.getElementById('vp-cue-mirror');
      const elA = document.getElementById('vp-cue-action');
      const elDesc = document.getElementById('vp-callout-desc');
      const showM = isW && !!t.mark;
      const showR = isW && !!t.mirrorNote;
      const showA = isW && !!t.action;
      if (elM) {
        elM.classList.toggle('hidden', !showM);
        if (showM) document.getElementById('vp-cue-mark-txt').textContent = t.mark;
      }
      if (elR) {
        elR.classList.toggle('hidden', !showR);
        if (showR) document.getElementById('vp-cue-mirror-txt').textContent = t.mirrorNote;
      }
      if (elA) {
        elA.classList.toggle('hidden', !showA);
        if (showA) document.getElementById('vp-cue-action-txt').textContent = t.action;
      }
      const elF = document.getElementById('vp-cue-fix');
      const showF = isW && !!t.fix;
      if (elF) {
        elF.classList.toggle('hidden', !showF);
        if (showF) document.getElementById('vp-cue-fix-txt').textContent = t.fix;
      }
      if (elDesc) {
        const hideRedundant = showM && showA;
        elDesc.classList.toggle('hidden', hideRedundant);
      }
    }

    // Step-by-Step Guided Pause Prompt ("Double-click 3D scene to proceed →") & Play button sync
    const camModeNow = (engine && engine.camMode) || '';
    const waitKey = `${t.mode}|${camModeNow}|${!!t.playing}|${!!t.stepByStep}|${!!t.waitingForStep}|${!!t.drillComplete}|${t.stepIdx}|${t.nextStepTitle || ''}`;
    if (hudCache.waitKey !== waitKey) {
      hudCache.waitKey = waitKey;
      const playBtn = document.getElementById('btn-play');
      if (playBtn) playBtn.textContent = t.playing ? '⏸' : '▶';
      const hint = document.getElementById('vp-proceed-hint');
      if (hint) {
        const showHint = t.mode === 'watch' && t.stepByStep && t.waitingForStep && engine && engine.camMode !== 'overview';
        hint.classList.toggle('hidden', !showHint);
        hint.classList.toggle('done', !!t.drillComplete);
        if (showHint) {
          if (t.drillComplete) {
            hint.textContent = '✓ Drill Complete — Double-click 3D scene to replay from Step 1 ↺';
          } else if (t.nextStepTitle) {
            hint.textContent = `🖱️ Double-click scene (or Space) → Step ${(t.stepIdx || 0) + 2}: ${t.nextStepTitle}`;
          } else {
            hint.textContent = '🖱️ Double-click scene (or Space) → Finish Cruise';
          }
        }
      }
    }

    // Highlight active mirror box + exact Mirror Mark caption in Live 3-Mirror HUD & Driver POV Head-Check Pill
    const focusKey = `${t.focus || 'none'}|${t.mirrorNote || ''}|${camModeNow}`;
    if (hudCache.focusKey !== focusKey) {
      hudCache.focusKey = focusKey;
      hudCache.focus = t.focus;
      const isLeft = t.focus === 'left' || t.focus === 'bs_left';
      const isCenter = t.focus === 'center' || t.focus === 'rear';
      const isRight = t.focus === 'right' || t.focus === 'bs_right';
      document.getElementById('mbox-left').classList.toggle('highlight', isLeft);
      document.getElementById('mbox-center').classList.toggle('highlight', isCenter);
      document.getElementById('mbox-right').classList.toggle('highlight', isRight);
      const setMNote = (id, show, txt) => {
        const el = document.getElementById(id);
        if (!el) return;
        const vis = !!(show && txt);
        el.classList.toggle('hidden', !vis);
        if (vis) el.textContent = txt;
      };
      setMNote('mnote-left', isLeft, t.mirrorNote);
      setMNote('mnote-center', isCenter, t.mirrorNote);
      setMNote('mnote-right', isRight, t.mirrorNote);
      const hp = document.getElementById('s3-head-pill');
      if (hp) {
        const focusLabels = {
          bs_left: '👀 ← LEFT BLIND SPOT',
          bs_right: '👀 RIGHT BLIND SPOT →',
          left: '👀 ← Left Mirror / Kerb',
          right: '👀 Right Mirror / Kerb →',
          center: '👀 ▲ Center Rear-View Mirror',
          rear: '👀 ↺ Looking Rear (Reversing)'
        };
        const lbl = focusLabels[t.focus] || '';
        const showPill = !!lbl && engine && engine.camMode === 'driver';
        hp.classList.toggle('hidden', !showPill);
        hp.classList.toggle('bs', t.focus === 'bs_left' || t.focus === 'bs_right');
        if (lbl) hp.textContent = lbl;
      }
    }

    // Live gap from the left tyres to the kerb (front and rear wheel)
    const cb = t.curb;
    const fmtGap = (v) => (v == null ? '–' : (v < 0.015 ? 'touching' : (v < 1 ? Math.round(v * 100) + ' cm' : v.toFixed(2) + ' m')));
    const gapCls = (v) => (v == null ? 'far' : (v < 0.1 ? 'touch' : (v <= 0.5 ? 'ok' : (v <= 1.0 ? 'close' : 'far'))));
    const curbKey = cb ? `${fmtGap(cb.front)}|${fmtGap(cb.rear)}` : '';
    if (hudCache.curbKey !== curbKey) {
      hudCache.curbKey = curbKey;
      const cp = document.getElementById('s3-curb-pill');
      if (cp) {
        cp.classList.toggle('hidden', !cb);
        if (cb) {
          const ef = document.getElementById('curb-f'), er = document.getElementById('curb-r');
          ef.textContent = fmtGap(cb.front); ef.className = gapCls(cb.front);
          er.textContent = fmtGap(cb.rear); er.className = gapCls(cb.rear);
        }
      }
    }

    // Telemetry card + Radial Analog Speedometer SVG
    const spdVal = t.speedKmh || 0;
    const spdTxt = `${spdVal} km/h`;
    if (hudCache.spdTxt !== spdTxt) {
      hudCache.spdTxt = spdTxt;
      document.getElementById('tel-speed').textContent = spdTxt;
      const frac = Math.max(0, Math.min(1, spdVal / 60));
      const deg = -10 + frac * 200;
      const dash = (84 * (1 - frac)).toFixed(1);
      const col = spdVal > 25 ? '#f87171' : (spdVal > 0 ? '#34d399' : '#38bdf8');
      const ndl = document.getElementById('s3-speedo-needle');
      const arc = document.getElementById('s3-speedo-arc');
      if (ndl) ndl.style.transform = `rotate(${deg.toFixed(1)}deg)`;
      if (arc) { arc.style.strokeDashoffset = dash; arc.setAttribute('stroke', col); }
    }
    const steerDeg = Math.round(t.steer || 0);
    if (hudCache.steerDeg !== steerDeg) {
      hudCache.steerDeg = steerDeg;
      document.getElementById('tel-steer').textContent = `${steerDeg}°`;
      document.getElementById('steer-wheel-svg').style.transform = `rotate(${steerDeg}deg)`;
    }
    if (hudCache.sig !== t.sig) {
      hudCache.sig = t.sig;
      const sigEl = document.getElementById('tel-sig');
      sigEl.textContent = t.sig === 1 ? '← LEFT (↑)' : (t.sig === -1 ? 'RIGHT (↓) →' : 'OFF');
      sigEl.className = 'tel-val' + (t.sig ? ' amber' : '');
      const bL = document.getElementById('drv-sig-l');
      const bR = document.getElementById('drv-sig-r');
      if (bL) bL.classList.toggle('active', t.sig === 1);
      if (bR) bR.classList.toggle('active', t.sig === -1);
    }
    if (hudCache.hb !== !!t.hb) {
      hudCache.hb = !!t.hb;
      const hbEl = document.getElementById('tel-hb');
      hbEl.textContent = t.hb ? 'APPLIED (UP)' : 'RELEASED';
      hbEl.className = 'tel-val' + (t.hb ? ' red' : ' green');
      const bHb = document.getElementById('drv-hb');
      if (bHb) bHb.classList.toggle('active', !!t.hb);
    }
    if (hudCache.gear !== t.gear) {
      hudCache.gear = t.gear;
      ['P', 'R', 'N', 'D'].forEach((g) => {
        const el = document.getElementById('gear-' + g);
        if (el) el.classList.toggle('on', t.gear === g);
        const btn = document.getElementById('drv-g-' + g);
        if (btn) btn.classList.toggle('active', t.gear === g);
      });
    }

    // Central Signal Pill
    if (t.signal) {
      const sigKey = t.signal.dot + '|' + t.signal.label;
      if (hudCache.sigKey !== sigKey) {
        hudCache.sigKey = sigKey;
        document.getElementById('sig-dot').className = 'sig-dot ' + t.signal.dot;
        document.getElementById('sig-label').textContent = t.signal.label;
      }
    }

    // Watch scrubber & active step pill
    if (t.mode === 'watch' && t.duration > 0) {
      const timeStr = (DRV && t.duration > 180) ? `${DRV.mmss(t.time)} / ${DRV.mmss(t.duration)}` : `${t.time.toFixed(1)}s / ${t.duration.toFixed(1)}s`;
      if (hudCache.timeStr !== timeStr) {
        hudCache.timeStr = timeStr;
        document.getElementById('vp-scrubber').value = t.time.toFixed(2);
        document.getElementById('vp-time').textContent = timeStr;
      }
      if (t.stepIdx !== lastStepIdx) {
        lastStepIdx = t.stepIdx;
        document.querySelectorAll('#step-strip .step-chip').forEach((c, idx) => {
          c.classList.toggle('active', idx === t.stepIdx);
        });
      }
    }
  }

  // ======================================================================================================
  // READABILITY PASS (10 Dec 2026) — mirror zoom and diagram zoom. Generated: edit s3_zoom.js in
  // "_backup/2026-12-10 3D app before readability pass/_read-tools/" and re-run apply_survey.py.
  //  • Mirror size: − / + buttons beside "3 Mirrors" (keys − and +), remembered between visits.
  //  • Click any live mirror to enlarge just that one; click it again or press Esc to close.
  //  • The engine matches each mirror's render size to its shown size, so zoomed mirrors stay sharp.
  //  • Every diagram gets an "Enlarge" button (or click the drawing) that opens it full screen with zoom.
  // ======================================================================================================
  const MZ_LEVELS = [1, 1.25, 1.5, 2, 2.5, 3];
  const MZ_KEY = 'bbdc-s3-mirror-zoom';
  const MZ_NAMES = { left: 'left mirror', center: 'centre rear-view mirror', right: 'right mirror' };
  let mzLevel = 1.5;
  let mzFocus = null;
  let mzLastToggle = 0;

  function mzBoxes() {
    return {
      left: document.getElementById('mbox-left'),
      center: document.getElementById('mbox-center'),
      right: document.getElementById('mbox-right')
    };
  }

  function mzStage() {
    return document.querySelector('#viewport-card .viewport-stage');
  }

  // Keep the signal pill and the Driver-POV coaching box clear of the (possibly enlarged) mirror strip.
  function layoutMirrorOverlays() {
    const stage = mzStage();
    const hud = document.getElementById('mirrors-hud');
    if (!stage || !hud) return;
    const pill = stage.querySelector('.vp-signal-pill');
    const callout = document.getElementById('vp-callout');
    if (pill) { pill.style.maxWidth = ''; pill.style.top = ''; }
    if (callout) callout.style.top = '';
    if (hud.classList.contains('hidden') || !hud.offsetWidth) return;
    // an enlarged mirror is a short look: it sits over the signal pill and coaching box (higher z-index), so leave them in place
    if (mzFocus) return;
    const sr = stage.getBoundingClientRect();
    const hr = hud.getBoundingClientRect();
    const hudBottom = hr.bottom - sr.top;
    let pillBottom = 0;
    if (pill) {
      let pr = pill.getBoundingClientRect();
      if (pr.right > hr.left - 10 && pr.top < hr.bottom && pr.left < hr.right) {
        const room = hr.left - 10 - pr.left;
        if (room >= 170) pill.style.maxWidth = Math.floor(room) + 'px';
        else pill.style.top = Math.round(hudBottom + 8) + 'px';
        pr = pill.getBoundingClientRect();
      }
      pillBottom = pr.bottom - sr.top;
    }
    if (callout && stage.classList.contains('cam-driver')) {
      const cr = callout.getBoundingClientRect();
      let top = cr.top - sr.top;
      if (pillBottom && top < pillBottom + 6) top = pillBottom + 6;
      const overlapsHud = cr.right > hr.left - 8 && cr.left < hr.right + 8;
      if (overlapsHud && top < hudBottom + 8) top = hudBottom + 8;
      if (Math.abs(top - (cr.top - sr.top)) > 0.5) callout.style.top = Math.round(top) + 'px';
    }
  }

  function applyMirrorZoom() {
    const hud = document.getElementById('mirrors-hud');
    if (!hud) return;
    hud.style.setProperty('--mz', String(mzLevel));
    const lbl = document.getElementById('mz-lbl');
    if (lbl) lbl.textContent = 'Mirror size ' + mzLevel + '×';
    const bOut = document.getElementById('btn-mz-out');
    const bIn = document.getElementById('btn-mz-in');
    if (bOut) bOut.disabled = mzLevel <= MZ_LEVELS[0];
    if (bIn) bIn.disabled = mzLevel >= MZ_LEVELS[MZ_LEVELS.length - 1];
    const boxes = mzBoxes();
    hud.classList.toggle('mz-focus', !!mzFocus);
    Object.keys(boxes).forEach((k) => {
      const box = boxes[k];
      if (!box) return;
      const on = mzFocus === k;
      box.classList.toggle('mz-focused', on);
      const cv = box.querySelector('canvas');
      if (cv) { cv.style.width = ''; cv.style.height = ''; }
      const ico = box.querySelector('.mz-ico');
      if (ico) ico.textContent = on ? '✕' : '⤢';
      box.title = on ? 'Click (or press Esc) to shrink the ' + MZ_NAMES[k] + ' back' : 'Click to enlarge the ' + MZ_NAMES[k];
      box.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const stage = mzStage();
    if (mzFocus && boxes[mzFocus] && stage) {
      const cv = boxes[mzFocus].querySelector('canvas');
      if (cv && cv.width && cv.height) {
        const aspect = cv.width / cv.height;
        const maxW = stage.clientWidth * 0.72;
        const maxH = stage.clientHeight * 0.6;
        let w = maxW;
        let h = w / aspect;
        if (h > maxH) { h = maxH; w = h * aspect; }
        cv.style.width = Math.round(w) + 'px';
        cv.style.height = Math.round(h) + 'px';
      }
    }
    layoutMirrorOverlays();
  }

  function stepMirrorZoom(dir) {
    let i = MZ_LEVELS.indexOf(mzLevel);
    if (i < 0) i = 2;
    i = Math.max(0, Math.min(MZ_LEVELS.length - 1, i + dir));
    mzLevel = MZ_LEVELS[i];
    try { localStorage.setItem(MZ_KEY, String(mzLevel)); } catch (err) { /* private mode */ }
    applyMirrorZoom();
  }

  function toggleMirrorFocus(side) {
    const now = performance.now();
    if (now - mzLastToggle < 300) return; // a double-click counts once
    mzLastToggle = now;
    mzFocus = (!side || mzFocus === side) ? null : side;
    applyMirrorZoom();
  }

  // Side mirror adjuster: like the car's mirror switch. Pick L or R, then aim with the arrows (hold to keep moving).
  // The engine turns the mirror view and the mirror glass itself.
  function initMirrorAdjust() {
    const ctl = document.getElementById('madj-ctl');
    if (!ctl) return;
    let side = 'left', timer = null;
    const val = document.getElementById('madj-val');
    const show = () => {
      const a = engine && engine.getMirrorAdjust ? engine.getMirrorAdjust(side) : { right: 0, up: 0 };
      const h = a.right === 0 ? '0°' : (a.right > 0 ? a.right + '° R' : -a.right + '° L');
      const v = a.up === 0 ? '0°' : (a.up > 0 ? a.up + '° up' : -a.up + '° down');
      if (val) val.textContent = `${h}, ${v}`;
    };
    const STEP = { left: [-1, 0], right: [1, 0], up: [0, 1], down: [0, -1] };
    const nudge = (dir, k) => {
      if (!engine || !engine.nudgeMirror) return;
      const d = STEP[dir];
      engine.nudgeMirror(side, d[0] * k, d[1] * k);
      show();
    };
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
    ctl.querySelectorAll('.madj-side').forEach((b) => {
      b.addEventListener('click', () => {
        side = b.getAttribute('data-mside');
        ctl.querySelectorAll('.madj-side').forEach((x) => x.classList.toggle('active', x === b));
        show();
      });
    });
    ctl.querySelectorAll('.madj-btn').forEach((b) => {
      const dir = b.getAttribute('data-mdir');
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        stop();
        nudge(dir, 1);
        timer = setInterval(() => nudge(dir, 0.5), 60);
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, stop));
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nudge(dir, 1); } });
    });
    window.addEventListener('pointerup', stop);
    const rb = document.getElementById('madj-reset');
    if (rb) rb.addEventListener('click', () => { if (engine && engine.resetMirror) engine.resetMirror(side); show(); });
    show();
  }

  function initMirrorZoom() {
    try {
      const v = parseFloat(localStorage.getItem(MZ_KEY));
      if (MZ_LEVELS.indexOf(v) >= 0) mzLevel = v;
    } catch (err) { /* private mode */ }
    const boxes = mzBoxes();
    Object.keys(boxes).forEach((k) => {
      const box = boxes[k];
      if (!box) return;
      const hdr = box.querySelector('.mirror-hdr');
      if (hdr && !hdr.querySelector('.mz-ico')) {
        const s = document.createElement('span');
        s.className = 'mz-ico';
        s.setAttribute('aria-hidden', 'true');
        s.textContent = '⤢';
        hdr.appendChild(s);
      }
      box.setAttribute('role', 'button');
      box.tabIndex = 0;
      box.addEventListener('click', (e) => { e.stopPropagation(); toggleMirrorFocus(k); });
      box.addEventListener('dblclick', (e) => e.stopPropagation());
      box.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); toggleMirrorFocus(k); }
      });
    });
    const bOut = document.getElementById('btn-mz-out');
    const bIn = document.getElementById('btn-mz-in');
    if (bOut) bOut.addEventListener('click', () => stepMirrorZoom(-1));
    if (bIn) bIn.addEventListener('click', () => stepMirrorZoom(1));
    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const dz = document.getElementById('dz-overlay');
      if (dz && !dz.classList.contains('hidden')) return;
      const s3Card = document.getElementById('viewport-card');
      if (!s3Card || s3Card.style.display === 'none') return;
      if (e.key === '=' || e.key === '+') { e.preventDefault(); stepMirrorZoom(1); }
      else if (e.key === '-' || e.key === '_') { e.preventDefault(); stepMirrorZoom(-1); }
      else if (e.key === 'Escape' && mzFocus) { mzFocus = null; applyMirrorZoom(); }
    });
    const hud = document.getElementById('mirrors-hud');
    const stage = mzStage();
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => { if (mzFocus) applyMirrorZoom(); else layoutMirrorOverlays(); });
      if (hud) ro.observe(hud);
      if (stage) ro.observe(stage);
    }
    if (stage && window.MutationObserver) {
      new MutationObserver(() => layoutMirrorOverlays()).observe(stage, { attributes: true, attributeFilter: ['class'] });
    }
    applyMirrorZoom();
  }

  // ---------------------------------------------------------------- diagram zoom
  let dzZoom = 1;
  let dzAspect = 1;
  const DZ_LEVELS = [1, 1.5, 2, 3, 4];

  function sizeDiagramZoom() {
    const sc = document.getElementById('dz-scroll');
    const st = document.getElementById('dz-stage');
    if (!sc || !st) return;
    const availW = sc.clientWidth - 32 - 24;
    const availH = sc.clientHeight - 26 - 24;
    const fit = Math.max(240, Math.min(availW, availH * dzAspect));
    st.style.width = Math.round(fit * dzZoom + 24) + 'px';
    const lbl = document.getElementById('dz-lbl');
    if (lbl) lbl.textContent = dzZoom === 1 ? 'Fit' : Math.round(dzZoom * 100) + '%';
  }

  function stepDiagramZoom(dir) {
    let i = DZ_LEVELS.indexOf(dzZoom);
    if (i < 0) i = 0;
    i = Math.max(0, Math.min(DZ_LEVELS.length - 1, i + dir));
    const sc = document.getElementById('dz-scroll');
    const cx = sc ? (sc.scrollLeft + sc.clientWidth / 2) / Math.max(1, sc.scrollWidth) : 0.5;
    const cy = sc ? (sc.scrollTop + sc.clientHeight / 2) / Math.max(1, sc.scrollHeight) : 0.5;
    dzZoom = DZ_LEVELS[i];
    sizeDiagramZoom();
    if (sc) {
      sc.scrollLeft = cx * sc.scrollWidth - sc.clientWidth / 2;
      sc.scrollTop = cy * sc.scrollHeight - sc.clientHeight / 2;
    }
  }

  function closeDiagramZoom() {
    const ov = document.getElementById('dz-overlay');
    if (!ov || ov.classList.contains('hidden')) return;
    ov.classList.add('hidden');
    const st = document.getElementById('dz-stage');
    if (st) st.innerHTML = '';
  }

  function openDiagramZoom(frame) {
    const svg = frame.querySelector('svg');
    const ov = document.getElementById('dz-overlay');
    const st = document.getElementById('dz-stage');
    if (!svg || !ov || !st) return;
    st.innerHTML = '';
    const clone = svg.cloneNode(true);
    clone.removeAttribute('width');
    clone.removeAttribute('height');
    st.appendChild(clone);
    const vb = clone.viewBox && clone.viewBox.baseVal;
    if (vb && vb.width && vb.height) dzAspect = vb.width / vb.height;
    else { const r = svg.getBoundingClientRect(); dzAspect = r.width / Math.max(1, r.height); }
    const cap = frame.querySelector('.diagram-caption strong') || frame.querySelector('.diagram-caption');
    const title = document.getElementById('dz-title');
    if (title) title.textContent = cap ? cap.textContent.trim().replace(/[.:]\s*$/, '') : 'Diagram';
    clone.querySelectorAll('.map-pin').forEach((p) => {
      p.addEventListener('click', () => { closeDiagramZoom(); openPage(p.getAttribute('data-spot-id')); });
    });
    dzZoom = 1;
    ov.classList.remove('hidden');
    sizeDiagramZoom();
    const sc = document.getElementById('dz-scroll');
    if (sc) { sc.scrollTop = 0; sc.scrollLeft = 0; }
    const closeBtn = document.getElementById('dz-close');
    if (closeBtn) closeBtn.focus();
  }

  function initDiagramZoom() {
    const ov = document.createElement('div');
    ov.id = 'dz-overlay';
    ov.className = 'dz-overlay hidden';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'Enlarged diagram');
    ov.innerHTML = `
      <div class="dz-bar">
        <span class="dz-title" id="dz-title">Diagram</span>
        <button type="button" id="dz-out" aria-label="Zoom out" title="Zoom out (−)">−</button>
        <span class="dz-zoom-lbl" id="dz-lbl">Fit</span>
        <button type="button" id="dz-in" aria-label="Zoom in" title="Zoom in (+)">+</button>
        <button type="button" id="dz-fit" title="Fit to screen (0)">Fit</button>
        <button type="button" class="dz-close" id="dz-close" title="Close (Esc)">✕ Close</button>
      </div>
      <div class="dz-scroll" id="dz-scroll"><div class="dz-stage" id="dz-stage"></div></div>`;
    document.body.appendChild(ov);
    document.getElementById('dz-in').addEventListener('click', () => stepDiagramZoom(1));
    document.getElementById('dz-out').addEventListener('click', () => stepDiagramZoom(-1));
    document.getElementById('dz-fit').addEventListener('click', () => { dzZoom = 1; sizeDiagramZoom(); });
    document.getElementById('dz-close').addEventListener('click', closeDiagramZoom);
    document.getElementById('dz-scroll').addEventListener('click', (e) => { if (e.target.id === 'dz-scroll') closeDiagramZoom(); });
    window.addEventListener('resize', () => { if (!ov.classList.contains('hidden')) sizeDiagramZoom(); });
    window.addEventListener('keydown', (e) => {
      if (ov.classList.contains('hidden')) return;
      // while the diagram is open, keys belong to it (not to the 3D drill or the mirror zoom)
      e.stopImmediatePropagation();
      if (e.key === 'Escape') { e.preventDefault(); closeDiagramZoom(); }
      else if (e.key === '=' || e.key === '+') { e.preventDefault(); stepDiagramZoom(1); }
      else if (e.key === '-' || e.key === '_') { e.preventDefault(); stepDiagramZoom(-1); }
      else if (e.key === '0') { e.preventDefault(); dzZoom = 1; sizeDiagramZoom(); }
    }, true);

    const pc = document.getElementById('page-content');
    if (!pc) return;
    const addButtons = () => {
      pc.querySelectorAll('.diagram-frame').forEach((fr) => {
        if (!fr.querySelector('svg') || fr.querySelector(':scope > .dz-btn')) return;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'dz-btn';
        b.textContent = '🔍 Enlarge';
        b.title = 'Open this diagram full screen and zoom in to read the labels';
        fr.appendChild(b);
      });
    };
    new MutationObserver(addButtons).observe(pc, { childList: true });
    addButtons();
    pc.addEventListener('click', (e) => {
      const fr = e.target.closest('.diagram-frame');
      if (!fr) return;
      if (e.target.closest('.dz-btn')) { openDiagramZoom(fr); return; }
      if (e.target.closest('.map-pin') || e.target.closest('a, button')) return;
      if (e.target.closest('svg')) openDiagramZoom(fr);
    });
  }

  function init() {
    engine = new window.Stage3Engine.Engine({
      container: document.getElementById('three-canvas-wrap'),
      mirrorCanvases: {
        left: document.getElementById('mirror-left'),
        center: document.getElementById('mirror-center'),
        right: document.getElementById('mirror-right')
      },
      onTelemetry: updateHUD,
      onSpotPick: (spotId) => openPage(spotId),
      onReady: (err) => {
        const ld = document.getElementById('vp-loading');
        if (err) {
          ld.innerHTML = `<div style="max-width:440px;text-align:center;padding:20px;">
            <strong style="color:#f87171;">Could not load 3D GLB files directly from file://</strong>
            <p style="font-size:14px;color:#cbd5e1;margin-top:8px;">Double-click <code>Launch Stage 3 Tutorial.command</code> in this folder (or run <code>python3 -m http.server 8093</code>) to view the real-scale 3D BBDC Circuit &amp; Honda Jazz GK3!</p>
          </div>`;
        } else {
          ld.classList.add('hidden');
        }
      }
    });

    // Bind Viewport Controls
    document.getElementById('mode-watch').addEventListener('click', () => {
      engine.setMode('watch');
      syncModeUI('watch');
    });
    document.getElementById('mode-drive').addEventListener('click', () => {
      engine.setMode('drive');
      syncModeUI('drive');
      syncCamUI(engine.camMode);
    });
    document.querySelectorAll('[data-cam]').forEach((b) => {
      b.addEventListener('click', () => {
        const cm = b.getAttribute('data-cam');
        engine.setCameraMode(cm, true);
        syncCamUI(cm);
      });
    });

    const vBtn = document.getElementById('btn-voice');
    if (vBtn) {
      const V = window.Stage3Voice;
      if (!V || !V.supported) vBtn.style.display = 'none';
      else {
        const pick = document.getElementById('voice-pick');
        const fillPick = () => {
          if (!pick) return;
          const vs = V.voices(), cur = V.currentVoice();
          pick.innerHTML = vs.map((v, i) => `<option value="${esc(v.name)}"${v.name === cur ? ' selected' : ''}>${i === 0 ? '★ ' : ''}${esc(v.name.replace(/^Microsoft |^Google /, ''))} (${esc(v.lang)})${V.isGood(v) ? '' : ' · basic'}</option>`).join('');
          pick.style.display = vs.length > 1 && V.isOn() ? '' : 'none';
        };
        const sync = () => { vBtn.classList.toggle('active', V.isOn()); vBtn.textContent = V.isOn() ? '🔊 Voice: ON' : '🔇 Voice: OFF'; fillPick(); };
        sync();
        V.onVoicesChanged(fillPick);
        vBtn.addEventListener('click', () => { V.setOn(!V.isOn()); sync(); });
        if (pick) pick.addEventListener('change', () => { V.setVoice(pick.value); V.sample(); });
      }
    }

    document.getElementById('btn-mirrors').addEventListener('click', (e) => {
      mirrorsUserPref = !mirrorsUserPref;
      e.target.classList.toggle('active', mirrorsUserPref);
      e.target.textContent = mirrorsUserPref ? '3 Mirrors: ON' : '3 Mirrors: OFF';
      syncMirrorsVisibility(engine.camMode);
    });

    document.getElementById('btn-play').addEventListener('click', (e) => {
      if (engine.stepByStep && !engine.playing) {
        engine.proceedNextStep();
      } else {
        engine.setPlaying(!engine.playing);
      }
      e.target.textContent = engine.playing ? '⏸' : '▶';
    });
    document.getElementById('btn-restart').addEventListener('click', () => {
      engine.jumpToStep(0);
      if (!engine.stepByStep) engine.setPlaying(true);
      document.getElementById('btn-play').textContent = engine.playing ? '⏸' : '▶';
    });
    document.getElementById('btn-prev-step').addEventListener('click', () => {
      if (!engine.activeScenario) return;
      engine.jumpToStep(Math.max(0, lastStepIdx - 1));
    });
    document.getElementById('btn-next-step').addEventListener('click', () => {
      if (!engine.activeScenario) return;
      if (engine.stepByStep) {
        engine.proceedNextStep();
      } else {
        engine.jumpToStep(Math.min(engine.activeScenario.frames.length - 1, lastStepIdx + 1));
      }
    });
    document.getElementById('vp-scrubber').addEventListener('input', (e) => {
      engine.seek(parseFloat(e.target.value));
    });
    document.getElementById('btn-speed').addEventListener('click', (e) => {
      // a full drive (Stage 3.13) is about 10 minutes long, so its pages get 2× and 4× instead of 1.5×
      const sm = engine.speedMult, isDrv = !!(engine.activeScenario && engine.activeScenario.isDrive);
      const next = isDrv ? (sm === 1.0 ? 2 : (sm === 2 ? 4 : (sm === 4 ? 0.5 : 1.0))) : (sm === 1.0 ? 0.5 : (sm === 0.5 ? 1.5 : 1.0));
      engine.setSpeed(next);
      e.target.textContent = `${next}×`;
    });
    const stepModeBtn = document.getElementById('btn-step-mode');
    if (stepModeBtn) {
      stepModeBtn.addEventListener('click', () => {
        const next = !engine.stepByStep;
        engine.setStepByStep(next);
        stepModeBtn.classList.toggle('active', next);
        stepModeBtn.textContent = next ? '⏸ Step-by-Step: ON' : '▶ Continuous';
        document.getElementById('btn-play').textContent = engine.playing ? '⏸' : '▶';
      });
    }
    const proceedHintBtn = document.getElementById('vp-proceed-hint');
    if (proceedHintBtn) {
      proceedHintBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        engine.proceedNextStep();
      });
    }

    // On-screen Drive Mode buttons (plus holdable Blind-Spot buttons!)
    document.getElementById('drv-reset').addEventListener('click', () => engine.setMode('drive'));
    document.getElementById('drv-hb').addEventListener('click', () => { engine.drive.hb = !engine.drive.hb; });
    document.getElementById('drv-sig-l').addEventListener('click', () => { engine.drive.sig = engine.drive.sig === 1 ? 0 : 1; });
    document.getElementById('drv-sig-r').addEventListener('click', () => { engine.drive.sig = engine.drive.sig === -1 ? 0 : -1; });
    const bindHoldKey = (id, keyName) => {
      const el = document.getElementById(id);
      if (!el) return;
      const down = (e) => { e.preventDefault(); engine.drive.keys[keyName] = true; el.classList.add('active'); };
      const up = () => { engine.drive.keys[keyName] = false; el.classList.remove('active'); };
      el.addEventListener('mousedown', down);
      el.addEventListener('touchstart', down, { passive: false });
      window.addEventListener('mouseup', up);
      window.addEventListener('touchend', up);
    };
    bindHoldKey('drv-bs-l', 'z');
    bindHoldKey('drv-bs-r', 'c');
    ['P', 'R', 'N', 'D'].forEach((g) => {
      const btn = document.getElementById('drv-g-' + g);
      if (btn) btn.addEventListener('click', () => engine._shiftGear(g));
    });

    // Stage 4 Test Routes Simulator Topbar Actions, Native Fullscreen (3440x1440) & Sidebar Toggle
    const rtBtnDriver = document.getElementById('rt-btn-driver');
    const rtBtnGate50 = document.getElementById('rt-btn-gate50');
    const rtBtnTop = document.getElementById('rt-btn-top');
    const rtBtnExpand = document.getElementById('rt-btn-expand');
    const rtBtnFullscreen = document.getElementById('rt-btn-fullscreen');
    const s3BtnFullscreen = document.getElementById('btn-s3-fullscreen');
    const appShell = document.querySelector('.app-shell');

    function getFullscreenEl() {
      return document.fullscreenElement || document.webkitFullscreenElement || null;
    }
    function toggleFullscreenFor(el) {
      if (!el) return;
      const curFs = getFullscreenEl();
      if (!curFs) {
        const req = el.requestFullscreen || el.webkitRequestFullscreen;
        if (req) Promise.resolve(req.call(el)).catch(() => {});
      } else if (curFs === el) {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (exit) Promise.resolve(exit.call(document)).catch(() => {});
      } else {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (exit) {
          Promise.resolve(exit.call(document)).then(() => {
            const req = el.requestFullscreen || el.webkitRequestFullscreen;
            if (req) Promise.resolve(req.call(el)).catch(() => {});
          }).catch(() => {});
        }
      }
    }
    function syncFullscreenButtons() {
      const fsEl = getFullscreenEl();
      const s3Card = document.getElementById('viewport-card');
      const rtCard = document.getElementById('routes-viewport-card');
      const s3Fs = !!(fsEl && fsEl === s3Card);
      const rtFs = !!(fsEl && fsEl === rtCard);
      if (s3BtnFullscreen) {
        s3BtnFullscreen.textContent = s3Fs ? '✕ Exit Fullscreen' : '⛶ Fullscreen';
        s3BtnFullscreen.classList.toggle('active', s3Fs);
      }
      if (rtBtnFullscreen) {
        rtBtnFullscreen.textContent = rtFs ? '✕ Exit Fullscreen' : '⛶ Fullscreen';
        rtBtnFullscreen.classList.toggle('active', rtFs);
      }
      if (routesFrameLoaded) {
        postToRoutesFrame({ type: 'bbdc-fullscreen-state', active: rtFs });
      }
      if (engine) setTimeout(() => engine.resize(), 40);
    }
    document.addEventListener('fullscreenchange', syncFullscreenButtons);
    document.addEventListener('webkitfullscreenchange', syncFullscreenButtons);

    if (s3BtnFullscreen) {
      s3BtnFullscreen.addEventListener('click', () => toggleFullscreenFor(document.getElementById('viewport-card')));
    }
    if (rtBtnFullscreen) {
      rtBtnFullscreen.addEventListener('click', () => toggleFullscreenFor(document.getElementById('routes-viewport-card')));
    }

    function setSidebarCollapsed(collapsed) {
      if (!appShell) return;
      appShell.classList.toggle('sidebar-collapsed', !!collapsed);
      document.querySelectorAll('.sidebar-toggle-btn').forEach((btn) => {
        btn.textContent = collapsed ? '☰ Show Sidebar' : '☰ Hide Sidebar';
        btn.classList.toggle('active', !!collapsed);
      });
      if (engine) setTimeout(() => engine.resize(), 40);
    }
    document.querySelectorAll('.sidebar-toggle-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = !(appShell && appShell.classList.contains('sidebar-collapsed'));
        setSidebarCollapsed(next);
      });
    });

    // Keyboard shortcuts: F = Fullscreen; in Stage 3 Watch Mode: Space / Right Arrow = Proceed Next Step, Left Arrow = Prev Step
    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const s3Card = document.getElementById('viewport-card');
      const s3Visible = s3Card && s3Card.style.display !== 'none';
      if (s3Visible && engine && engine.mode === 'watch' && engine.camMode !== 'overview') {
        if (e.key === ' ' || e.key === 'ArrowRight') {
          e.preventDefault();
          engine.proceedNextStep();
          return;
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          engine.jumpToStep(Math.max(0, lastStepIdx - 1));
          return;
        }
      }
      if (e.key.toLowerCase() === 'f') {
        const rtCard = document.getElementById('routes-viewport-card');
        if (rtCard && rtCard.style.display !== 'none') {
          e.preventDefault();
          toggleFullscreenFor(rtCard);
        } else if (s3Visible) {
          e.preventDefault();
          toggleFullscreenFor(s3Card);
        }
      }
    });

    if (rtBtnDriver) rtBtnDriver.addEventListener('click', () => postToRoutesFrame({ type: 'bbdc-set-cam', cam: 'driver' }));
    if (rtBtnGate50) rtBtnGate50.addEventListener('click', () => postToRoutesFrame({ type: 'bbdc-focus-gate50' }));
    if (rtBtnTop) rtBtnTop.addEventListener('click', () => postToRoutesFrame({ type: 'bbdc-set-cam', cam: 'top' }));
    if (rtBtnExpand) {
      rtBtnExpand.addEventListener('click', () => {
        const card = document.getElementById('routes-viewport-card');
        if (!card) return;
        const tall = card.classList.toggle('tall');
        rtBtnExpand.classList.toggle('active', tall);
        rtBtnExpand.textContent = tall ? '⛶ Normal View' : '⛶ Tall View';
      });
    }

    window.addEventListener('message', (e) => {
      const msg = e.data || {};
      if (msg.type === 'bbdc-toggle-fullscreen') {
        toggleFullscreenFor(document.getElementById('routes-viewport-card'));
      }
      if (msg.type === 'bbdc-route-changed' && msg.route) {
        routesFrameReady = true;
        const rid = String(msg.route);
        lastIframeRouteId = rid;
        const popout = document.getElementById('rt-btn-popout');
        if (popout && rid !== 'all') popout.href = './routes-sim.html?route=' + encodeURIComponent(rid);
        if (rid !== 'all' && R.ROUTES && R.ROUTES.some((rt) => rt.id === rid)) {
          const targetId = 'route-' + rid;
          if (state.cur !== targetId && state.cur.startsWith('route-')) {
            openPage(targetId);
          }
        }
      }
    });

    initMirrorZoom();
    initMirrorAdjust();
    initDiagramZoom();

    // Initial render
    renderSidebar();
    renderPageContent();
  }

  window.addEventListener('DOMContentLoaded', init);
})();
