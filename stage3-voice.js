// stage3-voice.js (15 Dec 2026): spoken voice-over for every drill, using the browser's own speech engine (Web Speech API).
// Each step's coaching text is read out as the step starts. In continuous play the car waits until the sentence is finished,
// so no step is cut off; in Step-by-Step mode the step is read while the drill waits for you to go on.
// Voice ON/OFF and the voice choice are kept in localStorage.
// 16 Dec 2026: voices ranked by how natural they sound (neural, Premium, Siri, Google first), a voice picker beside
// the Voice button with a sample, and a slightly calmer default speed.
(function () {
  const synth = window.speechSynthesis;
  const KEY = 'bbdc_voice_v1';
  let prefs = { on: true, voice: '', rate: 0.95 };
  try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {} };

  let lastKey = null, token = 0, holdTimer = null, blocked = false, lastT = null, eng = null;

  // Browsers ship very different voices. The good ones are the neural "Natural" / "Online" voices (Edge, Windows),
  // Apple's Premium / Enhanced and Siri voices (once downloaded in the device settings) and Google's voices (Chrome).
  // The old robotic voices (Fred, Albert, the novelty voices, eSpeak) are pushed to the bottom of the list.
  const ROBOT = /\b(fred|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|kathy|ralph|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley|espeak|compact)\b/i;
  function score(v) {
    let s = 0;
    const n = v.name || '';
    if (/natural|neural/i.test(n)) s += 100;
    else if (/premium/i.test(n)) s += 95;
    else if (/enhanced/i.test(n)) s += 90;
    else if (/siri/i.test(n)) s += 85;
    else if (/online/i.test(n)) s += 80;
    else if (/google/i.test(n)) s += 60;
    else if (/\b(samantha|daniel|karen|serena|moira|tessa|kate|oliver|arthur|martha|catherine|gordon|libby|sonia|ryan|aria|jenny|guy|wayne|luna)\b/i.test(n)) s += 40;
    if (ROBOT.test(n)) s -= 200;
    if (/en[-_]SG/i.test(v.lang)) s += 15; else if (/en[-_]GB/i.test(v.lang)) s += 10; else if (/en[-_](AU|IE|NZ)/i.test(v.lang)) s += 6; else if (/en[-_]US/i.test(v.lang)) s += 5;
    return s;
  }
  function ranked() {
    if (!synth) return [];
    return (synth.getVoices() || []).filter((v) => /^en/i.test(v.lang)).sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name));
  }
  function pickVoice() {
    if (!synth) return null;
    const vs = synth.getVoices() || [];
    if (prefs.voice) { const v = vs.find((x) => x.name === prefs.voice); if (v) return v; }
    return ranked()[0] || vs[0] || null;
  }
  // "good" = a natural-sounding voice is available on this device
  const isGood = (v) => !!v && score(v) >= 60;

  // Turn the on-screen coaching text into something that sounds natural when read out
  function clean(s) {
    if (!s) return '';
    let t = String(s);
    t = t.replace(/⚠️|⚠|✓|✔|❌|🔴|🟡|🟢|👁️?|🧠|🚗|▶|⏸/g, ' ');
    t = t.replace(/\((?:[↑↓←→]|p\.\s*\d+[–-]?\d*)\)/gi, ' ');           // (↑) (p.152)
    t = t.replace(/\bp\.\s*\d+(?:[–-]\d+)?/gi, ' ');                      // handbook page refs
    t = t.replace(/\(?\b[XYZ]\s*=\s*-?[\d.]+\s*\)?,?/g, ' ').replace(/\(\s*[,.]?\s*\)/g, ' '); // map coordinates
    t = t.replace(/\s*&\s*/g, ' and ').replace(/\s+\/\s+/g, ' or ');
    t = t.replace(/\b(\d+)\s*DP\b/g, '$1 demerit points').replace(/\bDP\b/g, 'demerit points');
    t = t.replace(/\bIF\b/g, 'immediate fail').replace(/\bTP\b/g, 'test');
    t = t.replace(/\bL\/R\b/g, 'left and right').replace(/\bR\/L\b/g, 'right and left');
    t = t.replace(/\bGSM\b/g, 'gear, signal, mirrors');
    t = t.replace(/(\d)\s*km\/h\b/g, '$1 kilometres an hour');
    t = t.replace(/(\d)\s*cm\b/g, '$1 centimetres');
    t = t.replace(/(\d(?:\.\d+)?)\s*m\b(?!\/)/g, (m, n) => n + (n === '1' ? ' metre' : ' metres'));
    t = t.replace(/\b1\s*s\b/g, '1 second').replace(/(\d)\s*s\b/g, '$1 seconds').replace(/\b1 seconds\b/g, '1 second');
    t = t.replace(/(\d)\s*°/g, '$1 degrees');
    t = t.replace(/(\d)\s*¼/g, '$1 and a quarter').replace(/(\d)\s*½/g, '$1 and a half').replace(/(\d)\s*¾/g, '$1 and three quarters').replace(/½/g, 'half').replace(/¼/g, 'a quarter');
    t = t.replace(/~\s*/g, 'about ').replace(/≥\s*/g, 'at least ').replace(/≤\s*/g, 'at most ').replace(/<\s*(?=\d)/g, 'under ').replace(/>\s*(?=\d)/g, 'over ');
    t = t.replace(/(\d)\s*[–-]\s*(?=\d)/g, '$1 to ').replace(/([A-Za-z])\/([A-Za-z])/g, '$1 or $2');
    t = t.replace(/\s*→\s*/g, ', then ').replace(/\s*[·•|]\s*/g, ', ').replace(/\s*[–—]\s*/g, ', ');
    t = t.replace(/[↑↓←→]/g, ' ').replace(/[*_#]/g, ' ');
    t = t.replace(/,\s*\)/g, ')').replace(/\(\s*\)/g, ' ').replace(/\s+([;:)])/g, '$1').replace(/\s+([,.!?])/g, '$1').replace(/,\s*,/g, ',').replace(/\s{2,}/g, ' ').trim();
    return t;
  }

  // Screen text uses capitals for emphasis; read it in normal case so the voice does not spell words out
  const KEEP = { BBDC: 1, GSM: 1, SG: 1, UK: 1, OK: 1, LTA: 1, BTT: 1, FTT: 1 };
  function titleCase(s) {
    let c = clean(s);
    c = c.replace(/\b[A-Z]{2,}\b/g, (w) => (KEEP[w] ? w : w.toLowerCase()));
    c = c.replace(/(\d)(ST|ND|RD|TH)\b/g, (m, d, x) => d + x.toLowerCase());
    c = c.replace(/\bA (?=little|bit|sliver|lot|small|straight|metre)/g, 'a ');
    return c;
  }

  function sentence(t) {
    const parts = [];
    const title = titleCase(t.title || '');
    const C = (x) => titleCase(x);
    if (title) parts.push(title);
    if (t.mark && t.action) {
      parts.push('Look for: ' + C(t.mark));
      parts.push('Do: ' + C(t.action));
    } else if (t.desc) {
      parts.push(C(t.desc));
      if (t.mirrorNote && !/mirror/i.test(t.desc)) parts.push(C(t.mirrorNote));
    }
    return parts.filter(Boolean).map((p) => (/[.!?]$/.test(p) ? p : p + '.')).join(' ')
      .replace(/(^|[.!?:]\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase());
  }

  function release() {
    clearTimeout(holdTimer);
    holdTimer = null;
    if (eng) eng.voiceHold = false;
  }

  function stop() {
    token++;
    release();
    lastKey = null;
    if (synth) synth.cancel();
  }

  function speak(t, engine) {
    if (!synth) return;
    const text = sentence(t);
    const my = ++token;
    synth.cancel();
    release();
    if (!text) return;
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB';
    u.rate = Math.max(0.7, Math.min(1.6, (prefs.rate || 0.95) * (engine && engine.speedMult > 1 ? Math.min(1.4, engine.speedMult) : 1)));
    const done = () => { if (my === token) release(); };
    u.onend = done;
    u.onerror = (e) => { if (e && e.error === 'not-allowed') { blocked = true; lastKey = null; } done(); };
    // In continuous play, hold the car until the sentence is finished (with a time limit, in case the browser never reports the end)
    if (engine && engine.playing && !engine.stepByStep) {
      engine.voiceHold = true;
      const words = text.split(/\s+/).length;
      holdTimer = setTimeout(done, Math.min(25000, 1500 + words * 480 / (u.rate || 1)));
    }
    synth.speak(u);
  }

  // Called with every telemetry frame from the engine
  function onTelemetry(t, engine) {
    eng = engine;
    lastT = t;
    if (!synth || !prefs.on) return;
    if (t.mode !== 'watch' || !engine || !engine.activeScenario) { if (lastKey) stop(); return; }
    const key = engine.activeScenario.id + '|' + (t.stepIdx || 0);
    const live = t.playing || t.waitingForStep || engine.voiceHold;
    if (!live) {
      // paused by the user: stop talking, and read this step again when play resumes
      if (lastKey && synth.speaking) { token++; synth.cancel(); release(); }
      lastKey = null;
      return;
    }
    if (key === lastKey || blocked) return;
    lastKey = key;
    speak(t, engine);
  }

  // Browsers only allow speech after a click or key press: once one comes, read the current step
  function unlock() {
    if (!blocked) return;
    blocked = false;
    lastKey = null;
  }
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('keydown', unlock, true);
  const vcb = [];
  if (synth && synth.addEventListener) synth.addEventListener('voiceschanged', () => { vcb.forEach((f) => { try { f(); } catch (e) {} }); });

  // Say a short sample in the chosen voice (used by the voice picker)
  function sample() {
    if (!synth) return;
    token++; synth.cancel(); release();
    const u = new SpeechSynthesisUtterance('Gear R, signal left. Check your mirrors twice, then the blind spot.');
    const v = pickVoice(); if (v) { u.voice = v; u.lang = v.lang; }
    u.rate = prefs.rate || 0.95;
    lastKey = null;
    synth.speak(u);
  }

  function setOn(on) {
    prefs.on = !!on;
    save();
    if (!prefs.on) stop();
    else lastKey = null;
  }

  window.Stage3Voice = {
    supported: !!synth && typeof window.SpeechSynthesisUtterance === 'function',
    isOn: () => prefs.on,
    setOn,
    stop,
    onTelemetry,
    sentence,
    voices: ranked,
    score,
    isGood,
    sample,
    onVoicesChanged: (f) => vcb.push(f),
    chosen: () => prefs.voice || '',
    setVoice: (name) => { prefs.voice = name || ''; save(); lastKey = null; },
    currentVoice: () => { const v = pickVoice(); return v ? v.name : ''; }
  };
})();
