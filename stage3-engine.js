// stage3-engine.js — Real-Scale BBDC Circuit + Honda Jazz GK3 Three.js 3D Engine (v2 Kinematic Overhaul)
// Features:
//  - Exact rear-axle Ackermann bicycle kinematics (Honda Jazz GK3 WB=2.53m, rear axle=-1.335m, track=1.492m)
//  - Clothoid-arc-clothoid turns & C2 quintic lane changes — ZERO crab-walking, ZERO kerb clipping, ZERO jerky stops
//  - Authentic 3D steering wheel (+steerDeg clockwise), signal stalk (-sig UP=Left), Ackermann FL/FR tyres, continuous tyre spin
//  - Dynamic 2-axle elevation/pitch on Slope & Steel Ramp + realistic suspension brake-dive & lateral body roll
//  - Overhauled Driver POV: 66° cockpit FOV showing full 3D steering wheel (w/ 12-o'clock marker), signal stalk, dashboard sightings,
//    smooth damped head checks, unobstructed center-aisle rear-windscreen view, interactive mouse drag peek, and LIVE 3D mirrors!
//  - Live 3-Mirror HUD (unobstructed center rearview + properly angled side mirrors) + Real-Circuit Drive Mode w/ rear-axle physics

window.Stage3Engine = (function () {
  const DEG = Math.PI / 180;
  const WB = 2.530;              // Exact Honda Jazz GK3 wheelbase (m)
  const REAR_AXLE_OFFSET = 1.335;// Distance from rear axle to car center (m)
  const FRONT_TRACK = 1.492;     // Exact front track width (m) for Ackermann FL/FR steering
  const MAX_STEER_DEG = 450.0;   // ±450° = 1¼ turns each way from centre (Honda Jazz GK ≈ 2.5 turns lock-to-lock)
  const MAX_ROAD_DEG = 38.0;     // Peak front wheel lock angle (±38° -> 4.7 m kerb-to-kerb turning radius, the GK3 1.3 spec)
  const STEER_DATA_SCALE = MAX_STEER_DEG / 720.0; // Scenario data is authored on a 720 = full-lock scale; same road-wheel angle, real wheel degrees
  const MAX_STEER_RATE = 600.0;  // °/s a driver can wind the wheel hand-over-hand; the car slows down instead of the wheel spinning faster
  const STEER_CRAWL_MIN = 0.10;  // m/s floor while winding the wheel
  const STEER_SLOW_DECEL = 1.8;  // m/s² easing down before a fast steering input
  const STEER_SLOW_ACCEL = 1.4;  // m/s² picking up again once the wheel is set
  const TYRE_R = 0.3043;         // Exact tyre outer radius (0.6085 / 2 m)

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smoothstep(u) {
    u = clamp(u, 0, 1);
    return u * u * (3 - 2 * u);
  }
  function lerpAngleDeg(a, b, t) {
    let d = ((b - a + 540) % 360) - 180;
    return a + d * t;
  }
  function speedProfile(u, v0, v1, vPeak) {
    const s = smoothstep(u);
    const base = v0 + (v1 - v0) * s;
    if (vPeak != null) {
      const bell = Math.pow(Math.sin(Math.PI * clamp(u, 0, 1)), 1.15);
      const mid = 0.5 * (v0 + v1);
      return Math.max(0.04, base + (vPeak - mid) * bell);
    }
    return Math.max(0.04, base);
  }


  // 9 Dec 2026 kerb survey: scenario anchor points written on the handbook-era layout are moved onto the surveyed circuit once,
  // at load. Scenarios marked frame: 'survey' are already in surveyed coordinates.
  (function legacyAnchorsToSurvey() {
    const C = window.BBDC_CIRCUIT, D = window.BBDC_STAGE3;
    if (!C || !C.SURVEY || !C.warp || !D || D.__surveyed) return;
    D.__surveyed = true;
    const move = (o) => {
      if (!o || typeof o.x !== 'number' || typeof o.z !== 'number' || o.legacyX !== undefined) return;
      const w = C.warp(o.x, o.z); o.legacyX = o.x; o.legacyZ = o.z; o.x = +w[0].toFixed(2); o.z = +w[1].toFixed(2);
    };
    [].concat(D.stage31Spots || [], D.courses || []).forEach((s) => {
      if (s.frame === 'survey') return;
      move(s.coord); move(s.lookAt);
      // sighting-line targets were typed on the old grid too
      (s.steps || []).forEach((st) => { const sg = st.sight; if (sg && Array.isArray(sg.target)) { const w = C.warp(sg.target[0], sg.target[1]); sg.target = [+w[0].toFixed(2), +w[1].toFixed(2)]; } });
      // coordinates quoted in the coaching text (X=24.25, Z:131.5–137.0) were written on the old grid: restate them on the surveyed one
      const rx = s.coord && s.coord.legacyX !== undefined ? s.coord.legacyX : 72, rz = s.coord && s.coord.legacyZ !== undefined ? s.coord.legacyZ : 112;
      const one = (ax, t) => { const n = parseFloat(t), w = ax === 'X' ? C.warp(n, rz)[0] : C.warp(rx, n)[1]; return w.toFixed(Math.min(1, (t.split('.')[1] || '').length)); };
      const fix = (str) => str.replace(/\b([XZ])(\s*[=:≈]\s*)(\d+(?:\.\d+)?)(\s*[–-]\s*)?(\d+(?:\.\d+)?)?/g, (m0, ax, sep, a, dash, b) => ax + sep + one(ax, a) + (dash && b ? dash + one(ax, b) : (dash || '') + (b || '')));
      const walk = (o) => { if (!o || typeof o !== 'object') return; Object.keys(o).forEach((k) => { if (k === 'kinematics' || k === 'frames' || k === 'coord' || k === 'lookAt') return; if (typeof o[k] === 'string') o[k] = fix(o[k]); else walk(o[k]); }); };
      walk(s);
    });
  })();

  // Exact surface elevation Y(x, z) sourced directly from strict CAD circuit builder!
  function circuitHeightAt(x, z) {
    if (window.BBDC_CIRCUIT && typeof window.BBDC_CIRCUIT.heightAt === 'function') {
      return window.BBDC_CIRCUIT.heightAt(x, z);
    }
    return 0.0;
  }

  function twoAxleElevationAndPitch(rx, rz, yawDeg) {
    const rad = yawDeg * DEG;
    const fx = rx + WB * Math.sin(rad);
    const fz = rz + WB * Math.cos(rad);
    const hf = circuitHeightAt(fx, fz);
    const hr = circuitHeightAt(rx, rz);
    const cy = hr + (hf - hr) * (REAR_AXLE_OFFSET / WB);
    // In Three.js local +Z forward, negative X rotation pitches nose UP
    const pitchDeg = -Math.atan2(hf - hr, WB) / DEG;
    return { y: cy, pitchDeg };
  }

  // Exact Rear-Axle Bicycle Kinematics Compiler (100 Hz Clothoid-Arc-Clothoid + C2 Quintic Lane Changes)
  function compileTrack(start, maneuvers, dt) {
    dt = dt || 0.01;
    let yaw = Number(start.yaw || 0);
    const rad0 = yaw * DEG;
    let rx = Number(start.x) - REAR_AXLE_OFFSET * Math.sin(rad0);
    let rz = Number(start.z) - REAR_AXLE_OFFSET * Math.cos(rad0);
    let steer = Number(start.steer || 0) * STEER_DATA_SCALE;
    let gear = start.gear || 'D';
    let sig = start.sig || 0;
    let hb = start.hb || 0;
    let focus = start.focus || 'none';
    let spin = 0;
    let t = 0;
    let prevV = 0;

    const samples = [];
    const segMeta = [];
    const LEGACY_FRAME = start.frame !== 'survey' && !!(window.BBDC_CIRCUIT && window.BBDC_CIRCUIT.SURVEY && window.BBDC_CIRCUIT.warpPose);

    // Nominal samples: exact path geometry at the authored speeds. retimeTrack() then stretches time wherever the
    // steering wheel would have to spin faster than a driver can turn it, and derives pitch / roll / brake lights.
    let brakeFixed = null;
    function pushSample(vSigned, aLong, yawRateRad, brakeFlag) {
      const r = yaw * DEG;
      const sy = Math.sin(r), cy = Math.cos(r);
      let cx = rx + REAR_AXLE_OFFSET * sy;
      let cz = rz + REAR_AXLE_OFFSET * cy;
      let outYaw = yaw, erx = rx, erz = rz;
      if (LEGACY_FRAME) {
        // Path authored on the handbook-era layout: carry each pose onto the surveyed circuit
        const wp = window.BBDC_CIRCUIT.warpPose(cx, cz, yaw);
        // keep the heading continuous with the authored one (atan2 wraps at ±180, which would flip the car for a frame when samples are blended)
        cx = wp[0]; cz = wp[1]; outYaw = yaw + ((((wp[2] - yaw) % 360) + 540) % 360 - 180);
        const wr = outYaw * DEG;
        erx = cx - REAR_AXLE_OFFSET * Math.sin(wr); erz = cz - REAR_AXLE_OFFSET * Math.cos(wr);
      }
      const ep = twoAxleElevationAndPitch(erx, erz, outYaw);
      samples.push({
        t, x: cx, y: ep.y, z: cz,
        yaw: outYaw, geoPitch: ep.pitchDeg,
        steer, hb, sig, gear,
        brakeFixed,
        focus,
        v: vSigned,
        spin
      });
    }

    brakeFixed = start.brake ? 1 : null;
    pushSample(0, 0, 0, 0);

    for (let mi = 0; mi < maneuvers.length; mi++) {
      const m = maneuvers[mi];
      const segStartT = t;
      const segStartIdx = samples.length - 1;
      if (m.gear !== undefined) gear = m.gear;
      if (m.sig !== undefined) sig = m.sig;
      if (m.hb !== undefined) hb = m.hb;
      if (m.focus !== undefined) focus = m.focus;

      const op = m.op;
      if (op === 'hold') {
        const dur = Number(m.dur || 1.0);
        const steps = Math.max(1, Math.round(dur / dt));
        const s0 = steer;
        const s1 = m.targetSteer !== undefined ? Number(m.targetSteer) * STEER_DATA_SCALE : steer;
        const brk = m.brake !== undefined ? m.brake : (hb ? 0 : 1);
        brakeFixed = brk ? 1 : 0;
        for (let k = 1; k <= steps; k++) {
          const u = k / steps;
          steer = s0 + (s1 - s0) * smoothstep(u);
          t += dt;
          pushSample(0, 0, 0, brk);
        }
        prevV = 0;
      } else if (op === 'straight') {
        const dist = Number(m.dist);
        const v0 = Number(m.v0);
        const v1 = Number(m.v1);
        const vPeak = m.vPeak !== undefined ? Number(m.vPeak) : (v0 < 0.1 && v1 < 0.1 ? 1.4 : null);
        const sign = gear === 'R' ? -1 : 1;
        const sTarget = m.steerTarget !== undefined ? Number(m.steerTarget) * STEER_DATA_SCALE : 0;
        brakeFixed = m.brake !== undefined ? (m.brake ? 1 : 0) : null;
        const sInit = steer;

        let avgUnit = 0;
        for (let k = 0; k < 100; k++) avgUnit += speedProfile((k + 0.5) / 100, v0, v1, vPeak) / 100;
        const steps = Math.max(2, Math.round((dist / Math.max(0.15, avgUnit)) / dt));
        const vs = new Array(steps);
        let rawDist = 0;
        for (let k = 0; k < steps; k++) {
          vs[k] = speedProfile((k + 0.5) / steps, v0, v1, vPeak);
          rawDist += vs[k] * dt;
        }
        const scale = rawDist > 1e-6 ? dist / rawDist : 1;
        for (let k = 0; k < steps; k++) {
          const vMag = vs[k] * scale;
          const vSigned = sign * vMag;
          const aLong = (vSigned - prevV) / dt;
          const steerU = clamp(((k + 1) * dt) / 0.40, 0, 1);
          steer = sInit + (sTarget - sInit) * smoothstep(steerU);
          const delta = -(steer / MAX_STEER_DEG) * MAX_ROAD_DEG * DEG;
          const yawRate = (vSigned / WB) * Math.tan(delta);
          const rMid = (yaw + 0.5 * (yawRate / DEG) * dt) * DEG;
          rx += Math.sin(rMid) * vSigned * dt;
          rz += Math.cos(rMid) * vSigned * dt;
          yaw += (yawRate / DEG) * dt;
          spin += (vSigned * dt) / TYRE_R;
          t += dt;
          const decelBrk = (aLong * sign < -0.35) ? 1 : 0;
          const brk = m.brake !== undefined ? m.brake : decelBrk;
          pushSample(vSigned, aLong, yawRate, brk);
          prevV = vSigned;
        }
      } else if (op === 'turn') {
        const steerSign = m.dir === 'L' ? -1 : 1;
        const arcDeg = Number(m.arcDeg);
        const steerMag = clamp(Number(m.steerMag || 680), 30, 720) * STEER_DATA_SCALE;
        brakeFixed = m.brake !== undefined ? (m.brake ? 1 : 0) : null;
        const v0 = Number(m.v0);
        const v1 = Number(m.v1);
        const vPeak = m.vPeak !== undefined ? Number(m.vPeak) : (v0 < 0.1 && v1 < 0.1 ? 1.4 : null);
        const sign = gear === 'R' ? -1 : 1;
        const rIn = m.rampIn !== undefined ? Number(m.rampIn) : 0.22;
        const rOut = m.keepSteer ? 0 : (m.rampOut !== undefined ? Number(m.rampOut) : 0.22);
        const sStart = steer;
        const sPeak = steerSign * steerMag;
        const sEnd = m.keepSteer ? sPeak : Number(m.endSteer || 0) * STEER_DATA_SCALE;

        const steerAt = (u) => {
          if (rIn > 1e-4 && u < rIn) return sStart + (sPeak - sStart) * smoothstep(u / rIn);
          if (rOut > 1e-4 && u > 1 - rOut) return sPeak + (sEnd - sPeak) * smoothstep((u - (1 - rOut)) / rOut);
          return sPeak;
        };

        const Nint = 400;
        let Isum = 0;
        for (let j = 0; j < Nint; j++) {
          const st = steerAt((j + 0.5) / Nint);
          const delta = -(st / MAX_STEER_DEG) * MAX_ROAD_DEG * DEG;
          Isum += (sign * Math.tan(delta)) / Nint;
        }
        const targetYawRad = ((sign * (-steerSign)) > 0 ? 1 : -1) * arcDeg * DEG;
        const Stotal = Math.abs(WB * targetYawRad / (Isum || 1e-6));

        let avgUnit = 0;
        for (let k = 0; k < 100; k++) avgUnit += speedProfile((k + 0.5) / 100, v0, v1, vPeak) / 100;
        const steps = Math.max(2, Math.round((Stotal / Math.max(0.15, avgUnit)) / dt));
        const vs = new Array(steps);
        let rawS = 0;
        for (let k = 0; k < steps; k++) {
          vs[k] = speedProfile((k + 0.5) / steps, v0, v1, vPeak);
          rawS += vs[k] * dt;
        }
        const scale = rawS > 1e-6 ? Stotal / rawS : 1;

        let sAccum = 0;
        for (let k = 0; k < steps; k++) {
          const vMag = vs[k] * scale;
          const vSigned = sign * vMag;
          const ds = vMag * dt;
          const uMid = clamp((sAccum + 0.5 * ds) / Stotal, 0, 1);
          steer = steerAt(uMid);
          const delta = -(steer / MAX_STEER_DEG) * MAX_ROAD_DEG * DEG;
          const yawRate = (vSigned / WB) * Math.tan(delta);
          const rMid = (yaw + 0.5 * (yawRate / DEG) * dt) * DEG;
          rx += Math.sin(rMid) * vSigned * dt;
          rz += Math.cos(rMid) * vSigned * dt;
          yaw += (yawRate / DEG) * dt;
          spin += (vSigned * dt) / TYRE_R;
          sAccum += ds;
          const aLong = (vSigned - prevV) / dt;
          t += dt;
          const decelBrk = (aLong * sign < -0.35) ? 1 : 0;
          const brk = m.brake !== undefined ? m.brake : decelBrk;
          pushSample(vSigned, aLong, yawRate, brk);
          prevV = vSigned;
        }
        steer = sEnd;
      } else if (op === 'laneChange') {
        const dist = Number(m.dist);
        const lat = Number(m.lat); // + = LEFT, - = RIGHT
        brakeFixed = m.brake !== undefined ? (m.brake ? 1 : 0) : null;
        const v0 = Number(m.v0);
        const v1 = Number(m.v1);
        const vPeak = m.vPeak !== undefined ? Number(m.vPeak) : (v0 < 0.1 && v1 < 0.1 ? 1.6 : null);
        const sign = gear === 'R' ? -1 : 1;
        const baseRx = rx, baseRz = rz, baseYaw = yaw;
        const br = baseYaw * DEG;
        const fxDir = Math.sin(br), fzDir = Math.cos(br);
        const lxDir = Math.cos(br), lzDir = -Math.sin(br);

        let arcLen = 0;
        const Nint = 200;
        for (let j = 0; j < Nint; j++) {
          const u = (j + 0.5) / Nint;
          const dydx = (lat / dist) * (30 * u * u - 60 * u * u * u + 30 * u * u * u * u);
          arcLen += (dist / Nint) * Math.hypot(1, dydx);
        }

        let avgUnit = 0;
        for (let k = 0; k < 100; k++) avgUnit += speedProfile((k + 0.5) / 100, v0, v1, vPeak) / 100;
        const steps = Math.max(2, Math.round((arcLen / Math.max(0.15, avgUnit)) / dt));
        const vs = new Array(steps);
        let rawS = 0;
        for (let k = 0; k < steps; k++) {
          vs[k] = speedProfile((k + 0.5) / steps, v0, v1, vPeak);
          rawS += vs[k] * dt;
        }
        const scale = rawS > 1e-6 ? arcLen / rawS : 1;

        let xLoc = 0;
        for (let k = 0; k < steps; k++) {
          const vMag = vs[k] * scale;
          const vSigned = sign * vMag;
          let u = clamp(xLoc / dist, 0, 1);
          let dydx = (lat / dist) * (30 * u * u - 60 * u * u * u + 30 * u * u * u * u);
          xLoc = Math.min(dist, xLoc + (vMag * dt) / Math.hypot(1, dydx));
          u = clamp(xLoc / dist, 0, 1);
          const yLoc = lat * (10 * u * u * u - 15 * u * u * u * u + 6 * u * u * u * u * u);
          dydx = (lat / dist) * (30 * u * u - 60 * u * u * u + 30 * u * u * u * u);
          const d2ydx2 = (lat / (dist * dist)) * (60 * u - 180 * u * u + 120 * u * u * u);
          rx = baseRx + sign * xLoc * fxDir + yLoc * lxDir;
          rz = baseRz + sign * xLoc * fzDir + yLoc * lzDir;
          const newYaw = baseYaw + Math.atan(sign * dydx) / DEG;
          const kappa = d2ydx2 / Math.pow(1 + dydx * dydx, 1.5);
          // Exact bicycle kinematics: dyaw/ds = sign*kappa = (sign/WB)*tan(delta) -> tan(delta) = WB*kappa (works in both D & R!)
          const delta = clamp(Math.atan(WB * kappa), -MAX_ROAD_DEG * DEG, MAX_ROAD_DEG * DEG);
          steer = -(delta / (MAX_ROAD_DEG * DEG)) * MAX_STEER_DEG;
          const yawRate = (newYaw - yaw) * DEG / dt;
          yaw = newYaw;
          spin += (vSigned * dt) / TYRE_R;
          const aLong = (vSigned - prevV) / dt;
          t += dt;
          const decelBrk = (aLong * sign < -0.35) ? 1 : 0;
          const brk = m.brake !== undefined ? m.brake : decelBrk;
          pushSample(vSigned, aLong, yawRate, brk);
          prevV = vSigned;
        }
        steer = 0;
      }

      segMeta.push({ index: mi, t0: segStartT, t1: t, i0: segStartIdx, i1: samples.length - 1, op });
    }

    return retimeTrack({ dt, duration: t, samples, segMeta });
  }

  // Time-stretch a nominal track so the steering wheel never turns faster than MAX_STEER_RATE. The path itself is
  // untouched (every kerb clearance stays exactly as authored): the car just crawls while the driver winds the wheel,
  // easing down before and picking up after, the way a full-lock turn is really driven in a crank or parking bay.
  function retimeTrack(nom) {
    const S = nom.samples, N = S.length, dt = nom.dt;
    if (N < 3) return nom;
    // A clip that starts already rolling should not show a 0 -> v0 jump on its first frame
    if (Math.abs(S[1].v) > 1e-4) S[0].v = S[1].v;

    const vN = new Float64Array(N), ds = new Float64Array(N), lim = new Float64Array(N);
    lim[0] = Infinity;
    for (let k = 1; k < N; k++) {
      vN[k] = Math.abs(S[k].v);
      ds[k] = vN[k] * dt;
      const rate = Math.abs(S[k].steer - S[k - 1].steer) / dt;
      lim[k] = (vN[k] > 1e-4 && rate > MAX_STEER_RATE) ? Math.max(STEER_CRAWL_MIN, vN[k] * MAX_STEER_RATE / rate) : Infinity;
    }
    for (let k = 1; k < N; k++) {
      if (vN[k] <= 1e-4) { lim[k] = Infinity; continue; }
      if (lim[k - 1] !== Infinity) lim[k] = Math.min(lim[k], Math.sqrt(lim[k - 1] * lim[k - 1] + 2 * STEER_SLOW_ACCEL * ds[k]));
    }
    for (let k = N - 2; k >= 1; k--) {
      if (vN[k] <= 1e-4) continue;
      if (lim[k + 1] !== Infinity && vN[k + 1] > 1e-4) lim[k] = Math.min(lim[k], Math.sqrt(lim[k + 1] * lim[k + 1] + 2 * STEER_SLOW_DECEL * ds[k + 1]));
    }

    const T = new Float64Array(N), vA = new Float64Array(N);
    for (let k = 1; k < N; k++) {
      vA[k] = Math.min(vN[k], lim[k]);
      T[k] = T[k - 1] + (vN[k] > 1e-4 ? dt * vN[k] / vA[k] : dt);
    }
    vA[0] = Math.abs(S[0].v);

    const total = T[N - 1];
    const M = Math.max(1, Math.round(total / dt));
    const out = new Array(M + 1);
    let k = 0, dynPitch = 0, roll = 0;
    const ease = 1 - Math.exp(-dt / 0.12); // body pitch / roll settle over ~0.12 s instead of snapping
    for (let j = 0; j <= M; j++) {
      const tj = Math.min(j * dt, total);
      while (k < N - 2 && T[k + 1] <= tj) k++;
      const a = S[k], b = S[k + 1];
      const span = T[k + 1] - T[k];
      const u = span > 1e-9 ? clamp((tj - T[k]) / span, 0, 1) : 0;
      const d = u < 0.5 ? a : b;
      const dir = (b.v < 0 || (b.v === 0 && a.v < 0)) ? -1 : 1;
      const v = dir * lerp(vA[k], vA[k + 1], u);
      const yaw = a.yaw + (b.yaw - a.yaw) * u;
      const prev = j > 0 ? out[j - 1] : null;
      const aLong = prev ? (v - prev.v) / dt : 0;
      const yawRate = prev ? (yaw - prev.yaw) * DEG / dt : 0;
      dynPitch += (clamp(-aLong * 0.28, -2.2, 2.8) - dynPitch) * ease;
      roll += (clamp(v * yawRate * 0.80, -2.6, 2.6) - roll) * ease;
      const moveDir = v < 0 ? -1 : 1;
      out[j] = {
        t: tj,
        x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u),
        yaw, pitch: lerp(a.geoPitch, b.geoPitch, u) + dynPitch, roll,
        steer: lerp(a.steer, b.steer, u),
        hb: d.hb, sig: d.sig, gear: d.gear,
        brake: d.brakeFixed != null ? d.brakeFixed : ((aLong * moveDir < -0.35) ? 1 : 0),
        focus: d.focus,
        v,
        speedKmh: Math.round(Math.abs(v) * 3.6),
        spin: lerp(a.spin, b.spin, u)
      };
    }
    const segMeta = nom.segMeta.map((sm) => ({ index: sm.index, op: sm.op, t0: T[sm.i0], t1: T[sm.i1] }));
    return { dt, duration: total, samples: out, segMeta };
  }

  function sampleCompiledTrack(track, t) {
    if (!track || !track.samples.length) return null;
    const clampedT = clamp(t, 0, track.duration);
    const fIdx = clampedT / track.dt;
    const i0 = clamp(Math.floor(fIdx), 0, track.samples.length - 1);
    const i1 = Math.min(i0 + 1, track.samples.length - 1);
    const u = fIdx - i0;
    const a = track.samples[i0];
    const b = track.samples[i1];
    return {
      t: clampedT,
      x: lerp(a.x, b.x, u),
      y: lerp(a.y, b.y, u),
      z: lerp(a.z, b.z, u),
      yaw: lerpAngleDeg(a.yaw, b.yaw, u),
      pitch: lerp(a.pitch, b.pitch, u),
      roll: lerp(a.roll, b.roll, u),
      steer: lerp(a.steer, b.steer, u),
      hb: a.hb,
      sig: a.sig,
      gear: a.gear,
      brake: a.brake,
      focus: a.focus,
      v: lerp(a.v, b.v, u),
      speedKmh: Math.round(Math.abs(lerp(a.v, b.v, u)) * 3.6),
      spin: lerp(a.spin, b.spin, u)
    };
  }

  // Recompute clean planar mirror UVs on a 3D mirror glass mesh so live WebGLRenderTarget maps cleanly
  function applyPlanarMirrorUVs(mesh) {
    const geom = mesh.geometry;
    if (!geom || !geom.attributes.position) return;
    geom.computeBoundingBox();
    const bb = geom.boundingBox;
    const dx = Math.max(1e-5, bb.max.x - bb.min.x);
    const dy = Math.max(1e-5, bb.max.y - bb.min.y);
    const pos = geom.attributes.position;
    const uvs = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      // Looking forward (+Z) at mirror: x_max (left of mirror) -> u=1 (+X behind car), x_min (right) -> u=0 (-X behind car)
      uvs[i * 2] = (pos.getX(i) - bb.min.x) / dx;
      uvs[i * 2 + 1] = (pos.getY(i) - bb.min.y) / dy;
    }
    geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geom.attributes.uv.needsUpdate = true;
  }

  // Helper to create crisp billboard sprite labels (station badges & spot pins)
  function makeBadgeSprite(text, bg, fg, border, sizePx, depthTest) {
    const sz = sizePx || 128;
    const cv = document.createElement('canvas');
    cv.width = sz; cv.height = sz;
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, sz, sz);
    ctx.beginPath();
    ctx.arc(sz / 2, sz / 2, sz * 0.43, 0, Math.PI * 2);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = sz * 0.07;
    ctx.strokeStyle = border || '#ffffff';
    ctx.stroke();
    ctx.fillStyle = fg || '#ffffff';
    ctx.font = `800 ${Math.round(sz * 0.42)}px -apple-system, BlinkMacSystemFont, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, sz / 2, sz / 2 + sz * 0.03);
    const tex = new THREE.CanvasTexture(cv);
    tex.encoding = THREE.sRGBEncoding;
    const useDepth = depthTest !== undefined ? depthTest : true;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: useDepth, depthWrite: false });
    return new THREE.Sprite(mat);
  }

  function makeRoadArrowMesh(x, z, yawDeg, color) {
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 128;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = color || '#ffffff';
    ctx.beginPath();
    ctx.moveTo(64, 14);
    ctx.lineTo(106, 58);
    ctx.lineTo(80, 58);
    ctx.lineTo(80, 114);
    ctx.lineTo(48, 114);
    ctx.lineTo(48, 58);
    ctx.lineTo(22, 58);
    ctx.closePath();
    ctx.fill();
    const tex = new THREE.CanvasTexture(cv);
    const geo = new THREE.PlaneGeometry(1.7, 2.5);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.92, depthWrite: false });
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = yawDeg * DEG;
    m.position.set(x, 0.045, z);
    return m;
  }

  function makeSightPillSprite(text, accentHex) {
    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = 84;
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, 512, 84);
    const r = 18;
    ctx.fillStyle = 'rgba(8, 14, 28, 0.94)';
    ctx.strokeStyle = accentHex || '#38bdf8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(10 + r, 10);
    ctx.lineTo(502 - r, 10);
    ctx.quadraticCurveTo(502, 10, 502, 10 + r);
    ctx.lineTo(502, 74 - r);
    ctx.quadraticCurveTo(502, 74, 502 - r, 74);
    ctx.lineTo(10 + r, 74);
    ctx.quadraticCurveTo(10, 74, 10, 74 - r);
    ctx.lineTo(10, 10 + r);
    ctx.quadraticCurveTo(10, 10, 10 + r, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    const pillTxt = String(text || '').slice(0, 32);
    let pillFs = 36;
    ctx.font = `800 ${pillFs}px -apple-system, BlinkMacSystemFont, sans-serif`;
    while (pillFs > 22 && ctx.measureText(pillTxt).width > 468) { pillFs -= 2; ctx.font = `800 ${pillFs}px -apple-system, BlinkMacSystemFont, sans-serif`; }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillTxt, 256, 43);
    const tex = new THREE.CanvasTexture(cv);
    tex.encoding = THREE.sRGBEncoding;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true, depthWrite: false });
    const sp = new THREE.Sprite(mat);
    sp.renderOrder = 8;
    return sp;
  }

  // Exact Honda Jazz GK3 local sighting anchor points (+X=left, +Y=up, +Z=forward)
  const CAR_SIGHT_PARTS = {
    mirror_l: [0.96, 0.89, 0.52],
    mirror_r: [-0.96, 0.89, 0.52],
    door_fl:  [0.86, 0.90, 0.32],
    door_fr:  [-0.86, 0.90, 0.32],
    b_pillar: [0.85, 1.02, -0.18],
    bar_rl:   [0.84, 1.08, -0.78],
    win_rr:   [-0.84, 1.08, -0.68],
    dash_mid: [0.0,  0.98, 0.94],
    dash_qtr: [-0.28, 0.98, 0.94],
    dash_r:   [-0.58, 0.98, 0.94],
    ws_bl:    [0.56, 1.02, 0.88],
    front:    [0.0,  0.42, 1.93],
    // taught marks (10 Dec 2026): right corner of the dashboard by the pillar, the driver's / tester's shoulder line, the rear wheels
    dash_tri:   [-0.72, 0.99, 0.90],
    shoulder_r: [-0.86, 0.98, -0.30],
    shoulder_l: [0.86, 0.98, -0.30],
    wheel_rl:   [0.80, 0.32, -1.335],
    wheel_rr:   [-0.80, 0.32, -1.335]
  };

  class Engine {
    constructor(opts) {
      this.container = opts.container;
      this.mirrorCanvases = opts.mirrorCanvases; // { left, center, right }
      this.onTelemetry = opts.onTelemetry || function () {};
      this.onSpotPick = opts.onSpotPick || function () {};
      this.onReady = opts.onReady || function () {};

      this.mode = 'watch';     // 'watch' | 'drive'
      this.camMode = 'orbit';  // 'orbit' | 'chase' | 'driver' | 'top' | 'overview'
      this.mirrorsEnabled = false;
      this.stepByStep = true;  // Guided step-by-step auto-pause ON by default (double-click to proceed!)
      this.waitingForStep = true;
      this.nextPauseStepIdx = 1;
      this.drillComplete = false;
      this.playing = false;
      this.active = true;
      this._raf = null;
      this.speedMult = 1.0;
      this.time = 0;
      this.activeScenario = null;
      this.compiledTrack = null;
      this.loaded = false;
      this.clock = new THREE.Clock();
      this.simElapsed = 0;
      this.mirrorFrameCounter = 0;
      this._mirrorIdx = 0;
      this._contactShadowTex = null;

      // Smooth Driver POV camera state (local car coordinates + mouse drag peek)
      this.povState = {
        eye: new THREE.Vector3(-0.36, 1.18, -0.22),
        look: new THREE.Vector3(-0.36, 0.18, 12.0),
        dragYaw: 0,
        dragPitch: 0,
        dragging: false,
        lastX: 0,
        lastY: 0,
        initialized: false
      };

      // Drive mode state (true rear-axle kinematics!)
      this.drive = {
        rx: 67.6, rz: 130.335,
        x: 67.6, y: 0, z: 129.0, yaw: 180, pitch: 0, roll: 0,
        v: 0, prevV: 0, steer: 0, steerHoldTime: 0,
        gear: 'D', hb: false, sig: 0,
        keys: {}, wheelSpin: 0, glance: 0, reverseFrontPeek: false, alert: ''
      };

      // Scene objects
      this.signalNodes = {};
      this.spotSprites = [];
      this.stationSprites = [];
      this.npcCars = [];
      this.pathGroup = new THREE.Group();
      this.overlayGroup = new THREE.Group();
      this.markerGroup = new THREE.Group();
      this.stepMarkers = [];
      this.sightGroup = new THREE.Group();
      this._lastSightKey = '';
      this._sightVisuals = null;

      this._initThree();
      this._initMirrors();
      this._bindInput();
      this._loadAssets();
    }

    _getOptimalPixelRatio(w, h) {
      const dpr = window.devicePixelRatio || 1;
      const area = (w || 1) * (h || 1);
      if (area >= 3500000) return Math.min(dpr, 1.25); // Native 3440x1440 = 4.95M px: crisp & smooth 60fps
      if (area >= 2000000) return Math.min(dpr, 1.35);
      return Math.min(dpr, 1.5);
    }

    _getTargetFov(cm) {
      const isDriver = (cm === 'driver');
      const aspect = this.camera ? (this.camera.aspect || 1.77) : 1.77;
      // Smooth 21:9 ultrawide calibration (aspect ~2.389 at 3440x1440): prevents peripheral fisheye while preserving full cockpit wheel & A-pillars
      const ultrawideT = clamp((aspect - 1.78) / 0.62, 0, 1);
      return isDriver ? (66 - ultrawideT * 5) : (48 - ultrawideT * 3);
    }

    _initThree() {
      const w = this.container.clientWidth || 900;
      const h = this.container.clientHeight || 540;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0xcde2f3);
      this.scene.fog = new THREE.Fog(0xcde2f3, 140, 340);

      this.camera = new THREE.PerspectiveCamera(48, w / h, 0.12, 500);
      this.camera.fov = this._getTargetFov(this.camMode);
      this.camera.updateProjectionMatrix();
      this.camera.position.set(55, 16, 134);

      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(this._getOptimalPixelRatio(w, h));
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.08;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.container.appendChild(this.renderer.domElement);

      this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.08;
      this.controls.maxPolarAngle = Math.PI * 0.485;
      this.controls.minDistance = 2.5;
      this.controls.maxDistance = 220;
      this.controls.target.set(68.5, 0.5, 114);

      // Sunny tropical Singapore lighting + PMREM IBL Environment Reflections for realistic Honda Jazz paint & glass
      const skyCv = document.createElement('canvas'); skyCv.width = 256; skyCv.height = 128;
      const sCtx = skyCv.getContext('2d');
      const sGrad = sCtx.createLinearGradient(0, 0, 0, 128);
      sGrad.addColorStop(0.0, '#1e5ec4'); sGrad.addColorStop(0.45, '#7cbcf5');
      sGrad.addColorStop(0.56, '#f6d8b4'); sGrad.addColorStop(0.66, '#d9e6d4'); sGrad.addColorStop(1.0, '#5a7052');
      sCtx.fillStyle = sGrad; sCtx.fillRect(0, 0, 256, 128);
      const envTex = new THREE.CanvasTexture(skyCv);
      envTex.encoding = THREE.sRGBEncoding;
      envTex.mapping = THREE.EquirectangularReflectionMapping;
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      this.scene.environment = pmrem.fromEquirectangular(envTex).texture;
      envTex.dispose(); pmrem.dispose();

      const hemi = new THREE.HemisphereLight(0xf6f0e6, 0x5c6f52, 0.92);
      this.scene.add(hemi);

      const sun = new THREE.DirectionalLight(0xfff7e6, 1.25);
      sun.position.set(110, 145, 70);
      sun.castShadow = true;
      sun.shadow.mapSize.width = 2048;
      sun.shadow.mapSize.height = 2048;
      sun.shadow.camera.near = 20;
      sun.shadow.camera.far = 360;
      const d = 135;
      sun.shadow.camera.left = -d; sun.shadow.camera.right = d;
      sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
      sun.shadow.bias = -0.00035;
      sun.shadow.normalBias = 0.025;
      this.scene.add(sun);

      const fill = new THREE.DirectionalLight(0xbcd8ff, 0.42);
      fill.position.set(-70, 60, -80);
      this.scene.add(fill);

      this.scene.add(this.pathGroup);
      this.scene.add(this.overlayGroup);
      this.scene.add(this.markerGroup);
      this.scene.add(this.sightGroup);
      this._initSightVisuals();

      this._ro = new ResizeObserver(() => this.resize());
      this._ro.observe(this.container);

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
        } else if (this.active && this.loaded && !this._raf) {
          this.clock.getDelta();
          this._animate();
        }
      });
    }

    _initMirrors() {
      // Mirror fields of view are kept close to real convex door mirrors and an interior mirror (about 55° wide for the
      // side mirrors, about 48° for the centre one) so traffic looks the right size and the blind spots stay blind.
      // Right-sized sRGB WebGLRenderTargets + pre-allocated Uint32 pixel buffers (zero per-frame GC churn!)
      // Use higher-resolution mirror targets on ultrawide / 3440x1440 displays so larger HUD mirrors stay crisp
      const isUltrawide = (window.screen && window.screen.width >= 2400) || window.innerWidth >= 2000;
      const specs = isUltrawide
        ? {
            left: { w: 240, h: 132, fov: 32, far: 120 },
            center: { w: 300, h: 132, fov: 22, far: 140 },
            right: { w: 240, h: 132, fov: 32, far: 120 }
          }
        : {
            left: { w: 160, h: 88, fov: 32, far: 120 },
            center: { w: 200, h: 88, fov: 22, far: 140 },
            right: { w: 160, h: 88, fov: 32, far: 120 }
          };
      this._mirrorBase = specs;
      this.mirrorRTs = {};
      this.mirrorCams = {};
      this._mirrorBufs = {};
      this._mirrorBuf32 = {};
      this._mirrorCtx = {};
      this._mirrorImg = {};
      this._mirrorImg32 = {};

      ['left', 'center', 'right'].forEach((side) => {
        const sp = specs[side];
        const rt = new THREE.WebGLRenderTarget(sp.w, sp.h);
        rt.texture.encoding = THREE.sRGBEncoding;
        rt.texture.minFilter = THREE.LinearFilter;
        rt.texture.magFilter = THREE.LinearFilter;
        this.mirrorRTs[side] = rt;
        this.mirrorCams[side] = new THREE.PerspectiveCamera(sp.fov, sp.w / sp.h, 0.22, sp.far);
        const buf = new Uint8Array(sp.w * sp.h * 4);
        this._mirrorBufs[side] = buf;
        this._mirrorBuf32[side] = new Uint32Array(buf.buffer);
        if (this.mirrorCanvases && this.mirrorCanvases[side]) {
          const cv = this.mirrorCanvases[side];
          cv.width = sp.w;
          cv.height = sp.h;
          const ctx = cv.getContext('2d');
          const img = ctx.createImageData(sp.w, sp.h);
          this._mirrorCtx[side] = ctx;
          this._mirrorImg[side] = img;
          this._mirrorImg32[side] = new Uint32Array(img.data.buffer);
        }
      });
    }

    resize() {
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      if (!w || !h) return;
      this.camera.aspect = w / h;
      this.camera.fov = this._getTargetFov(this.camMode);
      this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(this._getOptimalPixelRatio(w, h));
      this.renderer.setSize(w, h);
    }

    _playRelayClick(high) {
      try {
        if (!this._audioCtx) {
          const Ctx = window.AudioContext || window.webkitAudioContext;
          if (Ctx) this._audioCtx = new Ctx();
        }
        if (!this._audioCtx) return;
        if (this._audioCtx.state === 'suspended') this._audioCtx.resume().catch(() => {});
        if (this._audioCtx.state !== 'running') return;
        const now = this._audioCtx.currentTime;
        const osc = this._audioCtx.createOscillator();
        const g = this._audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(high ? 920 : 680, now);
        g.gain.setValueAtTime(0.045, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
        osc.connect(g);
        g.connect(this._audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.032);
      } catch (e) {}
    }

    _bindInput() {
      this._onKeyDown = (e) => {
        if (this.mode !== 'drive') return;
        if (e.target && (e.target.tagName === 'TEXTAREA' || (e.target.tagName === 'INPUT' && e.target.type !== 'range'))) return;
        const k = e.key.toLowerCase();
        if (['w', 'a', 's', 'd', 'q', 'e', 'z', 'c', 'x', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
          if (document.activeElement && ['BUTTON', 'SELECT', 'INPUT'].includes(document.activeElement.tagName)) document.activeElement.blur();
        }
        if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
        this.drive.keys[k] = true;
        if (k === ' ') this.drive.hb = !this.drive.hb;
        if (k === 'q') { this.drive.sig = this.drive.sig === 1 ? 0 : 1; this._playRelayClick(true); }
        if (k === 'e') { this.drive.sig = this.drive.sig === -1 ? 0 : -1; this._playRelayClick(true); }
        if (k === 'x') this.drive.reverseFrontPeek = !this.drive.reverseFrontPeek;
        if (k === '1') this._shiftGear('P');
        if (k === '2') this._shiftGear('R');
        if (k === '3') this._shiftGear('N');
        if (k === '4') this._shiftGear('D');
      };
      this._onKeyUp = (e) => {
        this.drive.keys[e.key.toLowerCase()] = false;
      };
      window.addEventListener('keydown', this._onKeyDown);
      window.addEventListener('keyup', this._onKeyUp);

      // Clickable 3D Stage 3.1 spot pins + interactive Mouse Drag Free-Look in Driver POV
      this.raycaster = new THREE.Raycaster();
      this.pointer = new THREE.Vector2();
      let downPos = null;
      const dom = this.renderer.domElement;

      dom.addEventListener('pointerdown', (e) => {
        downPos = { x: e.clientX, y: e.clientY };
        if (this.camMode === 'driver') {
          this.povState.dragging = true;
          this.povState.lastX = e.clientX;
          this.povState.lastY = e.clientY;
        }
      });
      window.addEventListener('pointermove', (e) => {
        if (!this.povState.dragging || this.camMode !== 'driver') return;
        const dx = e.clientX - this.povState.lastX;
        const dy = e.clientY - this.povState.lastY;
        this.povState.lastX = e.clientX;
        this.povState.lastY = e.clientY;
        this.povState.dragYaw = clamp(this.povState.dragYaw - dx * 0.006, -2.6, 2.6);
        this.povState.dragPitch = clamp(this.povState.dragPitch - dy * 0.0045, -0.55, 0.45);
      });
      window.addEventListener('pointerup', (e) => {
        this.povState.dragging = false;
        if (this.camMode !== 'overview') return;
        if (!downPos || Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
        const rect = dom.getBoundingClientRect();
        if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) return;
        this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        this.raycaster.setFromCamera(this.pointer, this.camera);
        const hits = this.raycaster.intersectObjects(this.spotSprites, false);
        if (hits.length && hits[0].object.userData.spotId) {
          this.onSpotPick(hits[0].object.userData.spotId);
        }
      });

      // Double-click mouse anywhere on the 3D viewport in Watch Mode to proceed to the next step!
      dom.addEventListener('dblclick', (e) => {
        if (this.mode !== 'watch' || this.camMode === 'overview') return;
        e.preventDefault();
        this.proceedNextStep();
      });
    }

    _shiftGear(g) {
      if (Math.abs(this.drive.v) > 0.35) {
        this.drive.alert = 'HOLD FOOTBRAKE & STOP BEFORE SHIFTING GEARS (#28)!';
        return;
      }
      this.drive.gear = g;
      this.drive.reverseFrontPeek = false;
      this.drive.alert = '';
    }

    _loadAssets() {
      const loader = new THREE.GLTFLoader();
      // Build strict-dimension CAD BBDC Circuit immediately (zero distorted GLB!), and load Honda Jazz GK3 GLB
      new Promise((res, rej) => loader.load('./bbdc_honda_jazz_gk3.glb', res, undefined, rej))
        .then((jazzGltf) => {
          this._setupCircuit();
          this._setupHeroCar(jazzGltf);
          this.loaded = true;
          this.onReady();
          if (this.activeScenario) {
            this.loadScenario(this.activeScenario);
          }
          this._animate();
        }).catch((err) => {
          console.error('GLB Load Error:', err);
          this.onReady(err);
        });
    }

    _setupCircuit() {
      const built = window.BBDC_CIRCUIT.buildScene();
      this.circuitRoot = built.root;
      this.signalNodes = built.signalNodes || {};
      this.scene.add(this.circuitRoot);
      this.circuitRoot.traverse((o) => {
        const m = o.isMesh && !Array.isArray(o.material) ? o.material : null;
        if (!m || !m.color) return;
        const hx = m.color.getHex();
        if (hx === 0x3b424d) m.color.setHex(0x0f1012);
        else if (hx === 0x6ea65b) m.color.setHex(0x1d3a17);
      });
      this._buildCircuitOverlays();
    }

    _buildCircuitOverlays() {
      const D = window.BBDC_STAGE3;
      const C = window.BBDC_CIRCUIT.SPEC;

      // Blue BBDC station number discs perched flush atop their 1.90 m physical signposts (depth-tested so they NEVER X-ray bleed through walls or car!)
      C.stations.forEach((st) => {
        const sp = makeBadgeSprite(st.num, '#1d4ed8', '#ffffff', '#ffffff', 96, true);
        sp.position.set(st.x, 2.12, st.z);
        sp.scale.set(0.85, 0.85, 1);
        this.stationSprites.push(sp);
        this.overlayGroup.add(sp);
      });

      // Subtle luminous floor tint & wireframe edge on all 3 official Yellow Boxes so they pop clearly in Driver POV!
      const addYellowHalo = (box, col) => {
        const w = box.x1 - box.x0, h = box.z1 - box.z0;
        const cx = (box.x0 + box.x1) / 2, cz = (box.z0 + box.z1) / 2;
        const geo = new THREE.EdgesGeometry(new THREE.BoxGeometry(w, 0.12, h));
        const mat = new THREE.LineBasicMaterial({ color: col, linewidth: 2 });
        const wire = new THREE.LineSegments(geo, mat);
        wire.position.set(cx, 0.08, cz);
        this.overlayGroup.add(wire);

        const pGeo = new THREE.PlaneGeometry(w, h);
        const pMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.14, depthWrite: false });
        const plane = new THREE.Mesh(pGeo, pMat);
        plane.rotation.x = -Math.PI / 2;
        plane.position.set(cx, 0.028, cz);
        this.overlayGroup.add(plane);
      };
      addYellowHalo(C.yellowBoxes.small1, 0xffd000);
      addYellowHalo(C.yellowBoxes.small2, 0xffd000);
      addYellowHalo(C.yellowBoxes.central, 0xf59e0b);

      // Clickable Stage 3.1 Spot Beacons (visible in Full Circuit overview — depthTest: false so overview pins pop cleanly!)
      D.stage31Spots.forEach((sp, i) => {
        const col = sp.priority ? '#dc2626' : '#d97706';
        const pin = makeBadgeSprite(String(i + 1), col, '#ffffff', '#fef08a', 128, false);
        pin.position.set(sp.coord.x, 5.2, sp.coord.z);
        pin.scale.set(3.2, 3.2, 1);
        pin.userData = { spotId: sp.id };
        this.spotSprites.push(pin);
        this.overlayGroup.add(pin);
      });

      // Crossing pedestrian figure for Spot-11 Zebra Crossing (walks across Z=74.0 from East kerb to West kerb!)
      const ped = new THREE.Group();
      const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
      const shirtMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.75 });
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.75 });
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 0.16), legMat);
      legL.position.set(-0.10, 0.39, 0); legL.castShadow = true;
      const legR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 0.16), legMat);
      legR.position.set(0.10, 0.39, 0); legR.castShadow = true;
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.24), shirtMat);
      torso.position.set(0, 1.08, 0); torso.castShadow = true;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), skinMat);
      head.position.set(0, 1.56, 0); head.castShadow = true;
      ped.add(legL, legR, torso, head);
      ped.userData = { legL, legR };
      ped.position.set(140.2, 0.0, 74.0);
      ped.rotation.y = -Math.PI / 2;
      ped.visible = false;
      this.zebraPedestrian = ped;
      this.overlayGroup.add(ped);
    }

    _setupHeroCar(gltf) {
      this.jazzTemplate = gltf.scene;
      this.heroCar = this._prepareJazzInstance(gltf.scene, null, true);
      this.scene.add(this.heroCar.root);

      // Attach live 3-mirror cameras inside hero car with clean unobstructed framing!
      // Left mirror (+X): a sliver of the left flank on the inner edge, the rest is the left lane and kerb.
      // Aimed ~22° outward and ~10° down so the kerb beside the rear wheel stays in view for the parking sightings.
      this.mirrorCams.left.position.set(0.97, 1.02, 0.45);
      this.mirrorCams.left.lookAt(5.11, -0.89, -9.55);
      this.heroCar.root.add(this.mirrorCams.left);

      // Center rearview mirror: mounted just inside rear hatch glass above headrests for crystal-clear view!
      this.mirrorCams.center.position.set(0.0, 1.30, -1.52);
      this.mirrorCams.center.lookAt(0.0, 1.04, -20.0);
      this.heroCar.root.add(this.mirrorCams.center);

      // Right (driver) mirror (-X): shows ~15% right door flank on inner edge + 85% right lane, kerb & signs
      this.mirrorCams.right.position.set(-0.97, 1.02, 0.45);
      this.mirrorCams.right.lookAt(-5.11, -0.89, -9.55);
      this.heroCar.root.add(this.mirrorCams.right);
      ['left', 'right'].forEach((sd) => {
        const c = this.mirrorCams[sd], sx = sd === 'left' ? 1 : -1, tmp = new THREE.PerspectiveCamera();
        tmp.position.copy(c.position);
        tmp.lookAt(sx * 1.92, -0.62, -4.02); // tilted down about 20 degrees: rear wheel, the kerb beside it and the ground behind as far as a wheel stopper one lot away
        c.userData.qNorm = c.quaternion.clone();
        c.userData.qDown = tmp.quaternion.clone();
      });

      // Bind live WebGLRenderTarget textures directly onto ALL 3D in-cabin mirror glasses (incl. BBDC instructor mirror)!
      const mirrorBind = [
        { mesh: this.heroCar.mirrorGlass.left, rt: this.mirrorRTs.left },
        { mesh: this.heroCar.mirrorGlass.center, rt: this.mirrorRTs.center },
        { mesh: this.heroCar.mirrorGlass.instructor, rt: this.mirrorRTs.center },
        { mesh: this.heroCar.mirrorGlass.right, rt: this.mirrorRTs.right }
      ];
      mirrorBind.forEach(({ mesh, rt }) => {
        if (!mesh) return;
        applyPlanarMirrorUVs(mesh);
        mesh.material = new THREE.MeshBasicMaterial({ map: rt.texture, toneMapped: false });
      });

      if (this.heroCar.cockpit) {
        this.heroCar.cockpit.setPovMode(this.camMode === 'driver');
      }
    }

    _prepareJazzInstance(srcScene, bodyTintHex, isHero) {
      const root = srcScene.clone(true);
      const rig = {
        root,
        cockpit: null,
        steeringWheel: null,
        signalStalk: null,
        handbrake: null,
        headPivot: null,
        povHidden: [],
        glassMats: [],
        mirrorGlass: { left: null, center: null, instructor: null, right: null },
        turnLeft: [],
        turnRight: [],
        taillightMat: null,
        wheels: { FL: null, FR: null, RL: null, RR: null }
      };

      const wheelSpec = [
        { key: 'FL', prefix: 'Wheel_FL_', cx: 0.745, cy: 0.304, cz: 1.195, front: true },
        { key: 'FR', prefix: 'Wheel_FR_', cx: -0.745, cy: 0.304, cz: 1.195, front: true },
        { key: 'RL', prefix: 'Wheel_RL_', cx: 0.745, cy: 0.304, cz: -1.335, front: false },
        { key: 'RR', prefix: 'Wheel_RR_', cx: -0.745, cy: 0.304, cz: -1.335, front: false }
      ];
      const wheelBuckets = { FL: [], FR: [], RL: [], RR: [] };

      const povHideNames = new Set([
        'Driver_Head_Rig', 'Driver_Hair_Rig', 'Driver_Head_And_Neck',
        'Driver_Torso_And_Legs',
        'Driver_Seatbelt', 'Driver_Pants_And_Shoes', 'Driver_Hair',
        'Interior_Headliner_And_Visors'
      ]);

      root.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
          const on = (obj.name || '').toLowerCase();
          if (bodyTintHex != null && obj.material && obj.material.name === 'Lunar_Silver_Metallic') {
            obj.material = obj.material.clone();
            obj.material.color.setHex(bodyTintHex);
          }
          // Fix 1: Realistic smoked automotive glass outside, crystal clear in Driver POV
          if (on.startsWith('glass_') || (obj.material && obj.material.name === 'Automotive_Clear_Glass')) {
            obj.material = obj.material.clone();
            obj.material.color.setHex(0x1e293b);
            obj.material.transparent = true;
            obj.material.opacity = (isHero && this.camMode === 'driver') ? 0.05 : 0.52;
            obj.material.depthWrite = false;
            obj.material.roughness = 0.08;
            obj.material.metalness = 0.25;
            obj.castShadow = false;
            if (isHero) rig.glassMats.push(obj.material);
          }
          // Fix 2: Un-mirror BBDC_Door_Decals UVs once (shared geometry across clones) so "150" reads correctly!
          if (obj.name === 'BBDC_Door_Decals' && obj.geometry && obj.geometry.attributes.uv) {
            if (!obj.geometry.userData._uvUnmirrored) {
              const uv = obj.geometry.attributes.uv;
              for (let i = 0; i < uv.count; i++) uv.setX(i, 1.0 - uv.getX(i));
              uv.needsUpdate = true;
              obj.geometry.userData._uvUnmirrored = true;
            }
            obj.material = obj.material.clone();
            obj.material.polygonOffset = true;
            obj.material.polygonOffsetFactor = -1;
            obj.castShadow = false;
          }
          if (obj.name === 'Lights_TurnSignal_FL' || obj.name === 'Lights_TurnSignal_RL') {
            obj.material = obj.material.clone();
            obj.material.emissive = new THREE.Color(0xff9900);
            obj.material.emissiveIntensity = 0;
            rig.turnLeft.push(obj.material);
          }
          if (obj.name === 'Lights_TurnSignal_FR' || obj.name === 'Lights_TurnSignal_RR') {
            obj.material = obj.material.clone();
            obj.material.emissive = new THREE.Color(0xff9900);
            obj.material.emissiveIntensity = 0;
            rig.turnRight.push(obj.material);
          }
          if (obj.name === 'Lights_Taillights_Red') {
            obj.material = obj.material.clone();
            obj.material.emissive = new THREE.Color(0xff1111);
            obj.material.emissiveIntensity = 0.15;
            rig.taillightMat = obj.material;
          }
          if (obj.name === 'Mirror_Glass_Left_Passenger') rig.mirrorGlass.left = obj;
          if (obj.name === 'Mirror_Interior_Center_Glass') rig.mirrorGlass.center = obj;
          if (obj.name === 'Mirror_Interior_Instructor_Glass') rig.mirrorGlass.instructor = obj;
          if (obj.name === 'Mirror_Glass_Right_Driver') rig.mirrorGlass.right = obj;
        }
        if (obj.name === 'Interior_Steering_Wheel_Rig') rig.steeringWheel = obj;
        if (obj.name === 'Interior_Signal_Stalk_Rig') rig.signalStalk = obj;
        if (obj.name === 'Handbrake_Pivot') rig.handbrake = obj;
        if (obj.name === 'Driver_Head_Pivot') rig.headPivot = obj;
        if (povHideNames.has(obj.name)) rig.povHidden.push(obj);
        wheelSpec.forEach((ws) => {
          if (obj.name && obj.name.startsWith(ws.prefix)) wheelBuckets[ws.key].push(obj);
        });
      });

      // Lightweight soft contact shadow quad so car sits crisply grounded on circuit tarmac
      if (!this._contactShadowTex) {
        const sc = document.createElement('canvas');
        sc.width = 64; sc.height = 64;
        const sctx = sc.getContext('2d');
        const g = sctx.createRadialGradient(32, 32, 8, 32, 32, 31);
        g.addColorStop(0, 'rgba(6,10,18,0.52)');
        g.addColorStop(0.65, 'rgba(6,10,18,0.24)');
        g.addColorStop(1, 'rgba(6,10,18,0)');
        sctx.fillStyle = g;
        sctx.fillRect(0, 0, 64, 64);
        this._contactShadowTex = new THREE.CanvasTexture(sc);
      }
      const shPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(2.15, 4.45),
        new THREE.MeshBasicMaterial({ map: this._contactShadowTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })
      );
      shPlane.rotation.x = -Math.PI / 2;
      shPlane.position.set(0, 0.022, -0.05);
      root.add(shPlane);

      const chassisRoot = root.children[0] || root;
      wheelSpec.forEach((ws) => {
        const meshes = wheelBuckets[ws.key];
        if (!meshes.length) return;
        const steerGrp = new THREE.Group();
        steerGrp.position.set(ws.cx, ws.cy, ws.cz);
        const rollGrp = new THREE.Group();
        steerGrp.add(rollGrp);
        meshes.forEach((m) => {
          if (m.parent) m.parent.remove(m);
          m.position.set(-ws.cx, -ws.cy, -ws.cz);
          rollGrp.add(m);
        });
        chassisRoot.add(steerGrp);
        rig.wheels[ws.key] = { steerGrp, rollGrp, front: ws.front };
      });

      // Attach shared HondaCockpitRig (Articulated 3D Hands, Live 3D Speedometer, Visible RHD Stalk, Exterior Flares & Glitch Fixes!)
      if (window.HondaCockpitRig) {
        rig.cockpit = window.HondaCockpitRig.enhanceJazzModel(root, { isHero: !!isHero });
        if (isHero) {
          // Static GLB neutral arms/hands replaced cleanly by animated 3D hands in ALL views
          ['Driver_Arms_Neutral', 'Driver_Hands_Neutral'].forEach((nm) => {
            const obj = root.getObjectByName(nm);
            if (obj) obj.visible = false;
          });
        }
      }

      return rig;
    }

    _applyCarRig(rig, steerDeg, hb, sig, brakeOn, headFocus, spinRad, dt, speedKmh, gear) {
      if (!rig) return;
      const blinkPhase = Math.floor(this.simElapsed * 3.0) % 2;
      const blink = blinkPhase === 0;
      if (rig === this.heroCar && sig !== 0 && blinkPhase !== this._lastBlinkPhase) {
        this._lastBlinkPhase = blinkPhase;
        this._playRelayClick(blink);
      }

      // TRUE Steering wheel rotation: in car local (+Z forward, -X right), +Z rotation turns top of wheel CLOCKWISE (RIGHT)!
      if (rig.steeringWheel) {
        rig.steeringWheel.rotation.z = steerDeg * DEG;
      }

      // TRUE Ackermann front road wheel steering (inner wheel turns sharper than outer wheel!)
      const centerDelta = -(steerDeg / MAX_STEER_DEG) * MAX_ROAD_DEG * DEG;
      let deltaFL = centerDelta;
      let deltaFR = centerDelta;
      if (Math.abs(centerDelta) > 0.002) {
        const R = WB / Math.tan(centerDelta); // signed turning radius at rear axle
        deltaFL = Math.atan(WB / (R - FRONT_TRACK * 0.5));
        deltaFR = Math.atan(WB / (R + FRONT_TRACK * 0.5));
      }
      if (rig.wheels.FL) rig.wheels.FL.steerGrp.rotation.y = deltaFL;
      if (rig.wheels.FR) rig.wheels.FR.steerGrp.rotation.y = deltaFR;
      if (spinRad != null) {
        Object.values(rig.wheels).forEach((w) => {
          if (w) w.rollGrp.rotation.x = spinRad;
        });
      }

      // TRUE Signal stalk rotation: stalk extends toward -X (right of RHD steering column), so -Z rot lifts tip UP (Left)!
      if (rig.signalStalk) {
        rig.signalStalk.rotation.z = -sig * 0.28;
      }

      // Handbrake lever
      if (rig.handbrake) {
        rig.handbrake.rotation.x = hb ? -0.45 : 0.0;
      }

      // Driver head turn (visible from Orbit / Chase views)
      if (rig.headPivot) {
        let hy = 0, hp = 0;
        if (headFocus === 'center') { hy = 22; hp = 12; }
        else if (headFocus === 'left') { hy = 44; hp = -4; }
        else if (headFocus === 'right') { hy = -44; hp = -4; }
        else if (headFocus === 'bs_left') { hy = 84; hp = -2; }
        else if (headFocus === 'bs_right') { hy = -84; hp = -2; }
        else if (headFocus === 'rear') { hy = 132; hp = 0; }
        rig.headPivot.rotation.y = lerp(rig.headPivot.rotation.y, hy * DEG, 0.20);
        rig.headPivot.rotation.x = lerp(rig.headPivot.rotation.x, -hp * DEG, 0.20);
      }

      const lLit = (sig === 1 && blink);
      const rLit = (sig === -1 && blink);
      if (rig.cockpit) {
        const spd = speedKmh != null ? speedKmh : 0;
        rig.cockpit.update({
          steerRad: steerDeg * DEG,
          sigDir: -sig, // Stage 3 sig:+1=Left -> HondaCockpitRig sigDir:-1=Left (stalk UP!)
          sigLeftLit: lLit,
          sigRightLit: rLit,
          braking: !!brakeOn,
          handbrake: !!hb,
          speedKmh: spd,
          rpm: 840 + spd * 42,
          gear: gear || 'D',
          speedLimit: 20,
          headCue: headFocus && headFocus !== 'none' ? headFocus.toUpperCase().replace('_', ' ') : ''
        }, dt || 0.016);
      } else {
        const lGlow = lLit ? 2.6 : 0.0;
        const rGlow = rLit ? 2.6 : 0.0;
        for (let i = 0; i < rig.turnLeft.length; i++) rig.turnLeft[i].emissiveIntensity = lGlow;
        for (let i = 0; i < rig.turnRight.length; i++) rig.turnRight[i].emissiveIntensity = rGlow;
        if (rig.taillightMat) {
          rig.taillightMat.emissiveIntensity = brakeOn ? 2.4 : 0.15;
        }
      }
    }

    _updateTrafficSignals(scenario, t) {
      const sn = this.signalNodes;
      if (!Object.keys(sn).length) return;

      const belishaOn = Math.floor(this.simElapsed * 2.22) % 2 === 0;
      if (sn.Belisha_Beacon_Amber_Glow) sn.Belisha_Beacon_Amber_Glow.visible = belishaOn;

      // Independent NB (no arrow), SB (with protected Right-Turn Arrow), and EW phases!
      let nbR = false, nbA = false, nbG = false;
      let sbR = false, sbA = false, sbG = false, sbArr = false;
      let ewR = false, ewA = false, ewG = false;
      let label = 'NB+SB Green', dot = 'green';

      const mode = (this.mode === 'watch' && scenario && scenario.signalMode) ? scenario.signalMode : 'auto';
      const dur = (scenario && scenario.duration) ? scenario.duration : 15.0;
      const sp = (scenario && scenario.signalPhases) || {};

      if (mode === 'spot1_cycle') {
        const greenAt = sp.greenAt != null ? sp.greenAt : dur * 0.54;
        if (t < greenAt - 1.5) {
          nbR = true; sbR = true; ewG = true;
          label = 'NB RED · EW Green (Queue at Stop Line!)'; dot = 'red';
        } else if (t < greenAt) {
          nbR = true; sbR = true; ewA = true;
          label = 'NB RED · EW Amber (Get Ready)'; dot = 'red';
        } else {
          nbG = true; sbG = true; ewR = true;
          label = 'NB GREEN (Confirm Past Box Clear!)'; dot = 'green';
        }
      } else if (mode === 'ns_green_to_amber') {
        const amberAt = sp.amberAt != null ? sp.amberAt : dur * 0.56;
        const redAt = sp.redAt != null ? sp.redAt : dur * 0.85;
        if (t < amberAt) {
          nbG = true; sbG = true; ewR = true;
          label = 'NB GREEN (Wait Straight in Box)'; dot = 'green';
        } else if (t < redAt) {
          nbA = true; sbA = true; ewR = true;
          label = 'NB AMBER — CLEAR JUNCTION NOW!'; dot = 'amber';
        } else if (t < redAt + 2.0) {
          nbR = true; sbR = true; ewR = true;
          label = 'ALL RED (2s Clearance)'; dot = 'red';
        } else {
          nbR = true; sbR = true; ewG = true;
          label = 'NB RED · EW Green'; dot = 'red';
        }
      } else if (mode === 'spot8_arrow') {
        const flash = Math.floor(this.simElapsed * 4.0) % 2 === 0;
        const tFlash = sp.flashAt != null ? sp.flashAt : 3.1;
        const tAmber = sp.amberAt != null ? sp.amberAt : 7.8;
        const tRed = sp.redAt != null ? sp.redAt : 9.0;
        const tGo = sp.goAt != null ? sp.goAt : 10.5;
        // Authentic Singapore LTA protected SB right-turn arrow: opposing NB MUST be RED!
        if (t < tFlash) {
          nbR = true; sbG = true; sbArr = true; ewR = true;
          label = 'SB RIGHT ARROW SOLID (NB Red)'; dot = 'green';
        } else if (t < tAmber) {
          nbR = true; sbG = true; sbArr = flash; ewR = true;
          label = 'SB BLINKING ARROW — STOP!'; dot = 'amber';
        } else if (t < tRed) {
          nbR = true; sbA = true; ewR = true;
          label = 'SB AMBER — HOLD AT LINE'; dot = 'amber';
        } else if (t < tGo) {
          nbR = true; sbR = true; ewG = true;
          label = 'SB RED — WAIT FOR NEW CYCLE'; dot = 'red';
        } else {
          nbR = true; sbG = true; sbArr = true; ewR = true;
          label = 'SB SOLID RIGHT ARROW — GO! (NB Red)'; dot = 'green';
        }
      } else if (mode === 'spot13_straight') {
        // NB stays GREEN while exit beyond Large Yellow Box is blocked — proves you MUST hold before Z=103.4 even on GREEN!
        nbG = true; sbG = true; ewR = true;
        label = t < 9.5 ? 'NB GREEN — EXIT BLOCKED, HOLD!' : 'NB GREEN — EXIT CLEAR, GO STRAIGHT!';
        dot = 'green';
      } else {
        // Authentic 38-Second Singapore LTA Lagging Right-Turn Arrow Cycle (Zero NB/SB Conflict!)
        //  0.. 9s: NB Green + SB Green (straight flow; NB discretionary right turn)
        //  9..12s: NB Amber (3s) + SB Green (NB stops before protected SB arrow!)
        // 12..17s: NB RED + SB Green + SB Right Arrow SOLID (5s — exclusive protected right turn!)
        // 17..20s: NB RED + SB Green + SB Right Arrow FLASHING (3s — slow down & prepare to stop!)
        // 20..23s: NB RED + SB Amber (3s)
        // 23..25s: ALL RED (2s clearance)
        // 25..33s: EW Green (8s)
        // 33..36s: EW Amber (3s)
        // 36..38s: ALL RED (2s clearance)
        const cyc = this.simElapsed % 38.0;
        const flash = Math.floor(this.simElapsed * 4.0) % 2 === 0;
        if (cyc < 9) {
          nbG = true; sbG = true; ewR = true;
          label = 'NB+SB Green (9s)'; dot = 'green';
        } else if (cyc < 12) {
          nbA = true; sbG = true; ewR = true;
          label = 'NB Amber (3s) · SB Green'; dot = 'amber';
        } else if (cyc < 17) {
          nbR = true; sbG = true; sbArr = true; ewR = true;
          label = 'SB Right Arrow SOLID (5s · NB Red)'; dot = 'green';
        } else if (cyc < 20) {
          nbR = true; sbG = true; sbArr = flash; ewR = true;
          label = 'SB Right Arrow FLASHING! (3s)'; dot = 'amber';
        } else if (cyc < 23) {
          nbR = true; sbA = true; ewR = true;
          label = 'SB Amber (3s · NB Red)'; dot = 'amber';
        } else if (cyc < 25) {
          nbR = true; sbR = true; ewR = true;
          label = 'All Red (2s Clearance)'; dot = 'red';
        } else if (cyc < 33) {
          nbR = true; sbR = true; ewG = true;
          label = 'EW Green (8s · NS Red)'; dot = 'green';
        } else if (cyc < 36) {
          nbR = true; sbR = true; ewA = true;
          label = 'EW Amber (3s)'; dot = 'amber';
        } else {
          nbR = true; sbR = true; ewR = true;
          label = 'All Red (2s Clearance)'; dot = 'red';
        }
      }

      if (sn.NB_Signal_Red_Glow) sn.NB_Signal_Red_Glow.visible = nbR;
      if (sn.NB_Signal_Amber_Glow) sn.NB_Signal_Amber_Glow.visible = nbA;
      if (sn.NB_Signal_Green_Glow) sn.NB_Signal_Green_Glow.visible = nbG;
      if (sn.SB_Signal_Red_Glow) sn.SB_Signal_Red_Glow.visible = sbR;
      if (sn.SB_Signal_Amber_Glow) sn.SB_Signal_Amber_Glow.visible = sbA;
      if (sn.SB_Signal_Green_Glow) sn.SB_Signal_Green_Glow.visible = sbG;
      if (sn.SB_Signal_RightArrow_Glow) sn.SB_Signal_RightArrow_Glow.visible = sbArr;
      if (sn.EW_Signal_Red_Glow) sn.EW_Signal_Red_Glow.visible = ewR;
      if (sn.EW_Signal_Amber_Glow) sn.EW_Signal_Amber_Glow.visible = ewA;
      if (sn.EW_Signal_Green_Glow) sn.EW_Signal_Green_Glow.visible = ewG;

      this.signalState = {
        nb: nbG ? 'G' : (nbA ? 'A' : 'R'),
        sb: sbG ? 'G' : (sbA ? 'A' : 'R'),
        sbArrow: sbArr,
        ew: ewG ? 'G' : (ewA ? 'A' : 'R')
      };
      this.currentSignalHUD = { label, dot };
    }

    _syncScenarioTrack(scenario) {
      if (!scenario) return null;
      if (scenario._compiledTrack) return scenario._compiledTrack;
      if (scenario.kinematics && scenario.kinematics.start && scenario.kinematics.maneuvers) {
        const track = compileTrack(scenario.kinematics.start, scenario.kinematics.maneuvers, 0.01);
        scenario._compiledTrack = track;
        scenario.duration = Number(track.duration.toFixed(2));

        // Sync step timestamps & metadata cleanly to compiled maneuver segments so step chips & HUD match 100%!
        if (scenario.steps && scenario.steps.length) {
          const frames = scenario.steps.map((st) => {
            let tAt = 0;
            if (st.seg != null && track.segMeta[st.seg]) {
              const sm = track.segMeta[st.seg];
              const frac = st.frac != null ? st.frac : 0;
              tAt = lerp(sm.t0, sm.t1, frac);
            } else if (st.t != null) {
              tAt = clamp(st.t, 0, track.duration);
            }
            const s = sampleCompiledTrack(track, tAt);
            return [
              Number(tAt.toFixed(2)),
              s.x, s.y, s.z, s.yaw, s.pitch, Math.round(s.steer),
              st.hb != null ? st.hb : s.hb,
              st.sig != null ? st.sig : s.sig,
              st.gear || s.gear,
              st.brake != null ? st.brake : s.brake,
              st.focus || s.focus || 'none',
              st.title,
              st.desc
            ];
          });
          scenario.frames = frames;
        }
        return track;
      }
      return null;
    }

    _buildPathRibbon(track, scenario) {
      while (this.pathGroup.children.length) this.pathGroup.remove(this.pathGroup.children[0]);

      if (track && track.samples.length >= 2) {
        // Split trajectory ribbon into Forward (amber #f59e0b) and Reverse (cyan #38bdf8) segments!
        let curGear = track.samples[0].gear === 'R' ? 'R' : 'D';
        let curPts = [];
        const flushSegment = (gearMode, pts) => {
          if (pts.length < 2) return;
          const geo = new THREE.BufferGeometry().setFromPoints(pts);
          const col = gearMode === 'R' ? 0x38bdf8 : 0xf59e0b;
          const mat = new THREE.LineDashedMaterial({ color: col, dashSize: 0.70, gapSize: 0.35, linewidth: 2 });
          const line = new THREE.Line(geo, mat);
          line.computeLineDistances();
          this.pathGroup.add(line);
        };

        let lastAdded = null;
        for (let i = 0; i < track.samples.length; i += 4) {
          const s = track.samples[i];
          const gMode = s.gear === 'R' ? 'R' : 'D';
          const pt = new THREE.Vector3(s.x, s.y + 0.08, s.z);
          if (lastAdded && pt.distanceTo(lastAdded) < 0.22 && gMode === curGear) continue;
          if (gMode !== curGear) {
            curPts.push(pt);
            flushSegment(curGear, curPts);
            curGear = gMode;
            curPts = [pt];
          } else {
            curPts.push(pt);
          }
          lastAdded = pt;
        }
        const sEnd = track.samples[track.samples.length - 1];
        curPts.push(new THREE.Vector3(sEnd.x, sEnd.y + 0.08, sEnd.z));
        flushSegment(curGear, curPts);
      } else if (scenario.frames && scenario.frames.length >= 2) {
        const pts = scenario.frames.map((f) => new THREE.Vector3(f[1], f[2] + 0.08, f[3]));
        const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.25);
        const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(90));
        const mat = new THREE.LineDashedMaterial({ color: 0xf59e0b, dashSize: 0.75, gapSize: 0.45, linewidth: 2 });
        const line = new THREE.Line(geo, mat);
        line.computeLineDistances();
        this.pathGroup.add(line);
      }
    }

    _initSightVisuals() {
      // Reusable 3D sighting beam + anchor orb + pulsing target bullseye + floating label sprite (all depth-tested!)
      const beamGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, 1)]);
      const beamMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92, depthTest: true });
      const beamLine = new THREE.Line(beamGeo, beamMat);

      // Glowing thicker core tube for crisp sightline visibility in Orbit/Top/Chase views
      const tubeMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.028, 1.0, 8),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.85 })
      );

      const anchorOrb = new THREE.Mesh(
        new THREE.SphereGeometry(0.10, 12, 10),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
      );

      const targetOuter = new THREE.Mesh(
        new THREE.RingGeometry(0.28, 0.48, 28),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
      );
      targetOuter.rotation.x = -Math.PI / 2;

      const targetInner = new THREE.Mesh(
        new THREE.CircleGeometry(0.15, 20),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
      );
      targetInner.rotation.x = -Math.PI / 2;

      const targetPole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.026, 0.026, 1.05, 8),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 })
      );

      this.sightGroup.add(beamLine, tubeMesh, anchorOrb, targetOuter, targetInner, targetPole);
      this.sightGroup.visible = false;
      this._sightVisuals = { beamLine, tubeMesh, anchorOrb, targetOuter, targetInner, targetPole, labelSprite: null };
    }

    _buildStepMarkers(scenario) {
      while (this.markerGroup.children.length) this.markerGroup.remove(this.markerGroup.children[0]);
      this.stepMarkers = [];
      if (!scenario || !scenario.frames || !scenario.frames.length) return;

      // Track placed badge positions so closely spaced steps (e.g. S-Course B/C/D) never pile on top of each other!
      const placed = [];
      scenario.frames.forEach((f, idx) => {
        const st = (scenario.steps && scenario.steps[idx]) || {};
        const title = String(f[12] || '').toUpperCase();
        const isStop = title.includes('STOP') || title.includes('HOLD') || title.includes('QUEUE') || title.includes('WAIT') || title.includes('DO NOT') || title.includes('⚠️');
        const isSight = !!st.sight || title.includes('SIGHT') || title.includes('POINT') || title.includes('DOOR LEVER') || title.includes('SECTION') || title.includes('KERB');
        const isBS = f[11] === 'bs_left' || f[11] === 'bs_right';
        const isEnd = idx === scenario.frames.length - 1;
        const colorHex = isStop ? 0xef4444 : (isSight ? 0x22d3ee : (isBS ? 0xc084fc : (isEnd ? 0x10b981 : 0xf59e0b)));
        const bgCss = isStop ? '#dc2626' : (isSight ? '#0891b2' : (isBS ? '#9333ea' : (isEnd ? '#059669' : '#d97706')));

        const g = new THREE.Group();
        g.position.set(f[1], (f[2] || 0) + 0.085, f[3]);

        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.40, 0.64, 24),
          new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
        );
        ring.rotation.x = -Math.PI / 2;
        g.add(ring);

        // Compute clean anti-overlap offset perpendicular to car heading when steps are within 1.8 m
        let nearCount = 0;
        for (let j = 0; j < placed.length; j++) {
          if (Math.hypot(f[1] - placed[j].x, f[3] - placed[j].z) < 1.8) nearCount++;
        }
        placed.push({ x: f[1], z: f[3] });
        const yawRad = (f[4] || 0) * DEG;
        const sideSign = (nearCount % 2 === 0) ? 1 : -1;
        const lateralOff = nearCount === 0 ? 0 : sideSign * (0.75 + Math.floor((nearCount - 1) / 2) * 0.55);
        const bx = lateralOff * Math.cos(yawRad);
        const bz = -lateralOff * Math.sin(yawRad);
        const by = 0.92 + Math.min(nearCount, 2) * 0.34;

        const badge = makeBadgeSprite(String(idx + 1), bgCss, '#ffffff', '#ffffff', 96, true);
        badge.position.set(bx, by, bz);
        badge.scale.set(0.86, 0.86, 1);
        g.add(badge);

        this.markerGroup.add(g);
        this.stepMarkers.push({ group: g, ring, badge, baseY: (f[2] || 0) + 0.085, colorHex });
      });
    }

    _updateStepMarkers(pose, scenario) {
      const isDriver = this.camMode === 'driver';
      const showWatch = this.mode === 'watch' && this.camMode !== 'overview' && !!pose && !!scenario;
      // NEVER show floating step rings or step-number badges ("2", etc.) inside Driver POV!
      this.markerGroup.visible = showWatch && !isDriver;
      if (!showWatch) {
        this.sightGroup.visible = false;
        return;
      }

      const activeIdx = pose.stepIdx || 0;
      const pulse = 1 + Math.sin(this.simElapsed * 5.0) * 0.14;
      if (!isDriver) {
        for (let i = 0; i < this.stepMarkers.length; i++) {
          const mk = this.stepMarkers[i];
          const isAct = (i === activeIdx);
          mk.ring.scale.setScalar(isAct ? 1.28 * pulse : 0.80);
          mk.ring.material.opacity = isAct ? 0.95 : 0.38;
          mk.badge.visible = true;
          const sc = isAct ? 0.98 : 0.58;
          mk.badge.scale.set(sc, sc, 1);
          mk.badge.material.opacity = isAct ? 1.0 : 0.68;
        }
      }

      const st = (scenario.steps && scenario.steps[activeIdx]) || null;
      const sight = st && st.sight;
      if (!sight || !this._sightVisuals) {
        this.sightGroup.visible = false;
        return;
      }

      const rad = pose.yaw * DEG;
      const sinY = Math.sin(rad), cosY = Math.cos(rad);
      const localPart = CAR_SIGHT_PARTS[sight.part] || CAR_SIGHT_PARTS.front;
      const ax = pose.x + localPart[2] * sinY + localPart[0] * cosY;
      const ay = pose.y + localPart[1];
      const az = pose.z + localPart[2] * cosY - localPart[0] * sinY;

      let tx, tz;
      if (Array.isArray(sight.target)) {
        tx = sight.target[0];
        tz = sight.target[1];
      } else {
        const sgn = sight.target.side === 'L' ? 1 : -1;
        const dSide = (sight.target.dist || 1.8) * sgn;
        const dFwd = sight.target.fwd || 1.8;
        tx = pose.x + dFwd * sinY + dSide * cosY;
        tz = pose.z + dFwd * cosY - dSide * sinY;
      }
      const ty = circuitHeightAt(tx, tz) + 0.08;

      const vA = new THREE.Vector3(ax, ay, az);
      const vB = new THREE.Vector3(tx, ty, tz);
      const sv = this._sightVisuals;

      // In Driver POV: keep sleek, SMALL, non-blocking highlights (tiny 2.4 cm car reference dot, thin sighting hairline, compact kerb bullseye & low micro-tag — NO chunky tube/pole!)
      const posAttr = sv.beamLine.geometry.attributes.position;
      posAttr.setXYZ(0, vA.x, vA.y, vA.z);
      posAttr.setXYZ(1, vB.x, vB.y, vB.z);
      posAttr.needsUpdate = true;

      sv.beamLine.visible = true;
      sv.beamLine.material.opacity = isDriver ? 0.50 : 0.90;
      sv.tubeMesh.visible = !isDriver;
      sv.targetPole.visible = !isDriver;
      sv.anchorOrb.visible = true;

      const orbPulse = 1 + Math.sin(this.simElapsed * 6.5) * 0.16;
      sv.anchorOrb.position.copy(vA);
      sv.anchorOrb.scale.setScalar((isDriver ? 0.24 : 0.82) * orbPulse);

      if (!isDriver) {
        const dir = new THREE.Vector3().subVectors(vB, vA);
        const dist = Math.max(0.05, dir.length());
        sv.tubeMesh.position.copy(vA).add(vB).multiplyScalar(0.5);
        sv.tubeMesh.scale.set(1, dist, 1);
        sv.tubeMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        sv.targetPole.position.set(tx, ty + 0.44, tz);
      }

      const ringBase = isDriver ? 0.62 : 1.0;
      sv.targetOuter.position.set(tx, ty + 0.03, tz);
      sv.targetOuter.scale.setScalar(ringBase * (1 + Math.sin(this.simElapsed * 5.2) * 0.14));
      sv.targetInner.position.set(tx, ty + 0.04, tz);
      sv.targetInner.scale.setScalar(ringBase);

      const lblKey = `${scenario.id}:${activeIdx}:${sight.label || ''}`;
      if (this._lastSightKey !== lblKey) {
        this._lastSightKey = lblKey;
        if (sv.labelSprite) {
          this.sightGroup.remove(sv.labelSprite);
          if (sv.labelSprite.material.map) sv.labelSprite.material.map.dispose();
          sv.labelSprite.material.dispose();
          sv.labelSprite = null;
        }
        if (sight.label) {
          sv.labelSprite = makeSightPillSprite(sight.label, '#38bdf8');
          this.sightGroup.add(sv.labelSprite);
        }
      }
      if (sv.labelSprite) {
        sv.labelSprite.visible = true;
        if (isDriver) {
          // Place compact micro-tag low right above the target kerb/stopper and scale gently with eye distance so it NEVER fills the windshield!
          const eyeX = pose.x - 0.36 * cosY - 0.18 * sinY;
          const eyeY = pose.y + 1.18;
          const eyeZ = pose.z + 0.36 * sinY - 0.18 * cosY;
          const eyeDist = Math.hypot(tx - eyeX, (ty + 0.32) - eyeY, tz - eyeZ);
          const sScale = clamp(eyeDist * 0.15, 0.55, 1.35);
          sv.labelSprite.position.set(tx, ty + 0.32, tz);
          sv.labelSprite.scale.set(sScale, sScale * (84 / 512), 1);
        } else {
          sv.labelSprite.position.set(tx, ty + 1.12, tz);
          const sScale = 2.7;
          sv.labelSprite.scale.set(sScale, sScale * (84 / 512), 1);
        }
      }

      this.sightGroup.visible = true;
    }

    loadScenario(scenario) {
      this.activeScenario = scenario;
      this.compiledTrack = this._syncScenarioTrack(scenario);
      this.time = 0;
      this.drillComplete = false;
      this.nextPauseStepIdx = 1;
      if (this.stepByStep && this.camMode !== 'overview') {
        this.playing = false;
        this.waitingForStep = true;
      } else {
        this.playing = true;
        this.waitingForStep = false;
      }
      this.povState.initialized = false;
      this.povState.dragYaw = 0;
      this.povState.dragPitch = 0;
      if (!this.loaded) return;

      this._buildPathRibbon(this.compiledTrack, scenario);
      this._buildStepMarkers(scenario);
      this._lastSightKey = '';

      // Clear & spawn NPC conflict vehicles (with compiled kinematic tracks if provided!)
      this.npcCars.forEach((n) => this.scene.remove(n.rig.root));
      this.npcCars = [];
      (scenario.npcs || []).forEach((npc) => {
        const rig = this._prepareJazzInstance(this.jazzTemplate, npc.color, false);
        this.scene.add(rig.root);
        let npcTrack = null;
        if (npc.kinematics && npc.kinematics.start && npc.kinematics.maneuvers) {
          npcTrack = compileTrack(npc.kinematics.start, npc.kinematics.maneuvers, 0.02);
        }
        this.npcCars.push({ def: npc, rig, track: npcTrack });
      });

      this._resetDriveToScenario(scenario);
      this.setCameraMode(this.camMode === 'overview' ? 'orbit' : this.camMode, true);
    }

    _resetDriveToScenario(scenario) {
      if (!scenario) return;
      let x0 = 67.6, z0 = 129.0, yaw0 = 180;
      if (this.compiledTrack && this.compiledTrack.samples.length) {
        const s0 = this.compiledTrack.samples[0];
        x0 = s0.x; z0 = s0.z; yaw0 = s0.yaw;
      } else if (scenario.frames && scenario.frames.length) {
        const f0 = scenario.frames[0];
        x0 = f0[1]; z0 = f0[3]; yaw0 = f0[4];
      }
      const rad = yaw0 * DEG;
      this.drive.rx = x0 - REAR_AXLE_OFFSET * Math.sin(rad);
      this.drive.rz = z0 - REAR_AXLE_OFFSET * Math.cos(rad);
      this.drive.x = x0;
      this.drive.z = z0;
      this.drive.yaw = yaw0;
      const ep = twoAxleElevationAndPitch(this.drive.rx, this.drive.rz, yaw0);
      this.drive.y = ep.y;
      this.drive.pitch = ep.pitchDeg;
      this.drive.roll = 0;
      this.drive.v = 0;
      this.drive.prevV = 0;
      this.drive.steer = 0;
      this.drive.steerHoldTime = 0;
      this.drive.gear = 'D';
      this.drive.hb = false;
      this.drive.sig = 0;
      this.drive.reverseFrontPeek = false;
      this.drive.alert = '';
    }

    setMode(m) {
      this.mode = m;
      this.povState.initialized = false;
      this.povState.dragYaw = 0;
      this.povState.dragPitch = 0;
      if (m === 'drive' && this.activeScenario) {
        this._resetDriveToScenario(this.activeScenario);
        if (this.camMode === 'orbit' || this.camMode === 'overview') this.setCameraMode('chase', true);
      }
    }

    setCameraMode(cm, snap) {
      this.camMode = cm;
      const sc = this.activeScenario;
      const isDriver = (cm === 'driver');

      if (this.heroCar) {
        this.heroCar.povHidden.forEach((o) => { o.visible = !isDriver; });
        if (this.heroCar.cockpit) this.heroCar.cockpit.setPovMode(isDriver);
        // Crystal-clear glass inside Driver POV; realistic smoked glass outside
        this.heroCar.glassMats.forEach((mat) => {
          mat.opacity = isDriver ? 0.05 : 0.52;
          mat.depthWrite = false;
          mat.needsUpdate = true;
        });
      }

      // Keep real-scale small blue BBDC station signs (0.44 m) atop their physical posts in Driver POV (depth-tested — zero X-ray bleed!)
      const stScale = isDriver ? 0.44 : (cm === 'overview' ? 1.22 : 0.85);
      const stOpacity = isDriver ? 0.92 : 0.94;
      for (let i = 0; i < this.stationSprites.length; i++) {
        this.stationSprites[i].visible = true;
        this.stationSprites[i].scale.set(stScale, stScale, 1);
        this.stationSprites[i].material.opacity = stOpacity;
      }

      // Adjust camera FOV & near clip cleanly for wide cockpit Driver POV vs exterior views (calibrated for 21:9 3440x1440)
      const targetFov = this._getTargetFov(cm);
      const targetNear = isDriver ? 0.06 : 0.12;
      if (this.camera.fov !== targetFov || this.camera.near !== targetNear) {
        this.camera.fov = targetFov;
        this.camera.near = targetNear;
        this.camera.updateProjectionMatrix();
      }
      if (isDriver) {
        this.povState.initialized = false;
        this.povState.dragYaw = 0;
        this.povState.dragPitch = 0;
      }

      this.spotSprites.forEach((s) => { s.visible = (cm === 'overview'); });

      if (cm === 'overview') {
        this.controls.enabled = true;
        this.controls.target.set(78, 0, 118);
        this.camera.position.set(78, 175, 195);
        this.controls.update();
      } else if (cm === 'orbit' && sc && snap) {
        this.controls.enabled = true;
        const la = sc.lookAt || sc.coord;
        const co = sc.camOffset || { x: -12, y: 14, z: 14 };
        this.controls.target.set(la.x, 0.8, la.z);
        this.camera.position.set(la.x + co.x, co.y, la.z + co.z);
        this.controls.update();
      } else if (cm === 'top' && sc) {
        this.controls.enabled = true;
        const la = sc.lookAt || sc.coord;
        this.controls.target.set(la.x, 0, la.z);
        this.camera.position.set(la.x, 34, la.z + 0.01);
        this.controls.update();
      } else if (cm === 'chase' || cm === 'driver') {
        this.controls.enabled = false;
      }
    }

    setPlaying(p) {
      this.playing = !!p;
      if (this.playing) {
        this.waitingForStep = false;
        if (this.drillComplete) {
          this.time = 0;
          this.drillComplete = false;
          this.nextPauseStepIdx = 1;
        } else if (this.stepByStep && this.activeScenario && this.activeScenario.frames) {
          // Aim for the next step boundary ahead of current time
          const fr = this.activeScenario.frames;
          let nextIdx = fr.length;
          for (let i = 0; i < fr.length; i++) {
            if (fr[i][0] > this.time + 0.03) { nextIdx = i; break; }
          }
          this.nextPauseStepIdx = nextIdx;
        }
      }
    }
    setStepByStep(on) {
      this.stepByStep = !!on;
      if (!this.stepByStep) {
        this.waitingForStep = false;
        this.drillComplete = false;
        this.playing = true;
      } else if (this.activeScenario && this.activeScenario.frames) {
        const fr = this.activeScenario.frames;
        let nextIdx = fr.length;
        for (let i = 0; i < fr.length; i++) {
          if (fr[i][0] > this.time + 0.03) { nextIdx = i; break; }
        }
        this.nextPauseStepIdx = nextIdx;
      }
    }
    proceedNextStep() {
      if (this.mode !== 'watch' || !this.activeScenario) return;
      const fr = this.activeScenario.frames || [];
      if (this.drillComplete || this.time >= this.activeScenario.duration - 0.04) {
        this.time = 0;
        this.drillComplete = false;
        this.nextPauseStepIdx = 1;
        if (this.stepByStep) {
          this.playing = false;
          this.waitingForStep = true;
        } else {
          this.playing = true;
          this.waitingForStep = false;
        }
        return;
      }
      // Find next step timestamp strictly ahead of current time
      let nextIdx = fr.length;
      for (let i = 0; i < fr.length; i++) {
        if (fr[i][0] > this.time + 0.03) { nextIdx = i; break; }
      }
      this.nextPauseStepIdx = nextIdx;
      this.waitingForStep = false;
      this.drillComplete = false;
      this.playing = true;
    }
    setSpeed(s) { this.speedMult = s; }
    setMirrors(on) { this.mirrorsEnabled = on; }

    // Readability pass (10 Dec 2026): match a live mirror's render size to how large it is shown (mirror zoom), up to 4x the base size.
    _fitMirrorRes(side) {
      const cv = this.mirrorCanvases && this.mirrorCanvases[side];
      const base = this._mirrorBase && this._mirrorBase[side];
      if (!cv || !base || !this._mirrorCtx[side]) return;
      const shown = cv.clientWidth;
      if (!shown) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const k = Math.max(1, Math.min(4, Math.ceil((shown * dpr / base.w) * 4) / 4));
      const w = Math.round(base.w * k), h = Math.round(base.h * k);
      const rt = this.mirrorRTs[side];
      if (rt.width === w && rt.height === h) return;
      rt.setSize(w, h);
      const buf = new Uint8Array(w * h * 4);
      this._mirrorBufs[side] = buf;
      this._mirrorBuf32[side] = new Uint32Array(buf.buffer);
      cv.width = w;
      cv.height = h;
      const img = this._mirrorCtx[side].createImageData(w, h);
      this._mirrorImg[side] = img;
      this._mirrorImg32[side] = new Uint32Array(img.data.buffer);
    }
    seek(t) {
      if (!this.activeScenario) return;
      this.time = clamp(t, 0, this.activeScenario.duration);
      this.drillComplete = this.time >= this.activeScenario.duration - 0.02;
      const fr = this.activeScenario.frames || [];
      let nextIdx = fr.length;
      for (let i = 0; i < fr.length; i++) {
        if (fr[i][0] > this.time + 0.03) { nextIdx = i; break; }
      }
      this.nextPauseStepIdx = nextIdx;
    }
    jumpToStep(idx) {
      if (!this.activeScenario || !this.activeScenario.frames[idx]) return;
      this.time = this.activeScenario.frames[idx][0];
      this.drillComplete = false;
      this.nextPauseStepIdx = idx + 1;
      if (this.stepByStep) {
        this.playing = false;
        this.waitingForStep = true;
      }
    }

    _sampleWatch(sc, t) {
      // Find active coaching step from sc.frames
      const fr = sc.frames || [];
      let stepIdx = 0;
      while (stepIdx < fr.length - 1 && fr[stepIdx + 1][0] <= t + 0.001) stepIdx++;
      const stepFrame = fr[stepIdx] || [0, 0, 0, 0, 0, 0, 0, 0, 0, 'D', 0, 'none', '', ''];
      const stMeta = (sc.steps && sc.steps[stepIdx]) || {};
      this._mirrorTilt = stMeta.mirrorTilt || '';
      const nextFrame = fr[stepIdx + 1] || null;

      if (this.compiledTrack) {
        const s = sampleCompiledTrack(this.compiledTrack, t);
        // Step-level coaching overrides for signal/handbrake/focus/title/desc so every step matches Handbook teaching!
        return {
          stepIdx,
          totalSteps: fr.length || 1,
          x: s.x, y: s.y, z: s.z,
          yaw: s.yaw, pitch: s.pitch, roll: s.roll,
          steer: s.steer,
          hb: stepFrame[7] != null ? stepFrame[7] : s.hb,
          sig: stepFrame[8] != null ? stepFrame[8] : s.sig,
          gear: s.gear,
          brake: s.brake,
          focus: stepFrame[11] || s.focus || 'none',
          title: stepFrame[12] || '',
          desc: stepFrame[13] || '',
          mark: stMeta.mark || '',
          mirrorNote: stMeta.mirrorNote || '',
          action: stMeta.action || '',
          sightLabel: (stMeta.sight && stMeta.sight.label) || '',
          nextStepTitle: nextFrame ? (nextFrame[12] || '').split('·')[0].trim() : '',
          speedKmh: s.speedKmh,
          spin: s.spin
        };
      }

      // Legacy fallback if a scenario has no compiled kinematics
      if (!fr.length) return null;
      const a = fr[stepIdx];
      const b = fr[Math.min(stepIdx + 1, fr.length - 1)];
      const span = Math.max(0.0001, b[0] - a[0]);
      const u = clamp((t - a[0]) / span, 0, 1);
      const s = smoothstep(u);
      const speedMs = Math.hypot(b[1] - a[1], b[3] - a[3]) / span;
      return {
        stepIdx, totalSteps: fr.length,
        x: lerp(a[1], b[1], s), y: lerp(a[2], b[2], s), z: lerp(a[3], b[3], s),
        yaw: lerpAngleDeg(a[4], b[4], s), pitch: lerp(a[5], b[5], s), roll: 0,
        steer: lerp(a[6], b[6], u),
        hb: a[7], sig: a[8], gear: a[9], brake: a[10],
        focus: a[11], title: a[12], desc: a[13],
        speedKmh: Math.round(speedMs * 3.6),
        spin: t * speedMs / TYRE_R
      };
    }

    _updateNPCs(t) {
      this.npcCars.forEach(({ def, rig, track }) => {
        if (track) {
          const s = sampleCompiledTrack(track, t);
          if (!s) return;
          rig.root.position.set(s.x, s.y, s.z);
          rig.root.rotation.set(s.pitch * DEG, s.yaw * DEG, s.roll * DEG, 'YXZ');
          this._applyCarRig(rig, s.steer, s.hb, s.sig, s.brake, 'none', s.spin);
          return;
        }
        const fr = def.frames;
        if (!fr || !fr.length) return;
        let i = 0;
        while (i < fr.length - 1 && fr[i + 1][0] <= t) i++;
        const a = fr[i], b = fr[Math.min(i + 1, fr.length - 1)];
        const span = Math.max(0.0001, b[0] - a[0]);
        const u = clamp((t - a[0]) / span, 0, 1);
        rig.root.position.set(lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u));
        rig.root.rotation.set(lerp(a[5], b[5], u) * DEG, lerpAngleDeg(a[4], b[4], u) * DEG, 0, 'YXZ');
        this._applyCarRig(rig, 0, 0, a[6] || 0, a[7] || 0, 'none', t * 3.0);
      });

      if (this.zebraPedestrian) {
        const isZebra = this.activeScenario && this.activeScenario.id === 'spot-11';
        this.zebraPedestrian.visible = !!isZebra;
        if (isZebra) {
          // Steps off East (Main Office) kerb at t=2.0s, crosses Eastbound/SB/NB lanes cleanly by t=8.6s!
          const u = clamp((t - 2.0) / 6.6, 0, 1);
          const px = lerp(140.2, 124.2, u);
          this.zebraPedestrian.position.set(px, 0.0, 74.0);
          const walkSwing = (u > 0.01 && u < 0.99) ? Math.sin(t * 7.5) * 0.45 : 0;
          if (this.zebraPedestrian.userData.legL) this.zebraPedestrian.userData.legL.rotation.x = walkSwing;
          if (this.zebraPedestrian.userData.legR) this.zebraPedestrian.userData.legR.rotation.x = -walkSwing;
        }
      }
    }

    _stepDrive(dt) {
      const d = this.drive;
      const k = d.keys;
      let throttle = (k['w'] || k['arrowup']) ? 1 : 0;
      let brake = (k['s'] || k['arrowdown']) ? 1 : 0;
      const steerL = (k['a'] || k['arrowleft']) ? 1 : 0;
      const steerR = (k['d'] || k['arrowright']) ? 1 : 0;
      const prec = k['shift'] ? 0.45 : 1.0;
      const glanceL = k['z'] ? 1 : 0;
      const glanceR = k['c'] ? 1 : 0;

      // Optional Web Gamepad API analog steering & pedals
      let gpSteer = 0, hasGp = false;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (let i = 0; i < pads.length; i++) {
        if (pads[i] && pads[i].connected) {
          hasGp = true;
          const ax = pads[i].axes[0] || 0;
          gpSteer = Math.abs(ax) < 0.08 ? 0 : Math.sign(ax) * ((Math.abs(ax) - 0.08) / 0.92);
          if (pads[i].buttons[7]) throttle = Math.max(throttle, pads[i].buttons[7].value);
          if (pads[i].buttons[6]) brake = Math.max(brake, pads[i].buttons[6].value);
          break;
        }
      }

      // Responsive speed-sensitive EPS steering: crisp gentle tap, immediate circuit cornering, 2.45x counter-steer & natural caster return!
      if (hasGp && Math.abs(gpSteer) > 0.01) {
        const targetDeg = Math.sign(gpSteer) * (0.65 * Math.abs(gpSteer) + 0.35 * Math.pow(Math.abs(gpSteer), 1.45)) * MAX_STEER_DEG;
        d.steer = lerp(d.steer, targetDeg, Math.min(1, dt * 16));
      } else if (steerL || steerR) {
        const dirSign = steerR ? 1 : -1;
        const isCounter = (dirSign * d.steer) < -6;
        d.steerHoldTime = Math.min(d.steerHoldTime + dt, 0.32);
        const speedTaper = 1.0 / (1.0 + Math.abs(d.v) * 0.032);
        const baseRate = lerp(300, 640, d.steerHoldTime / 0.32) * speedTaper * prec;
        const rate = isCounter ? baseRate * 2.45 : baseRate;
        d.steer = clamp(d.steer + dirSign * rate * dt, -MAX_STEER_DEG, MAX_STEER_DEG);
      } else {
        d.steerHoldTime = 0;
        if (Math.abs(d.v) > 0.22) {
          // Speed-proportional realistic pneumatic-trail caster self-centering (gentle so it never fights tight turns)
          const centerStrength = clamp(0.85 + Math.abs(d.v) * 0.28, 0.45, 3.4);
          d.steer *= Math.exp(-centerStrength * dt);
          if (Math.abs(d.steer) < 1.2) d.steer = 0;
        }
      }

      // Automatic Class 3A longitudinal physics (smooth idle creep + progressive brake + gradient gravity)
      const epNow = twoAxleElevationAndPitch(d.rx, d.rz, d.yaw);
      const gravAcc = Math.sin(epNow.pitchDeg * DEG) * 9.81;
      d.prevV = d.v;
      let acc = 0;
      if (d.gear === 'P') {
        d.v = 0;
      } else if (d.hb) {
        // Handbrake (rear drums) drags the car down at about 4.5 m/s² and then holds it, slope included
        const drop = (4.5 + brake * 4.0) * dt;
        d.v = Math.abs(d.v) <= drop ? 0 : d.v - Math.sign(d.v) * drop;
      } else if (d.gear === 'N') {
        if (brake > 0.04) {
          acc = -Math.sign(d.v) * (3.2 + brake * 6.2);
          if (Math.abs(d.v) < 0.25) { d.v = 0; acc = 0; }
        } else {
          acc = -d.v * 0.45 + gravAcc;
          if (Math.abs(d.v) < 0.04 && Math.abs(gravAcc) < 0.15) { d.v = 0; acc = 0; }
        }
        d.v = clamp(d.v + acc * dt, -4.8, 14.0);
      } else {
        const dir = d.gear === 'R' ? -1 : 1;
        const along = d.v * dir; // speed in the direction the gear drives
        if (brake > 0.04) {
          acc = -Math.sign(d.v) * (3.2 + brake * 6.2);
          if (Math.abs(d.v) < 0.25) { d.v = 0; acc = 0; }
        } else if (throttle > 0.04) {
          // 1.3 i-VTEC + CVT: about 2.8 m/s² off the line, tapering as speed builds
          acc = dir * (2.8 * throttle * prec) / (1 + Math.max(0, along) * 0.06) + gravAcc;
        } else {
          // Idle creep is a weak pull (about 0.9 m/s²) toward ~5 km/h: it holds a flat road but NOT the 1.5 m slope,
          // so the car rolls back there unless you brake or use the handbrake. Above creep speed it only coasts
          // down gently (engine braking about 0.6 m/s²) instead of stopping as if braked.
          acc = dir * clamp((1.48 - along) * 1.85, -0.6, 0.9) + gravAcc;
        }
        d.v = clamp(d.v + acc * dt, -4.8, 14.0);
      }

      // Exact Rear-Axle Ackermann Kinematics (WB = 2.53m, crisp predictable low-speed lock for narrow 3.5m BBDC lanes)
      // Linear rack, identical to Watch mode and to the drawn front tyres: wheel angle shown = path actually driven
      const deltaRad = -(d.steer / MAX_STEER_DEG) * MAX_ROAD_DEG * DEG;
      const yawRate = (d.v / WB) * Math.tan(deltaRad);
      const rMid = (d.yaw + 0.5 * (yawRate / DEG) * dt) * DEG;
      const nextRx = d.rx + Math.sin(rMid) * d.v * dt;
      const nextRz = d.rz + Math.cos(rMid) * d.v * dt;
      d.rx = clamp(nextRx, 13.5, 146.0);
      d.rz = clamp(nextRz, 36.0, 206.0);
      if (d.rx !== nextRx || d.rz !== nextRz) d.v = 0; // edge of the circuit: stop there instead of showing speed while pinned
      d.yaw += (yawRate / DEG) * dt;

      const rad = d.yaw * DEG;
      d.x = d.rx + REAR_AXLE_OFFSET * Math.sin(rad);
      d.z = d.rz + REAR_AXLE_OFFSET * Math.cos(rad);
      const ep = twoAxleElevationAndPitch(d.rx, d.rz, d.yaw);
      d.y = ep.y;

      const aLong = (d.v - d.prevV) / Math.max(dt, 0.001);
      const targetPitch = ep.pitchDeg + clamp(-aLong * 0.25, -2.0, 2.5);
      const targetRoll = clamp((d.v * yawRate) * 0.80, -2.6, 2.6);
      const smooth = 1 - Math.exp(-10 * dt);
      d.pitch = lerp(d.pitch, targetPitch, smooth);
      d.roll = lerp(d.roll, targetRoll, smooth);
      d.wheelSpin += (d.v * dt) / TYRE_R;
      d.glance = glanceL ? 1 : (glanceR ? -1 : 0);

      // Live Stage 3.1 Yellow Box, Direction-Aware Traffic Signal, Kerb Strike & Handbrake Coaching Alerts!
      const YB = window.BBDC_CIRCUIT.SPEC.yellowBoxes;
      const inBox = (b) => d.x >= b.x0 && d.x <= b.x1 && d.z >= b.z0 && d.z <= b.z1;
      const sig = this.signalState || { nb: 'G', sb: 'G', sbArrow: false, ew: 'R' };
      const yawNorm = ((d.yaw % 360) + 360) % 360;
      const isHeadingNB = yawNorm > 135 && yawNorm < 225;
      const isHeadingSB = yawNorm < 45 || yawNorm > 315;
      const isHeadingEW = !isHeadingNB && !isHeadingSB;
      const mySig = isHeadingNB ? sig.nb : (isHeadingSB ? sig.sb : sig.ew);
      // Detect crossing any central junction stop line while YOUR direction is RED (IF #67!)
      const beatRedNB = isHeadingNB && sig.nb === 'R' && d.x >= 68.0 && d.x <= 75.0 && d.z < 103.2 && d.z > 99.0 && d.v > 0.3;
      const beatRedSB = isHeadingSB && sig.sb === 'R' && d.x >= 75.0 && d.x <= 82.0 && d.z > 86.4 && d.z < 90.5 && d.v > 0.3;
      const beatRedEB = (yawNorm >= 45 && yawNorm <= 135) && sig.ew === 'R' && d.z >= 87.0 && d.z <= 94.0 && d.x > 67.4 && d.x < 71.5 && d.v > 0.3;
      const beatRedWB = (yawNorm >= 225 && yawNorm <= 315) && sig.ew === 'R' && d.z >= 95.6 && d.z <= 102.6 && d.x < 82.6 && d.x > 78.5 && d.v > 0.3;

      let alert = '';
      if (window.BBDC_CIRCUIT.checkKerbStrike(d.x, d.z, d.yaw)) {
        alert = '⚠️ KERB STRIKE / MOUNT KERB! Stop immediately before touching kerb (#1/#6 10 DP, Mount = IF!)';
      } else if (beatRedNB || beatRedSB || beatRedEB || beatRedWB) {
        alert = '⚠️ PROCEEDED ON RED LIGHT! Immediate Failure (#67) — Stop cleanly behind solid white stop line!';
      } else if (inBox(YB.small1) && Math.abs(d.v) < 0.25) {
        alert = '⚠️ STOPPED IN SMALL YELLOW BOX #1 (Stn 31)! Move clear or stop BEFORE box (IF #44)!';
      } else if (inBox(YB.small2) && Math.abs(d.v) < 0.25) {
        alert = '⚠️ STOPPED IN SMALL YELLOW BOX #2 (Stn 4/5)! Keep S-Course exit clear (IF #44)!';
      } else if (inBox(YB.central) && Math.abs(d.v) < 0.25 && mySig === 'R') {
        alert = '⚠️ REMAINING IN CENTRAL JUNCTION ON RED (IF #54)! Clear junction safely!';
      } else if (d.hb && throttle) {
        alert = '⚠️ HANDBRAKE STILL APPLIED (Press SPACE to release — #23)!';
      }
      d.alert = alert;

      const focus = glanceL ? 'bs_left' : (glanceR ? 'bs_right' : ((d.gear === 'R' && !d.reverseFrontPeek) ? 'rear' : 'none'));
      this.heroCar.root.position.set(d.x, d.y, d.z);
      this.heroCar.root.rotation.set(d.pitch * DEG, d.yaw * DEG, d.roll * DEG, 'YXZ');
      const spdKmh = Math.round(Math.abs(d.v) * 3.6);
      this._applyCarRig(this.heroCar, d.steer, d.hb ? 1 : 0, d.sig, brake || (Math.abs(d.v) < 0.1 && !d.hb), focus, d.wheelSpin, dt, spdKmh, d.gear);

      return {
        x: d.x, y: d.y, z: d.z, yaw: d.yaw, pitch: d.pitch, roll: d.roll,
        steer: d.steer, hb: d.hb ? 1 : 0, sig: d.sig, gear: d.gear,
        brake, focus, speedKmh: spdKmh,
        title: d.alert || `DRIVE MODE · ${d.gear} · ${spdKmh} km/h`,
        desc: d.alert
          ? 'Follow Handbook p.128–131 circuit discipline.'
          : 'W/S Accel & Brake · A/D Steer · Q/E Signal · Z/C Blind Spot · X Front/Rear Peek · Drag in Driver POV to Look Around'
      };
    }

    _getDriverPovTargets(focus, steerDeg) {
      // Calibrated directly to bbdc_honda_jazz_gk3.glb cabin geometry:
      //  - Steering wheel pivot [-0.36, 0.89, 0.33], live 3D speedometer at [-0.36, 0.930, 0.478]
      //  - B-pillar sits around z=-0.22; leaning forward to z=-0.01 during blind-spot checks gives 100% clear window view!
      if (focus === 'rear') {
        // Authentic RHD reversing posture (Handbook p.132): lean into center aisle & look cleanly out rear hatch!
        return {
          eye: new THREE.Vector3(0.00, 1.29, -0.30),
          look: new THREE.Vector3(0.00, 1.05, -14.0)
        };
      }
      if (focus === 'bs_left') {
        // Lean slightly forward past B-pillar & look cleanly out left side window for cyclists/vehicles!
        return {
          eye: new THREE.Vector3(-0.22, 1.18, -0.01),
          look: new THREE.Vector3(6.2, 0.96, -0.55)
        };
      }
      if (focus === 'bs_right') {
        // Lean forward to z=-0.01 (strictly past the right B-pillar!) & look cleanly out right side window!
        return {
          eye: new THREE.Vector3(-0.40, 1.18, -0.01),
          look: new THREE.Vector3(-6.2, 0.96, -0.55)
        };
      }
      if (focus === 'left') {
        // Clear ~28° glance framing left wing mirror, left kerb & emerging cars!
        return {
          eye: new THREE.Vector3(-0.33, 1.18, -0.18),
          look: new THREE.Vector3(3.4, 0.55, 6.2)
        };
      }
      if (focus === 'right') {
        // Clear ~28° glance framing right wing mirror, right kerb & oncoming lane!
        return {
          eye: new THREE.Vector3(-0.39, 1.18, -0.18),
          look: new THREE.Vector3(-3.8, 0.55, 6.0)
        };
      }
      if (focus === 'center') {
        // Genuine upward-left mirror glance framing the 3D Center Rear-View Mirror & road ahead!
        return {
          eye: new THREE.Vector3(-0.36, 1.18, -0.20),
          look: new THREE.Vector3(-0.12, 1.26, 4.5)
        };
      }
      // Natural forward cockpit gaze with subtle apex look into turns: shows FULL 3D wheel, 3D hands, 3D speedometer, stalk & road!
      const apexShiftX = clamp(-(steerDeg || 0) / MAX_STEER_DEG, -1, 1) * 2.1;
      return {
        eye: new THREE.Vector3(-0.36, 1.18, -0.20),
        look: new THREE.Vector3(-0.36 + apexShiftX, 0.24, 12.0)
      };
    }

    _updateCamera(pose, dt) {
      if (!pose || !this.heroCar) return;
      if (this.camMode === 'chase') {
        const rad = pose.yaw * DEG;
        const dist = pose.gear === 'R' ? 8.2 : 7.2;
        const height = pose.gear === 'R' ? 3.8 : 3.2;
        const backX = pose.x - Math.sin(rad) * dist;
        const backZ = pose.z - Math.cos(rad) * dist;
        const desired = new THREE.Vector3(backX, pose.y + height, backZ);
        const alpha = 1 - Math.exp(-7.5 * dt);
        this.camera.position.lerp(desired, alpha);
        const ahead = pose.gear === 'R' ? 1.5 : 4.5;
        this.camera.lookAt(pose.x + Math.sin(rad) * ahead, pose.y + 1.10, pose.z + Math.cos(rad) * ahead);
      } else if (this.camMode === 'driver') {
        const targets = this._getDriverPovTargets(pose.focus, pose.steer);
        const ps = this.povState;
        if (!ps.initialized) {
          ps.eye.copy(targets.eye);
          ps.look.copy(targets.look);
          ps.initialized = true;
        } else {
          const alpha = 1 - Math.exp(-8.5 * dt);
          ps.eye.lerp(targets.eye, alpha);
          ps.look.lerp(targets.look, alpha);
        }

        // Smoothly spring back mouse-drag free-look when user releases pointer
        if (!ps.dragging && (Math.abs(ps.dragYaw) > 0.001 || Math.abs(ps.dragPitch) > 0.001)) {
          const ret = Math.exp(-6.0 * dt);
          ps.dragYaw *= ret;
          ps.dragPitch *= ret;
        }

        // Apply optional user free-look offset around current eye
        const dir = ps.look.clone().sub(ps.eye);
        if (Math.abs(ps.dragYaw) > 0.001 || Math.abs(ps.dragPitch) > 0.001) {
          dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), ps.dragYaw);
          const rightAxis = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
          if (rightAxis.lengthSq() > 0.01) dir.applyAxisAngle(rightAxis, ps.dragPitch);
        }
        const finalLookLocal = ps.eye.clone().add(dir);

        this.heroCar.root.updateMatrixWorld(true);
        const eyeW = ps.eye.clone().applyMatrix4(this.heroCar.root.matrixWorld);
        const lookW = finalLookLocal.applyMatrix4(this.heroCar.root.matrixWorld);
        this.camera.position.copy(eyeW);
        this.camera.lookAt(lookW);
      } else {
        this.controls.update();
      }
    }

    _renderMirrors() {
      if (!this.heroCar) return;
      const needHUD = this.mirrorsEnabled && !!this.mirrorCanvases;
      const need3D = this.camMode === 'driver';
      if (!needHUD && !need3D) return;

      // Staggered 1-mirror-per-frame round-robin (~20fps per mirror, 3x lower GPU/readback cost!)
      const sides = ['left', 'center', 'right'];
      const side = sides[this._mirrorIdx];
      this._mirrorIdx = (this._mirrorIdx + 1) % 3;

      this.heroCar.root.updateMatrixWorld(true);
      const renderer = this.renderer;
      const prevVis = this.heroCar.povHidden.map((o) => o.visible);
      this.heroCar.povHidden.forEach((o) => { o.visible = false; });
      // Never clutter the 3 rear-view mirrors with floating step numbers or sightline beams!
      const prevMarkerVis = this.markerGroup.visible;
      const prevSightVis = this.sightGroup.visible;
      this.markerGroup.visible = false;
      this.sightGroup.visible = false;

      // Skip shadow-map re-rendering during tiny mirror pass
      const prevShadowAuto = renderer.shadowMap.autoUpdate;
      renderer.shadowMap.autoUpdate = false;

      if (needHUD) this._fitMirrorRes(side);
      const rt = this.mirrorRTs[side];
      const cam = this.mirrorCams[side];
      const w = rt.width, h = rt.height;
      if (cam.userData.qDown) {
        const down = this.mode === 'watch' && !!this._mirrorTilt && this._mirrorTilt.indexOf(side === 'left' ? 'L' : 'R') >= 0;
        if (cam.userData.isDown !== down) { cam.userData.isDown = down; cam.quaternion.copy(down ? cam.userData.qDown : cam.userData.qNorm); cam.updateMatrixWorld(true); }
      }

      renderer.setRenderTarget(rt);
      renderer.render(this.scene, cam);

      if (needHUD && this._mirrorCtx[side]) {
        const buf = this._mirrorBufs[side];
        const src32 = this._mirrorBuf32[side];
        const dst32 = this._mirrorImg32[side];
        renderer.readRenderTargetPixels(rt, 0, 0, w, h, buf);

        // Fast Uint32 flip: vertical (WebGL bottom-up -> Canvas top-down) + horizontal (true mirror reflection)
        for (let y = 0; y < h; y++) {
          const srcRow = (h - 1 - y) * w;
          const dstRow = y * w;
          for (let x = 0; x < w; x++) {
            dst32[dstRow + x] = src32[srcRow + (w - 1 - x)] | 0xff000000;
          }
        }
        this._mirrorCtx[side].putImageData(this._mirrorImg[side], 0, 0);
      }

      renderer.setRenderTarget(null);
      renderer.shadowMap.autoUpdate = prevShadowAuto;
      this.markerGroup.visible = prevMarkerVis;
      this.sightGroup.visible = prevSightVis;
      this.heroCar.povHidden.forEach((o, i) => { o.visible = prevVis[i]; });
    }

    setActive(active) {
      this.active = !!active;
      if (!this.active) {
        if (this._raf) {
          cancelAnimationFrame(this._raf);
          this._raf = null;
        }
      } else if (this.loaded && !this._raf && !document.hidden) {
        this.clock.getDelta();
        this._animate();
      }
    }

    _animate() {
      if (!this.active || document.hidden) {
        this._raf = null;
        return;
      }
      this._raf = requestAnimationFrame(() => this._animate());
      const dt = Math.min(this.clock.getDelta(), 0.05);
      this.simElapsed += dt;

      let pose = null;
      if (this.mode === 'watch' && this.activeScenario) {
        if (this.playing) {
          this.time += dt * this.speedMult;
          const fr = this.activeScenario.frames || [];
          if (this.stepByStep && this.camMode !== 'overview') {
            if (this.nextPauseStepIdx < fr.length) {
              const targetT = fr[this.nextPauseStepIdx][0];
              if (this.time >= targetT) {
                this.time = targetT;
                this.playing = false;
                this.waitingForStep = true;
                this.nextPauseStepIdx++;
              }
            } else if (this.time >= this.activeScenario.duration) {
              this.time = this.activeScenario.duration;
              this.playing = false;
              this.waitingForStep = true;
              this.drillComplete = true;
            }
          } else if (this.time > this.activeScenario.duration) {
            this.time = 0;
          }
        }
        pose = this._sampleWatch(this.activeScenario, this.time);
        if (pose && this.heroCar) {
          this.heroCar.root.position.set(pose.x, pose.y, pose.z);
          this.heroCar.root.rotation.set(pose.pitch * DEG, pose.yaw * DEG, (pose.roll || 0) * DEG, 'YXZ');
          this._applyCarRig(this.heroCar, pose.steer, pose.hb, pose.sig, pose.brake, pose.focus, pose.spin, dt, pose.speedKmh, pose.gear);
        }
        this._updateNPCs(this.time);
        this._updateStepMarkers(pose, this.activeScenario);
      } else if (this.mode === 'drive' && this.heroCar) {
        pose = this._stepDrive(dt);
        this._updateStepMarkers(null, null);
      }

      this._updateTrafficSignals(this.activeScenario, this.time);
      this._renderMirrors(); // Render mirrors BEFORE main pass so 3D in-cabin mirrors display this exact frame!
      this._updateCamera(pose, dt);

      if (this.camMode === 'overview') {
        const pulse = 1 + Math.sin(this.simElapsed * 3.2) * 0.08;
        this.spotSprites.forEach((s) => {
          const active = this.activeScenario && s.userData.spotId === this.activeScenario.id;
          const sc = active ? 3.9 * pulse : 2.9;
          s.scale.set(sc, sc, 1);
        });
      }

      this.renderer.render(this.scene, this.camera);

      if (pose) {
        this.onTelemetry({
          mode: this.mode,
          time: this.time,
          duration: this.activeScenario ? this.activeScenario.duration : 0,
          playing: this.playing,
          stepByStep: this.stepByStep,
          waitingForStep: this.waitingForStep,
          drillComplete: this.drillComplete,
          signal: this.currentSignalHUD || { label: 'Auto', dot: 'green' },
          ...pose
        });
      }
    }
  }

  // drills replaced by stage3-survey-drills.js: rebuild their step frames now so the lesson page lists the new steps before the drill is opened
  (function resyncReplacedDrills() {
    const D = window.BBDC_STAGE3;
    if (!D) return;
    [].concat(D.stage31Spots || [], D.courses || []).forEach((s) => {
      if (!s.__resync) return;
      try { delete s._compiledTrack; Engine.prototype._syncScenarioTrack.call(null, s); } catch (err) { console.warn('resync failed', s.id, err); }
    });
  })();

  return { Engine, compileTrack, sampleCompiledTrack };
})();
