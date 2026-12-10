// stage3-diagrams.js — High-craft interactive 2D SVG tactical diagrams & clickable BBDC Circuit Map
window.STAGE3_DIAGRAMS = (function () {
  const C = {
    asphalt: '#3c434f',
    asphaltDark: '#2c323d',
    grass: '#d8e6c8',
    grassBorder: '#9cb882',
    yellow: '#f5b800',
    yellowFill: 'rgba(245, 184, 0, 0.25)',
    crimson: '#dc2626',
    crimsonSoft: 'rgba(220, 38, 38, 0.16)',
    emerald: '#0f766e',
    emeraldSoft: 'rgba(15, 118, 110, 0.18)',
    blue: '#1d4ed8',
    ink: '#181c24',
    muted: '#525866',
    gold: '#d97706',
    white: '#ffffff',
    carHero: '#e2e8f0',
    carHeroStroke: '#1e293b',
    carNpc: '#3b82f6'
  };

  function carSVG(x, y, rot, fill, label, sig) {
    // Simple crisp top-down Honda Jazz GK3 icon (facing UP at rot=0)
    const f = fill || '#e2e8f0';
    let blink = '';
    if (sig === 'L') blink = '<circle cx="-7" cy="-13" r="2.6" fill="#f59e0b"/><circle cx="-7" cy="13" r="2.6" fill="#f59e0b"/>';
    if (sig === 'R') blink = '<circle cx="7" cy="-13" r="2.6" fill="#f59e0b"/><circle cx="7" cy="13" r="2.6" fill="#f59e0b"/>';
    return `<g transform="translate(${x},${y}) rotate(${rot})">
      <rect x="-8" y="-15" width="16" height="30" rx="4.5" fill="${f}" stroke="#0f172a" stroke-width="1.3"/>
      <rect x="-6" y="-8" width="12" height="6.5" rx="1.5" fill="#1e293b" opacity="0.78"/>
      <rect x="-5.5" y="5" width="11" height="5" rx="1.2" fill="#1e293b" opacity="0.68"/>
      <circle cx="3" cy="-2" r="2.1" fill="#f59e0b" opacity="0.9"/>
      ${blink}
      ${label ? `<text x="0" y="2.2" text-anchor="middle" font-size="6.5" font-weight="700" fill="#0f172a" transform="rotate(${-rot})">${label}</text>` : ''}
    </g>`;
  }

  function yellowBoxSVG(x, y, w, h, strokeW) {
    const sw = strokeW || 1.6;
    return `<g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.yellowFill}" stroke="${C.yellow}" stroke-width="${sw}"/>
      <line x1="${x}" y1="${y}" x2="${x + w}" y2="${y + h}" stroke="${C.yellow}" stroke-width="${sw * 0.85}"/>
      <line x1="${x + w}" y1="${y}" x2="${x}" y2="${y + h}" stroke="${C.yellow}" stroke-width="${sw * 0.85}"/>
    </g>`;
  }

  function signBadge(x, y, num) {
    return `<g transform="translate(${x},${y})">
      <circle r="7.5" fill="#1d4ed8" stroke="#fff" stroke-width="1.4"/>
      <text y="2.8" text-anchor="middle" font-size="8" font-weight="700" fill="#fff" font-family="ui-monospace,monospace">${num}</text>
    </g>`;
  }

  // Interactive clickable full BBDC Circuit Map synced to strict CAD BBDC_CIRCUIT.SPEC (164 × 216 m)
  function renderCircuitMapSVG(activeSpotId) {
    const spots = window.BBDC_STAGE3.stage31Spots;
    // Map strict CAD meters X:[6..164], Z:[22..212] into SVG viewBox 0..520 x 0..610
    const sx = (x) => ((x - 4) * 3.12).toFixed(1);
    const sz = (z) => ((z - 22) * 3.00).toFixed(1);
    const sw = (w) => (w * 3.12).toFixed(1);
    const sh = (h) => (h * 3.00).toFixed(1);

    const blocks = [
      // S-Course North (2/3/38): X=26..43, Z=48..86
      { x: 26, z: 48, w: 17, h: 38, lbl: 'S-Course #2\n2 / 3 / 38', fill: '#a9c88a' },
      // Fig 8 (1): X=50..68, Z=48..86
      { x: 50, z: 48, w: 18, h: 38, lbl: 'Moto Fig-8\nStn 1', fill: '#bcd4a4' },
      // Moto obstacles: X=84..123, Z=48..85
      { x: 85, z: 48, w: 38, h: 36, lbl: 'Moto Obstacles\n21 / 22 / 40', fill: '#c8d6b8' },
      // S-Course South (4/5/52): X=26..43, Z=102.6..140.6
      { x: 26, z: 102.6, w: 17, h: 38, lbl: 'S-Course #4\n4 / 5 / 52', fill: '#a9c88a' },
      // Vertical Parking Center (30/31/34/37): X=50..68, Z=102.6..140.6
      { x: 50, z: 102.6, w: 18, h: 38, lbl: 'Vertical\n34·31·30', fill: '#a9c88a' },
      // Dir Change (23/24/25/45/46): X=82..100, Z=102.6..139.6
      { x: 82, z: 102.6, w: 18, h: 37, lbl: 'Dir. Change\n23·24·25·45·46', fill: '#a9c88a' },
      // Parallel Parking (16-19/41-44): X=107..125, Z=102.6..139.6
      { x: 107, z: 102.6, w: 18, h: 37, lbl: 'Parallel\n19·18·17·16', fill: '#a9c88a' },
      // Ramp (6/7): X=26..68, Z=147.9..156.1
      { x: 26, z: 147.9, w: 42, h: 8.2, lbl: 'Brake on Ramp 6/29 · 7/28', fill: '#0891b2', textFill: '#fff' },
      // Slope (8/51): X=26..68, Z=156.4..164.6
      { x: 26, z: 156.4, w: 42, h: 8.2, lbl: 'Circuit Slope 8 ⇄ 51 (1.5 m)', fill: '#64748b', textFill: '#fff' },
      // Dir. Change South (9-12/27 — Handbook p. 146–149 & p. 208): X=26..68, Z=172.8..190.8
      { x: 26, z: 172.8, w: 42, h: 18, lbl: 'Dir. Change 9·10·11·12', fill: '#a9c88a' },
      // Crank North (15/26/47/48): X=82..125, Z=146.6..165.6
      { x: 82, z: 146.6, w: 43, h: 19, lbl: 'Crank North 26·47·48·15', fill: '#a9c88a' },
      // Crank South (13/14/49): X=82..125, Z=172.6..191.6
      { x: 82, z: 172.6, w: 43, h: 19, lbl: 'Crank South 13·49·14', fill: '#a9c88a' }
    ];

    let out = `<svg viewBox="0 0 520 610" xmlns="http://www.w3.org/2000/svg" style="background:#edf2e6;border-radius:6px;">`;
    // Strict 4-lane outer ring asphalt base (X=12..139, Z=34..205.6)
    out += `<rect x="${sx(12)}" y="${sz(34)}" width="${sw(127)}" height="${sh(171.6)}" rx="18" fill="${C.asphalt}" stroke="#1e242d" stroke-width="2"/>`;
    // NE Exit corridor
    out += `<polygon points="${sx(110)},${sz(34)} ${sx(130)},${sz(24)} ${sx(144)},${sz(38)} ${sx(139)},${sz(68)}" fill="${C.asphalt}"/>`;
    // Main Office (X=145..162, Z=92..180)
    out += `<rect x="${sx(145)}" y="${sz(92)}" width="${sw(17)}" height="${sh(88)}" rx="4" fill="#cbd5e1" stroke="#64748b"/>`;
    out += `<text x="${sx(153.5)}" y="${sz(136)}" text-anchor="middle" font-size="10" font-weight="700" fill="#334155" transform="rotate(-90 ${sx(153.5)} ${sz(136)})">BBDC MAIN OFFICE</text>`;

    // Station blocks
    blocks.forEach((b) => {
      const bx = sx(b.x), bz = sz(b.z), bw = sw(b.w), bh = sh(b.h);
      out += `<rect x="${bx}" y="${bz}" width="${bw}" height="${bh}" rx="3" fill="${b.fill}" stroke="#1e242d" stroke-width="1.2"/>`;
      const lines = b.lbl.split('\n');
      const cx = (parseFloat(bx) + parseFloat(bw) / 2).toFixed(1);
      const cy = (parseFloat(bz) + parseFloat(bh) / 2 - (lines.length - 1) * 5).toFixed(1);
      lines.forEach((ln, i) => {
        out += `<text x="${cx}" y="${(parseFloat(cy) + i * 11).toFixed(1)}" text-anchor="middle" font-size="8.2" font-weight="700" fill="${b.textFill || '#1e3a1e'}">${ln}</text>`;
      });
    });

    // Raised E-W Median islands (Z=94.0..95.6) + NE Slip Island
    out += `<rect x="${sx(26)}" y="${sz(94.0)}" width="${sw(42)}" height="${sh(1.6)}" rx="1.5" fill="#8fb36b" stroke="#1e242d" stroke-width="0.9"/>`;
    out += `<rect x="${sx(82)}" y="${sz(94.0)}" width="${sw(43)}" height="${sh(1.6)}" rx="1.5" fill="#8fb36b" stroke="#1e242d" stroke-width="0.9"/>`;
    out += `<polygon points="${sx(82)},${sz(79)} ${sx(89.8)},${sz(86.4)} ${sx(82)},${sz(86.4)}" fill="#8fb36b" stroke="#1e242d" stroke-width="1"/>`;

    // Solid center dividers (West X=19, Central X=75, East X=132, North Z=41, South Z=198.6)
    out += `<line x1="${sx(19)}" y1="${sz(48)}" x2="${sx(19)}" y2="${sz(191.6)}" stroke="#fff" stroke-width="1.2" opacity="0.85"/>`;
    out += `<line x1="${sx(75)}" y1="${sz(48)}" x2="${sx(75)}" y2="${sz(191.6)}" stroke="#fff" stroke-width="1.2" opacity="0.85"/>`;
    out += `<line x1="${sx(132)}" y1="${sz(60)}" x2="${sx(132)}" y2="${sz(191.6)}" stroke="#fff" stroke-width="1.2" opacity="0.85"/>`;
    out += `<line x1="${sx(26)}" y1="${sz(41)}" x2="${sx(118)}" y2="${sz(41)}" stroke="#fff" stroke-width="1.2" opacity="0.85"/>`;
    out += `<line x1="${sx(26)}" y1="${sz(198.6)}" x2="${sx(125)}" y2="${sz(198.6)}" stroke="#fff" stroke-width="1.2" opacity="0.85"/>`;

    // ALL THREE OFFICIAL YELLOW BOXES (exact strict CAD SPEC!)
    out += yellowBoxSVG(parseFloat(sx(68.0)), parseFloat(sz(87.0)), 14.0 * 3.12, 15.6 * 3.00, 2.2); // Large Central
    out += yellowBoxSVG(parseFloat(sx(68.0)), parseFloat(sz(110.6)), 3.5 * 3.12, 7.0 * 3.00, 1.9); // Small #1 (Stn 31/35!)
    out += yellowBoxSVG(parseFloat(sx(22.5)), parseFloat(sz(131.5)), 3.5 * 3.12, 5.5 * 3.00, 1.9); // Small #2 (Stn 4/5!)

    // BOTH 2.35 m L-SHAPED BLIND WALLS (Stn 46 & Stn 16 — Handbook p. 128, p. 131 & p. 208!)
    out += `<rect x="${sx(92.5)}" y="${sz(138.9)}" width="${sw(7.2)}" height="${sh(0.75)}" fill="#dc2626" stroke="#fff" stroke-width="0.6"/>`;
    out += `<rect x="${sx(99.0)}" y="${sz(136.7)}" width="${sw(0.75)}" height="${sh(2.9)}" fill="#dc2626" stroke="#fff" stroke-width="0.6"/>`;
    out += `<rect x="${sx(107.3)}" y="${sz(138.9)}" width="${sw(6.2)}" height="${sh(0.75)}" fill="#dc2626" stroke="#fff" stroke-width="0.6"/>`;
    out += `<rect x="${sx(107.3)}" y="${sz(136.7)}" width="${sw(0.75)}" height="${sh(2.9)}" fill="#dc2626" stroke="#fff" stroke-width="0.6"/>`;

    // Zebra Crossing (strictly inside East Spine X=125.6..138.4, Z=72.0..76.0) & Road Humps (Z=138.2..141.4)
    for (let i = 0; i < 6; i++) {
      out += `<rect x="${(parseFloat(sx(125.8)) + i * 6.5).toFixed(1)}" y="${sz(72.0)}" width="4.0" height="11" fill="#fff" opacity="0.92"/>`;
    }
    out += `<rect x="${sx(125.5)}" y="${sz(138.4)}" width="${sw(13.0)}" height="7" fill="#f5b800" stroke="#111" stroke-dasharray="3,2"/>`;

    // LHT Traffic Direction Arrows (strict Singapore Left-Hand Traffic!)
    out += `<g fill="#cbd5e1" font-size="8.5" font-weight="700" text-anchor="middle">
      <text x="${sx(15.5)}" y="${sz(118)}">↑</text>
      <text x="${sx(22.5)}" y="${sz(118)}">↓</text>
      <text x="${sx(71.5)}" y="${sz(128)}">↑</text>
      <text x="${sx(78.5)}" y="${sz(128)}">↓</text>
      <text x="${sx(48)}" y="${sz(91.5)}">→</text>
      <text x="${sx(48)}" y="${sz(100.5)}">←</text>
      <text x="${sx(104)}" y="${sz(91.5)}">→</text>
      <text x="${sx(104)}" y="${sz(100.5)}">←</text>
      <text x="${sx(128.5)}" y="${sz(122)}">↑</text>
      <text x="${sx(135.5)}" y="${sz(122)}">↓</text>
    </g>`;

    // Clickable Stage 3.1 spot pins (one per entry in stage31Spots)
    spots.forEach((sp, i) => {
      const px = parseFloat(sx(sp.coord.legacyX !== undefined ? sp.coord.legacyX : sp.coord.x));
      const py = parseFloat(sz(sp.coord.legacyZ !== undefined ? sp.coord.legacyZ : sp.coord.z));
      const isActive = sp.id === activeSpotId;
      const col = sp.priority ? '#dc2626' : '#d97706';
      out += `<g class="map-pin" data-spot-id="${sp.id}" transform="translate(${px.toFixed(1)},${py.toFixed(1)})">
        ${isActive ? `<circle r="15" fill="none" stroke="#f59e0b" stroke-width="2.5" opacity="0.9"/>` : ''}
        <circle r="${isActive ? 10.5 : 9}" fill="${isActive ? '#0f172a' : col}" stroke="#ffffff" stroke-width="1.8"/>
        <text y="3.2" text-anchor="middle" font-size="8.5" font-weight="800" fill="#ffffff" font-family="ui-monospace,monospace">${i + 1}</text>
        <title>${sp.code}: ${sp.title}</title>
      </g>`;
    });

    // Legend bar
    out += `<g transform="translate(12, 578)" font-size="9.5" fill="#334155">
      <circle cx="8" cy="8" r="5.5" fill="#dc2626"/><text x="18" y="11.5" font-weight="700">High-Fail Stage 3.1 Spot (IF/Extreme)</text>
      <circle cx="196" cy="8" r="5.5" fill="#d97706"/><text x="206" y="11.5" font-weight="700">Hazard Spot</text>
      <rect x="292" y="3" width="10" height="10" fill="${C.yellowFill}" stroke="${C.yellow}" stroke-width="1.4"/><text x="307" y="11.5" font-weight="700">Yellow Box</text>
      <rect x="385" y="3" width="10" height="10" fill="#dc2626"/><text x="400" y="11.5" font-weight="700">Blind Wall (46/16)</text>
    </g>`;

    out += `</svg>`;
    return out;
  }

  // Bespoke 2D tactical diagrams keyed by diagram ID
  const DIAGRAMS = {
    'small-yellow-box': {
      caption: '<strong>Small Yellow Box Before Central Turning Junction (Handbook p. 128 &amp; p. 131).</strong> When even 1 car is queued at the main traffic light stop line, STOP completely BEFORE the small yellow box so vehicles exiting Station 31/35 can turn out unobstructed.',
      svg: `<svg viewBox="0 0 640 270" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <!-- Road layout -->
        <rect x="210" y="10" width="210" height="250" fill="${C.asphalt}"/>
        <rect x="40" y="10" width="170" height="75" fill="${C.asphalt}"/>
        <rect x="420" y="10" width="180" height="75" fill="${C.asphalt}"/>
        <!-- Station 31 side road -->
        <rect x="40" y="140" width="170" height="44" fill="${C.asphalt}"/>
        <!-- Grass corners -->
        <rect x="40" y="85" width="170" height="55" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <rect x="40" y="184" width="170" height="76" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <rect x="420" y="85" width="180" height="175" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <!-- Center & Lane dividers -->
        <line x1="315" y1="85" x2="315" y2="260" stroke="#fff" stroke-dasharray="7,6" stroke-width="2"/>
        <line x1="262" y1="85" x2="262" y2="260" stroke="#fff" stroke-dasharray="6,6" stroke-width="1.3" opacity="0.8"/>
        <!-- Main stop line -->
        <line x1="210" y1="88" x2="315" y2="88" stroke="#fff" stroke-width="4"/>
        <!-- Large central yellow box -->
        ${yellowBoxSVG(212, 12, 206, 72, 2.2)}
        <!-- SMALL YELLOW BOX BEFORE JUNCTION -->
        ${yellowBoxSVG(212, 140, 50, 44, 2.2)}
        <!-- Traffic light RED -->
        <rect x="194" y="64" width="13" height="28" rx="3" fill="#111"/>
        <circle cx="200.5" cy="71" r="3.5" fill="#ef4444"/>
        <circle cx="200.5" cy="78" r="3.2" fill="#475569"/>
        <circle cx="200.5" cy="85" r="3.2" fill="#475569"/>
        <!-- Station 31 badge -->
        ${signBadge(194, 198, '31')}
        <!-- Queued white car at main stop line -->
        ${carSVG(236, 112, 0, '#f8fafc', 'Q')}
        <!-- Blue car exiting Station 31 (turning LEFT northbound!) -->
        ${carSVG(168, 162, 90, '#60a5fa', '31', 'L')}
        <path d="M 186 162 Q 245 162 288 128" fill="none" stroke="#60a5fa" stroke-width="2.2" stroke-dasharray="5,3" marker-end="url(#arrB)"/>
        <!-- CORRECT Hero car stopped BEFORE small yellow box -->
        ${carSVG(236, 212, 0, '#fef08a', 'YOU')}
        <line x1="208" y1="188" x2="264" y2="188" stroke="#10b981" stroke-width="3"/>
        <!-- Callouts -->
        <rect x="435" y="18" width="155" height="46" rx="5" fill="#fff" stroke="#f2cf84"/>
        <text x="444" y="34" font-size="10.5" font-weight="700" fill="#92400e">LARGE YELLOW BOX</text>
        <text x="444" y="48" font-size="9.5" fill="#525866">Only enter if exit clear</text>
        <text x="444" y="59" font-size="9.5" fill="#525866">(or turning right on green)</text>

        <rect x="435" y="102" width="155" height="62" rx="5" fill="#fef0f2" stroke="#f7b8c0"/>
        <text x="444" y="118" font-size="10.5" font-weight="800" fill="#c81e32">SMALL YELLOW BOX TRAP!</text>
        <text x="444" y="132" font-size="9.5" fill="#181c24">Only ~7 m behind stop line!</text>
        <text x="444" y="144" font-size="9.5" fill="#181c24">1 queued car = NO ROOM.</text>
        <text x="444" y="156" font-size="9.5" font-weight="700" fill="#c81e32">Stopping inside = IF (#44)!</text>
        <line x1="435" y1="145" x2="264" y2="160" stroke="#c81e32" stroke-width="1.5" stroke-dasharray="4,2"/>

        <rect x="435" y="182" width="155" height="58" rx="5" fill="#ecfdf8" stroke="#99e2d8"/>
        <text x="444" y="198" font-size="10.5" font-weight="800" fill="#0f766e">✓ STOP HERE (BEFORE Z=117.6)</text>
        <text x="444" y="212" font-size="9.5" fill="#181c24">Wait behind yellow edge until</text>
        <text x="444" y="224" font-size="9.5" fill="#181c24">space PAST box is fully clear.</text>
        <text x="444" y="235" font-size="9.5" fill="#0f766e" font-weight="600">Blue Stn 31 car exits safely!</text>
        <line x1="435" y1="205" x2="250" y2="210" stroke="#0f766e" stroke-width="1.5"/>
        <defs><marker id="arrB" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#60a5fa"/></marker></defs>
      </svg>`
    },
    'pre-post-turn-lane-switch': {
      caption: '<strong>Pre-Junction Sudden Lane Switch + Right Turn (Handbook p. 128 &amp; p. 131).</strong> Slow down to buy time, complete full M-S-M-BS into the right lane BEFORE the stop line, wait with wheels DEAD STRAIGHT inside the large yellow box, and clear promptly if light turns amber!',
      svg: `<svg viewBox="0 0 640 250" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <rect x="210" y="10" width="190" height="230" fill="${C.asphalt}"/>
        <rect x="40" y="35" width="560" height="80" fill="${C.asphalt}"/>
        ${yellowBoxSVG(212, 37, 186, 76, 2)}
        ${yellowBoxSVG(212, 162, 46, 36, 1.8)}
        <line x1="305" y1="115" x2="305" y2="240" stroke="#fff" stroke-dasharray="7,5" stroke-width="2"/>
        <line x1="258" y1="115" x2="258" y2="240" stroke="#fff" stroke-dasharray="5,5" stroke-width="1.2" opacity="0.8"/>
        <line x1="210" y1="116" x2="305" y2="116" stroke="#fff" stroke-width="3.5"/>
        <!-- Path -->
        <path d="M 235 225 L 235 168 C 235 148 282 146 282 126 L 282 78 Q 282 55 320 55 L 540 55" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="6,4"/>
        ${carSVG(235, 214, 0, '#e2e8f0', '1', 'R')}
        ${carSVG(282, 134, 0, '#fef08a', '2', 'R')}
        ${carSVG(282, 82, 0, '#fef08a', '3', 'R')}
        ${carSVG(350, 32, 180, '#fb923c', 'ON')}
        <text x="20" y="150" font-size="10.5" font-weight="700" fill="#14223b">1. Slow to ~12 km/h</text>
        <text x="20" y="164" font-size="9.5" fill="#525866">Center Mirror → Signal R</text>
        <text x="20" y="177" font-size="9.5" fill="#525866">R Mirror → R Blind Spot (~1s)</text>
        <text x="20" y="192" font-size="9.5" font-weight="700" fill="#c81e32">Skipping checks = IF (#38)!</text>
        <text x="420" y="145" font-size="10.5" font-weight="700" fill="#14223b">2. Form up in Right Lane</text>
        <text x="420" y="159" font-size="9.5" fill="#525866">Enter box on GREEN, wheels</text>
        <text x="420" y="172" font-size="9.5" font-weight="700" fill="#0f766e">DEAD STRAIGHT (yield oncoming).</text>
        <text x="420" y="192" font-size="10.5" font-weight="700" fill="#c81e32">3. Light turns AMBER?</text>
        <text x="420" y="206" font-size="9.5" fill="#525866">Confirm oncoming stops, then</text>
        <text x="420" y="219" font-size="9.5" font-weight="700" fill="#c81e32">CLEAR BOX (no IF #54)!</text>
      </svg>`
    },
    'short-lane-change-west': {
      caption: '<strong>Short Lane Switch Before Turn — West 4-Lane Rd to Stn 3/38 (Handbook p. 130).</strong> Reduce speed to expand your decision window, complete M-S-M-BS from outer NB Lane 1 to inner NB Lane 2, straighten briefly, yield to oncoming southbound traffic (Lanes 3–4), then sweep cleanly north of the median!',
      svg: `<svg viewBox="0 0 640 250" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <rect x="40" y="10" width="192" height="230" fill="${C.asphalt}"/>
        <rect x="232" y="45" width="368" height="105" fill="${C.asphalt}"/>
        <rect x="232" y="10" width="368" height="35" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <rect x="232" y="150" width="368" height="90" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <rect x="244" y="96" width="335" height="12" rx="4" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <!-- 4 West Lanes (2 NB | solid white centre divider | 2 SB) -->
        <line x1="88" y1="10" x2="88" y2="240" stroke="#fff" stroke-dasharray="7,5" stroke-width="1.3" opacity="0.85"/>
        <line x1="136" y1="10" x2="136" y2="240" stroke="#fff" stroke-width="2.2"/>
        <line x1="184" y1="10" x2="184" y2="240" stroke="#fff" stroke-dasharray="7,5" stroke-width="1.3" opacity="0.85"/>
        ${signBadge(256, 36, '3')}
        ${signBadge(340, 36, '38')}
        <!-- Trajectory (Lane 1 X=64 -> Lane 2 X=112 -> Eastbound north of median) -->
        <path d="M 64 226 C 64 184 112 178 112 138 L 112 102 Q 112 70 180 70 L 420 70" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="6,4"/>
        ${carSVG(64, 212, 0, '#e2e8f0', '1', 'R')}
        ${carSVG(112, 134, 0, '#fef08a', '2', 'R')}
        ${carSVG(276, 70, 90, '#fef08a', '3')}
        ${carSVG(160, 42, 180, '#38bdf8', 'SB')}
        <rect x="255" y="160" width="328" height="72" rx="5" fill="#fff" stroke="#ddd7cb"/>
        <text x="266" y="177" font-size="10.5" font-weight="700" fill="#14223b">COMPRESSED SHORT LANE SWITCH SEQUENCE (p.130)</text>
        <text x="266" y="192" font-size="9.5" fill="#181c24">① Slow to ~12 km/h in Lane 1 · Center Mirror → Signal R → R Mirror → R Blind Spot</text>
        <text x="266" y="206" font-size="9.5" fill="#181c24">② Straighten in NB Lane 2 · Yield to oncoming Southbound car (SB)</text>
        <text x="266" y="220" font-size="9.5" fill="#0f766e" font-weight="700">③ Re-check R Blind Spot → Turn cleanly NORTH of median toward Stn 3/38!</text>
      </svg>`
    },
    'right-before-sign-45': {
      caption: '<strong>Post-Turn Short Lane Switch: Left AFTER Sign 41 → Right BEFORE Sign 45 (Handbook p. 129–130).</strong> Never turn right from the left lane (Big Red X = IF #53)! Switch right cleanly immediately after straightening from Sign 41, then land in the proper Westbound (South) left lane!',
      svg: `<svg viewBox="0 0 640 255" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <!-- Horizontal top road (past 41) -->
        <rect x="200" y="14" width="400" height="58" fill="${C.asphalt}"/>
        <!-- Vertical 2-lane southbound corridor (41 -> 45) -->
        <rect x="265" y="14" width="106" height="228" fill="${C.asphalt}"/>
        <!-- Horizontal 2-way corridor into 45/46 -->
        <rect x="40" y="156" width="230" height="60" fill="${C.asphalt}"/>
        <rect x="40" y="72" width="225" height="84" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <rect x="371" y="72" width="229" height="170" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <line x1="318" y1="72" x2="318" y2="242" stroke="#fff" stroke-dasharray="6,5" stroke-width="1.6"/>
        <line x1="40" y1="186" x2="265" y2="186" stroke="#fff" stroke-dasharray="6,5" stroke-width="1.4" opacity="0.85"/>
        ${signBadge(388, 86, '41')}
        ${signBadge(250, 228, '45')}
        <!-- WRONG RED PATH (turning right from left lane!) -->
        <path d="M 345 100 L 345 200 L 220 200" fill="none" stroke="#dc2626" stroke-width="2.6" stroke-dasharray="5,3"/>
        <text x="348" y="204" font-size="16" font-weight="900" fill="#dc2626">✕</text>
        <!-- RIGHT GREEN PATH (after 41 -> switch to right lane -> right BEFORE 45 into SOUTH Westbound LHT half!) -->
        <path d="M 505 44 L 372 44 Q 344 44 344 82 C 344 120 292 115 292 146 Q 292 200 245 200 L 90 200" fill="none" stroke="#10b981" stroke-width="3.2"/>
        ${carSVG(465, 44, -90, '#e2e8f0', '1', 'L')}
        ${carSVG(344, 96, 180, '#fef08a', '2', 'R')}
        ${carSVG(292, 146, 180, '#fef08a', '3', 'R')}
        ${carSVG(165, 200, -90, '#a7f3d0', '4')}
        <rect x="392" y="106" width="194" height="122" rx="5" fill="#fff" stroke="#ddd7cb"/>
        <text x="402" y="123" font-size="10.5" font-weight="800" fill="#14223b">TWO GOLDEN RULES (p.129–130)</text>
        <text x="402" y="140" font-size="9.5" fill="#0f766e" font-weight="700">1. LEFT TURN = AFTER SIGN 41</text>
        <text x="402" y="153" font-size="9.5" fill="#525866">Straighten first, then immediately</text>
        <text x="402" y="165" font-size="9.5" fill="#525866">M→S(R)→M→BS into right lane!</text>
        <text x="402" y="184" font-size="9.5" fill="#0f766e" font-weight="700">2. RIGHT TURN = BEFORE SIGN 45</text>
        <text x="402" y="198" font-size="9.5" fill="#c81e32" font-weight="700">✕ NEVER turn right from left lane</text>
        <text x="402" y="211" font-size="9.5" fill="#c81e32">(IF #53 Fail to form up correctly!)</text>
      </svg>`
    },
    'dual-left-outer-to-outer': {
      caption: '<strong>Dual Left-Turn Lanes (Handbook p. 129 Bottom-Right).</strong> Outer lane MUST land in Outer lane (4 DP #51c if you drift inner; 6 DP #31 if you switch mid-bend). Straighten FIRST, then run full M-S-M-BS to move left!',
      svg: `<svg viewBox="0 0 640 240" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <rect x="40" y="110" width="380" height="110" fill="${C.asphalt}"/>
        <rect x="290" y="10" width="130" height="210" fill="${C.asphalt}"/>
        <line x1="40" y1="165" x2="290" y2="165" stroke="#fff" stroke-dasharray="7,5" stroke-width="1.5"/>
        <line x1="355" y1="10" x2="355" y2="110" stroke="#fff" stroke-dasharray="7,5" stroke-width="1.5"/>
        <!-- Inner car path -->
        <path d="M 110 137 L 285 137 Q 322 137 322 96 L 322 25" fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="4,3"/>
        <!-- Outer car CORRECT path (outer -> outer -> THEN switch!) -->
        <path d="M 110 192 L 315 192 Q 388 192 388 110 L 388 70 C 388 50 322 48 322 26" fill="none" stroke="#10b981" stroke-width="3.2"/>
        <!-- Wrong cut-in path -->
        <path d="M 270 192 Q 325 180 322 105" fill="none" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="4,3"/>
        <text x="330" y="152" font-size="14" font-weight="900" fill="#dc2626">✕</text>
        ${carSVG(160, 137, 90, '#f8fafc', 'IN', 'L')}
        ${carSVG(160, 192, 90, '#fef08a', 'YOU', 'L')}
        ${carSVG(388, 92, 0, '#a7f3d0', 'OUT')}
        <rect x="440" y="26" width="184" height="175" rx="6" fill="#fff" stroke="#ddd7cb"/>
        <text x="450" y="45" font-size="10.5" font-weight="800" fill="#14223b">OUTER → OUTER RULE</text>
        <text x="450" y="63" font-size="9.5" fill="#181c24">✓ Hold your outer arc all the way</text>
        <text x="450" y="76" font-size="9.5" fill="#181c24">  into the outer destination lane.</text>
        <text x="450" y="96" font-size="9.5" fill="#c81e32" font-weight="700">✕ Cutting inside mid-turn:</text>
        <text x="450" y="109" font-size="9.5" fill="#525866">  • #51c Incorrect lane (4 DP)</text>
        <text x="450" y="122" font-size="9.5" fill="#525866">  • #31 Change lane at bend (6 DP)</text>
        <text x="450" y="135" font-size="9.5" fill="#525866">  • Collision with inner car (IF!)</text>
        <text x="450" y="156" font-size="9.5" fill="#0f766e" font-weight="700">✓ Need left lane next?</text>
        <text x="450" y="169" font-size="9.5" fill="#181c24">  Straighten FIRST → full</text>
        <text x="450" y="182" font-size="9.5" fill="#181c24">  M→S(L)→M→L Blind Spot!</text>
      </svg>`
    },
    'blind-wall-stop-line': {
      caption: '<strong>Station 46 / 16 Blind Wall Two-Stage Stop (Handbook p. 128 &amp; p. 131).</strong> Stage 1: Full 0 km/h stop BEHIND the solid stop line at Z=139.4 EVEN WITH NO STOP SIGN (IF #52!). Stage 2: Inch forward slowly past the 2.35 m L-shaped blind wall to reveal hidden Eastbound traffic.',
      svg: `<svg viewBox="0 0 640 245" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <!-- Major E-W Cross Corridor (bottom) -->
        <rect x="20" y="140" width="600" height="92" fill="${C.asphalt}"/>
        <line x1="20" y1="186" x2="620" y2="186" stroke="#fff" stroke-dasharray="7,5" stroke-width="1.6"/>
        <!-- One-way southbound corridor (Stn 41/45 -> stop line Z=139.4): left lane left only, right lane straight or right -->
        <rect x="205" y="10" width="110" height="132" fill="${C.asphalt}"/>
        <line x1="260" y1="10" x2="260" y2="136" stroke="#fff" stroke-dasharray="6,5" stroke-width="1.5"/>
        <!-- Flanking Grass Islands (25/46 West, 16 East) -->
        <rect x="20" y="10" width="185" height="130" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <rect x="315" y="10" width="305" height="130" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <!-- TWO 2.35 m L-SHAPED BLIND WALLS (Stn 46 & Stn 16!) -->
        <path d="M 105 130 L 195 130 L 195 92 L 205 92 L 205 140 L 105 140 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.5"/>
        <path d="M 315 92 L 325 92 L 325 130 L 405 130 L 405 140 L 315 140 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.5"/>
        <text x="150" y="123" text-anchor="middle" font-size="8.5" font-weight="800" fill="#991b1b">2.35m BLIND WALL 46</text>
        <text x="368" y="123" text-anchor="middle" font-size="8.5" font-weight="800" fill="#991b1b">BLIND WALL 16</text>
        <!-- Solid White Stop Line across SB mouth (NO STOP SIGN!) -->
        <line x1="205" y1="138" x2="315" y2="138" stroke="#fff" stroke-width="4.5"/>
        <!-- Red NO ENTRY disc at Stn 46 facing South -->
        <circle cx="198" cy="144" r="7" fill="#dc2626" stroke="#fff" stroke-width="1.2"/>
        <rect x="193" y="142.5" width="10" height="3" fill="#fff"/>
        ${signBadge(182, 114, '46')}
        ${signBadge(338, 114, '16')}
        <!-- Blind sight cone hidden behind Wall 46 -->
        <polygon points="232,102 195,140 20,140 20,185" fill="rgba(220,38,38,0.16)"/>
        <!-- Hidden red Eastbound car emerging behind Blind Wall 46 -->
        ${carSVG(128, 163, 90, '#ef4444', 'HID')}
        <!-- Stage 1 & Stage 2 Hero Car (Southbound Right Lane -> Right Turn into WB South Half) -->
        ${carSVG(232, 92, 180, '#fef08a', 'S1', 'R')}
        ${carSVG(232, 130, 180, '#a7f3d0', 'S2', 'R')}
        <path d="M 232 146 Q 232 208 175 208 L 50 208" fill="none" stroke="#10b981" stroke-width="2.6" stroke-dasharray="5,3"/>
        <rect x="358" y="18" width="252" height="92" rx="6" fill="#fff" stroke="#f7b8c0"/>
        <text x="368" y="36" font-size="10.2" font-weight="800" fill="#c81e32">STN 46/16 BLIND WALL PROCEDURE</text>
        <text x="368" y="53" font-size="9.2" fill="#181c24"><tspan font-weight="700">Stage 1 (S1):</tspan> Full 0 km/h stop BEHIND white</text>
        <text x="368" y="66" font-size="9.2" fill="#181c24">stop line — EVEN WITH NO STOP SIGN (IF #52)!</text>
        <text x="368" y="83" font-size="9.2" fill="#0f766e"><tspan font-weight="700">Stage 2 (S2):</tspan> Inch forward past Blind Wall 46,</text>
        <text x="368" y="96" font-size="9.2" fill="#0f766e">yield to hidden EB car (HID), turn into WB lane!</text>
      </svg>`
    },
    'central-junction-signals': {
      caption: '<strong>Official BBDC 38-Second Central Junction Traffic Light Cycle (Handbook p. 128 &amp; LTA Lagging Right-Turn Arrow).</strong> Opposing NB turns Amber→Red BEFORE SB’s protected right-turn green arrow lights up; blinking green arrow = prepare to stop (8 DP #66 if crossed!).',
      svg: `<svg viewBox="0 0 640 175" xmlns="http://www.w3.org/2000/svg" style="background:#fff;border-radius:4px;">
        <text x="16" y="22" font-size="11" font-weight="800" fill="#14223b">BBDC CENTRAL JUNCTION 38s LTA TIMING BAR (Independent NB / SB+Arrow / EW)</text>
        <!-- Proportional bars (total 38s -> 608px, 16px/s) -->
        <rect x="16" y="34" width="142" height="46" rx="4" fill="#16a34a"/>
        <text x="87" y="53" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">NB + SB GREEN</text>
        <text x="87" y="68" text-anchor="middle" font-size="9" fill="#dcfce7">9s Straight</text>

        <rect x="160" y="34" width="46" height="46" rx="4" fill="#d97706"/>
        <text x="183" y="53" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fff">NB AMB</text>
        <text x="183" y="68" text-anchor="middle" font-size="8.5" fill="#fef3c7">3s</text>

        <rect x="208" y="34" width="78" height="46" rx="4" fill="#059669"/>
        <text x="247" y="53" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">SB R-ARROW →</text>
        <text x="247" y="68" text-anchor="middle" font-size="8.5" fill="#d1fae5">5s (NB RED!)</text>

        <rect x="288" y="34" width="46" height="46" rx="4" fill="#f59e0b"/>
        <text x="311" y="53" text-anchor="middle" font-size="8.5" font-weight="800" fill="#111">FLASH</text>
        <text x="311" y="68" text-anchor="middle" font-size="8.5" fill="#451a03">3s STOP!</text>

        <rect x="336" y="34" width="46" height="46" rx="4" fill="#d97706"/>
        <text x="359" y="53" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fff">SB AMB</text>
        <text x="359" y="68" text-anchor="middle" font-size="8.5" fill="#fef3c7">3s</text>

        <rect x="384" y="34" width="30" height="46" rx="4" fill="#dc2626"/>
        <text x="399" y="55" text-anchor="middle" font-size="7.5" font-weight="800" fill="#fff">ALL</text>
        <text x="399" y="67" text-anchor="middle" font-size="7.5" fill="#fee2e2">2s</text>

        <rect x="416" y="34" width="126" height="46" rx="4" fill="#2563eb"/>
        <text x="479" y="53" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">EW GREEN</text>
        <text x="479" y="68" text-anchor="middle" font-size="9" fill="#dbeafe">8s (NB/SB Red)</text>

        <rect x="544" y="34" width="46" height="46" rx="4" fill="#d97706"/>
        <text x="567" y="53" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fff">EW AMB</text>
        <text x="567" y="68" text-anchor="middle" font-size="8.5" fill="#fef3c7">3s</text>

        <rect x="592" y="34" width="32" height="46" rx="4" fill="#dc2626"/>
        <text x="608" y="55" text-anchor="middle" font-size="7.5" font-weight="800" fill="#fff">ALL</text>
        <text x="608" y="67" text-anchor="middle" font-size="7.5" fill="#fee2e2">2s</text>

        <text x="16" y="102" font-size="9.5" font-weight="700" fill="#0f766e">• Protected Right-Turn Arrow (SB Only): Opposing NB always turns Amber → RED before SB’s green arrow lights up!</text>
        <text x="16" y="119" font-size="9.5" font-weight="700" fill="#c81e32">• Flashing Right Arrow / Amber (8 DP #66): Prepare to STOP behind line — never accelerate to beat it!</text>
        <text x="16" y="136" font-size="9.5" font-weight="700" fill="#14223b">• NB has NO Right Arrow (Discretionary): Wait in box with wheels straight; clear promptly once oncoming stops (IF #54).</text>
        <text x="16" y="153" font-size="9.5" fill="#c81e32" font-weight="700">• Cross stop line on Red Light = IMMEDIATE FAILURE (#67)!</text>
      </svg>`
    },
    'left-after-number-sign': {
      caption: '<strong>Left Turn AFTER Number Sign in Narrow 3.5 m Lanes (Handbook p. 129).</strong> Delay start slightly so rear-left clears inner kerb (no sharp turn), then turn steering FAST hand-over-hand so front-right stays out of oncoming lane (no wide turn / IF #43)!',
      svg: `<svg viewBox="0 0 640 230" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <rect x="200" y="14" width="120" height="202" fill="${C.asphalt}"/>
        <rect x="200" y="96" width="380" height="120" fill="${C.asphalt}"/>
        <rect x="320" y="14" width="260" height="82" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <line x1="260" y1="14" x2="260" y2="216" stroke="#fff" stroke-dasharray="6,5" stroke-width="1.5"/>
        <line x1="320" y1="156" x2="580" y2="156" stroke="#fff" stroke-dasharray="6,5" stroke-width="1.5"/>
        ${signBadge(334, 84, '25')}
        <!-- Ideal green arc -->
        <path d="M 290 25 L 290 88 Q 290 126 335 126 L 540 126" fill="none" stroke="#10b981" stroke-width="3.2"/>
        <!-- Wide red error -->
        <path d="M 290 88 Q 290 175 370 180" fill="none" stroke="#dc2626" stroke-width="2" stroke-dasharray="4,3"/>
        ${carSVG(290, 48, 180, '#fef08a', '1', 'L')}
        ${carSVG(320, 120, 128, '#a7f3d0', '2', 'L')}
        ${carSVG(390, 184, -90, '#22c55e', 'OPP')}
        <rect x="364" y="22" width="206" height="64" rx="5" fill="#fff" stroke="#ddd7cb"/>
        <text x="374" y="38" font-size="10" font-weight="800" fill="#0f766e">✓ TURN AFTER NUMBER SIGN 25</text>
        <text x="374" y="53" font-size="9.5" fill="#181c24">• Delay turn start → avoids SHARP kerb cut</text>
        <text x="374" y="67" font-size="9.5" fill="#181c24">• Steer FAST → avoids WIDE cross into OPP!</text>
        <text x="374" y="80" font-size="9" fill="#c81e32" font-weight="700">Crossing centre line into OPP = IF (#43)!</text>
      </svg>`
    },
    'short-slip-road': {
      caption: '<strong>Ultra-Short Circuit Slip Road (Handbook p. 129).</strong> Barely 9 metres long — crawl at 5–8 km/h so Center Mirror, Signal Left, Left Blind Spot & Right Give-Way scan ALL finish before your nose reaches the merge!',
      svg: `<svg viewBox="0 0 640 210" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <rect x="60" y="10" width="110" height="190" fill="${C.asphalt}"/>
        <rect x="60" y="100" width="540" height="90" fill="${C.asphalt}"/>
        <polygon points="170,10 270,100 170,100" fill="${C.asphalt}"/>
        <polygon points="170,45 225,100 170,100" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <line x1="255" y1="100" x2="288" y2="100" stroke="#fff" stroke-width="3" stroke-dasharray="5,3"/>
        <path d="M 140 20 Q 175 68 265 128 L 520 128" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="6,4"/>
        ${carSVG(208, 72, 132, '#fef08a', 'YOU', 'L')}
        ${carSVG(165, 130, 90, '#fb923c', 'PRI')}
        <rect x="340" y="20" width="250" height="68" rx="6" fill="#fff" stroke="#f2cf84"/>
        <text x="350" y="38" font-size="10.5" font-weight="800" fill="#92400e">9-METRE SLIP ROAD CRAWL</text>
        <text x="350" y="53" font-size="9.5" fill="#181c24">1. Crawl 5–8 km/h (brake covered!)</text>
        <text x="350" y="66" font-size="9.5" fill="#181c24">2. Look RIGHT for Eastbound car (PRI)</text>
        <text x="350" y="79" font-size="9.5" font-weight="700" fill="#c81e32">3. Fail to give way = IF (#46)!</text>
      </svg>`
    },
    'zebra-and-humps': {
      caption: '<strong>Belisha Beacon Zebra Crossing (Z=74.0) &amp; Road Humps (Z=139.8).</strong> Stop BEFORE stop line (never on stripes = 10 DP #41; fail to give way = IF #42), no overtaking or parking in zig-zag zone (FTT p. 93), slow before humps!',
      svg: `<svg viewBox="0 0 640 190" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <rect x="20" y="40" width="600" height="106" fill="${C.asphalt}"/>
        <line x1="20" y1="93" x2="620" y2="93" stroke="#fff" stroke-dasharray="8,6" stroke-width="1.5"/>
        <!-- Zebra stripes -->
        <g fill="#fff">${[0,1,2,3,4,5].map(i => `<rect x="210" y="${46 + i * 16}" width="38" height="9"/>`).join('')}</g>
        <!-- Stop line -->
        <line x1="194" y1="40" x2="194" y2="93" stroke="#fff" stroke-width="3.5"/>
        <!-- Belisha beacons -->
        <circle cx="229" cy="30" r="8" fill="#f59e0b" stroke="#111" stroke-width="1.5"/>
        <circle cx="229" cy="156" r="8" fill="#f59e0b" stroke="#111" stroke-width="1.5"/>
        <!-- Road Humps further down -->
        <rect x="470" y="42" width="24" height="102" fill="#f5b800" stroke="#111" stroke-dasharray="4,3"/>
        ${carSVG(152, 66, 90, '#fef08a', 'STOP')}
        <circle cx="229" cy="72" r="5" fill="#22c55e" stroke="#fff" stroke-width="1.5"/>
        <text x="152" y="28" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0f766e">Stop ~0.5 m before line</text>
        <text x="348" y="28" text-anchor="middle" font-size="9.2" font-weight="700" fill="#c81e32">Zig-Zag: NO overtake / NO park</text>
        <text x="482" y="28" text-anchor="middle" font-size="9.5" font-weight="700" fill="#92400e">Road Humps: Slow early!</text>
      </svg>`
    },
    'slope-queue-and-unmarked': {
      caption: '<strong>Circuit Slope Queueing Discipline (Handbook p. 161 Bottom).</strong> One vehicle at a time on the slope — queue BEFORE the entrance lane if occupied so you never obstruct cross traffic (#50 = 6 DP)!',
      svg: `<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <rect x="40" y="15" width="110" height="170" fill="${C.asphalt}"/>
        <rect x="150" y="55" width="440" height="90" fill="#5b5769"/>
        <line x1="150" y1="100" x2="590" y2="100" stroke="#fff" stroke-width="2"/>
        <rect x="330" y="55" width="90" height="90" fill="#474454"/>
        <line x1="270" y1="100" x2="270" y2="145" stroke="#f5b800" stroke-width="3.5"/>
        ${carSVG(300, 122, 90, '#f8fafc', 'OCC')}
        ${carSVG(105, 58, 180, '#a7f3d0', 'WAIT', 'L')}
        <text x="175" y="128" font-size="14" font-weight="900" fill="#dc2626">✕</text>
        <text x="200" y="40" font-size="10.5" font-weight="800" fill="#14223b">ONE VEHICLE AT A TIME ON SLOPE (p.161)</text>
        <text x="200" y="166" font-size="9.5" font-weight="700" fill="#0f766e">✓ Queue straight BEFORE entrance lane until OCC clears crest.</text>
        <text x="200" y="180" font-size="9.5" font-weight="700" fill="#c81e32">✕ Never stop halfway inside junction mouth (obstructs West Rd!).</text>
      </svg>`
    },
    'crank-sightings': {
      caption: '<strong>Crank Course Sighting &amp; Wheel-Track Clearance (Handbook p. 137–140).</strong> Keep ~1 m from the turning kerb; FULL LOCK when kerb meets front door lever. 1st reverse correction = 0 DP (FREE)!',
      svg: `<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <rect x="40" y="145" width="210" height="55" fill="${C.asphalt}"/>
        <rect x="195" y="65" width="160" height="135" fill="${C.asphalt}"/>
        <rect x="295" y="15" width="280" height="110" fill="${C.asphalt}"/>
        <rect x="40" y="15" width="155" height="130" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <rect x="250" y="125" width="325" height="75" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <path d="M 80 172 L 205 172 Q 225 172 225 148 L 225 98 Q 225 88 258 88 L 315 88 Q 332 88 332 62 L 332 25" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="6,4"/>
        ${carSVG(198, 172, 90, '#fef08a', '1', 'L')}
        ${carSVG(225, 102, 0, '#fef08a', '2')}
        ${carSVG(332, 62, 0, '#a7f3d0', '3', 'L')}
        <rect x="385" y="135" width="235" height="74" rx="5" fill="#fff" stroke="#ddd7cb"/>
        <text x="395" y="151" font-size="10" font-weight="800" fill="#14223b">DOOR-LEVER SIGHTING RULE</text>
        <text x="395" y="166" font-size="9.5" fill="#181c24">• Keep ~1 m from kerb you turn toward</text>
        <text x="395" y="180" font-size="9.5" fill="#181c24">• Kerb hits DOOR LEVER → FULL LOCK (≈1¼ turns)</text>
        <text x="395" y="194" font-size="9.5" font-weight="700" fill="#0f766e">• Too tight? STOP &amp; Reverse (1st = FREE!)</text>
      </svg>`
    },
    'scourse-sightings': {
      caption: '<strong>‘S’ Course Official Honda Jazz Dashboard Sightings (Handbook p. 141–145).</strong> Taught marks: middle guide of the dashboard on the right kerb → straighten near the middle → right corner triangle of the dashboard along the left kerb. Check the spacing to both kerbs in each bend. (Handbook mark for the second bend: ¼ of the dash from the right.)',
      svg: `<svg viewBox="0 0 640 215" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <rect x="20" y="16" width="600" height="184" rx="8" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <path d="M 60 170 L 180 170 C 260 170 250 65 330 65 C 420 65 410 160 510 160 L 580 160" fill="none" stroke="${C.asphalt}" stroke-width="58" stroke-linecap="round"/>
        <path d="M 60 170 L 180 170 C 268 170 264 50 330 50 C 405 50 400 175 510 175 L 580 175" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="6,4"/>
        ${carSVG(226, 138, 22, '#fef08a', 'A')}
        ${carSVG(330, 52, 90, '#fef08a', 'B-C')}
        ${carSVG(435, 138, 152, '#a7f3d0', 'D-E')}
        <text x="155" y="42" font-size="10" font-weight="800" fill="#14223b">A: Middle guide on RIGHT kerb</text>
        <text x="330" y="106" text-anchor="middle" font-size="10" font-weight="800" fill="#0f766e">B–C: Straighten near the middle</text>
        <text x="485" y="42" text-anchor="middle" font-size="10" font-weight="800" fill="#14223b">D–E: Right corner on LEFT kerb</text>
      </svg>`
    },
    'parallel-3-points': {
      caption: '<strong>Parallel Parking 3 Official Turning Points &amp; 2nd-Turn Recovery (Handbook p. 152–160).</strong> Taught marks: start further right but in your own lane; left mirror for the 1st point, right mirror for the 2nd and 3rd; reverse a little once straight. 5 min MAX (IF #9). Straightened too late → ADVANCE 3rd turn; too early → DELAY 3rd turn!',
      svg: `<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <rect x="20" y="20" width="600" height="90" fill="${C.asphalt}"/>
        <rect x="190" y="110" width="210" height="62" fill="${C.asphalt}"/>
        <rect x="20" y="110" width="170" height="90" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <rect x="400" y="110" width="220" height="90" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <rect x="190" y="172" width="210" height="28" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <!-- Official BBDC Wheel Stopper (p. 152–160): perpendicular across rear 2.5 m end, outer YELLOW / inner BLACK -->
        <rect x="382" y="113" width="7" height="28" fill="#f5b800"/><rect x="382" y="141" width="7" height="28" fill="#111"/>
        <path d="M 150 86 L 200 86 Q 260 88 288 126 L 315 144 Q 332 146 340 144" fill="none" stroke="#f59e0b" stroke-width="2.6" stroke-dasharray="5,3"/>
        ${carSVG(150, 86, -90, '#e2e8f0', 'ST', 'L')}
        ${carSVG(262, 114, -135, '#fef08a', '45°')}
        ${carSVG(302, 144, -90, '#a7f3d0', 'IN')}
        <text x="28" y="132" font-size="9.5" font-weight="800" fill="#14223b">1st: L rear wheel 1–1½ kerbs</text>
        <text x="28" y="145" font-size="9" fill="#525866">before the lot corner → Full L</text>
        <text x="28" y="165" font-size="9.5" font-weight="800" fill="#14223b">2nd (R mirror): straighten</text>
        <text x="28" y="178" font-size="9" fill="#525866">yellow out, black just showing</text>
        <text x="415" y="132" font-size="9.5" font-weight="800" fill="#14223b">3rd: R rear wheel touches</text>
        <text x="415" y="145" font-size="9" fill="#525866">the white line → Full R</text>
        <text x="415" y="165" font-size="9.5" font-weight="700" fill="#0f766e">Late 2nd → Advance 3rd</text>
        <text x="415" y="178" font-size="9.5" font-weight="700" fill="#c81e32">Early 2nd → Delay 3rd</text>
      </svg>`
    },
    'vertical-sightings': {
      caption: '<strong>Vertical Parking Honda Jazz Sighting &amp; Delayed ¾-Door Exit (Handbook p. 163–166).</strong> Taught marks: both mirrors down, gear / signal / mirrors, left rear wheel to the edge of the concrete (about 2 kerb stones before the corner of the lot), full lock left while creeping. Handbook mark (p.164): lot right kerb at half of the rear-left door bar. 3 min MAX (IF #9). Late turn (RR close) → Action B: D forward ~1 m straight, then reverse full lock left!',
      svg: `<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <rect x="20" y="20" width="600" height="84" fill="${C.asphalt}"/>
        <line x1="20" y1="62" x2="620" y2="62" stroke="#fff" stroke-dasharray="8,6" stroke-width="1.5" opacity="0.85"/>
        <rect x="260" y="104" width="94" height="100" fill="${C.asphalt}"/>
        <rect x="20" y="104" width="240" height="100" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <rect x="354" y="104" width="266" height="100" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <path d="M 155 76 L 222 76 Q 306 78 306 135 L 306 168" fill="none" stroke="#f59e0b" stroke-width="2.8" stroke-dasharray="5,3"/>
        ${carSVG(185, 76, -90, '#fef08a', '2.5m', 'L')}
        ${carSVG(307, 154, 0, '#a7f3d0', 'IN')}
        <text x="34" y="130" font-size="10" font-weight="800" fill="#14223b">TAUGHT TURNING POINT</text>
        <text x="34" y="145" font-size="9.5" fill="#181c24">L rear wheel on the concrete edge,</text>
        <text x="34" y="158" font-size="9.5" fill="#181c24">~2 kerbs before the corner → Full L!</text>
        <text x="34" y="178" font-size="9.5" font-weight="700" fill="#c81e32">Check RIGHT BLIND SPOT first!</text>
        <text x="372" y="130" font-size="10" font-weight="800" fill="#0f766e">DELAYED EXIT (p.165)</text>
        <text x="372" y="145" font-size="9.5" fill="#181c24">Pull straight until horizontal kerb</text>
        <text x="372" y="158" font-size="9.5" fill="#181c24">passes ¾ front-left door → Full L!</text>
        <text x="372" y="178" font-size="9.5" font-weight="700" fill="#92400e">Action B (Late): D fwd ~1 m straight</text>
      </svg>`
    },
    'dirchange-sightings': {
      caption: '<strong>Directional Change T-Recess Sightings (Handbook p. 146–150).</strong> Taught marks: right corner of the dead end under the right mirror, car straight → right mirror down, gear / signal / mirrors → reverse until the right rear wheel reaches the last straight kerb stone → full lock right → exit on full lock left as the left kerb comes to your shoulder. (Handbook marks: kerb at the middle of the rear-right window; exit at the door handle.)',
      svg: `<svg viewBox="0 0 640 210" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <rect x="190" y="14" width="90" height="186" fill="${C.asphalt}"/>
        <rect x="280" y="72" width="160" height="72" fill="${C.asphalt}"/>
        <rect x="280" y="14" width="160" height="58" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <rect x="280" y="144" width="160" height="56" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <path d="M 245 180 L 245 45" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4,3"/>
        <path d="M 245 55 Q 252 108 330 108 L 380 108" fill="none" stroke="#f59e0b" stroke-width="2.8" stroke-dasharray="5,3"/>
        <path d="M 380 108 L 285 108 Q 235 108 235 162 L 235 190" fill="none" stroke="#10b981" stroke-width="2.8"/>
        ${carSVG(245, 50, 0, '#fef08a', '1', 'R')}
        ${carSVG(366, 108, -90, '#a7f3d0', '2', 'L')}
        <text x="454" y="46" font-size="10" font-weight="800" fill="#14223b">1. Stop: corner under R mirror</text>
        <text x="454" y="66" font-size="9.5" fill="#181c24">2. R mirror down · GSM · R rear</text>
        <text x="454" y="79" font-size="9.5" fill="#181c24">   wheel at last straight kerb: Full R</text>
        <text x="454" y="100" font-size="9.5" fill="#c81e32" font-weight="700">   Watch LEFT nose swing!</text>
        <text x="454" y="124" font-size="9.5" fill="#0f766e" font-weight="700">3. Exit (D): left kerb comes to</text>
        <text x="454" y="137" font-size="9.5" fill="#0f766e">   your shoulder → Full LEFT</text>
      </svg>`
    },
    'slope-handbrake': {
      caption: '<strong>Circuit Slope Hand-and-Foot Chord (Handbook p. 161).</strong> Move off &lt; 5 s, rollback &lt; 0.1 m (≥ 1 m rollback = IF #12b). Always check mirrors + Signal Right + Right Blind Spot before releasing handbrake!',
      svg: `<svg viewBox="0 0 640 175" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <polygon points="20,150 220,48 390,48 590,150 620,150 620,170 20,170" fill="#64748b"/>
        <line x1="150" y1="84" x2="150" y2="62" stroke="#f5b800" stroke-width="3.5"/>
        <text x="150" y="55" text-anchor="middle" font-size="9.5" font-weight="800" fill="#92400e">STOP MARKER</text>
        <text x="305" y="34" text-anchor="middle" font-size="10" font-weight="800" fill="#14223b">1.50 m CREST · OFF GAS · CANCEL SIGNAL</text>
        <text x="530" y="96" text-anchor="middle" font-size="9.5" font-weight="700" fill="#c81e32">Footbrake Down → Full Stop at Line (IF #52)</text>
        <text x="85" y="164" font-size="9.5" font-weight="700" fill="#fff">1. Handbrake UP firmly → 2. Mirrors + Signal R + R Blind Spot → 3. Gentle gas + release HB (&lt;0.1m!)</text>
      </svg>`
    },
    'ramp-footwork': {
      caption: '<strong>Brake on Ramp — Forward &amp; Reverse (Handbook p. 167–171).</strong> Strike pole = IF (#14); Run-off ramp = IF (#15). Feel tyres touch ramp lip → decisive throttle → instant lift &amp; firm brake!',
      svg: `<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <rect x="20" y="128" width="600" height="22" fill="#475569"/>
        <rect x="190" y="106" width="260" height="22" fill="#0891b2"/>
        <rect x="250" y="36" width="8" height="70" fill="#111"/><rect x="250" y="52" width="8" height="16" fill="#fff"/><rect x="250" y="84" width="8" height="16" fill="#fff"/>
        <text x="254" y="28" text-anchor="middle" font-size="9.5" font-weight="800" fill="#c81e32">POLE (STRIKE = IF #14!)</text>
        <text x="108" y="80" text-anchor="middle" font-size="9.5" font-weight="700" fill="#14223b">1. Door lever → tyres touch lip</text>
        <text x="108" y="93" text-anchor="middle" font-size="9" fill="#525866">(ramp under side mirror, p.167)</text>
        <text x="355" y="80" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0f766e">2. End of front door at lip</text>
        <text x="355" y="93" text-anchor="middle" font-size="9" fill="#525866">→ climb rear tyres &amp; BRAKE!</text>
        <text x="540" y="80" text-anchor="middle" font-size="9.5" font-weight="700" fill="#92400e">3. Door lever at far lip</text>
        <text x="540" y="93" text-anchor="middle" font-size="9" fill="#525866">→ inch down soft landing!</text>
      </svg>`
    },
    'stopping-distance': {
      caption: '<strong>Official Stopping Distances (FTT Handbook p. 70 &amp; BBDC p. 172).</strong> React &lt; 1 s, firm straight hands at 9 &amp; 3, NO mirror/signal during the stop itself — full safety routine when moving off afterwards!',
      svg: `<svg viewBox="0 0 640 185" xmlns="http://www.w3.org/2000/svg" style="background:#fff;border-radius:4px;">
        <text x="16" y="22" font-size="11" font-weight="800" fill="#14223b">OFFICIAL FTT p. 70 STOPPING DISTANCE = REACTION + BRAKING</text>
        <text x="16" y="51" font-size="10" font-weight="700" fill="#334155">30 km/h</text>
        <rect x="82" y="37" width="81" height="20" rx="3" fill="#f59e0b"/><text x="122.5" y="51" text-anchor="middle" font-size="9" font-weight="700" fill="#111">9 m react</text>
        <rect x="165" y="37" width="54" height="20" rx="3" fill="#dc2626"/><text x="192" y="51" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">6 m</text>
        <text x="228" y="51" font-size="10" font-weight="800" fill="#14223b">= 15 m</text>
        <text x="16" y="81" font-size="10" font-weight="700" fill="#334155">40 km/h</text>
        <rect x="82" y="67" width="99" height="20" rx="3" fill="#f59e0b"/><text x="131.5" y="81" text-anchor="middle" font-size="9" font-weight="700" fill="#111">11 m react</text>
        <rect x="183" y="67" width="99" height="20" rx="3" fill="#dc2626"/><text x="232.5" y="81" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">11 m brake</text>
        <text x="291" y="81" font-size="10" font-weight="800" fill="#14223b">= 22 m</text>
        <text x="16" y="111" font-size="10" font-weight="700" fill="#334155">50 km/h</text>
        <rect x="82" y="97" width="126" height="20" rx="3" fill="#f59e0b"/><text x="145" y="111" text-anchor="middle" font-size="9" font-weight="700" fill="#111">14 m react</text>
        <rect x="210" y="97" width="162" height="20" rx="3" fill="#dc2626"/><text x="291" y="111" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">18 m brake</text>
        <text x="381" y="111" font-size="10" font-weight="800" fill="#14223b">= 32 m</text>
        <text x="16" y="141" font-size="10" font-weight="700" fill="#334155">60 km/h</text>
        <rect x="82" y="127" width="153" height="20" rx="3" fill="#f59e0b"/><text x="158.5" y="141" text-anchor="middle" font-size="9" font-weight="700" fill="#111">17 m react</text>
        <rect x="237" y="127" width="243" height="20" rx="3" fill="#dc2626"/><text x="358.5" y="141" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">27 m brake (&gt;4× of 30 km/h!)</text>
        <text x="489" y="141" font-size="10" font-weight="800" fill="#14223b">= 44 m</text>
        <text x="16" y="172" font-size="9.5" font-weight="700" fill="#c81e32">Unable to stop within stipulated distance = IMMEDIATE FAILURE (#20)!</text>
      </svg>`
    },
    'reverse-posture': {
      caption: '<strong>Reversing Posture &amp; Steering Direction (Handbook p. 132–135).</strong> Always turn body &amp; look through the REAR windscreen; steer toward the side you want the rear tail to swing!',
      svg: `<svg viewBox="0 0 640 160" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <rect x="20" y="25" width="600" height="110" rx="6" fill="${C.asphalt}"/>
        <path d="M 160 80 Q 290 80 390 105 L 510 105" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="6,4"/>
        ${carSVG(160, 80, -90, '#fef08a', 'R')}
        ${carSVG(460, 105, -90, '#a7f3d0', 'STOP')}
        <text x="320" y="48" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fef3c7">STEER LEFT → REAR MOVES LEFT (SOUTH) · NOSE SWINGS RIGHT!</text>
        <text x="320" y="128" text-anchor="middle" font-size="9.5" fill="#e2e8f0">Rear windscreen first · right mirror: kerb parallel, same gap · cover the brake</text>
      </svg>`
    },
    'threept-stops': {
      caption: '<strong>Three-Point Turn Sighting Points (Handbook p. 173–174).</strong> Move 1 stop: front kerb under right side mirror. Move 2 stop: rear kerb at middle of rear-right door. Check L/R before EVERY movement!',
      svg: `<svg viewBox="0 0 640 190" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <rect x="20" y="34" width="600" height="122" fill="${C.asphalt}"/>
        <line x1="20" y1="95" x2="620" y2="95" stroke="#fff" stroke-dasharray="8,6" stroke-width="1.5"/>
        <path d="M 120 62 Q 210 62 245 135" fill="none" stroke="#f59e0b" stroke-width="2.8"/>
        <path d="M 245 135 Q 280 85 335 58" fill="none" stroke="#60a5fa" stroke-width="2.8" stroke-dasharray="5,3"/>
        <path d="M 335 58 Q 290 124 200 124 L 80 124" fill="none" stroke="#10b981" stroke-width="2.8"/>
        ${carSVG(120, 62, 90, '#e2e8f0', 'ST', 'R')}
        ${carSVG(245, 130, 155, '#fef08a', 'M1')}
        ${carSVG(335, 62, 225, '#93c5fd', 'M2')}
        ${carSVG(145, 124, -90, '#a7f3d0', 'M3')}
        <text x="245" y="176" text-anchor="middle" font-size="9.5" font-weight="700" fill="#92400e">M1 Stop: kerb under R mirror</text>
        <text x="335" y="24" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1d4ed8">M2 Stop: kerb at mid rear-R door</text>
      </svg>`
    },
    'straight-after-yellow-box': {
      caption: '<strong>Going Straight After Large Yellow Box + Immediate North T-Junction Switch (Handbook p. 128 &amp; p. 131).</strong> Even on GREEN, HOLD behind Z=103.4 until space beyond Z=87.0 is clear! Cross straight in Lane 1, then immediately M-S-M-BS right into Lane 2 (LR) before Stop Line Z=48.5!',
      svg: `<svg viewBox="0 0 640 250" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <rect x="40" y="12" width="560" height="58" fill="${C.asphalt}"/>
        <rect x="215" y="12" width="140" height="228" fill="${C.asphalt}"/>
        <rect x="40" y="70" width="175" height="170" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <rect x="355" y="70" width="245" height="170" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <line x1="285" y1="70" x2="285" y2="240" stroke="#fff" stroke-width="2"/>
        <line x1="250" y1="70" x2="250" y2="160" stroke="#fff" stroke-dasharray="6,5" stroke-width="1.3"/>
        <line x1="215" y1="72" x2="285" y2="72" stroke="#fff" stroke-width="4"/>
        <line x1="215" y1="222" x2="285" y2="222" stroke="#fff" stroke-width="4"/>
        ${yellowBoxSVG(217, 162, 136, 58, 2)}
        <!-- Arrows at Z=48.5: L (left lane), LR (right lane) -->
        <text x="232" y="92" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">↰</text>
        <text x="268" y="92" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">↰↱</text>
        <!-- Path: hold before box -> straight across -> short switch right -> stop Z=48.5 -> turn right -->
        <path d="M 232 232 L 232 152 C 232 132 268 128 268 106 L 268 42 Q 268 28 310 28 L 540 28" fill="none" stroke="#10b981" stroke-width="3"/>
        ${carSVG(232, 232, 0, '#fef08a', 'HOLD')}
        ${carSVG(232, 146, 0, '#f8fafc', 'Q')}
        ${carSVG(268, 86, 0, '#a7f3d0', 'R', 'R')}
        ${carSVG(150, 28, 90, '#38bdf8', 'EB')}
        <rect x="372" y="82" width="218" height="148" rx="6" fill="#fff" stroke="#ddd7cb"/>
        <text x="382" y="100" font-size="10.2" font-weight="800" fill="#c81e32">YELLOW BOX STRAIGHT RULE</text>
        <text x="382" y="117" font-size="9.2" fill="#181c24">1. Hold at Z=103.4 EVEN ON GREEN</text>
        <text x="382" y="130" font-size="9.2" fill="#525866">   until Q clears past Z=87.0 (IF #44)!</text>
        <text x="382" y="148" font-size="9.2" fill="#0f766e" font-weight="700">2. Cross straight in Lane 1 first</text>
        <text x="382" y="161" font-size="9.2" fill="#525866">   (NO lane change inside junction!)</text>
        <text x="382" y="179" font-size="9.2" fill="#14223b" font-weight="700">3. Short M-S-M-BS → Lane 2 (LR)</text>
        <text x="382" y="192" font-size="9.2" fill="#525866">   Full 0 km/h stop at Z=48.5 (IF #52)!</text>
        <text x="382" y="210" font-size="9.2" fill="#0f766e" font-weight="700">4. Yield EB car → Turn right clean!</text>
      </svg>`
    },
    'east-block-two-exits': (() => {
      // Drawn from the circuit's own coordinates (metres): 7 px per metre, X 88..131, Z 113..150.
      const k = 7, X = (x) => +(10 + (x - 88) * k).toFixed(1), Z = (z) => +(8 + (z - 113) * k).toFixed(1);
      const R = (x0, z0, x1, z1, fill, extra) => `<rect x="${X(x0)}" y="${Z(z0)}" width="${((x1 - x0) * k).toFixed(1)}" height="${((z1 - z0) * k).toFixed(1)}" fill="${fill}" ${extra || ''}/>`;
      const D = (d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (m, x, z) => X(+x) + ' ' + Z(+z));
      const Ln = (x0, z0, x1, z1, extra) => `<line x1="${X(x0)}" y1="${Z(z0)}" x2="${X(x1)}" y2="${Z(z1)}" stroke="#fff" ${extra || 'stroke-width="1.3" stroke-dasharray="6,5"'}/>`;
      const G = `stroke="${C.grassBorder}"`;
      const items = [
        ['#a855f7', 'Purple car (the normal way)', ['Turn LEFT into the left lane first, then a short,', 'steep lane change (up to about 45°, at a crawl).']],
        ['#f97316', 'Orange car (special case)', ['Go out straight. When the centre dotted line meets', 'the left door handle, full lock left: 90° straight', 'into the right lane.']],
        ['#ec4899', 'Leaving Dir. Change 45/46', ['NO LEFT TURN. Straight across to lot 44 is allowed:', 'no signal, give way to both southbound lanes.']],
        ['#94a3b8', 'At the stop line', ['Left lane: left turn only. Right lane: straight on', 'into Crank 47, or right. Told "47 next"? Be in the', 'right lane before the line.']],
        ['#dc2626', 'Blind walls 46 and 16', ['Stop behind the line for 2 seconds even with no', 'stop sign, then inch forward.']]
      ];
      let y = 30, legend = '';
      items.forEach(([col, title, lines]) => {
        legend += `<rect x="330" y="${y - 8}" width="14" height="5" rx="2" fill="${col}"/><text x="350" y="${y - 2}" font-size="9.6" font-weight="800" fill="#181c24">${title}</text>`;
        lines.forEach((ln, i) => { legend += `<text x="350" y="${y + 11 + i * 11.5}" font-size="8.8" fill="#3f4654">${ln}</text>`; });
        y += 22 + lines.length * 11.5;
      });
      return {
        caption: '<strong>East block: three ways through the corridor to the Blind Wall stop line (Handbook p. 128–131 &amp; p. 208).</strong> The parallel parking lanes are two-way with a dotted centre line. Leaving one, you may turn left into the left lane and then change lanes (purple), or turn 90° directly into the right lane (orange). Leaving Dir. Change 45/46 you may go straight across to the parallel lot or turn right, never left (pink).',
        svg: `<svg viewBox="0 0 640 275" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        ${R(88, 113, 131, 150, C.asphalt)}
        <!-- Dir. Change block (west of the corridor) with the 45/46 exit lane -->
        ${R(88, 113, 100, 132.6, C.grass, G)}${R(88, 136.2, 100, 139.6, C.grass, G)}
        <!-- Parallel parking islands with the south-facing lots 43 and 44 -->
        ${R(107.4, 113.6, 124.6, 117.6, C.grass, G)}${R(108.6, 114.99, 114.52, 117.6, C.asphaltDark)}
        ${R(107.4, 124.6, 124.6, 128.6, C.grass, G)}${R(108.6, 125.99, 114.52, 128.6, C.asphaltDark)}
        ${R(107.4, 135.6, 124.6, 139.6, C.grass, G)}
        <!-- Crank 47 entry south of the cross road -->
        ${R(88, 146.6, 97.5, 150, C.grass, G)}${R(101, 146.6, 125, 150, C.grass, G)}
        <!-- Lane lines -->
        ${Ln(103.5, 113, 103.5, 139.2)}${Ln(107.8, 121.1, 124.4, 121.1)}${Ln(107.8, 132.1, 124.4, 132.1)}${Ln(88, 143.1, 125, 143.1)}
        ${Ln(128, 113, 128, 150, 'stroke-width="1.6"')}
        <!-- Stop lines: corridor, lane exits (south half) and the Dir. Change exit -->
        ${Ln(100, 139.4, 107, 139.4, 'stroke-width="4"')}
        ${Ln(107.4, 121.1, 107.4, 124.4, 'stroke-width="3"')}${Ln(107.4, 132.1, 107.4, 135.4, 'stroke-width="3"')}${Ln(99.9, 132.7, 99.9, 136.1, 'stroke-width="3"')}
        <!-- Blind walls 46 (west) and 16 (east) -->
        ${R(92.5, 138.9, 99.75, 139.65, '#dc2626')}${R(99.0, 136.7, 99.75, 139.6, '#dc2626')}
        ${R(107.3, 138.9, 113.5, 139.65, '#dc2626')}${R(107.3, 136.7, 108.05, 139.6, '#dc2626')}
        <!-- Lane arrows at the stop line (cars face down the page) -->
        <text x="${X(105.25)}" y="${Z(116.6)}" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">↳</text>
        <text x="${X(101.75)}" y="${Z(116.6)}" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">↲↓</text>
        ${signBadge(X(122.4), Z(126.6), '17')}${signBadge(X(122.4), Z(137.6), '16')}
        ${signBadge(X(111.5), Z(116.3), '43')}${signBadge(X(111.5), Z(127.3), '44')}
        ${signBadge(X(94.5), Z(137.5), '46')}${signBadge(X(99.25), Z(148.5), '47')}
        <!-- After the stop line: right at 46, or straight into Crank 47 -->
        <path d="${D('M 101.75 139.8 Q 101.75 145 96.5 145 L 89 145')}" fill="none" stroke="#e2e8f0" stroke-width="1.6" stroke-dasharray="4,3"/>
        <path d="${D('M 101.75 139.8 L 99.6 146.4')}" fill="none" stroke="#e2e8f0" stroke-width="1.6" stroke-dasharray="4,3"/>
        <!-- Wrong: left turn out of the Dir. Change exit (against the one-way corridor) -->
        <path d="${D('M 98.6 133.6 Q 101.75 133.4 101.75 129.6')}" fill="none" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="4,3"/>
        <text x="${X(101.75)}" y="${Z(129.3)}" text-anchor="middle" font-size="14" font-weight="900" fill="#dc2626">✕</text>
        <!-- Purple: left into the left lane, then the steep short lane change -->
        <path d="${D('M 124.4 122.85 L 111 122.85 Q 105.25 122.85 105.25 127.6 C 105.25 132.2 101.6 131.8 101.6 136.2 L 101.6 138.4')}" fill="none" stroke="#a855f7" stroke-width="3"/>
        <!-- Orange: straight out, 90° directly into the right lane -->
        <path d="${D('M 124.4 133.3 L 107.6 133.3 Q 102 133.3 102 137 L 102 138.4')}" fill="none" stroke="#f97316" stroke-width="3"/>
        <!-- Pink: straight across from the Dir. Change exit to the lane beside lot 44 -->
        <path d="${D('M 89 134.4 L 98 134.4 C 104.5 134.4 105 130.35 111.5 130.35 L 121 130.35')}" fill="none" stroke="#ec4899" stroke-width="3"/>
        ${carSVG(X(117.5), Z(122.85), -90, '#d8b4fe', 'P', 'L')}
        ${carSVG(X(117.5), Z(133.75), -90, '#fdba74', 'O', 'L')}
        ${carSVG(X(93.5), Z(134.4), 90, '#f9a8d4', 'DC')}
        <text x="${X(128)}" y="${Z(118)}" text-anchor="middle" font-size="7.5" font-weight="700" fill="#cbd5e1" transform="rotate(90 ${X(129.6)} ${Z(118)})">EAST SPINE</text>
        <rect x="320" y="8" width="312" height="${y - 12}" rx="6" fill="#fff" stroke="#e5d9c8"/>
        ${legend}
      </svg>`
      };
    })(),
    'straight-across-to-dc23': (() => {
      // 8 px per metre, X 54..92, Z 97..124.
      const k = 8, X = (x) => +(10 + (x - 54) * k).toFixed(1), Z = (z) => +(8 + (z - 97) * k).toFixed(1);
      const R = (x0, z0, x1, z1, fill, extra) => `<rect x="${X(x0)}" y="${Z(z0)}" width="${((x1 - x0) * k).toFixed(1)}" height="${((z1 - z0) * k).toFixed(1)}" fill="${fill}" ${extra || ''}/>`;
      const D = (d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (m, x, z) => X(+x) + ' ' + Z(+z));
      const Ln = (x0, z0, x1, z1, extra) => `<line x1="${X(x0)}" y1="${Z(z0)}" x2="${X(x1)}" y2="${Z(z1)}" stroke="#fff" ${extra || 'stroke-width="1.3" stroke-dasharray="6,5"'}/>`;
      const G = `stroke="${C.grassBorder}"`;
      const B = (d) => `<path d="${D(d)}" fill="none" stroke="#60a5fa" stroke-width="2" stroke-dasharray="5,3" marker-end="url(#sa23-arr)"/>`;
      const lines = [
        ['b', '#0f766e', 'ALLOWED: THIS LANE HAS NO ARROW'],
        ['', '#3f4654', 'No arrow means left, right or straight. Straight'],
        ['', '#3f4654', 'takes you into Dir. Change 23 in one move.'],
        ['gap'],
        ['b', '#181c24', '1. Stop behind the line. No signal.'],
        ['', '#3f4654', 'You are not turning and not changing lane.'],
        ['gap'],
        ['b', '#181c24', '2. All four streams must be clear'],
        ['', '#1d4ed8', '• northbound, from your right'],
        ['', '#1d4ed8', '• southbound, from your left'],
        ['', '#1d4ed8', '• cars turning left or right off the main road'],
        ['', '#1d4ed8', '\u00a0\u00a0into the spine: they have right of way'],
        ['gap'],
        ['b', '#181c24', '3. Yellow box: go only when the 23 mouth is free'],
        ['', '#3f4654', 'Cross in one move. Never stop on the spine.']
      ];
      let y = 26, legend = '';
      lines.forEach(([w, col, t]) => {
        if (w === 'gap') { y += 5; return; }
        legend += `<text x="346" y="${y}" font-size="${w === 'b' ? 9.6 : 8.9}" font-weight="${w === 'b' ? 800 : 500}" fill="${col}">${t}</text>`;
        y += 12.5;
      });
      return {
        caption: '<strong>Straight across the central spine from the lane in front of 35 into Dir. Change 23 (Handbook p. 208; instructor-confirmed).</strong> The lane has no arrow, so straight is allowed. It is a crossing of four traffic streams with no signal of your own: wait for all of them, and for the mouth of 23 to be empty, then cross in one move.',
        svg: `<svg viewBox="0 0 640 232" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <defs><marker id="sa23-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#60a5fa"/></marker></defs>
        ${R(54, 97, 92, 124, C.asphalt)}
        <!-- Vertical parking block (west): island with 34/35, the corridor, island with 31 -->
        ${R(54, 102.6, 68, 110.6, C.grass, G)}${R(54, 117.6, 68, 124, C.grass, G)}
        <!-- Dir. Change block (east) with the mouth of 23 -->
        ${R(82, 102.6, 92, 105.85, C.grass, G)}${R(82, 109.35, 92, 124, C.grass, G)}
        <!-- Spine lane lines, the light's stop line, the corridor centre line and stop line -->
        ${Ln(75, 102.6, 75, 124, 'stroke-width="1.8"')}${Ln(71.5, 104, 71.5, 124)}${Ln(78.5, 102.6, 78.5, 124)}
        ${Ln(68, 103.4, 75, 103.4, 'stroke-width="3.5"')}
        ${Ln(54, 114.1, 67.2, 114.1)}${Ln(67.4, 110.7, 67.4, 114.1, 'stroke-width="3.5"')}
        ${yellowBoxSVG(X(68), Z(110.6), 3.5 * k, 7 * k, 1.6)}
        ${signBadge(X(60), Z(108.6), '35')}${signBadge(X(60), Z(119.6), '31')}${signBadge(X(87.5), Z(104.2), '23')}
        <!-- The four streams with priority -->
        ${B('M 73.25 123.5 L 73.25 105')}
        ${B('M 56 99.2 L 70 99.2 Q 76.75 99.2 76.75 104 L 76.75 122.5')}
        ${B('M 91.5 100.3 L 86 100.3 Q 80.25 100.3 80.25 105 L 80.25 122.5')}
        <!-- Your path -->
        <path d="${D('M 55 112.35 L 67.9 112.35 C 74 112.35 74.5 107.6 80.5 107.6 L 90.5 107.6')}" fill="none" stroke="#10b981" stroke-width="3"/>
        ${carSVG(X(69.75), Z(106.4), 0, '#93c5fd', 'NB')}
        ${carSVG(X(69.75), Z(120.4), 0, '#93c5fd', 'NB')}
        ${carSVG(X(62.5), Z(112.35), 90, '#fef08a', '1')}
        ${carSVG(X(87.3), Z(107.6), 90, '#a7f3d0', '2')}
        <rect x="336" y="8" width="296" height="${y - 6}" rx="6" fill="#fff" stroke="#e5d9c8"/>
        ${legend}
      </svg>`
      };
    })(),
    'turn-before-short-switch': {
      caption: '<strong>Extreme Turn Immediately Before Short Lane Switch (Handbook p. 129–130).</strong> Turn strictly into LEFT SB Lane X=80.25 FIRST (never cut across mid-turn!), straighten, let overtaking purple car clear in Right Mirror, then run full M-S-M-BS into Right Lane X=76.75 before Z=86.2!',
      svg: `<svg viewBox="0 0 640 245" xmlns="http://www.w3.org/2000/svg" style="background:#f8f6f0;border-radius:4px;">
        <rect x="40" y="12" width="560" height="62" fill="${C.asphalt}"/>
        <rect x="200" y="12" width="145" height="222" fill="${C.asphalt}"/>
        <rect x="40" y="74" width="160" height="160" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <rect x="345" y="74" width="255" height="160" fill="${C.grass}" stroke="${C.grassBorder}"/>
        <line x1="272" y1="74" x2="272" y2="234" stroke="#fff" stroke-width="2"/>
        <line x1="308" y1="74" x2="308" y2="234" stroke="#fff" stroke-dasharray="6,5" stroke-width="1.3"/>
        <line x1="272" y1="212" x2="345" y2="212" stroke="#fff" stroke-width="4"/>
        <!-- Wrong red diagonal cut-in mid-turn -->
        <path d="M 410 56 Q 290 56 290 120" fill="none" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="4,3"/>
        <text x="316" y="74" font-size="14" font-weight="900" fill="#dc2626">✕</text>
        <!-- Correct green path: land in Left SB lane (326) -> straighten -> short M-S-M-BS right into Right SB lane (290) -> stop before Z=86.2 -->
        <path d="M 520 56 L 352 56 Q 326 56 326 98 L 326 124 C 326 154 290 156 290 184 L 290 212" fill="none" stroke="#10b981" stroke-width="3.2"/>
        ${carSVG(465, 56, -90, '#e2e8f0', '1', 'L')}
        ${carSVG(326, 112, 180, '#fef08a', '2', 'R')}
        ${carSVG(290, 196, 180, '#a7f3d0', '3', 'R')}
        ${carSVG(290, 128, 180, '#a855f7', 'OVT')}
        <rect x="366" y="88" width="222" height="136" rx="6" fill="#fff" stroke="#ddd7cb"/>
        <text x="376" y="106" font-size="10.2" font-weight="800" fill="#14223b">TURN FIRST, THEN SHORT SWITCH!</text>
        <text x="376" y="124" font-size="9.2" fill="#0f766e" font-weight="700">1. Land in Left Lane X=80.25 FIRST</text>
        <text x="376" y="137" font-size="9.2" fill="#c81e32">   ✕ Mid-bend cut = #51c (4) + #31 (6)!</text>
        <text x="376" y="155" font-size="9.2" fill="#181c24">2. Straighten → Signal R → Check R Mirror</text>
        <text x="376" y="168" font-size="9.2" fill="#525866">   Let purple car (OVT) pass ahead!</text>
        <text x="376" y="186" font-size="9.2" fill="#0f766e" font-weight="700">3. R Blind Spot (~1s) → Right Lane 76.75</text>
        <text x="376" y="199" font-size="9.2" fill="#525866">   Form up before Stop Line Z=86.2!</text>
      </svg>`
    }
  };

  function renderDiagram(kind) {
    const d = DIAGRAMS[kind];
    if (!d) return '';
    return `<div class="diagram-frame">${d.svg}<div class="diagram-caption">${d.caption}</div></div>`;
  }

  return { renderCircuitMapSVG, renderDiagram };
})();
