// honda-cockpit-rig.js — Shared 3D Honda Jazz GK3 Cockpit Rig for Stage 3 Circuit & Stage 4 Test Routes
// Provides:
//  1. Sculpted 3D Articulated Driver Hands & Forearms gripping the steering wheel (9-and-3, smooth push-pull /
//     hand-over-hand re-grip on full lock, right-hand fingers flicking the RHD signal stalk UP/DOWN, left-hand handbrake reach)
//  2. Live Illuminated 3D Honda Jazz GK3 3-Pod Speedometer, Tachometer, Gear/Limit MID & Flashing Turn Signal Arrows
//     mounted cleanly inside a sculpted gauge binnacle directly visible through the steering wheel opening
//  3. Enhanced Visible 3D RHD Signal Stalk (UP = Left, DOWN = Right) with white arrows + illuminated amber tip
//  4. Live Dark 3D Infotainment Screen (replaces flat blank white GLB screen)
//  5. Cockpit Visual Glitch Fixes: matte charcoal A-pillar trims (fixes mirror-chrome "see-through" pillar),
//     sealed windshield-to-dash cowl (fixes bright white gap), slim upper roof header (fixes floating 3D center mirror),
//     non-Z-fighting 12-o'clock amber rim cuff, opaque ruby-red taillights & high-visibility exterior blinker flares!

window.HondaCockpitRig = (function () {
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (u) => {
    const t = clamp(u, 0, 1);
    return t * t * (3 - 2 * t);
  };

  // Reusable radial glow sprite texture for crisp daylight exterior turn-signal & brake flares
  let _glowTex = null;
  function getGlowTex() {
    if (_glowTex) return _glowTex;
    const cv = document.createElement('canvas');
    cv.width = 64; cv.height = 64;
    const ctx = cv.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0.0, 'rgba(255, 240, 180, 1.0)');
    g.addColorStop(0.28, 'rgba(255, 165, 0, 0.92)');
    g.addColorStop(0.62, 'rgba(255, 115, 0, 0.38)');
    g.addColorStop(1.0, 'rgba(255, 100, 0, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    _glowTex = new THREE.CanvasTexture(cv);
    _glowTex.encoding = THREE.sRGBEncoding;
    return _glowTex;
  }

  // Create a sculpted 3D hand + wrist (side: +1 = Left hand at 9 o'clock, -1 = Right hand at 3 o'clock)
  function buildHandAssembly(side, skinMat, cuffMat) {
    const root = new THREE.Group();
    const isRight = side < 0;

    // Sculpted palm gripping the steering wheel rim
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.084, 0.048), skinMat);
    palm.position.set(side * 0.008, -0.004, -0.020);
    root.add(palm);

    // Rounded back-of-hand / knuckle ridge
    const knuckles = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.021, 0.080, 10), skinMat);
    knuckles.position.set(side * 0.022, -0.004, -0.008);
    root.add(knuckles);

    // 4 curled fingers wrapping around front (+Z) of steering wheel rim
    const fingerGroup = new THREE.Group();
    const flickFingers = new THREE.Group(); // Right hand index + middle fingers extend to flick RHD signal stalk!
    const fingerYs = [0.029, 0.009, -0.011, -0.030];
    const fingerLens = [0.044, 0.048, 0.045, 0.037];
    const fingerRads = [0.0088, 0.0090, 0.0085, 0.0076];

    for (let i = 0; i < 4; i++) {
      const fWrap = new THREE.Group();
      fWrap.position.set(side * 0.016, fingerYs[i], 0.006);

      // Proximal phalanx curving over rim
      const seg1 = new THREE.Mesh(new THREE.CylinderGeometry(fingerRads[i], fingerRads[i] * 0.94, fingerLens[i], 8), skinMat);
      seg1.rotation.x = Math.PI * 0.5;
      seg1.position.set(-side * 0.004, 0, fingerLens[i] * 0.36);
      fWrap.add(seg1);

      // Curled fingertip tucked behind rim
      const seg2 = new THREE.Mesh(new THREE.CylinderGeometry(fingerRads[i] * 0.90, fingerRads[i] * 0.78, 0.026, 8), skinMat);
      seg2.rotation.z = side * 0.95;
      seg2.position.set(-side * 0.016, 0, fingerLens[i] * 0.72);
      fWrap.add(seg2);

      if (isRight && i < 2) {
        flickFingers.add(fWrap);
      } else {
        fingerGroup.add(fWrap);
      }
    }
    root.add(fingerGroup);
    root.add(flickFingers);

    // Thumb resting cleanly on the inner-front rim facing driver
    const thumbPivot = new THREE.Group();
    thumbPivot.position.set(-side * 0.012, 0.028, -0.026);
    const thumbBase = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.0115, 0.036, 8), skinMat);
    thumbBase.rotation.z = side * 0.42;
    thumbBase.rotation.x = 0.28;
    thumbBase.position.set(-side * 0.008, 0.014, 0.006);
    thumbPivot.add(thumbBase);

    const thumbTip = new THREE.Mesh(new THREE.SphereGeometry(0.0102, 8, 8), skinMat);
    thumbTip.position.set(-side * 0.014, 0.030, 0.012);
    thumbPivot.add(thumbTip);
    root.add(thumbPivot);

    // Wrist anchor (target for forearm IK)
    const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.048, 10), skinMat);
    wrist.rotation.x = Math.PI * 0.5;
    wrist.position.set(side * 0.012, -0.016, -0.056);
    root.add(wrist);

    // Subtle wristwatch on left wrist for extra first-person realism
    if (!isRight) {
      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0295, 0.0295, 0.014, 12),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.3 })
      );
      band.rotation.x = Math.PI * 0.5;
      band.position.set(side * 0.012, -0.016, -0.068);
      root.add(band);
    }

    // Forearm + sleeve unit mesh (positioned dynamically every frame from elbow to wrist)
    const forearmGroup = new THREE.Group();
    // Forearm skin segment (oriented along +Z, length 1.0 so scale.z = distance)
    const armSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.036, 0.56, 10), skinMat);
    armSkin.rotation.x = Math.PI * 0.5;
    armSkin.position.z = 0.72; // closer to wrist (z=1.0)
    forearmGroup.add(armSkin);

    // BBDC Navy Polo Shirt sleeve covering upper forearm toward elbow (z=0..0.46)
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.049, 0.50, 10), cuffMat);
    sleeve.rotation.x = Math.PI * 0.5;
    sleeve.position.z = 0.25;
    forearmGroup.add(sleeve);

    // Crisp white cuff trim stripe
    const trim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 0.025, 10),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 })
    );
    trim.rotation.x = Math.PI * 0.5;
    trim.position.z = 0.49;
    forearmGroup.add(trim);

    return { root, flickFingers, forearmGroup };
  }

  // Create Live Illuminated 3D Honda Jazz GK3 Instrument Cluster (Speedometer + Tachometer + MID + Blinking Signals!)
  function buildGaugeCluster() {
    const group = new THREE.Group();
    // Positioned cleanly in car local space behind steering wheel (z=0.478) & strictly IN FRONT of z=0.50 dash wall!
    // Sightline from driver eye (-0.36, 1.18, -0.20) through steering wheel upper opening passes dead-center across y=[0.87..0.99]!
    group.position.set(-0.36, 0.930, 0.478);
    group.rotation.x = 0.20; // Gently angled up toward driver eyes

    const hoodMat = new THREE.MeshStandardMaterial({ color: 0x161a21, roughness: 0.82, metalness: 0.08 });
    const bezelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.55 });

    // Matte dark recessed dashboard binnacle hood enclosing the cluster
    const backBox = new THREE.Mesh(new THREE.BoxGeometry(0.324, 0.132, 0.050), hoodMat);
    backBox.position.set(0, 0, 0.028);
    group.add(backBox);

    // Top sun-visor brow over gauge cluster (authentic Honda Jazz hooded binnacle)
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.332, 0.014, 0.072), hoodMat);
    brow.position.set(0, 0.068, 0.012);
    group.add(brow);

    // Left & right side cheeks of gauge hood
    [-0.161, 0.161].forEach((sx) => {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.132, 0.064), hoodMat);
      cheek.position.set(sx, 0, 0.018);
      group.add(cheek);
    });

    // Subtle metallic trim ring around screen
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.304, 0.120, 0.008), bezelMat);
    frame.position.set(0, 0, 0.004);
    group.add(frame);

    // High-resolution live CanvasTexture for the 3-pod illuminated gauge cluster
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 208;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;

    // MeshBasicMaterial with toneMapped:false so backlit speedometer & green signal arrows stay razor-bright in Day/Dusk/Night!
    const screenMat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
    const screenGeo = new THREE.PlaneGeometry(0.294, 0.112);
    // PlaneGeometry faces +Z by default; rotate Y by PI so it faces -Z (toward the driver!)
    screenGeo.rotateY(Math.PI);
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.set(0, 0, -0.002);
    group.add(screenMesh);

    let lastKey = '';
    function draw(state) {
      const kmh = Math.max(0, Math.min(180, Math.round(state.speedKmh || 0)));
      const rpm = Math.max(0, Math.min(7500, Math.round(state.rpm || 840)));
      const gear = state.gear || 'D';
      const limit = state.speedLimit || 50;
      const sigL = !!state.sigLeftLit;
      const sigR = !!state.sigRightLit;
      const hb = !!state.handbrake;
      const steerDeg = Math.round(state.steerDeg || 0);
      const headCue = state.headCue || '';

      // Quantize needle smoothly while avoiding unnecessary redraws when stationary
      const rpmQ = Math.round(rpm / 40) * 40;
      const steerQ = Math.round(steerDeg / 3) * 3;
      const key = `${kmh}|${rpmQ}|${gear}|${limit}|${sigL ? 1 : 0}|${sigR ? 1 : 0}|${hb ? 1 : 0}|${steerQ}|${headCue}`;
      if (key === lastKey) return;
      lastKey = key;

      const W = 512, H = 208;
      // Deep obsidian instrument cluster backing
      ctx.fillStyle = '#070b14';
      ctx.fillRect(0, 0, W, H);

      // Subtle radial depth glow behind the 3 Honda Jazz GK3 pods
      const bgGrad = ctx.createRadialGradient(256, 112, 18, 256, 112, 230);
      bgGrad.addColorStop(0, 'rgba(30, 58, 138, 0.22)');
      bgGrad.addColorStop(1, 'rgba(2, 6, 23, 0.95)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      const overLimit = kmh > limit + 3;

      // ===== 1. LEFT POD: ANALOG TACHOMETER (0–8 x1000 RPM) =====
      const tx = 104, ty = 114, tr = 74;
      ctx.beginPath();
      ctx.arc(tx, ty, tr, 0, Math.PI * 2);
      ctx.fillStyle = '#0b1220';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#334155';
      ctx.stroke();

      const tStart = Math.PI * 0.78;
      const tSpan = Math.PI * 1.44;
      for (let i = 0; i <= 8; i++) {
        const a = tStart + (i / 8) * tSpan;
        const isRed = i >= 6;
        ctx.strokeStyle = isRed ? '#ef4444' : '#cbd5e1';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(tx + Math.cos(a) * (tr - 14), ty + Math.sin(a) * (tr - 14));
        ctx.lineTo(tx + Math.cos(a) * (tr - 4), ty + Math.sin(a) * (tr - 4));
        ctx.stroke();

        ctx.fillStyle = isRed ? '#f87171' : '#e2e8f0';
        ctx.font = 'bold 14px Inter, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(i), tx + Math.cos(a) * (tr - 26), ty + Math.sin(a) * (tr - 26));
      }
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 10px Inter, Arial, sans-serif';
      ctx.fillText('x1000 RPM', tx, ty + 34);

      // Tachometer needle
      const rpmAng = tStart + clamp(rpm / 8000, 0, 1) * tSpan;
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tx - Math.cos(rpmAng) * 10, ty - Math.sin(rpmAng) * 10);
      ctx.lineTo(tx + Math.cos(rpmAng) * (tr - 14), ty + Math.sin(rpmAng) * (tr - 14));
      ctx.stroke();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath(); ctx.arc(tx, ty, 6.5, 0, Math.PI * 2); ctx.fill();

      // ===== 2. CENTER POD: LARGE HONDA JAZZ SPEEDOMETER (0–180 km/h) =====
      const sx = 256, sy = 114, sr = 86;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fillStyle = '#09101e';
      ctx.fill();

      // Iconic Honda Jazz Ambient ECO Ring (Green = Eco/Smooth, Cyan = Normal, Red = Over Speed Limit!)
      const ecoColor = overLimit ? '#ef4444' : (kmh <= limit && kmh > 0 ? '#10b981' : '#38bdf8');
      ctx.lineWidth = 6.5;
      ctx.strokeStyle = ecoColor;
      ctx.beginPath();
      ctx.arc(sx, sy, sr - 3, Math.PI * 0.72, Math.PI * 2.28);
      ctx.stroke();

      const sStart = Math.PI * 0.75;
      const sSpan = Math.PI * 1.50;
      for (let v = 0; v <= 180; v += 10) {
        const a = sStart + (v / 180) * sSpan;
        const major = v % 20 === 0;
        const aboveLim = v > limit;
        ctx.strokeStyle = aboveLim ? '#fb7185' : (major ? '#ffffff' : '#64748b');
        ctx.lineWidth = major ? 2.8 : 1.5;
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(a) * (sr - (major ? 18 : 13)), sy + Math.sin(a) * (sr - (major ? 18 : 13)));
        ctx.lineTo(sx + Math.cos(a) * (sr - 7), sy + Math.sin(a) * (sr - 7));
        ctx.stroke();

        if (major && v <= 160) {
          ctx.fillStyle = aboveLim ? '#fda4af' : '#f1f5f9';
          ctx.font = 'bold 13px Inter, Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(v), sx + Math.cos(a) * (sr - 31), sy + Math.sin(a) * (sr - 31));
        }
      }

      // Speed limit marker notch on the outer dial
      const limAng = sStart + clamp(limit / 180, 0, 1) * sSpan;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(sx + Math.cos(limAng) * (sr - 10), sy + Math.sin(limAng) * (sr - 10), 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Bold glowing red speedometer needle
      const spdAng = sStart + clamp(kmh / 180, 0, 1) * sSpan;
      ctx.strokeStyle = '#ff3b30';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx - Math.cos(spdAng) * 14, sy - Math.sin(spdAng) * 14);
      ctx.lineTo(sx + Math.cos(spdAng) * (sr - 16), sy + Math.sin(spdAng) * (sr - 16));
      ctx.stroke();

      // Digital speed core box inside center dial (super legible at a glance!)
      ctx.fillStyle = 'rgba(7, 13, 25, 0.92)';
      ctx.beginPath();
      ctx.arc(sx, sy, 31, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = overLimit ? '#ef4444' : '#38bdf8';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = overLimit ? '#fca5a5' : '#ffffff';
      ctx.font = '900 30px ui-monospace, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(kmh), sx, sy - 3);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px Inter, Arial, sans-serif';
      ctx.fillText('km/h', sx, sy + 18);

      // ===== 3. RIGHT POD: MULTI-INFO DISPLAY (GEAR, LIMIT, HANDBRAKE, STEER) =====
      const rx = 408, ry = 114, rr = 74;
      ctx.beginPath();
      ctx.arc(rx, ry, rr, 0, Math.PI * 2);
      ctx.fillStyle = '#0b1324';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#1e3a8a';
      ctx.stroke();

      // Big illuminated Gear indicator
      ctx.fillStyle = gear === 'R' ? '#f59e0b' : (gear === 'P' ? '#f43f5e' : '#38bdf8');
      ctx.font = '900 40px ui-monospace, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(gear, rx - 22, ry - 12);

      // Speed limit roundel inside MID
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(rx + 25, ry - 14, 20, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.arc(rx + 25, ry - 14, 18, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 16px Inter, Arial, sans-serif';
      ctx.fillText(String(limit), rx + 25, ry - 13);

      // Steer angle readout inside MID
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 13px ui-monospace, Menlo, monospace';
      ctx.fillText(`STR ${steerDeg > 0 ? '+' : ''}${steerDeg}°`, rx, ry + 26);

      // Handbrake red warning lamp (P)
      if (hb) {
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(rx - 32, ry + 40, 64, 19);
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 12px Inter, Arial, sans-serif';
        ctx.fillText('(P) BRAKE', rx, ry + 50);
      } else {
        ctx.fillStyle = '#34d399';
        ctx.font = 'bold 11px Inter, Arial, sans-serif';
        ctx.fillText(headCue ? headCue.slice(0, 11) : 'ECO READY', rx, ry + 49);
      }

      // ===== 4. TOP LEFT & RIGHT FLASHING GREEN TURN SIGNAL ARROWS (◀ / ▶) =====
      // Left Blinker Arrow
      ctx.save();
      ctx.fillStyle = sigL ? '#22c55e' : '#13281d';
      if (sigL) {
        ctx.shadowColor = '#4ade80';
        ctx.shadowBlur = 14;
      }
      ctx.beginPath();
      ctx.moveTo(164, 24);
      ctx.lineTo(186, 10);
      ctx.lineTo(186, 18);
      ctx.lineTo(202, 18);
      ctx.lineTo(202, 30);
      ctx.lineTo(186, 30);
      ctx.lineTo(186, 38);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Right Blinker Arrow
      ctx.save();
      ctx.fillStyle = sigR ? '#22c55e' : '#13281d';
      if (sigR) {
        ctx.shadowColor = '#4ade80';
        ctx.shadowBlur = 14;
      }
      ctx.beginPath();
      ctx.moveTo(348, 24);
      ctx.lineTo(326, 10);
      ctx.lineTo(326, 18);
      ctx.lineTo(310, 18);
      ctx.lineTo(310, 30);
      ctx.lineTo(326, 30);
      ctx.lineTo(326, 38);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      tex.needsUpdate = true;
    }

    draw({ speedKmh: 0, rpm: 840, gear: 'D', speedLimit: 50, sigLeftLit: false, sigRightLit: false, handbrake: false, steerDeg: 0 });
    return { group, draw };
  }

  // Create sleek backlit 3D Honda Infotainment Screen replacing the flat blank grey GLB box!
  function buildInfotainmentDisplay() {
    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 144;
    const ctx = cv.getContext('2d');
    const tex = new THREE.CanvasTexture(cv);
    tex.encoding = THREE.sRGBEncoding;

    const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
    const geo = new THREE.PlaneGeometry(0.198, 0.118);
    geo.rotateY(Math.PI); // face -Z toward driver
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(0.0, 0.785, 0.496);

    const bezel = new THREE.Mesh(
      new THREE.BoxGeometry(0.214, 0.132, 0.012),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.3 })
    );
    bezel.position.set(0.0, 0.785, 0.504);

    const grp = new THREE.Group();
    grp.add(bezel, mesh);

    let lastKey = '';
    function draw(state) {
      const gear = state.gear || 'D';
      const sig = state.sigDir || 0;
      const kmh = Math.round(state.speedKmh || 0);
      const key = `${gear}|${sig}|${Math.floor(kmh / 2)}`;
      if (key === lastKey) return;
      lastKey = key;

      ctx.fillStyle = '#09111f';
      ctx.fillRect(0, 0, 256, 144);
      ctx.fillStyle = '#0f1c32';
      ctx.fillRect(0, 0, 256, 26);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 12px Inter, Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('BBDC #150 · HONDA JAZZ', 10, 17);

      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'right';
      ctx.fillText(gear === 'R' ? 'REV CAM' : 'NAV 3A', 246, 17);

      // Subtle central grid / road schematic
      ctx.strokeStyle = 'rgba(56,189,248,0.18)';
      ctx.lineWidth = 1;
      for (let x = 24; x < 240; x += 28) { ctx.beginPath(); ctx.moveTo(x, 32); ctx.lineTo(x, 136); ctx.stroke(); }
      for (let y = 40; y < 136; y += 24) { ctx.beginPath(); ctx.moveTo(12, y); ctx.lineTo(244, y); ctx.stroke(); }

      ctx.strokeStyle = gear === 'R' ? '#f59e0b' : '#38bdf8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(128, 128);
      ctx.lineTo(128, 52);
      ctx.stroke();

      // Big arrow indicator
      ctx.fillStyle = sig < 0 ? '#22c55e' : (sig > 0 ? '#22c55e' : '#38bdf8');
      ctx.font = '900 22px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sig < 0 ? '◀ LEFT SIGNAL' : (sig > 0 ? 'RIGHT SIGNAL ▶' : `${kmh} km/h · ${gear}`), 128, 92);
      tex.needsUpdate = true;
    }

    draw({ gear: 'D', sigDir: 0, speedKmh: 0 });
    return { group: grp, draw };
  }

  // Attach full upgraded cockpit rig + visual glitch fixes to a loaded Honda Jazz GK3 GLB scene!
  function enhanceJazzModel(modelRoot, opts) {
    opts = opts || {};
    const isHero = opts.isHero !== false;

    const steeringWheel = modelRoot.getObjectByName('Interior_Steering_Wheel_Rig');
    const columnPivot = modelRoot.getObjectByName('Steering_Column_Pivot');
    const origStalk = modelRoot.getObjectByName('Interior_Signal_Stalk_Rig');
    const headPivot = modelRoot.getObjectByName('Driver_Head_Pivot');
    const jazzRoot = modelRoot.getObjectByName('BBDC_Singapore_Honda_Jazz_GK3') || modelRoot;

    // -----------------------------------------------------------------------
    // A. VISUAL GLITCH FIXES ON GLB MESHES & MATERIALS
    // -----------------------------------------------------------------------
    const turnLeftMats = [];
    const turnRightMats = [];
    const taillightMats = [];

    modelRoot.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const on = obj.name || '';
      const mn = (obj.material.name || '').toLowerCase();

      // Fix 1: Interior_Dash_Trim used reflective mirror-chrome 'Honda_Alloy_Silver', making the right A-pillar look see-through!
      // Convert it to realistic satin matte dark interior charcoal!
      if (on === 'Interior_Dash_Trim') {
        obj.material = obj.material.clone();
        obj.material.color.setHex(0x28303b);
        obj.material.metalness = 0.08;
        obj.material.roughness = 0.78;
        obj.material.envMapIntensity = 0.25;
      }

      // Fix 2: Darken excessive shiny reflection on center console AC chrome knobs so they never glow like floating orbs
      if (on === 'Body_Chrome_Accents') {
        obj.material = obj.material.clone();
        obj.material.roughness = 0.35;
        obj.material.metalness = 0.65;
        obj.material.envMapIntensity = 0.45;
      }

      // Fix 3: Opaque rich ruby-red taillights (eliminates translucent neon-pink C-pillar strips in Chase view!)
      if (on === 'Lights_Taillights_Red') {
        obj.material = obj.material.clone();
        obj.material.color.setHex(0x7f1116);
        obj.material.transparent = false;
        obj.material.opacity = 1.0;
        obj.material.roughness = 0.22;
        obj.material.metalness = 0.12;
        obj.material.emissive = new THREE.Color(0x990000);
        obj.material.emissiveIntensity = 0.15;
        taillightMats.push(obj.material);
      }

      // Fix 4: High-contrast opaque Turn Signal Amber lenses (dark unlit amber when OFF, vivid orange blaze when ON!)
      if (on === 'Lights_TurnSignal_FL' || on === 'Lights_TurnSignal_RL') {
        obj.material = obj.material.clone();
        obj.material.color.setHex(0x6b3a08);
        obj.material.transparent = false;
        obj.material.opacity = 1.0;
        obj.material.roughness = 0.18;
        obj.material.emissive = new THREE.Color(0xff9500);
        obj.material.emissiveIntensity = 0.0;
        turnLeftMats.push(obj.material);
      }
      if (on === 'Lights_TurnSignal_FR' || on === 'Lights_TurnSignal_RR') {
        obj.material = obj.material.clone();
        obj.material.color.setHex(0x6b3a08);
        obj.material.transparent = false;
        obj.material.opacity = 1.0;
        obj.material.roughness = 0.18;
        obj.material.emissive = new THREE.Color(0xff9500);
        obj.material.emissiveIntensity = 0.0;
        turnRightMats.push(obj.material);
      }

      // Fix 5: Hide buried static GLB gauge cluster & static blank infotainment so our crisp live 3D displays replace them cleanly
      if (isHero && (on === 'Interior_Instrument_Cluster' || on === 'Interior_Infotainment_Screen')) {
        obj.visible = false;
      }

      // Fix 6: Better matte leather finish on steering wheel rim
      if (on === 'Interior_Steering_Wheel_Rig') {
        obj.material = obj.material.clone();
        obj.material.color.setHex(0x1f252e);
        obj.material.roughness = 0.72;
        obj.material.metalness = 0.06;
      }
    });

    // Lift Driver_Head_Pivot slightly (+0.045m) so the driver's head & head-turning are clearly visible through rear window in Chase view!
    if (headPivot) {
      headPivot.position.y = 1.175;
    }

    // Exterior additive glow sprites on Front, Side-Mirror, and Rear Turn Signals so signaling is unmistakable in Chase/Orbit views!
    const leftFlares = [];
    const rightFlares = [];
    const glowTex = getGlowTex();
    const makeFlare = (x, y, z, scale) => {
      const mat = new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xffaa00,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const sp = new THREE.Sprite(mat);
      sp.position.set(x, y, z);
      sp.scale.set(scale, scale, 1);
      sp.visible = false;
      jazzRoot.add(sp);
      return sp;
    };
    // Left turn signal flares (+X): Front, Left Mirror Repeater, Rear
    leftFlares.push(makeFlare(0.76, 0.65, 1.94, 0.52));
    leftFlares.push(makeFlare(0.96, 0.99, 0.56, 0.28));
    leftFlares.push(makeFlare(0.70, 0.78, -2.04, 0.56));
    // Right turn signal flares (-X): Front, Right Mirror Repeater, Rear
    rightFlares.push(makeFlare(-0.76, 0.65, 1.94, 0.52));
    rightFlares.push(makeFlare(-0.96, 0.99, 0.56, 0.28));
    rightFlares.push(makeFlare(-0.70, 0.78, -2.04, 0.56));

    // If this is an NPC car (not hero), skip detailed first-person cockpit internals for top FPS
    if (!isHero) {
      return {
        isHero: false,
        setPovMode() {},
        update(state) {
          const lOn = !!state.sigLeftLit;
          const rOn = !!state.sigRightLit;
          const brk = !!state.braking;
          for (let i = 0; i < turnLeftMats.length; i++) {
            turnLeftMats[i].color.setHex(lOn ? 0xffb300 : 0x6b3a08);
            turnLeftMats[i].emissiveIntensity = lOn ? 3.0 : 0.0;
          }
          for (let i = 0; i < turnRightMats.length; i++) {
            turnRightMats[i].color.setHex(rOn ? 0xffb300 : 0x6b3a08);
            turnRightMats[i].emissiveIntensity = rOn ? 3.0 : 0.0;
          }
          for (let i = 0; i < leftFlares.length; i++) leftFlares[i].visible = lOn;
          for (let i = 0; i < rightFlares.length; i++) rightFlares[i].visible = rOn;
          for (let i = 0; i < taillightMats.length; i++) {
            taillightMats[i].color.setHex(brk ? 0xdc2626 : 0x7f1116);
            taillightMats[i].emissiveIntensity = brk ? 2.1 : 0.12;
          }
        }
      };
    }

    // -----------------------------------------------------------------------
    // B. HERO COCKPIT STRUCTURAL SEALING (Eliminates ALL Interior Glitches!)
    // -----------------------------------------------------------------------
    const povTrimGroup = new THREE.Group();
    povTrimGroup.name = 'Honda_POV_Trim_Fixes';
    const cowlMat = new THREE.MeshStandardMaterial({ color: 0x1a202a, roughness: 0.88, metalness: 0.04 });
    const headerMat = new THREE.MeshStandardMaterial({ color: 0x262c36, roughness: 0.90, metalness: 0.02 });

    // 1. Seal bright white gap between top of dashboard and base of windshield!
    const cowlSeal = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.055, 0.56), cowlMat);
    cowlSeal.position.set(0, 0.916, 0.77);
    povTrimGroup.add(cowlSeal);

    // Sleek raised dash top pad bridging smoothly into the windshield cowl (no seam/gap!)
    const dashTopPad = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.024, 0.34), cowlMat);
    dashTopPad.position.set(0, 0.946, 0.66);
    povTrimGroup.add(dashTopPad);

    // 2. Slim upper windshield roof header beam + mirror stem mount (fixes floating 3D rear-view mirror!)
    const roofHeader = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.058, 0.17), headerMat);
    roofHeader.position.set(0, 1.442, 0.495);
    povTrimGroup.add(roofHeader);

    const mirrorMountBase = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.052, 0.056), cowlMat);
    mirrorMountBase.position.set(0, 1.404, 0.505);
    povTrimGroup.add(mirrorMountBase);

    // 3. Exact vector-aligned matte charcoal interior A-pillar trims (eliminates ghostly mirror-chrome A-pillars!)
    const _upAxis = new THREE.Vector3(0, 1, 0);
    [-1, 1].forEach((side) => {
      const pBot = new THREE.Vector3(side * 0.785, 0.890, 0.958);
      const pTop = new THREE.Vector3(side * 0.626, 1.434, 0.476);
      const vSeg = new THREE.Vector3().subVectors(pTop, pBot);
      const segLen = vSeg.length();
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.082, segLen, 0.070), headerMat);
      pillar.position.copy(pBot).addScaledVector(vSeg, 0.5);
      pillar.quaternion.setFromUnitVectors(_upAxis, vSeg.clone().normalize());
      povTrimGroup.add(pillar);
    });

    jazzRoot.add(povTrimGroup);

    // -----------------------------------------------------------------------
    // C. NON-Z-FIGHTING 12-O'CLOCK AMBER CUFF ON STEERING WHEEL RIM
    // -----------------------------------------------------------------------
    if (steeringWheel) {
      // Smooth amber leather collar wrapping cleanly around the rim -> ZERO Z-fighting or rim peek!
      const cuff = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0255, 0.0255, 0.028, 16),
        new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.45, metalness: 0.05, emissive: 0x854d0e, emissiveIntensity: 0.25 })
      );
      cuff.rotation.z = Math.PI * 0.5;
      cuff.position.set(0, 0.175, -0.002);
      steeringWheel.add(cuff);
    }

    // -----------------------------------------------------------------------
    // D. LIVE 3D SPEEDOMETER / INSTRUMENT CLUSTER & INFOTAINMENT SCREEN
    // -----------------------------------------------------------------------
    const gaugeCluster = buildGaugeCluster();
    jazzRoot.add(gaugeCluster.group);

    const infotainment = buildInfotainmentDisplay();
    jazzRoot.add(infotainment.group);

    // -----------------------------------------------------------------------
    // E. ENHANCED VISIBLE 3D RHD SIGNAL STALK (Right of Steering Column: UP=Left, DOWN=Right!)
    // -----------------------------------------------------------------------
    if (origStalk) origStalk.visible = false; // Replace buried matte-black stalk with high-visibility sculpted stalk!
    const signalStalkPivot = new THREE.Group();
    signalStalkPivot.name = 'Enhanced_RHD_Signal_Stalk';
    // Mounted just behind the steering wheel at x=-0.435, extending clearly past the right rim to x=-0.625!
    signalStalkPivot.position.set(-0.435, 0.892, 0.382);

    const stalkBodyMat = new THREE.MeshStandardMaterial({ color: 0x222934, roughness: 0.55, metalness: 0.25 });
    const stalkTipMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      emissive: new THREE.Color(0xf59e0b),
      emissiveIntensity: 0.0,
      roughness: 0.35
    });

    // Tapered stem extending toward -X (right side of RHD column)
    const stalkShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.011, 0.145, 10), stalkBodyMat);
    stalkShaft.rotation.z = Math.PI * 0.5;
    stalkShaft.position.set(-0.072, 0, 0);
    signalStalkPivot.add(stalkShaft);

    // Sculpted paddle end cap clearly visible past the steering wheel rim
    const stalkPaddle = new THREE.Mesh(new THREE.CylinderGeometry(0.0155, 0.013, 0.056, 12), stalkTipMat);
    stalkPaddle.rotation.z = Math.PI * 0.5;
    stalkPaddle.position.set(-0.166, 0, 0);
    signalStalkPivot.add(stalkPaddle);

    // Crisp illuminated amber indicator band on stalk tip
    const stalkBandMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8 });
    const stalkBand = new THREE.Mesh(new THREE.CylinderGeometry(0.0162, 0.0162, 0.014, 12), stalkBandMat);
    stalkBand.rotation.z = Math.PI * 0.5;
    stalkBand.position.set(-0.175, 0, 0);
    signalStalkPivot.add(stalkBand);

    // Small crisp icon face on driver-facing side of stalk paddle (▲ L / ▼ R)
    const stalkLblCv = document.createElement('canvas');
    stalkLblCv.width = 64; stalkLblCv.height = 64;
    const sCtx = stalkLblCv.getContext('2d');
    sCtx.fillStyle = '#1e293b'; sCtx.fillRect(0, 0, 64, 64);
    sCtx.fillStyle = '#f8fafc'; sCtx.font = 'bold 20px Arial'; sCtx.textAlign = 'center';
    sCtx.fillText('▲ L', 32, 24);
    sCtx.fillText('▼ R', 32, 50);
    const stalkLblTex = new THREE.CanvasTexture(stalkLblCv);
    stalkLblTex.encoding = THREE.sRGBEncoding;
    const stalkLblGeo = new THREE.PlaneGeometry(0.044, 0.026);
    stalkLblGeo.rotateY(Math.PI);
    const stalkLblMesh = new THREE.Mesh(stalkLblGeo, new THREE.MeshBasicMaterial({ map: stalkLblTex, toneMapped: false }));
    stalkLblMesh.position.set(-0.166, 0.001, -0.0165);
    signalStalkPivot.add(stalkLblMesh);

    jazzRoot.add(signalStalkPivot);

    // -----------------------------------------------------------------------
    // F. SCULPTED 3D ARTICULATED DRIVER HANDS & FOREARMS
    // -----------------------------------------------------------------------
    const handsRoot = new THREE.Group();
    handsRoot.name = 'Honda_Articulated_Driver_Hands';
    // Natural warm human skin shading calibrated for ACESFilmic daylight exposure (never chalk-white!)
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xb87b56, roughness: 0.72, metalness: 0.0, envMapIntensity: 0.22 });
    const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x163154, roughness: 0.85, metalness: 0.03, envMapIntensity: 0.20 });

    const leftHand = buildHandAssembly(+1, skinMat, sleeveMat);
    const rightHand = buildHandAssembly(-1, skinMat, sleeveMat);
    handsRoot.add(leftHand.root, leftHand.forearmGroup, rightHand.root, rightHand.forearmGroup);
    jazzRoot.add(handsRoot);

    // Steering column transform helpers (converting wheel-local rim points to car-local coordinates)
    const wheelCenter = new THREE.Vector3(-0.36, 0.89, 0.33);
    const wheelQuat = new THREE.Quaternion(-0.15931820661424598, 0.0, 0.0, 0.9872272833756269);
    if (columnPivot) {
      wheelCenter.copy(columnPivot.position);
      wheelQuat.copy(columnPivot.quaternion);
    }

    const R_RIM = 0.174;
    const leftElbow = new THREE.Vector3(-0.07, 0.68, -0.10);
    const rightElbow = new THREE.Vector3(-0.62, 0.68, -0.10);
    const handbrakeGripPos = new THREE.Vector3(-0.055, 0.61, 0.16);
    const _vA = new THREE.Vector3();
    const _vB = new THREE.Vector3();
    const _vDir = new THREE.Vector3();
    const _qHand = new THREE.Quaternion();
    const _qSpin = new THREE.Quaternion();
    const _zAxis = new THREE.Vector3(0, 0, 1);

    // State for smooth hand animations
    let stalkAngle = 0;
    let prevSigDir = 0;
    let signalFlickTimer = 0;
    let signalFlickDir = 0;
    let hbReachBlend = 0;
    let isPov = false;

    // Ergonomic hand-over-hand rim tracking helper:
    //  - For moderate turns (|steerRad| <= 1.35 rad ~77°): hand stays firmly locked on rim!
    //  - For wider turns (up to full lock ±450°): smooth staggered lift-and-regrip cycle
    //    so wrists stay natural and one hand ALWAYS grips the rim while the other transitions!
    function computeHandPoseOnRim(steerRad, isLeft) {
      const homeAngle = isLeft ? 0.06 : (Math.PI - 0.06); // slightly above horizontal (9:05 & 2:55)
      const maxArc = 1.28; // ~73° comfortable wrist travel from home before regripping
      let relAngle, lift = 0;

      if (Math.abs(steerRad) <= maxArc) {
        // Direct 1:1 locked grip with the steering wheel rim!
        relAngle = steerRad;
        lift = 0;
      } else {
        // Continuous periodic push-pull / hand-over-hand cycle (staggered half-cycle between Left & Right hands!)
        const period = 2.05; // ~117° per stroke
        const phaseOffset = isLeft ? 0.0 : period * 0.5;
        const sgn = steerRad >= 0 ? 1 : -1;
        const mag = Math.abs(steerRad) - maxArc;
        const cyc = ((mag + phaseOffset) % period) / period; // [0..1)
        if (cyc < 0.72) {
          // Active gripping & pulling stroke along rim (72% of cycle)
          const u = cyc / 0.72;
          relAngle = sgn * lerp(-0.45, maxArc, u);
          lift = 0;
        } else {
          // Quick clean release & swing back to re-grip upper rim (28% of cycle)
          const u = (cyc - 0.72) / 0.28;
          const s = smoothstep(u);
          relAngle = sgn * lerp(maxArc, -0.45, s);
          lift = Math.sin(u * Math.PI) * 0.042;
        }
      }

      // Convert wheel-plane angle to car-local position!
      // Remember: +steerRad rotates (0, +r) -> (-r, 0) [RIGHT/CW] and (+r, 0) -> (0, +r) [UP]!
      // Wait: check standard 2D rotation by +θ around +Z:
      //   x' = x*cos(θ) - y*sin(θ), y' = x*sin(θ) + y*cos(θ)
      // For base point (cos(a), sin(a)): after rotating by +relAngle around +Z, angle becomes (a + relAngle)!
      // Verify: Left hand starts at a=0 (+X, 9 o'clock). Turn RIGHT (+relAngle = +PI/2):
      //   angle = +PI/2 -> (0, +R_RIM) = 12 o'clock! YES! Left hand rises to 12 o'clock when turning RIGHT!
      // Verify: Right hand starts at a=PI (-X, 3 o'clock). Turn LEFT (relAngle = -PI/2):
      //   angle = +PI/2 -> (0, +R_RIM) = 12 o'clock! YES! Right hand rises to 12 o'clock when turning LEFT!
      const theta = homeAngle + relAngle;
      const lx = Math.cos(theta) * R_RIM;
      const ly = Math.sin(theta) * R_RIM;
      const lz = -lift; // lift slightly back toward driver (-Z) during regrip

      const pos = new THREE.Vector3(lx, ly, lz).applyQuaternion(wheelQuat).add(wheelCenter);
      _qSpin.setFromAxisAngle(_zAxis, relAngle);
      const quat = wheelQuat.clone().multiply(_qSpin);
      return { pos, quat };
    }

    function alignForearm(forearmGrp, elbowPos, handPos, handQuat, side) {
      // Pure car-local space IK (immune to world position/yaw!): orient forearm +Z from elbow to wrist!
      _vA.set(side * 0.012, -0.016, -0.056).applyQuaternion(handQuat).add(handPos);
      _vDir.subVectors(_vA, elbowPos);
      const dist = Math.max(0.08, _vDir.length());
      _vDir.divideScalar(dist);
      forearmGrp.position.copy(elbowPos);
      forearmGrp.quaternion.setFromUnitVectors(_zAxis, _vDir);
      forearmGrp.scale.set(1, 1, dist);
    }

    return {
      isHero: true,
      handsRoot,
      gaugeCluster,
      signalStalkPivot,
      setPovMode(povOn) {
        isPov = !!povOn;
        // Keep articulated hands visible in BOTH Driver POV and exterior views (so driver always grips & turns wheel!)
        handsRoot.visible = true;
        // POV interior trim fixes prevent any exterior overlap while sealing cockpit completely
        povTrimGroup.visible = isPov;
        // Hide large exterior additive turn-signal glow sprites inside Driver POV so they never bloom behind the mirror or dash!
        if (isPov) {
          for (let i = 0; i < leftFlares.length; i++) leftFlares[i].visible = false;
          for (let i = 0; i < rightFlares.length; i++) rightFlares[i].visible = false;
        }
      },
      update(state, dt) {
        const dSec = Math.min(dt || 0.016, 0.05);
        // steerRad: NEGATIVE = LEFT, POSITIVE = RIGHT (matching 3D steering wheel rotation.z = +steerRad!)
        const steerRad = state.steerRad || 0;
        const sigDir = state.sigDir || 0; // -1 = LEFT (stalk UP), +1 = RIGHT (stalk DOWN), 0 = OFF
        const sigL = !!state.sigLeftLit;
        const sigR = !!state.sigRightLit;
        const brk = !!state.braking;
        const hb = !!state.handbrake;
        const spdKmh = state.speedKmh || 0;

        // 1. Trigger crisp right-hand finger flick whenever signal direction changes!
        if (sigDir !== prevSigDir) {
          if (sigDir !== 0) {
            signalFlickTimer = 0.42;
            signalFlickDir = sigDir;
          }
          prevSigDir = sigDir;
        }
        if (signalFlickTimer > 0) signalFlickTimer = Math.max(0, signalFlickTimer - dSec);

        // 2. Animate visible RHD Signal Stalk (UP = -0.36 rad for Left, DOWN = +0.36 rad for Right!)
        const targetStalk = sigDir < 0 ? -0.36 : (sigDir > 0 ? 0.36 : 0);
        stalkAngle += (targetStalk - stalkAngle) * Math.min(1, dSec * 18);
        signalStalkPivot.rotation.z = stalkAngle;

        const anySigLit = sigL || sigR;
        stalkTipMat.emissiveIntensity = anySigLit ? 1.4 : (sigDir !== 0 ? 0.35 : 0.0);
        stalkBandMat.color.setHex(anySigLit ? 0xfbbf24 : (sigDir !== 0 ? 0xd97706 : 0x64748b));

        // 3. Animate Articulated 3D Hands & Forearms on the Steering Wheel!
        const lPose = computeHandPoseOnRim(steerRad, true);
        const rPose = computeHandPoseOnRim(steerRad, false);

        // Left hand reaches down slightly toward handbrake when handbrake is pulled & car is slow
        const wantHbReach = hb && spdKmh < 4 ? 1 : 0;
        hbReachBlend += (wantHbReach - hbReachBlend) * Math.min(1, dSec * 7);
        if (hbReachBlend > 0.01) {
          lPose.pos.lerp(handbrakeGripPos, hbReachBlend * 0.85);
        }

        // Right hand fingers extend toward signal stalk when flicking Left/Right signal!
        const flickAmt = signalFlickTimer > 0 ? Math.sin((signalFlickTimer / 0.42) * Math.PI) : 0;
        const activeSignalRest = (sigDir !== 0 && Math.abs(steerRad) < 0.7) ? 0.30 : 0;
        const effFlick = Math.max(flickAmt, activeSignalRest);
        rightHand.flickFingers.position.set(
          -0.022 * effFlick,
          (sigDir < 0 ? 0.022 : (sigDir > 0 ? -0.022 : 0)) * effFlick,
          0.020 * effFlick
        );
        rightHand.flickFingers.rotation.z = (sigDir < 0 ? -0.35 : (sigDir > 0 ? 0.35 : 0)) * effFlick;
        rightHand.flickFingers.rotation.y = -0.25 * effFlick;

        leftHand.root.position.copy(lPose.pos);
        leftHand.root.quaternion.copy(lPose.quat);
        rightHand.root.position.copy(rPose.pos);
        rightHand.root.quaternion.copy(rPose.quat);

        alignForearm(leftHand.forearmGroup, leftElbow, lPose.pos, lPose.quat, +1);
        alignForearm(rightHand.forearmGroup, rightElbow, rPose.pos, rPose.quat, -1);

        // 4. Update Live 3D Speedometer, Tachometer, Gear/Limit MID & Flashing Green Signal Arrows!
        gaugeCluster.draw({
          speedKmh: spdKmh,
          rpm: state.rpm != null ? state.rpm : (840 + spdKmh * 34),
          gear: state.gear || 'D',
          speedLimit: state.speedLimit || 50,
          sigLeftLit: sigL,
          sigRightLit: sigR,
          handbrake: hb,
          steerDeg: (steerRad * 180) / Math.PI,
          headCue: state.headCue || ''
        });
        infotainment.draw({
          gear: state.gear || 'D',
          sigDir,
          speedKmh: spdKmh
        });

        // 5. Update High-Contrast Exterior Turn Signals, Glow Flares & Ruby-Red Taillights!
        for (let i = 0; i < turnLeftMats.length; i++) {
          turnLeftMats[i].color.setHex(sigL ? 0xffb300 : 0x6b3a08);
          turnLeftMats[i].emissiveIntensity = sigL ? 3.2 : 0.0;
        }
        for (let i = 0; i < turnRightMats.length; i++) {
          turnRightMats[i].color.setHex(sigR ? 0xffb300 : 0x6b3a08);
          turnRightMats[i].emissiveIntensity = sigR ? 3.2 : 0.0;
        }
        for (let i = 0; i < leftFlares.length; i++) leftFlares[i].visible = sigL && !isPov;
        for (let i = 0; i < rightFlares.length; i++) rightFlares[i].visible = sigR && !isPov;
        for (let i = 0; i < taillightMats.length; i++) {
          taillightMats[i].color.setHex(brk ? 0xdc2626 : 0x7f1116);
          taillightMats[i].emissiveIntensity = brk ? 2.2 : 0.14;
        }
      }
    };
  }

  return { enhanceJazzModel };
})();
