// bbdc-circuit-builder.js — Strict Real-Scale CAD 3D BBDC Bukit Batok Circuit Builder
// 9 Dec 2026: kerbs now come from the satellite kerb survey (bbdc-survey-data.js). This file is generated from the
// pre-survey builder by _survey-tools/apply_survey.py — change that script, not this file.
// Faithfully matches Official BBDC Handbook (11th Ed.) p. 208 Circuit Map & p. 127–175 Course Dimensions:
//  - Strict 3.50 m circuit lane widths (Handbook p. 129: "approx. 3.5m")
//  - Strict 4-lane outer ring (14.0 m) + Central N-S Spine (14.0 m) + Central E-W Spine (7.0 + 1.6 median + 7.0 m)
//  - Strict 7.0 m internal two-way corridors with dashed center lines, lane arrows, stop lines & give-way lines
//  - Strict 5.50 × 2.50 m Parallel Parking bays (all 4 stations enclosed on all 3 sides + yellow-black wheel stoppers)
//  - Strict 2.60 × 5.00 m Vertical Parking bays (Stations 30–37) & 3.40 × 5.00 m Directional Change South bays (Stations 9–12, 27) — all solid kerbed dividers
//  - Strict 3.50 m uniform Crank Courses (North 26/47/48/15 & South 13/14/49 — crisp 90° B&W kerbs)
//  - Strict 3.50 m uniform S-Courses (#2 & #4 — smooth opposing arcs, zero holes)
//  - Strict 4.00 m + 3.40 × 5.20 m Directional Change bays (23/24 & 25/45/46) with 2.35 m Blind Walls
//  - Strict 3.50 m Ramp lanes (6/29, 7/28) & 3.80 m Slope lanes (8/51, 1.50 m crest) with full raised concrete kerbs
//  - Strict 3.85 m NE Slip Road (Stn 40), Zebra Crossing + double zig-zag lines strictly inside East Spine, Road Humps,
//    all 3 Yellow Boxes, 3D Regulatory Signs (ONE WAY / NO LEFT TURN / NO ENTRY), animated 4-way Traffic Lights & Belisha Beacons!

window.BBDC_CIRCUIT = (function () {
  const DEG = Math.PI / 180;

  // =========================================================================
  // 1. SINGLE-SOURCE-OF-TRUTH STRICT CAD SPECIFICATION (1 unit = 1.000 m)
  // =========================================================================
  const SPEC = {
    width: 164.0,
    length: 216.0,
    laneW: 3.50,

    // Perimeter 4-lane ring road (4 x 3.50m = 14.0m)
    ring: {
      westX0: 12.0, westX1: 26.0,    // NB: 13.75, 17.25 | center 19.0 | SB: 20.75, 24.25
      eastX0: 125.0, eastX1: 139.0,  // NB: 126.75, 130.25 | center 132.0 | SB: 133.75, 137.25
      northZ0: 34.0, northZ1: 48.0,  // EB: 35.75, 39.25 | center 41.0 | WB: 42.75, 46.25
      southZ0: 191.6, southZ1: 205.6 // EB: 193.35, 196.85 | center 198.6 | WB: 200.35, 203.85
    },

    // Central 4-lane spines
    centralNS: { x0: 68.0, x1: 82.0, nbL: 69.75, nbR: 73.25, center: 75.0, sbR: 76.75, sbL: 80.25 },
    centralEW: { z0: 87.0, z1: 102.6, ebL: 88.75, ebR: 92.25, medZ0: 94.0, medZ1: 95.6, wbR: 97.35, wbL: 100.85 },

    // Exact yellow box zones (used for 3D paint, glowing halos & Drive Mode IF #44 detection!)
    yellowBoxes: {
      central:  { x0: 68.0, x1: 82.0, z0: 87.0,  z1: 102.6 },
      small1:   { x0: 68.0, x1: 71.5, z0: 110.6, z1: 117.6 }, // Outside Stn 31/35 corridor!
      small2:   { x0: 22.5, x1: 26.0, z0: 131.5, z1: 137.0 }  // Outside S-Course 4/5 mouth!
    },

    // Exact Slope & Ramp elevation geometry
    slope: { x0: 31.0, crestX0: 43.0, crestX1: 51.0, x1: 63.0, z0: 156.4, z1: 164.6, peakY: 1.50, lane8Z: 158.3, lane51Z: 162.7 },
    ramp:  { x0: 43.0, flatX0: 44.2, flatX1: 49.8, x1: 51.0, lane6Z0: 148.6, lane6Z1: 151.3, lane7Z0: 152.7, lane7Z1: 155.4, peakY: 0.16, lane6Z: 149.95, lane7Z: 154.05 },

    // Exact 49 Station Signposts aligned to strict CAD coordinates
    stations: [
      { num: '50', x: 96.5,  z: 33.2,  zone: 'North Exit / Petrol' },
      { num: '1',  x: 51.2,  z: 50.0,  zone: 'Motorcycle Fig-8' },
      { num: '21', x: 83.2,  z: 51.5,  zone: 'Motorcycle Obstacles' },
      { num: '22', x: 83.2,  z: 56.5,  zone: 'Motorcycle Obstacles' },
      { num: '2',  x: 41.2,  z: 62.5,  zone: 'S-Course North' },
      { num: '3',  x: 27.2,  z: 83.2,  zone: 'S-Course North' },
      { num: '38', x: 41.8,  z: 84.5,  zone: 'S-Course North' },
      { num: '40', x: 99.5,  z: 85.2,  zone: 'NE Slip Road / Moto Curve' },
      { num: '20', x: 123.5, z: 84.5,  zone: 'East Zebra Crossing' },
      { num: '41', x: 108.0, z: 103.5, zone: 'Parallel Parking' },
      { num: '34', x: 51.2,  z: 103.8, zone: 'Vertical Parking' },
      { num: '23', x: 83.2,  z: 103.8, zone: 'Directional Change' },
      { num: '42', x: 108.0, z: 106.2, zone: 'Parallel Parking' },
      { num: '19', x: 123.8, z: 104.2, zone: 'Parallel Parking' },
      { num: '35', x: 51.2,  z: 109.2, zone: 'Vertical Parking' },
      { num: '24', x: 83.2,  z: 115.6, zone: 'Directional Change' },
      { num: '43', x: 109.2, z: 116.8, zone: 'Parallel Parking' },
      { num: '18', x: 123.8, z: 115.6, zone: 'Parallel Parking' },
      { num: '31', x: 66.8,  z: 118.8, zone: 'Vertical Parking / Small Yellow Box' },
      { num: '4',  x: 27.4,  z: 130.5, zone: 'S-Course South' },
      { num: '36', x: 51.2,  z: 124.2, zone: 'Vertical Parking' },
      { num: '45', x: 97.2,  z: 125.6, zone: 'Directional Change' },
      { num: '44', x: 109.2, z: 127.6, zone: 'Parallel Parking' },
      { num: '17', x: 123.8, z: 126.6, zone: 'Parallel Parking' },
      { num: '30', x: 66.8,  z: 133.8, zone: 'Vertical Parking' },
      { num: '5',  x: 27.4,  z: 138.8, zone: 'S-Course South' },
      { num: '52', x: 41.5,  z: 138.8, zone: 'S-Course South' },
      { num: '25', x: 83.2,  z: 138.4, zone: 'Directional Change / Blind Wall' },
      { num: '46', x: 97.4,  z: 137.6, zone: 'Directional Change' },
      { num: '16', x: 123.8, z: 137.8, zone: 'Parallel Parking / Road Humps' },
      { num: '37', x: 51.2,  z: 139.2, zone: 'Vertical Parking' },
      { num: '6',  x: 27.2,  z: 149.8, zone: 'Brake on Ramp' },
      { num: '29', x: 66.8,  z: 149.8, zone: 'Brake on Ramp' },
      { num: '47', x: 102.2, z: 147.8, zone: 'Crank Course North' },
      { num: '15', x: 123.5, z: 147.8, zone: 'Crank Course North' },
      { num: '7',  x: 27.2,  z: 154.0, zone: 'Brake on Ramp' },
      { num: '28', x: 66.8,  z: 154.0, zone: 'Brake on Ramp' },
      { num: '8',  x: 27.2,  z: 158.3, zone: 'Circuit Slope' },
      { num: '51', x: 66.8,  z: 162.7, zone: 'Circuit Slope' },
      { num: '26', x: 83.4,  z: 164.2, zone: 'Crank Course North' },
      { num: '48', x: 102.2, z: 164.2, zone: 'Crank Course North' },
      { num: '27', x: 66.8,  z: 174.0, zone: 'Directional Change South' },
      { num: '49', x: 102.2, z: 174.0, zone: 'Crank Course South' },
      { num: '14', x: 123.5, z: 174.0, zone: 'Crank Course South' },
      { num: '9',  x: 32.5,  z: 189.4, zone: 'Directional Change South' },
      { num: '10', x: 43.2,  z: 189.4, zone: 'Directional Change South' },
      { num: '11', x: 54.6,  z: 189.4, zone: 'Directional Change South' },
      { num: '12', x: 65.5,  z: 189.4, zone: 'Directional Change South' },
      { num: '13', x: 106.8, z: 190.8, zone: 'Crank Course South' }
    ],

    // Populated during buildScene() for real-time Drive Mode kerb collision detection!
    kerbSegments: [],
    islands: []
  };

  // =========================================================================
  // 1b. KERB SURVEY (9 Dec 2026). bbdc-survey-data.js holds every kerb of the real circuit, traced from satellite imagery.
  //     The handbook-era CAD code below still lays out road markings, signs and lights in its own (legacy) coordinates;
  //     warp() carries each legacy point onto the surveyed circuit. Course kerbs, lots, walls, ramp and slope are built
  //     straight from the survey (section S). Without the survey file the builder behaves exactly as before.
  // =========================================================================
  const SURVEY = window.BBDC_SURVEY || null;
  // 16 Dec 2026: kerb tidy. The satellite trace has small steps where a sign, a tree or a shadow sat on the kerb
  // (0.1 to 0.3 m jogs), and the two directional change islands (dc2, dc3) had slanted bay walls and bumps.
  //  1. dc2 and dc3 are redrawn with straight, square bay walls at the traced average positions (rounded ends kept).
  //     The vertical parking islands vp1 to vp3 lose the bumps left by number signs and a tree: straight walls,
  //     round column ends like the clean ones.
  //  2. every other grass island loses steps under 0.12 m: a point that turns the kerb by more than 50 degrees, sits
  //     less than 0.12 m off the line through its neighbours and has an edge under 0.35 m is dropped. Rounded corners
  //     turn only a few degrees per point, and real square corners sit far more than 0.12 m off that line.
  (function tidySurveyKerbs(SV) {
    if (!SV || !SV.islands || SV.__tidy) return;
    SV.__tidy = true;
    const REDRAW = {
      vp1: [[48.36,98.69],[48.12,98.72],[47.88,98.78],[47.66,98.86],[47.44,98.98],[47.24,99.13],[47.07,99.3],[46.92,99.49],[46.79,99.69],[46.69,99.92],[46.63,100.15],[46.59,100.39],[46.55,104.19],[46.55,104.44],[46.59,104.68],[46.67,104.92],[46.77,105.14],[46.91,105.34],[47.07,105.53],[47.25,105.69],[47.46,105.83],[47.68,105.94],[47.91,106.01],[48.16,106.06],[48.38,106.08],[48.63,106.05],[48.84,105.93],[48.99,105.73],[49.04,105.49],[49.11,101.61],[49.16,101.42],[49.3,101.27],[49.5,101.22],[50.91,101.17],[51.12,101.2],[51.31,101.29],[51.45,101.44],[51.55,101.63],[51.58,101.84],[51.51,105.22],[51.53,105.44],[51.6,105.66],[51.72,105.85],[51.88,106.02],[52.07,106.14],[52.28,106.21],[52.51,106.24],[61.6,106.24],[61.84,106.22],[62.07,106.18],[62.3,106.11],[62.51,106.01],[62.72,105.89],[62.9,105.75],[63.07,105.58],[63.21,105.39],[63.34,105.19],[63.43,104.97],[63.5,104.75],[63.54,104.51],[63.55,104.28],[63.54,104.04],[63.45,103.31],[63.51,102],[63.46,101.91],[63.48,101.66],[63.47,101.42],[63.44,101.17],[63.4,100.93],[63.33,100.69],[63.24,100.46],[63.14,100.24],[63.01,100.03],[62.87,99.82],[62.72,99.63],[62.54,99.46],[62.36,99.3],[62.16,99.15],[61.95,99.02],[61.72,98.91],[61.49,98.82],[61.26,98.75],[61.02,98.7],[60.77,98.67],[60.53,98.66]],
      vp2: [[48.4,113.27],[48.16,113.29],[47.93,113.34],[47.71,113.42],[47.5,113.52],[47.3,113.66],[47.13,113.81],[46.97,113.99],[46.84,114.19],[46.73,114.4],[46.66,114.62],[46.61,114.86],[46.59,115.09],[46.6,119.0],[46.6,119.41],[46.69,119.87],[46.95,120.25],[47.33,120.51],[47.79,120.6],[48.25,120.51],[48.63,120.25],[48.89,119.87],[48.98,119.41],[48.98,116.38],[49.01,116.1],[49.15,116.02],[51.08,116.0],[51.3,116.03],[51.47,116.06],[51.53,116.28],[51.53,120.15],[51.57,120.36],[51.69,120.53],[51.87,120.65],[52.08,120.7],[61.61,120.7],[61.85,120.68],[62.09,120.64],[62.31,120.56],[62.53,120.45],[62.73,120.32],[62.91,120.17],[63.07,119.99],[63.2,119.79],[63.31,119.58],[63.39,119.35],[63.44,119.12],[63.46,118.88],[63.5,118.5],[63.5,114.45],[63.41,113.99],[63.15,113.61],[62.77,113.35],[62.31,113.26],[61.85,113.35],[61.47,113.61],[61.21,113.99],[61.12,114.45],[61.12,114.8],[61.12,117.63],[61.08,117.83],[60.98,118.02],[60.8,118.17],[60.58,118.25],[60.33,118.27],[58.86,118.17],[58.68,118.11],[58.54,117.97],[58.49,117.77],[58.49,113.69],[58.48,113.57],[58.43,113.46],[58.36,113.37],[58.27,113.3],[58.16,113.25],[58.04,113.24]],
      vp3: [[48.72,127.68],[48.48,127.7],[48.23,127.74],[48,127.81],[47.77,127.91],[47.56,128.04],[47.36,128.19],[47.18,128.36],[47.02,128.55],[46.89,128.76],[46.78,128.98],[46.7,129.22],[46.65,129.46],[46.63,129.7],[46.65,132.4],[46.65,132.45],[46.74,132.89],[46.99,133.26],[47.36,133.51],[47.8,133.6],[48.24,133.51],[48.61,133.26],[48.86,132.89],[48.95,132.45],[48.98,129.25],[49.02,129.04],[49.12,128.86],[49.28,128.71],[49.47,128.63],[49.68,128.62],[51.1,128.65],[51.3,128.71],[51.46,128.84],[51.55,129.03],[51.57,129.25],[51.57,133.12],[51.6,133.32],[51.7,133.5],[51.85,133.64],[52.04,133.72],[52.24,133.73],[56.5,133.77],[61.3,133.81],[61.54,133.8],[61.78,133.76],[62.01,133.7],[62.23,133.62],[62.45,133.51],[62.65,133.38],[62.83,133.23],[63,133.06],[63.15,132.87],[63.27,132.67],[63.38,132.45],[63.46,132.23],[63.51,131.99],[63.54,131.76],[63.55,131.52],[63.55,129.1],[63.45,128.57],[63.16,128.15],[62.74,127.86],[62.23,127.76],[61.73,127.86],[61.31,128.15],[61.02,128.57],[60.92,129.07],[60.92,129.3],[60.92,132.2],[60.81,132.51],[60.68,132.65],[60.51,132.71],[59.43,132.82],[59.21,132.82],[59.01,132.76],[58.82,132.66],[58.66,132.52],[58.54,132.34],[58.46,132.14],[58.44,131.93],[58.44,128.45],[58.4,128.24],[58.3,128.04],[58.15,127.89],[57.95,127.79],[57.73,127.75]],
      dc2: [[88.2,106.3],[87.85,106.35],[87.5,106.5],[87.25,106.75],[87.1,107.05],[87.05,107.4],
        [87.05,110.85],[86.95,111.1],[86.75,111.25],[86.5,111.3],[84.0,111.3],[83.75,111.25],[83.57,111.1],[83.5,110.85],
        [83.5,106.9],[83.42,106.65],[83.25,106.45],[83.0,106.33],[82.75,106.3],
        [79.74,106.3],[79.51,106.31],[79.28,106.35],[79.06,106.4],[78.84,106.48],[78.63,106.58],[78.44,106.7],[78.27,106.84],
        [78.12,107],[77.98,107.17],[77.88,107.36],[77.79,107.55],[77.74,107.77],[77.68,108],
        [77.6,111.9],[77.71,112.3],[78.0,112.59],[78.4,112.7],[79.23,112.7],[79.63,112.59],[79.92,112.3],[80.03,111.9],
        [80.03,108.2],[80.1,107.95],[80.25,107.8],[80.45,107.75],[82.1,107.75],[82.3,107.8],[82.45,107.95],[82.5,108.15],
        [82.5,112.05],[82.58,112.35],[82.75,112.58],[83.0,112.73],[83.3,112.8],
        [94.91,112.8],[95.14,112.77],[95.36,112.73],[95.58,112.65],[95.78,112.54],[95.97,112.4],[96.14,112.24],[96.28,112.05],
        [96.39,111.85],[96.48,111.64],[96.55,111.41],[96.6,111.18],[96.6,107.0],[96.58,106.79],[96.5,106.6],[96.39,106.45],
        [96.24,106.33],[96.03,106.26],[95.82,106.24]],
      dc3: [[79.47,119.73],[79.23,119.75],[79,119.79],[78.77,119.86],[78.55,119.97],[78.35,120.1],[78.17,120.25],[78,120.43],
        [77.87,120.63],[77.76,120.84],[77.67,121.07],[77.62,121.3],[77.6,121.54],[77.55,125.92],[77.58,126.13],[77.7,126.28],
        [77.91,126.33],[85.91,126.3],[86.13,126.25],[86.35,126.16],[86.54,126.04],[86.72,125.88],[86.86,125.69],[86.96,125.48],
        [87.03,125.26],[87.05,125.04],[87.05,121.93],[87.09,121.71],[87.21,121.52],[87.39,121.38],[87.61,121.28],[89.97,121.25],
        [90.18,121.28],[90.35,121.37],[90.46,121.52],[90.5,121.72],[90.5,125.64],[90.55,125.9],[90.7,126.15],[90.95,126.35],
        [94.41,126.38],[94.65,126.36],[94.89,126.32],[95.12,126.25],[95.34,126.15],[95.56,126.03],[95.75,125.89],[95.93,125.72],
        [96.09,125.54],[96.23,125.34],[96.35,125.12],[96.44,124.9],[96.5,124.66],[96.53,124.42],[96.53,124.18],
        [96.5,120.75],[96.39,120.35],[96.1,120.06],[95.7,119.95],[94.9,119.95],[94.5,120.06],[94.21,120.35],[94.1,120.75],
        [94.1,124.5],[94.05,124.68],[93.9,124.78],[93.7,124.82],[92.96,124.83],[92.71,124.85],[92.47,124.83],[92.23,124.76],
        [92.01,124.64],[91.82,124.49],[91.67,124.3],[91.55,124.08],[91.48,123.85],[91.45,123.6],[91.45,120.43],[91.41,120.19],
        [91.29,119.98],[91.11,119.82],[90.88,119.75],[90.64,119.74]]
    };
    const off = (a, b, c) => { const dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz); return L < 1e-6 ? Math.hypot(b[0] - a[0], b[1] - a[1]) : Math.abs((b[0] - a[0]) * dz - (b[1] - a[1]) * dx) / L; };
    const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
    const turn = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]]; return Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])) * 180 / Math.PI; };
    SV.islands.forEach((isl) => {
      if (REDRAW[isl.id]) { isl.pts = REDRAW[isl.id].map((q) => q.slice()); return; }
      if (isl.kind && isl.kind !== 'grass') return;
      let pts = isl.pts.slice(), changed = true;
      while (changed && pts.length > 8) {
        changed = false;
        for (let i = 0; i < pts.length && pts.length > 8; i++) {
          const a = pts[(i - 1 + pts.length) % pts.length], b = pts[i], c = pts[(i + 1) % pts.length];
          if (off(a, b, c) < 0.12 && Math.min(len(a, b), len(b, c)) < 0.35 && turn(a, b, c) > 50) { pts.splice(i, 1); changed = true; i--; }
        }
      }
      isl.pts = pts;
    });
    // 16 Dec 2026 (satellite cross-check): where a bay-end buffer box meets a directional change island, the real kerb
    // runs straight on into the island side; there is no rounded corner. dc1 bottom-right, dc2 top-right, dc3 bottom-left,
    // dc4 top-left become square corners on the buffer's end kerb line.
    const SQUARE = [
      ['dc1', [95.5, 101.6, 97, 103], [96.7, 102.8]],
      ['dc2', [95.5, 106, 97, 107.1], [96.6, 106.27]],
      ['dc3', [77.3, 125.8, 78.2, 126.5], [77.55, 126.35]],
      ['dc4', [77.3, 129.6, 79.6, 131.6], [77.55, 129.75]]
    ];
    SQUARE.forEach(([id, box, corner]) => {
      const isl = SV.islands.find((q) => q.id === id);
      if (!isl) return;
      const P = isl.pts, inBox = (p) => p[0] >= box[0] && p[0] <= box[2] && p[1] >= box[1] && p[1] <= box[3];
      const idx = P.map((p, i) => (inBox(p) ? i : -1)).filter((i) => i >= 0);
      if (!idx.length) return;
      P.splice(idx[0], idx.length, corner.slice());
    });
    // Kerb stones that are plain concrete, not painted black and white: dc1 has a bare-earth crossing (x 90.8 to 93.5)
    // with an unpainted concrete kerb top and bottom, where the paved pad between dc1 and dc2 meets it.
    SV.plainKerb = [[90.8, 98.4, 93.5, 99.0], [90.8, 102.5, 93.2, 103.1]];
    // 16 Dec 2026 (stone-by-stone check against the current satellite view): real kerb stones are about 0.86 to 1.0 m and
    // are not cut to fit each straight; the pattern runs on and the corner pieces are part stones. Straight runs at the
    // parallel parking, vertical parking and directional change lots: [ax, az, bx, bz, colour of the first piece from a,
    // stone joints in metres from a]. Measured with each run's end anchored to the corner kerb in the same picture.
    SV.stoneRuns = [
      [120.51, 102.25, 112.8, 102.25, "w", [0.58, 1.5, 2.42, 3.34, 4.26, 5.18, 6.1, 7.02]],
      [112.3, 99.72, 105.9, 99.72, "w", [0.435, 1.32, 2.205, 3.09, 3.975, 4.86, 5.745]],
      [104.99, 109.31, 113.3, 109.3, "w", [0.415, 1.3, 2.185, 3.07, 3.955, 4.84, 5.725, 6.61, 7.495]],
      [120.51, 112.75, 112.8, 112.75, "w", [0.505, 1.44, 2.375, 3.31, 4.245, 5.18, 6.115, 7.05]],
      [112.3, 110.17, 105.9, 110.17, "w", [0.49, 1.38, 2.27, 3.16, 4.05, 4.94, 5.83]],
      [104.99, 119.86, 113.3, 119.85, "b", [0.98, 1.905, 2.83, 3.755, 4.68, 5.605, 6.53, 7.455]],
      [113.8, 122.33, 120.4, 122.33, "b", [0.46, 1.365, 2.27, 3.175, 4.08, 4.985, 5.89]],
      [120.511, 123.25, 112.8, 123.25, "w", [0.665, 1.56, 2.455, 3.35, 4.245, 5.14, 6.035, 6.93]],
      [112.3, 120.72, 105.9, 120.72, "w", [0.57, 1.48, 2.39, 3.3, 4.21, 5.12, 6.03]],
      [105.767, 130.35, 113.3, 130.35, "b", [0.28, 1.21, 2.14, 3.07, 4.0, 4.93, 5.86, 6.79]],
      [113.8, 132.88, 120.4, 132.88, "b", [0.32, 1.27, 2.22, 3.17, 4.12, 5.07, 6.02]],
      [39.07, 130.86, 34.83, 130.8, "b", [0.88, 1.875, 2.87, 3.865]],
      [34.91, 128.06, 38.75, 128.12, "b", [0.26, 1.255, 2.25, 3.245]],
      [48.98, 119.41, 49.01, 116.1, "b", [0.44, 1.355, 2.27]],
      [51.53, 116.28, 51.53, 120.15, "b", [0.88, 1.745, 2.61, 3.475]],
      [52.08, 120.7, 61.184, 120.7, "w", [0.525, 1.46, 2.395, 3.33, 4.265, 5.2, 6.135, 7.07, 8.005, 8.94]],
      [58.49, 117.77, 58.48, 113.57, "b", [0.98, 1.845, 2.71, 3.575]],
      [58.16, 113.25, 48.762, 113.269, "w", [0.69, 1.62, 2.55, 3.48, 4.41, 5.34, 6.27, 7.2, 8.13, 9.06]],
      [48.95, 132.45, 48.98, 129.25, "w", [1.075, 2.07]],
      [51.55, 129.03, 51.6, 133.32, "b", [0.46, 1.455, 2.45, 3.445]],
      [52.04, 133.72, 61.02, 133.808, "b", [0.7, 1.625, 2.55, 3.475, 4.4, 5.325, 6.25, 7.175, 8.1]],
      [87.05, 107.997, 87.05, 110.85, "w", [0.335, 1.28, 2.225]],
      [86.5, 111.3, 84.0, 111.3, "w", [0.295, 1.2, 2.105]],
      [83.5, 110.85, 83.5, 106.9, "w", [0.3, 1.26, 2.22, 3.18]],
      [83.0, 106.33, 79.468, 106.317, "w", [0.875, 1.82, 2.765]],
      [80.03, 111.9, 80.03, 108.2, "b", [0.42, 1.355, 2.29, 3.225]],
      [82.5, 108.15, 82.5, 112.05, "b", [0.66, 1.625, 2.59, 3.555]],
      [96.6, 111.18, 96.6, 106.27, "b", [0.68, 1.63, 2.58, 3.53, 4.48]],
      [96.7, 102.4, 96.7, 106.5, "w", [0.515, 1.46, 2.405, 3.35]],
      [77.641, 121.203, 77.55, 126.35, "w", [0.9, 1.82, 2.74, 3.66, 4.58]],
      [77.55, 126.35, 85.91, 126.3, "w", [0.61, 1.56, 2.51, 3.46, 4.41, 5.36, 6.31, 7.26, 8.21]],
      [87.61, 121.28, 90.18, 121.28, "b", [0.9, 1.845]],
      [90.5, 121.72, 90.5, 125.64, "b", [0.9, 1.775, 2.65, 3.525]],
      [91.48, 123.85, 91.41, 120.19, "w", [0.175, 1.04, 1.905, 2.77]],
      [90.88, 119.75, 79.659, 119.73, "w", [0.445, 1.32, 2.195, 3.07, 3.945, 4.82, 5.695, 6.57, 7.445, 8.32, 9.195, 10.07, 10.945]],
      [77.6, 126.0, 77.6, 130.1, "b", [0.66, 1.57, 2.48, 3.39]],
      [96.6, 106.27, 88.721, 106.298, "b", [0.82, 1.77, 2.72, 3.67, 4.62, 5.57, 6.52, 7.47]]
    ];
  })(SURVEY);
  let LEGACY = false, MUTE = false;
  const WARP_X = [[12,12.0],[26,25.95],[43,39.65],[50,46.5],[68,63.7],[82,77.5],[100,96.65],[107,103.7],[125,122.6],[139,137.1]];
  const WARP_Z = {
    A: [[34,34.05],[48,47.2],[86,83.0],[94,90.65],[95.6,91.35],[102.6,98.65],[140.6,133.85],[147.9,140.6],[152.0,143.9],[156.1,147.72],[160.5,152.0],[164.9,155.2],[172.8,162.55],[190.8,178.8],[191.6,179.3],[205.6,193.3]],
    B: [[34,34.05],[48,47.3],[86,83.0],[94,90.65],[95.6,91.35],[102.6,98.6],[110.6,106.2],[117.6,113.2],[125.6,120.7],[132.6,127.2],[140.6,133.85],[147.9,140.6],[152.0,143.9],[156.1,147.72],[160.5,152.0],[164.9,155.2],[172.8,162.55],[190.8,178.8],[191.6,179.3],[205.6,193.3]],
    C: [[34,34.05],[48,47.2],[86,83.0],[94,90.7],[95.6,91.4],[102.6,98.7],[117.6,112.8],[124.6,119.4],[139.6,133.85],[146.6,140.8],[165.6,156.4],[172.6,163.4],[191.6,179.0],[205.6,193.3]],
    D: [[34,34.05],[48,47.2],[86,83.8],[94,90.7],[95.6,91.4],[102.6,98.85],[106.6,102.25],[113.6,109.3],[117.6,112.75],[124.6,119.85],[128.6,123.25],[135.6,130.35],[139.6,133.8],[146.6,140.9],[165.6,156.5],[172.6,163.5],[191.6,179.0],[205.6,193.3]]
  };
  function pw(tbl, v) {
    const n = tbl.length;
    if (v <= tbl[0][0]) return tbl[0][1] + (v - tbl[0][0]);
    if (v >= tbl[n - 1][0]) return tbl[n - 1][1] + (v - tbl[n - 1][0]);
    for (let i = 1; i < n; i++) {
      if (v <= tbl[i][0]) { const a = tbl[i - 1], c = tbl[i]; return a[1] + (c[1] - a[1]) * (v - a[0]) / (c[0] - a[0]); }
    }
    return v;
  }
  // legacy CAD (x, z) -> surveyed world (x, z)
  function warp(x, z) {
    if (!SURVEY) return [x, z];
    const Z = WARP_Z; let zz;
    if (x <= 43) zz = pw(Z.A, z);
    else if (x < 50) { const u = (x - 43) / 7; zz = pw(Z.A, z) * (1 - u) + pw(Z.B, z) * u; }
    else if (x <= 68) zz = pw(Z.B, z);
    else if (x < 82) { const u = (x - 68) / 14; zz = pw(Z.B, z) * (1 - u) + pw(Z.C, z) * u; }
    else if (x <= 100) zz = pw(Z.C, z);
    else if (x < 107) { const u = (x - 100) / 7; zz = pw(Z.C, z) * (1 - u) + pw(Z.D, z) * u; }
    else zz = pw(Z.D, z);
    return [pw(WARP_X, x), zz];
  }
  function warpPose(x, z, yawDeg) {
    if (!SURVEY) return [x, z, yawDeg];
    const r = yawDeg * DEG, p = warp(x, z), q = warp(x + Math.sin(r) * 0.6, z + Math.cos(r) * 0.6);
    return [p[0], p[1], Math.atan2(q[0] - p[0], q[1] - p[1]) / DEG];
  }
  // Public spec in surveyed world coordinates (SPEC above stays in legacy CAD coordinates for the marking code).
  const PUB = (function () {
    if (!SURVEY) return SPEC;
    const fx = (v) => +pw(WARP_X, v).toFixed(2), fzB = (v) => +pw(WARP_Z.B, v).toFixed(2);
    const mapObj = (o, f) => { const r = {}; Object.keys(o).forEach((k) => { r[k] = f(o[k]); }); return r; };
    const fix = SURVEY.stationFix || {};
    return {
      width: SPEC.width, length: SPEC.length, laneW: SPEC.laneW, survey: SURVEY,
      ring: { westX0: fx(12), westX1: fx(26), eastX0: fx(125), eastX1: fx(139), northZ0: fzB(34), northZ1: fzB(48), southZ0: fzB(191.6), southZ1: fzB(205.6) },
      centralNS: mapObj(SPEC.centralNS, fx), centralEW: mapObj(SPEC.centralEW, fzB),
      yellowBoxes: SURVEY.yellowBoxes, slope: SURVEY.slope, ramp: SURVEY.ramp,
      stations: SPEC.stations.map((st) => { const w = fix[st.num] || warp(st.x, st.z); return { num: st.num, x: +w[0].toFixed(2), z: +w[1].toFixed(2), zone: st.zone }; }),
      kerbSegments: [], islands: []
    };
  })();

  // Exact surface elevation Y(x, z) matching the Slope & Ramp geometry (surveyed world coordinates)
  function heightAt(x, z) {
    const sl = PUB.slope;
    if (z >= sl.z0 - 0.1 && z <= sl.z1 + 0.1 && x >= sl.x0 && x <= sl.x1) {
      if (x < sl.crestX0) return sl.peakY * ((x - sl.x0) / (sl.crestX0 - sl.x0));
      if (x <= sl.crestX1) return sl.peakY;
      return sl.peakY * (1 - (x - sl.crestX1) / (sl.x1 - sl.crestX1));
    }
    const rm = PUB.ramp;
    const inRamp = (z >= rm.lane6Z0 - 0.08 && z <= rm.lane6Z1 + 0.08) || (z >= rm.lane7Z0 - 0.08 && z <= rm.lane7Z1 + 0.08);
    if (inRamp && x >= rm.x0 && x <= rm.x1) {
      if (x < rm.flatX0) return rm.peakY * ((x - rm.x0) / (rm.flatX0 - rm.x0));
      if (x <= rm.flatX1) return rm.peakY;
      return rm.peakY * (1 - (x - rm.flatX1) / (rm.x1 - rm.flatX1));
    }
    return 0.0;
  }

  // =========================================================================
  // 2. FAST BATCHED GEOMETRY ACCUMULATOR (15 DRAW CALLS TOTAL -> LOCKED 60FPS!)
  // =========================================================================
  class GeoBatch {
    constructor() {
      this.pos = [];
      this.norm = [];
    }
    addTri(ax, ay, az, bx, by, bz, cx, cy, cz) {
      if (MUTE) return;
      if (LEGACY) {
        let w = warp(ax, az); ax = w[0]; az = w[1];
        w = warp(bx, bz); bx = w[0]; bz = w[1];
        w = warp(cx, cz); cx = w[0]; cz = w[1];
      }
      const ux = bx - ax, uy = by - ay, uz = bz - az;
      const vx = cx - ax, vy = cy - ay, vz = cz - az;
      let nx = uy * vz - uz * vy;
      let ny = uz * vx - ux * vz;
      let nz = ux * vy - uy * vx;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len; ny /= len; nz /= len;
      this.pos.push(ax, ay, az, bx, by, bz, cx, cy, cz);
      this.norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    }
    addQuad(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz) {
      this.addTri(ax, ay, az, bx, by, bz, cx, cy, cz);
      this.addTri(ax, ay, az, cx, cy, cz, dx, dy, dz);
    }
    // Flat horizontal rectangle on XZ at elevation y (CCW facing +Y!)
    addFlatRect(x0, z0, x1, z1, y) {
      this.addQuad(x0, y, z0, x0, y, z1, x1, y, z1, x1, y, z0);
    }
    // Oriented flat strip on XZ from (ax,az) to (bx,bz) of width w at elevation y (guaranteed +Y upward normal!)
    addFlatStrip(ax, az, bx, bz, w, y) {
      const dx = bx - ax, dz = bz - az;
      const len = Math.hypot(dx, dz);
      if (len < 1e-4) return;
      const px = (-dz / len) * (w * 0.5);
      const pz = (dx / len) * (w * 0.5);
      this.addQuad(
        ax + px, y, az + pz,
        bx + px, y, bz + pz,
        bx - px, y, bz - pz,
        ax - px, y, az - pz
      );
    }
    // Oriented 3D box along segment (ax,az)->(bx,bz), width w, from y0 to y1 (guaranteed outward CCW normals!)
    addSegBox(ax, az, bx, bz, w, y0a, y1a, y0b, y1b) {
      if (y0b === undefined) { y0b = y0a; y1b = y1a; }
      const dx = bx - ax, dz = bz - az;
      const len = Math.hypot(dx, dz);
      if (len < 1e-4) return;
      const px = (-dz / len) * (w * 0.5);
      const pz = (dx / len) * (w * 0.5);
      // 4 corners at A (L=a+p, R=a-p) and B (L=b+p, R=b-p)
      const aLx = ax + px, aLz = az + pz, aRx = ax - px, aRz = az - pz;
      const bLx = bx + px, bLz = bz + pz, bRx = bx - px, bRz = bz - pz;
      // Top (+Y)
      this.addQuad(aLx, y1a, aLz, bLx, y1b, bLz, bRx, y1b, bRz, aRx, y1a, aRz);
      // Left side (+p outward)
      this.addQuad(aLx, y0a, aLz, bLx, y0b, bLz, bLx, y1b, bLz, aLx, y1a, aLz);
      // Right side (-p outward)
      this.addQuad(bRx, y0b, bRz, aRx, y0a, aRz, aRx, y1a, aRz, bRx, y1b, bRz);
      // End cap A (-dir outward)
      this.addQuad(aRx, y0a, aRz, aLx, y0a, aLz, aLx, y1a, aLz, aRx, y1a, aRz);
      // End cap B (+dir outward)
      this.addQuad(bLx, y0b, bLz, bRx, y0b, bRz, bRx, y1b, bRz, bLx, y1b, bLz);
    }
    addBox(x0, y0, z0, x1, y1, z1) {
      // Top (+Y)
      this.addQuad(x0, y1, z0, x0, y1, z1, x1, y1, z1, x1, y1, z0);
      // North (-Z outward)
      this.addQuad(x0, y0, z0, x0, y1, z0, x1, y1, z0, x1, y0, z0);
      // South (+Z outward)
      this.addQuad(x1, y0, z1, x1, y1, z1, x0, y1, z1, x0, y0, z1);
      // West (-X outward)
      this.addQuad(x0, y0, z1, x0, y1, z1, x0, y1, z0, x0, y0, z0);
      // East (+X outward)
      this.addQuad(x1, y0, z0, x1, y1, z0, x1, y1, z1, x1, y0, z1);
    }
    // Triangulate arbitrary simple 2D polygon in XZ (handles concave islands cleanly via THREE.ShapeUtils!)
    addFlatPoly(pts, y) {
      if (pts.length < 3) return;
      const clean = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const prev = clean.length ? clean[clean.length - 1] : null;
        if (!prev || Math.hypot(p[0] - prev[0], p[1] - prev[1]) > 1e-3) clean.push(p);
      }
      if (clean.length > 2 && Math.hypot(clean[0][0] - clean[clean.length - 1][0], clean[0][1] - clean[clean.length - 1][1]) <= 1e-3) {
        clean.pop();
      }
      if (clean.length < 3) return;
      const contour = clean.map((p) => new THREE.Vector2(p[0], p[1]));
      const faces = THREE.ShapeUtils.triangulateShape(contour, []);
      for (let i = 0; i < faces.length; i++) {
        const [ia, ib, ic] = faces[i];
        const a = clean[ia], b = clean[ib], c = clean[ic];
        // Ensure upward (+Y) normal in Three.js XZ plane (cross product (b-a)x(c-a) has y = (bz-az)*(cx-ax) - (bx-ax)*(cz-az) > 0)
        const ny = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
        if (ny >= 0) this.addTri(a[0], y, a[1], b[0], y, b[1], c[0], y, c[1]);
        else this.addTri(a[0], y, a[1], c[0], y, c[1], b[0], y, b[1]);
      }
    }
    toMesh(material, castShadow, receiveShadow) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.norm, 3));
      const m = new THREE.Mesh(geo, material);
      m.castShadow = !!castShadow;
      m.receiveShadow = receiveShadow !== false;
      return m;
    }
  }

  // 13 Dec 2026: batch with per-vertex colours (slope shading and chevrons, concrete pads). Set .c = [r, g, b] (or setHex) before adding.
  class ColBatch extends GeoBatch {
    constructor() { super(); this.col = []; this.c = [1, 1, 1]; }
    addTri(ax, ay, az, bx, by, bz, cx, cy, cz) {
      const n0 = this.pos.length;
      super.addTri(ax, ay, az, bx, by, bz, cx, cy, cz);
      for (let i = n0; i < this.pos.length; i += 3) this.col.push(this.c[0], this.c[1], this.c[2]);
    }
    setHex(hex) { const k = new THREE.Color(hex); this.c = [k.r, k.g, k.b]; return this; }
    toMesh(material, castShadow, receiveShadow) {
      const m = super.toMesh(material, castShadow, receiveShadow);
      m.geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
      return m;
    }
  }

  // Helper: sample circular arc points in XZ
  function arcPts(cx, cz, r, a0Deg, a1Deg, steps) {
    const out = [];
    for (let i = 0; i <= steps; i++) {
      const a = (a0Deg + (a1Deg - a0Deg) * (i / steps)) * DEG;
      out.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
    }
    return out;
  }

  // Helper: rounded rectangle polygon in XZ
  function roundedRectPts(x0, z0, x1, z1, r, segs) {
    segs = segs || 5;
    r = Math.min(r, (x1 - x0) * 0.45, (z1 - z0) * 0.45);
    if (r <= 0.05) return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
    return [
      ...arcPts(x1 - r, z0 + r, r, -90, 0, segs),
      ...arcPts(x1 - r, z1 - r, r, 0, 90, segs),
      ...arcPts(x0 + r, z1 - r, r, 90, 180, segs),
      ...arcPts(x0 + r, z0 + r, r, 180, 270, segs)
    ];
  }

  // =========================================================================
  // 3. BUILD COMPLETE STRICT-DIMENSION 3D CIRCUIT SCENE
  // =========================================================================
  function buildScene(buildOpts) {
    buildOpts = buildOpts || {};
    PUB.kerbSegments = [];
    PUB.islands = [];
    PUB.kerbStones = [];
    PUB.kerbPaths = [];
    LEGACY = !!SURVEY; MUTE = false;

    const root = new THREE.Group();
    root.name = 'BBDC_Strict_CAD_Circuit';
    // Objects the legacy code places by position (signs, lights, buildings) are moved onto the surveyed circuit at the end.
    const legacyObjs = [];
    const rootAdd = root.add.bind(root);
    root.add = function () {
      if (MUTE) return root;
      for (let i = 0; i < arguments.length; i++) { if (LEGACY) legacyObjs.push(arguments[i]); rootAdd(arguments[i]); }
      return root;
    };

    const signalNodes = {};

    const bAsphalt = new GeoBatch();
    const bGrass = new GeoBatch();
    const bKerbW = new GeoBatch();
    const bKerbB = new GeoBatch();
    const bPaintW = new GeoBatch();
    const bPaintY = new GeoBatch();
    const bConcrete = new GeoBatch();
    const bSteel = new GeoBatch();
    const bWall = new GeoBatch();
    const bDarkBarrier = new GeoBatch();
    const bBuilding = new GeoBatch();
    const bRoof = new GeoBatch();
    const bTrunk = new GeoBatch();
    const bFoliage = new GeoBatch();
    const bTeal = new GeoBatch();
    const bSlope = new ColBatch(); // 13 Dec 2026: slope 8/51 (shaded top, chevron walls)
    const bPad = new ColBatch();   // 13 Dec 2026: measured concrete pads
    const bRail = new GeoBatch();  // 14 Dec 2026: measured ramp rail (own material so Stage 3 can darken it)

    // Helper: add alternating B&W 0.15m raised kerb blocks along a polyline (closed or open)
    function addKerbLine(pts, closed, opts) {
      if (SURVEY && LEGACY) return; // legacy kerbs are replaced by the survey
      opts = opts || {};
      const h = opts.h || 0.15;
      const w = opts.w || 0.22;
      const blk = opts.blk || 0.60;
      const followH = !!opts.followHeight;
      const recordCol = opts.collider !== false;
      const n = closed ? pts.length : pts.length - 1;
      let phase = 0;
      for (let i = 0; i < n; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % pts.length];
        const dx = b[0] - a[0], dz = b[1] - a[1];
        const len = Math.hypot(dx, dz);
        if (len < 0.02) continue;
        if (recordCol) PUB.kerbSegments.push([a[0], a[1], b[0], b[1], w * 0.5]);
        const pieces = Math.max(1, Math.round(len / blk));
        for (let k = 0; k < pieces; k++) {
          const u0 = k / pieces, u1 = (k + 1) / pieces;
          const x0 = a[0] + dx * u0, z0 = a[1] + dz * u0;
          const x1 = a[0] + dx * u1, z1 = a[1] + dz * u1;
          const yA = followH ? heightAt(x0, z0) : 0;
          const yB = followH ? heightAt(x1, z1) : 0;
          const target = (phase % 2 === 0) ? bKerbW : bKerbB;
          target.addSegBox(x0, z0, x1, z1, w, yA, yA + h, yB, yB + h);
          phase++;
        }
      }
    }

    // Helper: add a raised grass island (y=0.15) completely bordered by crisp B&W kerbs!
    function addGrassIsland(pts, opts) {
      if (SURVEY && LEGACY) return; // legacy islands are replaced by the survey
      bGrass.addFlatPoly(pts, 0.15);
      addKerbLine(pts, true, opts);
      PUB.islands.push(pts);
    }

    // Helper: dashed road line on XZ
    function addDashed(ax, az, bx, bz, w, dash, gap, batch, y) {
      batch = batch || bPaintW;
      y = y || 0.018;
      const dx = bx - ax, dz = bz - az;
      const len = Math.hypot(dx, dz);
      if (len < 0.05) return;
      const ux = dx / len, uz = dz / len;
      let s = 0;
      while (s < len) {
        const s1 = Math.min(len, s + dash);
        batch.addFlatStrip(ax + ux * s, az + uz * s, ax + ux * s1, az + uz * s1, w, y);
        s += dash + gap;
      }
    }

    // Helper: double-dashed Give-Way line across a lane/course exit!
    function addGiveWay(ax, az, bx, bz) {
      const dx = bx - ax, dz = bz - az;
      const len = Math.hypot(dx, dz);
      if (len < 0.1) return;
      const nx = (-dz / len) * 0.22, nz = (dx / len) * 0.22;
      addDashed(ax + nx, az + nz, bx + nx, bz + nz, 0.14, 0.45, 0.35, bPaintW, 0.020);
      addDashed(ax - nx, az - nz, bx - nx, bz - nz, 0.14, 0.45, 0.35, bPaintW, 0.020);
    }

    // Helper: solid Stop Line
    function addStopLine(ax, az, bx, bz) {
      bPaintW.addFlatStrip(ax, az, bx, bz, 0.34, 0.022);
    }

    // Helper: painted Singapore LHT directional lane arrow (type: 'S' | 'L' | 'R' | 'SL' | 'SR')
    // yawDeg: 0 = +Z (South), 90 = +X (East), 180 = -Z (North), -90 = -X (West)
    function addArrow(cx, cz, yawDeg, type) {
      const rad = yawDeg * DEG;
      const sy = Math.sin(rad), cy = Math.cos(rad);
      // Local +z = forward, local +x = LEFT
      const toW = (lx, lz) => [cx + lz * sy + lx * cy, cz + lz * cy - lx * sy];
      const quad = (p0, p1, p2, p3) => {
        const a = toW(p0[0], p0[1]), b = toW(p1[0], p1[1]), c = toW(p2[0], p2[1]), d = toW(p3[0], p3[1]);
        const ny = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
        if (ny >= 0) bPaintW.addQuad(a[0], 0.020, a[1], b[0], 0.020, b[1], c[0], 0.020, c[1], d[0], 0.020, d[1]);
        else bPaintW.addQuad(a[0], 0.020, a[1], d[0], 0.020, d[1], c[0], 0.020, c[1], b[0], 0.020, b[1]);
      };
      const tri = (p0, p1, p2) => {
        const a = toW(p0[0], p0[1]), b = toW(p1[0], p1[1]), c = toW(p2[0], p2[1]);
        const ny = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
        if (ny >= 0) bPaintW.addTri(a[0], 0.020, a[1], b[0], 0.020, b[1], c[0], 0.020, c[1]);
        else bPaintW.addTri(a[0], 0.020, a[1], c[0], 0.020, c[1], b[0], 0.020, b[1]);
      };
      // Main shaft
      quad([-0.14, -1.35], [0.14, -1.35], [0.14, 0.55], [-0.14, 0.55]);
      if (type === 'S' || type === 'SL' || type === 'SR') {
        tri([-0.46, 0.48], [0.46, 0.48], [0.0, 1.38]);
      }
      if (type === 'L' || type === 'SL' || type === 'LR') {
        quad([0.08, -0.08], [0.08, 0.22], [0.72, 0.22], [0.72, -0.08]);
        tri([0.65, -0.34], [0.65, 0.48], [1.22, 0.07]);
      }
      if (type === 'R' || type === 'SR' || type === 'LR') {
        quad([-0.72, -0.08], [-0.72, 0.22], [-0.08, 0.22], [-0.08, -0.08]);
        tri([-0.65, -0.34], [-0.65, 0.48], [-1.22, 0.07]);
      }
    }

    // Helper: yellow cross-hatch box junction
    function addYellowBox(x0, z0, x1, z1) {
      if (SURVEY && LEGACY) return; // drawn from the survey instead
      const y = 0.021;
      const bw = 0.22;
      bPaintY.addFlatStrip(x0, z0, x1, z0, bw, y);
      bPaintY.addFlatStrip(x1, z0, x1, z1, bw, y);
      bPaintY.addFlatStrip(x1, z1, x0, z1, bw, y);
      bPaintY.addFlatStrip(x0, z1, x0, z0, bw, y);
      // Diagonal X + criss-cross lattice inside
      bPaintY.addFlatStrip(x0, z0, x1, z1, 0.16, y);
      bPaintY.addFlatStrip(x1, z0, x0, z1, 0.16, y);
      const w = x1 - x0, h = z1 - z0;
      if (w > 6 && h > 6) {
        const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
        bPaintY.addFlatStrip(x0, mz, mx, z0, 0.14, y);
        bPaintY.addFlatStrip(mx, z1, x1, mz, 0.14, y);
        bPaintY.addFlatStrip(x0, mz, mx, z1, 0.14, y);
        bPaintY.addFlatStrip(mx, z0, x1, mz, 0.14, y);
      }
    }

    // Helper: zigzag line (for Zebra Crossing approaches!)
    function addZigZag(x, z0, z1, amp, segLen) {
      const n = Math.max(2, Math.round(Math.abs(z1 - z0) / segLen));
      const dz = (z1 - z0) / n;
      for (let i = 0; i < n; i++) {
        const za = z0 + i * dz, zb = z0 + (i + 1) * dz;
        const xa = x + (i % 2 === 0 ? -amp : amp);
        const xb = x + ((i + 1) % 2 === 0 ? -amp : amp);
        bPaintW.addFlatStrip(xa, za, xb, zb, 0.16, 0.021);
      }
    }

    // =========================================================================
    // A. BASE TERRAIN & FULL CIRCUIT ASPHALT SURFACE
    // =========================================================================
    if (!buildOpts.skipBaseGrass) {
      bGrass.addFlatRect(-35, -20, 200, 245, -0.05);
    }

    if (SURVEY) MUTE = true; // outer ring, perimeter kerb and Gate 50 driveway come from the survey
    // Main circuit asphalt polygon with clean rounded 14m outer ring corners + NE Gate 50 exit/entry spur!
    const R_OUT = 14.0;
    const nwArc = arcPts(12.0 + R_OUT, 34.0 + R_OUT, R_OUT, 180, 270, 10);
    const neArc = arcPts(139.0 - 20.0, 48.0 + 18.0, 20.0, -52, 0, 10);
    const seArc = arcPts(139.0 - R_OUT, 205.6 - R_OUT, R_OUT, 0, 90, 10);
    const swArc = arcPts(12.0 + R_OUT, 205.6 - R_OUT, R_OUT, 90, 180, 10);
    const outerRingPoly = [
      ...nwArc,
      [96.0, 34.0],
      // NE Gate 50 perpendicular straight exit/entry road toward Guard House / Bukit Batok West Ave 5
      [118.0, 12.0], [134.0, 28.0], [123.5, 38.5],
      ...neArc,
      ...seArc,
      ...swArc
    ];
    bAsphalt.addFlatPoly(outerRingPoly, 0.0);

    // COMPLETE OUTER PERIMETER RAISED B&W KERBS AROUND THE CIRCUIT — LEAVING GATE 50 MOUTH ([118,12]..[134,28]) OPEN!
    const openPerimeterKerb = [
      [134.0, 28.0],
      [123.5, 38.5],
      ...neArc,
      ...seArc,
      ...swArc,
      ...nwArc,
      [96.0, 34.0],
      [118.0, 12.0]
    ];
    addKerbLine(openPerimeterKerb, false, { h: 0.16, w: 0.26, blk: 0.75 });

    // Gate 50 Straight Exit/Entry Driveway Markings (Perpendicular to Bukit Batok West Ave 5):
    // Center divider from Station 50 [106, 40] straight NE to Gate 50 Stop Line [125, 21]
    bPaintW.addFlatStrip(106.0, 40.0, 125.0, 21.0, 0.18, 0.020);
    // Solid white STOP line across exiting (NW) half ONLY (removed conflicting Give-Way line!)
    addStopLine(118.6, 12.6, 125.6, 19.6);
    // Painted white "STOP" road legend behind Gate 50 Stop Line facing exiting drivers!
    (function addGate50StopPaint() {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, 256, 128);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 84px Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('STOP', 128, 66);
      const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(4.2, 2.1),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
      );
      m.rotation.order = 'YXZ';
      m.rotation.y = -Math.PI / 4; // Local -Z (top of text) points NE (+1, -1) straight out Gate 50!
      m.rotation.x = -Math.PI / 2;
      m.position.set(121.4, 0.024, 19.6);
      root.add(m);
    })();
    // Directional arrows aligned on Gate 50 driving track: Straight OUT NE (yaw=135°) & Straight IN SW -> Left SE (yaw=-45°)
    addArrow(114.5, 25.5, 135, 'S');
    addArrow(120.5, 31.5, -45, 'SL');
    MUTE = false;

    // Single/double yellow outer edge lines along West, North, East, South perimeter verges
    bPaintY.addFlatStrip(12.35, 48.0, 12.35, 191.6, 0.14, 0.018);
    bPaintY.addFlatStrip(26.0, 34.35, 95.0, 34.35, 0.14, 0.018);
    bPaintY.addFlatStrip(138.65, 66.0, 138.65, 191.6, 0.14, 0.018);
    bPaintY.addFlatStrip(26.0, 205.25, 125.0, 205.25, 0.14, 0.018);

    // =========================================================================
    // B. STRICT 4-LANE OUTER RING ROAD MARKINGS & SINGAPORE LHT ARROWS
    // =========================================================================
    // West 4-lane road (X=12..26: NB=13.75,17.25 | Solid 19.0 | SB=20.75,24.25)
    addDashed(15.5, 48.0, 15.5, 191.6, 0.13, 3.0, 3.0);
    bPaintW.addFlatStrip(19.0, 48.0, 19.0, 191.6, 0.18, 0.019); // Solid center line!
    addDashed(22.5, 48.0, 22.5, 191.6, 0.13, 3.0, 3.0);
    // West NB arrows (heading North = 180°) & SB arrows (heading South = 0°) — Handbook p. 208
    [68, 114, 144, 178].forEach((z) => {
      addArrow(13.75, z, 180, 'S');
      addArrow(17.25, z, 180, z === 114 ? 'SR' : 'S');
      addArrow(20.75, z, 0, 'S');
      addArrow(24.25, z, 0, (z === 68 || z === 114 || z === 144) ? 'SL' : 'S');
    });

    // North 4-lane road (Z=34..48: EB=35.75,39.25 | Solid 41.0 | WB=42.75,46.25) — Handbook p. 208
    addDashed(26.0, 37.5, 96.0, 37.5, 0.13, 3.0, 3.0);
    bPaintW.addFlatStrip(26.0, 41.0, 96.0, 41.0, 0.18, 0.019);
    addDashed(26.0, 44.5, 96.0, 44.5, 0.13, 3.0, 3.0);
    [40, 62, 85].forEach((x) => {
      addArrow(x, 35.75, 90, x === 85 ? 'SL' : 'S'); // Left turn into Gate 50 exit at x=85!
      addArrow(x, 39.25, 90, x === 62 ? 'SR' : 'S');
      addArrow(x, 42.75, -90, 'S');
      addArrow(x, 46.25, -90, x === 85 ? 'SL' : 'S');
    });

    // East 4-lane road (X=125..139: NB=126.75,130.25 | Solid 132.0 | SB=133.75,137.25)
    // Break lane lines cleanly around Zebra Crossing (Z=72..76) + Zig-Zag zones (Z=61..70.4 & Z=77.6..86.0) + Central E-W mouth (Z=87..102)
    addDashed(128.5, 102.6, 128.5, 191.6, 0.13, 3.0, 3.0);
    bPaintW.addFlatStrip(132.0, 102.6, 132.0, 191.6, 0.18, 0.019);
    addDashed(135.5, 102.6, 135.5, 191.6, 0.13, 3.0, 3.0);
    [108, 125, 152, 176].forEach((z) => {
      addArrow(126.75, z, 180, 'SL');
      addArrow(130.25, z, 180, 'S');
      addArrow(133.75, z, 0, 'S');
      addArrow(137.25, z, 0, 'S');
    });

    // South 4-lane road (Z=191.6..205.6: EB=193.35,196.85 | Solid 198.6 | WB=200.35,203.85) — Handbook p. 208
    addDashed(26.0, 195.1, 125.0, 195.1, 0.13, 3.0, 3.0);
    bPaintW.addFlatStrip(26.0, 198.6, 125.0, 198.6, 0.18, 0.019);
    addDashed(26.0, 202.1, 125.0, 202.1, 0.13, 3.0, 3.0);
    [45, 74, 108].forEach((x) => {
      addArrow(x, 193.35, 90, 'SL');  // Left into Dir Change 9-12, Central N-S, Crank 13!
      addArrow(x, 196.85, 90, 'S');
      addArrow(x, 200.35, -90, 'SR'); // Right into Crank 13, Central N-S, Dir Change 9-12 (p. 208)!
      addArrow(x, 203.85, -90, 'S');
    });

    // Curved corner centerlines on NW, SW, SE ring bends!
    for (const [cx, cz, a0, a1] of [
      [26.0, 48.0, 180, 270],
      [26.0, 191.6, 90, 180],
      [125.0, 191.6, 0, 90]
    ]) {
      const cPts = arcPts(cx, cz, 7.0, a0, a1, 12);
      for (let i = 0; i < cPts.length - 1; i++) {
        bPaintW.addFlatStrip(cPts[i][0], cPts[i][1], cPts[i + 1][0], cPts[i + 1][1], 0.18, 0.019);
      }
      const d1 = arcPts(cx, cz, 3.5, a0, a1, 12);
      const d2 = arcPts(cx, cz, 10.5, a0, a1, 12);
      for (let i = 0; i < d1.length - 1; i += 2) {
        bPaintW.addFlatStrip(d1[i][0], d1[i][1], d1[i + 1][0], d1[i + 1][1], 0.13, 0.019);
        bPaintW.addFlatStrip(d2[i][0], d2[i][1], d2[i + 1][0], d2[i + 1][1], 0.13, 0.019);
      }
    }

    // =========================================================================
    // C. CENTRAL N-S SPINE (4 LANES = 14.0m) & CENTRAL E-W SPINE (7.0 + 1.6 + 7.0m)
    // =========================================================================
    // Central N-S Spine (X=68..82: NB=69.75, 73.25 | Solid 75.0 | SB=76.75, 80.25)
    addDashed(71.5, 48.5, 71.5, 86.2, 0.13, 2.5, 2.5);
    bPaintW.addFlatStrip(75.0, 48.5, 75.0, 86.2, 0.18, 0.019);
    addDashed(78.5, 48.5, 78.5, 86.2, 0.13, 2.5, 2.5);

    addDashed(71.5, 103.4, 71.5, 191.0, 0.13, 2.5, 2.5);
    bPaintW.addFlatStrip(75.0, 103.4, 75.0, 191.0, 0.18, 0.019);
    addDashed(78.5, 103.4, 78.5, 191.0, 0.13, 2.5, 2.5);

    // Central N-S Spine LHT Lane Arrows & T-Junction Stop Lines (matching Handbook p. 128, p. 129 & p. 208!)
    addStopLine(68.0, 48.5, 75.0, 48.5);   // Northbound stop line at North Perimeter T-junction!
    addStopLine(75.0, 191.0, 82.0, 191.0); // Southbound stop line at South Perimeter T-junction!
    addArrow(69.75, 53.5,  180, 'L');  addArrow(73.25, 53.5,  180, 'LR'); // Dual left-turn onto North Ring (p.129 & p.208)!
    addArrow(69.75, 68.0,  180, 'S');  addArrow(73.25, 68.0,  180, 'S');
    addArrow(76.75, 68.0,  0,   'S');  addArrow(80.25, 68.0,  0,   'S');
    addArrow(76.75, 81.5,  0,   'SR'); addArrow(80.25, 81.5,  0,   'SL');
    addArrow(69.75, 107.2, 180, 'SL'); addArrow(73.25, 107.2, 180, 'SR');
    addArrow(69.75, 130.0, 180, 'S');  addArrow(73.25, 130.0, 180, 'S');
    addArrow(76.75, 122.0, 0,   'S');  addArrow(80.25, 122.0, 0,   'S');
    addArrow(69.75, 168.0, 180, 'SL'); addArrow(73.25, 168.0, 180, 'SR');
    addArrow(76.75, 185.5, 0,   'LR'); addArrow(80.25, 185.5, 0,   'L');  // South T-junction (p.208)!

    // Central E-W Spine Raised B&W-Kerbed Median Islands (Z=94.0..95.6)
    addGrassIsland(roundedRectPts(27.0, 94.0, 66.5, 95.6, 0.75, 4));
    addGrassIsland(roundedRectPts(83.5, 94.0, 123.5, 95.6, 0.75, 4));

    // Keep-Left Painted Median Cap strictly west of rounded kerb nose (Station 3/38, Handbook p. 130!)
    bPaintW.addFlatStrip(25.9, 94.35, 26.55, 94.8, 0.16, 0.020);
    bPaintW.addFlatStrip(25.9, 95.25, 26.55, 94.8, 0.16, 0.020);

    // Central E-W Spine Lane Dividers (North of median = EB 88.75 & 92.25; South of median = WB 97.35 & 100.85)
    addDashed(27.2, 90.5, 67.2, 90.5, 0.13, 2.5, 2.5);
    addDashed(27.2, 99.1, 67.2, 99.1, 0.13, 2.5, 2.5);
    addDashed(82.8, 90.5, 124.5, 90.5, 0.13, 2.5, 2.5);
    addDashed(82.8, 99.1, 124.5, 99.1, 0.13, 2.5, 2.5);

    // Accurate Singapore LHT Arrows & Outer T-Junction Stop Lines on Central E-W Spine (EB = 90°, WB = -90° — p. 129, p. 130 & p. 208!)
    addStopLine(27.2, 95.7, 27.2, 102.5);   // WB stop line flush with kerb nose at West Perimeter T-junction!
    addStopLine(124.4, 87.0, 124.4, 94.0);  // EB stop line at East Perimeter T-junction!
    // West arm EB (no right turn into raised median at X=40; SL/SR at Central Light X=58!)
    addArrow(40.0, 88.75, 90, 'S');   addArrow(40.0, 92.25, 90, 'S');
    addArrow(58.0, 88.75, 90, 'SL');  addArrow(58.0, 92.25, 90, 'SR');
    // West arm WB (strict R & L at West Perimeter T-junction X=35 — NO straight into fence! p.130 & p.208)
    addArrow(35.0, 97.35, -90, 'R');  addArrow(35.0, 100.85, -90, 'L');
    addArrow(58.0, 97.35, -90, 'S');  addArrow(58.0, 100.85, -90, 'S');
    // East arm EB (no right turn into raised median at X=96; L / LR at East Spine T-junction X=116!)
    addArrow(96.0, 88.75, 90, 'S');   addArrow(96.0, 92.25, 90, 'S');
    addArrow(116.0, 88.75, 90, 'L');  addArrow(116.0, 92.25, 90, 'LR');
    // East arm WB (SR / SL at Central Light X=92; S / SL past Sign 41 at X=114 — p.208!)
    addArrow(92.0, 97.35, -90, 'SR'); addArrow(92.0, 100.85, -90, 'SL');
    addArrow(114.0, 97.35, -90, 'S'); addArrow(114.0, 100.85, -90, 'SL');

    // 4-Way Central Junction Solid Stop Lines & All 3 Official Yellow Boxes!
    addStopLine(68.0, 103.4, 75.0, 103.4); // NB stop line
    addStopLine(75.0, 86.2,  82.0, 86.2);  // SB stop line
    addStopLine(67.2, 87.0,  67.2, 94.0);  // EB stop line
    addStopLine(82.8, 95.6,  82.8, 102.6); // WB stop line

    const yb = SPEC.yellowBoxes;
    addYellowBox(yb.central.x0, yb.central.z0, yb.central.x1, yb.central.z1);
    addYellowBox(yb.small1.x0,  yb.small1.z0,  yb.small1.x1,  yb.small1.z1);
    addYellowBox(yb.small2.x0,  yb.small2.z0,  yb.small2.x1,  yb.small2.z1);

    // =========================================================================
    // D. INTERNAL 7.0 m CORRIDOR MARKINGS, ARROWS & STOP LINES (p. 208, p. 128-131!)
    // =========================================================================
    // West Internal Corridor (X=43..50, center X=46.5 — Authentic Singapore LHT: West half = NB, East half = SB!)
    addDashed(46.5, 48.5, 46.5, 86.2, 0.12, 2.0, 2.0);
    addDashed(46.5, 103.4, 46.5, 140.4, 0.12, 2.0, 2.0);
    addStopLine(43.2, 48.5, 46.5, 48.5);   // NB stop line at North Ring (p. 208)
    addStopLine(46.5, 86.4, 49.8, 86.4);   // SB stop line on East half approaching Central E-W (p. 130 & p. 208)
    addStopLine(43.2, 103.2, 46.5, 103.2); // NB stop line on West half approaching Central E-W (p. 208)
    addStopLine(46.5, 140.2, 49.8, 140.2); // SB stop line above Stn 37 approaching Ramp corridor (p. 208)
    addArrow(44.75, 53.0,  180, 'LR');     // NB T-junction onto North Ring
    addArrow(48.25, 81.5,  0,   'L');      // SB left turn onto Central E-W (p. 130 & p. 208)
    addArrow(44.75, 107.0, 180, 'L');      // NB left turn onto Central E-W WB (p. 208)
    addArrow(44.75, 122.0, 180, 'S');
    addArrow(48.25, 122.0, 0,   'S');
    addArrow(48.25, 136.0, 0,   'LR');     // SB exit above Stn 37 (p. 208)

    // East Internal Corridor between Directional Change (X=100) & Parallel Parking (X=107) — ONE-WAY SOUTHBOUND (Handbook p. 128, 130, 131, 208!)
    addDashed(103.5, 103.4, 103.5, 139.2, 0.12, 2.0, 2.0);
    // SOLID STOP LINE WITHOUT STOP SIGN strictly between Blind Walls Stn 46 & Stn 16 (Z=139.4 — p. 128 & p. 131!)
    addStopLine(100.2, 139.4, 106.8, 139.4);
    addArrow(105.25, 112.0, 0, 'SL');  // Southbound left lane: straight on, or left AFTER sign 42/43/44 into a two-way parallel lane
    addArrow(101.75, 112.0, 0, 'SR');  // Southbound right lane -> Right turn BEFORE sign 45 (p. 130)!
    addArrow(105.25, 122.0, 0, 'SL');
    addArrow(101.75, 122.0, 0, 'SR');
    addArrow(105.25, 134.5, 0, 'L');   // Left lane MUST turn LEFT at Blind Wall stop line (p. 128, 130, 131, 208!)
    addArrow(101.75, 134.5, 0, 'SR');  // Right lane goes Straight or Right at Blind Wall stop line (p. 128, 131!)

    // Vertical Parking Center-West Horizontal Corridors (Z=110.6..117.6, 125.6..132.6, 140.6..147.6)
    // Authentic Singapore LHT: North half (cz - 1.75) = Eastbound (+90°) + East stop line; South half (cz + 1.75) = Westbound (-90°) + West stop line!
    [114.1, 129.1, 144.1].forEach((cz) => {
      addDashed(50.5, cz, 67.2, cz, 0.12, 2.0, 2.0);
      addStopLine(67.4, cz - 3.3, 67.4, cz);   // EB stop line on North half
      addStopLine(50.2, cz, 50.2, cz + 3.3);   // WB stop line on South half
      // Eastbound (North half): the p.208 map paints an arrow only in the third corridor. The first two have no arrow,
      // which is why a car leaving the lane in front of 35 may go left, right or straight across into Dir. Change 23.
      if (cz > 140) addArrow(62.0, cz - 1.75,  90, 'LR');
      addArrow(55.5, cz + 1.75, -90, 'LR');    // Westbound (South half)
    });

    // Corridor between Dir Change 23/24 & 25/45 (Z=117.6..124.6 — Handbook p. 128 bottom!):
    addDashed(82.8, 121.1, 99.6, 121.1, 0.12, 2.0, 2.0);
    addStopLine(99.6, 117.8, 99.6, 121.1);     // EB stop line on North half
    addStopLine(82.6, 121.1, 82.6, 124.4);     // WB SOLID STOP LINE WITHOUT STOP SIGN (Handbook p. 128!)
    addArrow(94.5, 119.35, 90, 'SR');          // EB: "Go straight or right turn" (NO left into 1-way SB corridor! p. 128)
    // Note: WB South half (Z=122.85) intentionally has NO lane arrow per Handbook p. 128 ("No lane markings or signs - give way, straight/right/left")!

    // Parallel Parking Access Corridors (Handbook p. 130 & p. 208):
    // The 3 lanes (Z=110.1, 121.1, 132.1) are TWO-WAY with a dashed centre line (p.128 lower picture, p.130 lower picture, p.208 map).
    // South half = Westbound (in from East Spine after sign 18/17/16, lot 18/17/16 on the left); North half = Eastbound
    // (in from the southbound corridor after sign 42/43/44, or straight across from the Dir. Change 45/46 exit; lot 42/43/44 on the left).
    [[110.1, 'L'], [121.1, 'SL'], [132.1, 'SL']].forEach(([cz, arrType]) => {
      addDashed(107.8, cz, 124.4, cz, 0.12, 2.0, 2.0);
      addStopLine(107.4, cz, 107.4, cz + 3.3);       // WB (South half) stop line at the West exit onto the southbound corridor
      addStopLine(124.6, cz - 3.3, 124.6, cz);       // EB (North half) stop line at the East Spine (p.208)
      addArrow(111.6, cz + 1.75, -90, arrType);      // WB arrows as drawn on p.130 & p.208: lane 1 left only, lanes 2 & 3 straight or left
    });

    // Blind Wall Major E-W Cross Corridor (Z=139.6..146.6, continuous X=82.6..124.6 — Handbook p. 128, p. 131 & p. 208!):
    // Continuous major cross-road past Blind Walls 46 & 16; stop lines ONLY at outer Central N-S (82.6) & East Spine (124.6) ends!
    addDashed(82.8, 143.1, 124.4, 143.1, 0.12, 2.0, 2.0);
    addStopLine(124.6, 139.8, 124.6, 143.1);   // EB stop line on North half at East Spine
    addStopLine(82.6, 143.1, 82.6, 146.4);     // WB stop line on South half at Central N-S Spine
    addArrow(118.5, 141.35,  90, 'LR');        // Eastbound (North half, p. 208)
    addArrow(88.5,  144.85, -90, 'LR');        // Westbound (South half — Left or Right onto Central N-S Spine, p. 128 & p. 208!)

    // South Cross-Corridors: Slope-to-DirChange-South (Z=165.2..172.8) & Crank-N-to-Crank-S (Z=165.6..172.6) — Authentic Singapore LHT!
    addDashed(26.5, 169.0, 67.2, 169.0, 0.12, 2.2, 2.2);
    addStopLine(67.4, 165.6, 67.4, 169.0);     // EB stop line on North half
    addStopLine(26.4, 169.0, 26.4, 172.4);     // WB stop line on South half
    addArrow(60.5, 167.25,  90, 'LR'); addArrow(33.0, 170.75, -90, 'LR');

    addDashed(82.8, 169.1, 124.4, 169.1, 0.12, 2.2, 2.2);
    addStopLine(124.6, 165.8, 124.6, 169.1);   // EB stop line on North half
    addStopLine(82.6, 169.1, 82.6, 172.4);     // WB stop line on South half
    addArrow(118.5, 167.35,  90, 'LR'); addArrow(88.5, 170.85, -90, 'LR');

    // =========================================================================
    // E. STRICT 3.50 m UNIFORM 'S' COURSES (#4 South & #2 North)
    //    (sections E to K are the handbook-era course blocks: with the survey loaded they are muted and section S draws the real ones)
    // =========================================================================
    if (SURVEY) MUTE = true;
    function buildSCourse(zOffset, stnEntrySide) {
      // Exact 3.50m CLEAR asphalt between inner kerb faces (0.22m kerb -> 3.72m center-to-center: R_in=3.34m, R_out=7.06m!)
      // C1 = (32.5, 129.0 + zOffset), C2 = (36.88, 118.68 + zOffset)
      const z0 = 102.6 + zOffset;
      const z1 = 140.6 + zOffset;
      const c1x = 32.5, c1z = 129.0 + zOffset;
      const c2x = 36.88, c2z = 118.68 + zOffset;
      const rIn = 3.34, rOut = 7.06;

      // WEST/NORTH island (left side of the S-curve as you drive South->North)
      // Entry north edge Z = 132.45+zOff -> arc around C1 (rIn, 90° -> -45°) -> straight -> arc around C2 (rOut, 135° -> 270°) -> exit north edge Z=111.73+zOff
      const westPoly = [
        [26.0, z0],
        [43.0, z0],
        [43.0, c2z - rOut],
        ...arcPts(c2x, c2z, rOut, 270, 135, 16),
        ...arcPts(c1x, c1z, rIn, -45, 90, 16),
        [26.0, c1z + rIn]
      ];
      addGrassIsland(westPoly, { blk: 0.50 });

      // EAST/SOUTH island (right side of the S-curve)
      // Entry south edge Z = 135.95+zOff -> arc around C1 (rOut, 90° -> -45°) -> straight -> arc around C2 (rIn, 135° -> 270°) -> exit south edge Z=115.23+zOff
      const eastPoly = [
        [26.0, c1z + rOut],
        ...arcPts(c1x, c1z, rOut, 90, -45, 16),
        ...arcPts(c2x, c2z, rIn, 135, 270, 16),
        [43.0, c2z - rIn],
        [43.0, z1],
        [26.0, z1]
      ];
      addGrassIsland(eastPoly, { blk: 0.50 });

      // Double-dashed Give-Way line ONLY at each S-Course EXIT mouth (Handbook p. 142 & p. 208!):
      // S-Course #4 (south) exits East at X=42.75; S-Course #2 (north) exits West at Stn 3 (X=26.25)!
      if (stnEntrySide === 'south') {
        addGiveWay(42.75, c2z - rOut + 0.15, 42.75, c2z - rIn - 0.15);
      } else {
        addGiveWay(26.25, c1z + rIn + 0.15, 26.25, c1z + rOut - 0.15);
      }
    }
    buildSCourse(0.0, 'south');    // S-Course #4 (Stations 4, 5, 52: Z=102.6..140.6)
    buildSCourse(-54.6, 'north');  // S-Course #2 (Stations 2, 3, 38: Z=48.0..86.0)

    // =========================================================================
    // F. MOTORCYCLE FIGURE-8 BLOCK (Station 1, X=50..68, Z=48..86)
    // =========================================================================
    addGrassIsland(roundedRectPts(50.0, 48.0, 68.0, 56.5, 1.5, 5));
    addGrassIsland(roundedRectPts(50.0, 59.5, 56.2, 72.5, 1.0, 4));
    addGrassIsland(roundedRectPts(61.8, 59.5, 68.0, 72.5, 1.0, 4));
    addGrassIsland(roundedRectPts(50.0, 75.5, 68.0, 86.0, 1.5, 5));
    // Two clean Fig-8 circular kerb rings inside
    addGrassIsland(arcPts(59.0, 62.5, 2.2, 0, 355, 16), { blk: 0.45 });
    addGrassIsland(arcPts(59.0, 69.5, 2.2, 0, 355, 16), { blk: 0.45 });

    // =========================================================================
    // G. STRICT 2.60 × 5.00 m VERTICAL PARKING (Center-West 30–37 & South 9–12, 27)
    // =========================================================================
    // Island 1 (34/35): Z=102.6..110.6, Bay 35 opens SOUTH at X=[54.2..56.8], Z=[105.6..110.6]
    addGrassIsland([
      [50.0, 102.6], [68.0, 102.6], [68.0, 110.6],
      [56.8, 110.6], [56.8, 105.6], [54.2, 105.6], [54.2, 110.6],
      [50.0, 110.6]
    ]);
    bPaintW.addFlatStrip(54.2, 110.6, 56.8, 110.6, 0.14, 0.020);

    // Island 2 (31/36): Z=117.6..125.6, Bay 31 opens NORTH (X=[61.2..63.8], Z=[117.6..122.6]), Bay 36 opens SOUTH (X=[54.2..56.8], Z=[120.6..125.6])
    addGrassIsland([
      [50.0, 117.6], [61.2, 117.6], [61.2, 122.6], [63.8, 122.6], [63.8, 117.6], [68.0, 117.6],
      [68.0, 125.6], [56.8, 125.6], [56.8, 120.6], [54.2, 120.6], [54.2, 125.6], [50.0, 125.6]
    ]);
    bPaintW.addFlatStrip(61.2, 117.6, 63.8, 117.6, 0.14, 0.020);
    bPaintW.addFlatStrip(54.2, 125.6, 56.8, 125.6, 0.14, 0.020);

    // Island 3 (30/37): Z=132.6..140.6, Bay 30 opens NORTH (X=[61.2..63.8]), Bay 37 opens SOUTH (X=[54.2..56.8])
    addGrassIsland([
      [50.0, 132.6], [61.2, 132.6], [61.2, 137.6], [63.8, 137.6], [63.8, 132.6], [68.0, 132.6],
      [68.0, 140.6], [56.8, 140.6], [56.8, 135.6], [54.2, 135.6], [54.2, 140.6], [50.0, 140.6]
    ]);
    bPaintW.addFlatStrip(61.2, 132.6, 63.8, 132.6, 0.14, 0.020);
    bPaintW.addFlatStrip(54.2, 140.6, 56.8, 140.6, 0.14, 0.020);

    // Directional Change South (Stations 9, 10, 11, 12, 27: X=26.0..68.0, Z=172.8..190.8 — Handbook p. 146–149 & p. 208!)
    // 3 crisp T-recess Directional Change bays opening south onto South Perimeter (3.50m shafts + 3.40x5.00m East reversing recesses!)
    addGrassIsland([
      [26.0, 172.8], [68.0, 172.8], [68.0, 190.8],
      // Bay 11/12 shaft (X=58.0..61.5) + East recess (X=61.5..66.5, Z=180.7..184.1 = 3.40m wide!)
      [61.5, 190.8], [61.5, 184.1], [66.5, 184.1], [66.5, 180.7], [61.5, 180.7], [61.5, 176.2], [58.0, 176.2], [58.0, 190.8],
      // Bay 10/11 shaft (X=46.5..50.0) + East recess (X=50.0..55.0, Z=180.7..184.1 = 3.40m wide!)
      [50.0, 190.8], [50.0, 184.1], [55.0, 184.1], [55.0, 180.7], [50.0, 180.7], [50.0, 176.2], [46.5, 176.2], [46.5, 190.8],
      // Bay 9/10 shaft (X=35.0..38.5) + East recess (X=38.5..43.5, Z=180.7..184.1 = 3.40m wide!)
      [38.5, 190.8], [38.5, 184.1], [43.5, 184.1], [43.5, 180.7], [38.5, 180.7], [38.5, 176.2], [35.0, 176.2], [35.0, 190.8],
      [26.0, 190.8]
    ]);
    [35.0, 46.5, 58.0].forEach((bx) => addGiveWay(bx + 0.15, 190.55, bx + 3.35, 190.55));

    // =========================================================================
    // H. STRICT DIRECTIONAL CHANGE BAYS (23/24 & 25/45/46) + 2.35 m BLIND WALLS
    // =========================================================================
    // North Block (23/24: X=82..100, Z=102.6..117.6):
    // Strict 4.00m main bay (Z=105.6..109.6, X=82..96.4) + 3.40x5.20m South T-Recess (X=87.6..91.0, Z=109.6..114.8)!
    addGrassIsland([
      [82.0, 102.6], [100.0, 102.6], [100.0, 117.6], [82.0, 117.6],
      [82.0, 109.6], [87.6, 109.6], [87.6, 114.8], [91.0, 114.8], [91.0, 109.6],
      [96.4, 109.6], [96.4, 105.6], [82.0, 105.6]
    ]);
    addGiveWay(82.25, 105.8, 82.25, 109.4);
    // Dead-end marker hut at NE end of Dir Change 23/24 (p. 208 dark square!)
    bWall.addBox(96.5, 0.0, 105.6, 99.6, 2.15, 109.6);

    // South Block (25/45/46: X=82..100, Z=124.6..139.6):
    // Strict 4.00m main bay entering from East (Z=132.4..136.4, X=85.6..100) + 3.40x5.20m North T-Recess (X=91.0..94.4, Z=127.2..132.4)!
    addGrassIsland([
      [82.0, 124.6], [100.0, 124.6], [100.0, 132.4],
      [94.4, 132.4], [94.4, 127.2], [91.0, 127.2], [91.0, 132.4],
      [85.6, 132.4], [85.6, 136.4], [100.0, 136.4], [100.0, 139.6], [82.0, 139.6]
    ]);
    addGiveWay(99.75, 132.6, 99.75, 136.2);
    // Dead-end marker hut at SW end of Dir Change 25/45 (p. 208 dark square!)
    bWall.addBox(82.2, 0.0, 132.4, 85.5, 2.15, 136.4);

    // OFFICIAL 2.35 m L-SHAPED BLIND WALLS FLANKING STATION 46 & STATION 16 STOP LINE (Handbook p. 128, p. 131 & p. 208 hatched strips!)
    // Blind Wall #1 (Stn 46 SE corner of 25/46 island — blocks view of Eastbound traffic from Stn 25!)
    bWall.addBox(92.5, 0.0, 138.9, 99.7, 2.35, 139.55);
    bWall.addBox(99.1, 0.0, 136.7, 99.7, 2.35, 139.55);
    // Blind Wall #2 (Stn 16 SW corner of 16 island — blocks view of Westbound traffic from Stn 16!)
    bWall.addBox(107.3, 0.0, 138.9, 113.5, 2.35, 139.55);
    bWall.addBox(107.3, 0.0, 136.7, 107.9, 2.35, 139.55);

    // =========================================================================
    // I. 5.50 × 2.50 m CLEAR-INTERIOR PARALLEL PARKING LOTS (42, 18/43, 17/44, 16) — BBDC Handbook p. 152
    // =========================================================================
    // Every bay is 5.50 m long x 2.50 m deep, the lot size drawn in the BBDC handbook (p. 152). The 5.50 m runs from the
    // front kerb face to the wheel stopper, which sits at the very rear of the lot against the rear kerb and spans its width.
    // Official BBDC Wheel Stopper (Handbook p. 152–160): PERPENDICULAR to the road at the rear end of the lot,
    // split into BLACK (inner/kerb half) and YELLOW (outer/road half). The rear overhang passes over it and the low kerb.
    function addParallelIsland(z0, z1, openNorth, customBx0, southWestLot) {
      const x0 = 107.0, x1 = 125.0;
      const bx0 = customBx0 != null ? customBx0 : 115.14;
      const bx1 = bx0 + 5.92; // 0.11 kerb + 5.50 m clear (front kerb face to stopper face) + 0.20 stopper + 0.11 kerb
      const depth = 2.61;     // 2.61 - 0.11 = 2.50m exact clear interior depth!
      const sx = bx1 - 0.21;  // stopper centre: its 0.20 m bar sits right against the rear kerb face
      if (openNorth) {
        // Optional second lot on the SOUTH-WEST side (43 on the 18 island, 44 on the 17 island, p.130 & p.208): it opens south onto
        // the next lane's Eastbound half, so an eastbound car parks on its LEFT. Wheel stopper at the WEST (rear) end.
        const sw0 = 108.6, sw1 = sw0 + 5.92;
        const southEdge = southWestLot
          ? [[sw1, z1], [sw1, z1 - depth], [sw0, z1 - depth], [sw0, z1]]
          : [];
        addGrassIsland([
          [x0, z0], [bx0, z0], [bx0, z0 + depth], [bx1, z0 + depth], [bx1, z0], [x1, z0],
          [x1, z1], ...southEdge, [x0, z1]
        ]);
        if (southWestLot) {
          bPaintW.addFlatStrip(sw0, z1, sw1, z1, 0.14, 0.020);
          const sxw = sw0 + 0.21;
          bKerbB.addBox( sxw - 0.10, 0.0, z1 - depth + 0.12, sxw + 0.10, 0.14, z1 - depth * 0.50);
          bPaintY.addBox(sxw - 0.10, 0.0, z1 - depth * 0.50, sxw + 0.10, 0.14, z1 - 0.12);
        }
        bPaintW.addFlatStrip(bx0, z0, bx1, z0, 0.14, 0.020);
        // Outer/road half (North) = YELLOW, Inner/kerb half (South) = BLACK (Handbook p. 154, 157, 160)
        bPaintY.addBox(sx - 0.10, 0.0, z0 + 0.12, sx + 0.10, 0.14, z0 + depth * 0.50);
        bKerbB.addBox( sx - 0.10, 0.0, z0 + depth * 0.50, sx + 0.10, 0.14, z0 + depth - 0.12);
      } else {
        addGrassIsland([
          [x0, z0], [x1, z0], [x1, z1],
          [bx1, z1], [bx1, z1 - depth], [bx0, z1 - depth], [bx0, z1], [x0, z1]
        ]);
        bPaintW.addFlatStrip(bx0, z1, bx1, z1, 0.14, 0.020);
        // Inner/kerb half (North) = BLACK, Outer/road half (South) = YELLOW
        bKerbB.addBox( sx - 0.10, 0.0, z1 - depth + 0.12, sx + 0.10, 0.14, z1 - depth * 0.50);
        bPaintY.addBox(sx - 0.10, 0.0, z1 - depth * 0.50, sx + 0.10, 0.14, z1 - 0.12);
      }
    }
    addParallelIsland(102.6, 106.6, false, 109.25); // Stn 41/42/19 (SW bay under 42 per p. 208!)
    addParallelIsland(113.6, 117.6, true, null, true); // Stn 43/18: lot 18 opens North (lane 1, westbound cars); lot 43 opens South (lane 2, eastbound cars)
    addParallelIsland(124.6, 128.6, true, null, true); // Stn 44/17: lot 17 opens North (lane 2, westbound cars); lot 44 opens South (lane 3, eastbound cars)
    addParallelIsland(135.6, 139.6, true);         // Stn 16       (opens North onto WB lane Z=133.5 -> left-side parallel park!)

    // =========================================================================
    // J. STRICT 3.50 m CLEAR-WIDTH UNIFORM CRANK COURSES (North 26/47/48/15 & South 13/14/49)
    // =========================================================================
    function buildDoubleCrankBlock(z0, z1) {
      // Exact 3.50m CLEAR asphalt between inner kerb faces (0.22m kerb -> 3.72m center-to-center!)
      const zMid0 = (z0 + z1) * 0.5 - 1.86;
      const zMid1 = (z0 + z1) * 0.5 + 1.86;
      // Track 1: Entry North (47/49) X=[97.39..101.11] -> Middle -> Exit South X=[85.89..89.61]
      // Track 2: Entry South (48/13) X=[107.39..111.11] -> Middle -> Exit North (15/14) X=[117.39..121.11]

      // Island A (West outer L-block)
      addGrassIsland([
        [82.0, z0], [97.39, z0], [97.39, zMid0], [85.89, zMid0], [85.89, z1], [82.0, z1]
      ]);
      // Island B (Center S/Z divider between Track 1 & Track 2)
      addGrassIsland([
        [101.11, z0], [117.39, z0], [117.39, zMid0], [107.39, zMid0], [107.39, z1],
        [89.61, z1], [89.61, zMid1], [101.11, zMid1]
      ]);
      // Island C (East outer L-block)
      addGrassIsland([
        [121.11, z0], [125.0, z0], [125.0, z1], [111.11, z1], [111.11, zMid1], [121.11, zMid1]
      ]);
      // Double-dashed Give-Way lines strictly at EXIT mouths (Track 1 South exit & Track 2 North exit — Handbook p. 139 & p. 208!)
      addGiveWay(86.10, z1 - 0.25, 89.40, z1 - 0.25);
      addGiveWay(117.60, z0 + 0.25, 120.90, z0 + 0.25);
    }
    buildDoubleCrankBlock(146.6, 165.6); // Crank Course North (26, 47, 48, 15)
    buildDoubleCrankBlock(172.6, 191.6); // Crank Course South (13, 14, 49)

    // =========================================================================
    // K. BRAKE ON RAMP (6/29 & 7/28) + CIRCUIT SLOPE (8/51) — FULL RAISED KERBS!
    // =========================================================================
    const rm = SPEC.ramp;
    // Outer raised B&W concrete kerb walls framing Ramp Lanes 6/29 & 7/28 + dashed white center divider (Handbook p. 167 & p. 208!)
    addKerbLine([[26.0, 147.9], [68.0, 147.9]], false, { h: 0.18, w: 0.50, blk: 0.80 });
    addDashed(26.5, 152.0, 42.5, 152.0, 0.13, 2.0, 2.0);
    addDashed(51.5, 152.0, 67.5, 152.0, 0.13, 2.0, 2.0);
    addKerbLine([[26.0, 156.1], [68.0, 156.1]], false, { h: 0.18, w: 0.50, blk: 0.80 });

    // Steel Ramp Platforms (Lane 6/29 & Lane 7/28) — exact 0.16m sloped wedges + flat top + run-off edge paint!
    [[rm.lane6Z0, rm.lane6Z1], [rm.lane7Z0, rm.lane7Z1]].forEach(([rz0, rz1]) => {
      // West ramp wedge (x0 -> flatX0)
      bSteel.addQuad(rm.x0, 0.005, rz0, rm.x0, 0.005, rz1, rm.flatX0, rm.peakY, rz1, rm.flatX0, rm.peakY, rz0);
      // Flat top plateau
      bSteel.addFlatRect(rm.flatX0, rz0, rm.flatX1, rz1, rm.peakY);
      // East ramp wedge (flatX1 -> x1)
      bSteel.addQuad(rm.flatX1, rm.peakY, rz0, rm.flatX1, rm.peakY, rz1, rm.x1, 0.005, rz1, rm.x1, 0.005, rz0);
      // Side walls of platform
      bSteel.addQuad(rm.flatX0, 0, rz0, rm.flatX0, rm.peakY, rz0, rm.flatX1, rm.peakY, rz0, rm.flatX1, 0, rz0);
      bSteel.addQuad(rm.flatX1, 0, rz1, rm.flatX1, rm.peakY, rz1, rm.flatX0, rm.peakY, rz1, rm.flatX0, 0, rz1);
      // Yellow run-off edge warning strips
      bPaintY.addFlatStrip(rm.flatX0, rz0 + 0.08, rm.flatX1, rz0 + 0.08, 0.12, rm.peakY + 0.008);
      bPaintY.addFlatStrip(rm.flatX0, rz1 - 0.08, rm.flatX1, rz1 - 0.08, 0.12, rm.peakY + 0.008);
      // Center alignment guide line & arrow
      const cz = (rz0 + rz1) * 0.5;
      addDashed(28.0, cz, rm.x0 - 0.5, cz, 0.10, 1.4, 1.4);
      addDashed(rm.x1 + 0.5, cz, 66.0, cz, 0.10, 1.4, 1.4);
      addArrow(35.0, cz, 90, 'S');
      // Striped Ramp Marker Poles flanking the stop line (cleanly on the side kerbs, NEVER blocking the middle of the lane!)
      [[rm.x0 - 0.4, rz0 - 0.22], [rm.x0 - 0.4, rz1 + 0.22], [rm.x1 + 0.4, rz0 - 0.22], [rm.x1 + 0.4, rz1 + 0.22]].forEach(([px, pz]) => {
        for (let s = 0; s < 6; s++) {
          const tgt = s % 2 === 0 ? bKerbB : bKerbW;
          tgt.addBox(px - 0.05, s * 0.30, pz - 0.05, px + 0.05, (s + 1) * 0.30, pz + 0.05);
        }
      });
    });

    // Circuit Slope Lanes 8 (EB) & 51 (WB) — 1.50m smooth ramp/crest/descent + FULL RAISED KERBS!
    const sl = SPEC.slope;
    const slopeSegs = 16;
    for (let i = 0; i < slopeSegs; i++) {
      const xa = sl.x0 + (sl.x1 - sl.x0) * (i / slopeSegs);
      const xb = sl.x0 + (sl.x1 - sl.x0) * ((i + 1) / slopeSegs);
      const ya = heightAt(xa, sl.lane8Z);
      const yb = heightAt(xb, sl.lane8Z);
      bConcrete.addQuad(xa, ya + 0.005, sl.z0, xa, ya + 0.005, sl.z1, xb, yb + 0.005, sl.z1, xb, yb + 0.005, sl.z0);
    }
    // Side walls under the raised slope embankment (strict outward normals!)
    const addSlopeSide = (zEdge, southOutward) => {
      const pts = [[sl.x0, 0], [sl.crestX0, sl.peakY], [sl.crestX1, sl.peakY], [sl.x1, 0]];
      for (let i = 0; i < pts.length - 1; i++) {
        if (southOutward) {
          bConcrete.addQuad(pts[i + 1][0], 0, zEdge, pts[i + 1][0], pts[i + 1][1], zEdge, pts[i][0], pts[i][1], zEdge, pts[i][0], 0, zEdge);
        } else {
          bConcrete.addQuad(pts[i][0], 0, zEdge, pts[i][0], pts[i][1], zEdge, pts[i + 1][0], pts[i + 1][1], zEdge, pts[i + 1][0], 0, zEdge);
        }
      }
    };
    addSlopeSide(sl.z0, false);
    addSlopeSide(sl.z1, true);

    // Raised B&W kerbs following the 1.50m elevation along Slope center divider & south wall!
    const slopeKerbX = [];
    for (let x = 26.0; x <= 68.01; x += 2.0) slopeKerbX.push(x);
    addKerbLine(slopeKerbX.map((x) => [x, 160.5]), false, { h: 0.20, w: 0.45, blk: 0.80, followHeight: true });
    addKerbLine(slopeKerbX.map((x) => [x, 164.9]), false, { h: 0.20, w: 0.45, blk: 0.80, followHeight: true });

    // Slope stop marker lines (on gradient at X=40.5 for EB Lane 8, X=53.5 for WB Lane 51) + bottom stop lines!
    const yMark8 = heightAt(40.5, sl.lane8Z);
    bPaintY.addFlatStrip(40.5, 156.6, 40.5, 160.1, 0.36, yMark8 + 0.025);
    const yMark51 = heightAt(53.5, sl.lane51Z);
    bPaintY.addFlatStrip(53.5, 160.9, 53.5, 164.4, 0.36, yMark51 + 0.025);
    addStopLine(67.2, 156.6, 67.2, 160.2); // Bottom stop line Station 51!
    addStopLine(26.8, 160.8, 26.8, 164.5); // Bottom stop line Station 8!
    addArrow(29.0, sl.lane8Z, 90, 'S');
    addArrow(65.0, sl.lane51Z, -90, 'S');

    // =========================================================================
    // L. NE SLIP ROAD (STRICT 3.85m CLEAR CHANNEL!), MOTORCYCLE AREA, ZEBRA & HUMPS
    // =========================================================================
    MUTE = false;
    // NE Triangular Slip Island (X=82..90, Z=79..86.4)
    addGrassIsland([
      [82.0, 79.0], [89.8, 86.4], [82.0, 86.4]
    ], { blk: 0.50 });

    if (SURVEY) MUTE = true; // the real north-east corner is the hedge strip and the car park (survey)
    // Curved Motorcycle Barrier Wall (1.40m tall) cleanly 3.85m NE of the Slip Island!
    // Center (98.5, 70.0), radius 14.2m -> arc from 180° (84.3, 70.0) to 90° (98.5, 84.2) + straight east to (102.0, 84.2)
    const wallPts = [...arcPts(98.5, 70.0, 14.2, 180, 90, 18), [102.0, 84.2]];
    for (let i = 0; i < wallPts.length - 1; i++) {
      bDarkBarrier.addSegBox(wallPts[i][0], wallPts[i][1], wallPts[i + 1][0], wallPts[i + 1][1], 0.32, 0.0, 1.40);
      SPEC.kerbSegments.push([wallPts[i][0], wallPts[i][1], wallPts[i + 1][0], wallPts[i + 1][1], 0.20]);
    }
    // Motorcycle east barrier wall beside Station 20 & outer curved motorcycle wall
    const motoOuterWall = [...arcPts(97.0, 80.0, 26.5, -90, 0, 16), [123.5, 86.2], [112.0, 86.2]];
    for (let i = 0; i < motoOuterWall.length - 1; i++) {
      bDarkBarrier.addSegBox(motoOuterWall[i][0], motoOuterWall[i][1], motoOuterWall[i + 1][0], motoOuterWall[i + 1][1], 0.30, 0.0, 1.10);
    }
    // Slip Road chevron hatching & Double-Dashed Give-Way line at merge!
    for (let k = 0; k < 5; k++) {
      const cx = 86.5 + k * 0.9, cz = 83.2 + k * 0.65;
      bPaintW.addFlatStrip(cx - 0.5, cz + 0.5, cx + 0.5, cz - 0.5, 0.18, 0.020);
    }
    addGiveWay(90.5, 86.7, 94.5, 86.7);

    // Motorcycle Obstacles (Stations 21 / 22: plank + bumpy bars)
    bConcrete.addBox(86.0, 0.0, 56.0, 98.0, 0.08, 56.5);
    for (let b = 0; b < 6; b++) {
      bKerbW.addBox(92.0 + b * 1.1, 0.0, 52.0, 92.4 + b * 1.1, 0.09, 54.5);
    }

    MUTE = false;
    // ZEBRA CROSSING + DOUBLE ZIG-ZAG LINES STRICTLY INSIDE EAST SPINE NORTH OF CENTRAL E-W (X=125.0..139.0, Z=72..76 — Handbook p. 208!)
    const zebraZ0 = 72.0, zebraZ1 = 76.0;
    for (let sx = 125.6; sx <= 138.2; sx += 1.25) {
      bPaintW.addFlatRect(sx, zebraZ0, sx + 0.62, zebraZ1, 0.022);
    }
    addStopLine(125.0, zebraZ1 + 1.2, 132.0, zebraZ1 + 1.2); // NB pedestrian stop line (Z=77.2)
    addStopLine(132.0, zebraZ0 - 1.2, 139.0, zebraZ0 - 1.2); // SB pedestrian stop line (Z=70.8)
    // Zig-zag lines (strictly north of Central E-W T-junction Z=87.0!)
    [125.5, 132.0, 138.5].forEach((zx) => {
      addZigZag(zx, 61.0, zebraZ0 - 1.6, 0.35, 1.8);
      addZigZag(zx, zebraZ1 + 1.6, 86.0, 0.35, 1.8);
    });

    // Flashing Belisha Beacons flanking Zebra Crossing on West & East kerbs!
    const belishaGroup = new THREE.Group();
    belishaGroup.name = 'Belisha_Beacon_Amber_Glow';
    [124.5, 139.5].forEach((bx) => {
      for (let s = 0; s < 8; s++) {
        (s % 2 === 0 ? bKerbB : bKerbW).addBox(bx - 0.06, s * 0.30, 73.94, bx + 0.06, (s + 1) * 0.30, 74.06);
      }
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 14, 12),
        new THREE.MeshBasicMaterial({ color: 0xffb703 })
      );
      orb.position.set(bx, 2.60, 74.0);
      belishaGroup.add(orb);
    });
    root.add(belishaGroup);
    signalNodes['Belisha_Beacon_Amber_Glow'] = belishaGroup;

    // 3 YELLOW-AND-BLACK ROAD HUMPS STRICTLY INSIDE EAST SPINE OUTSIDE STN 16 (X=125.2..138.8, Z=138.0..141.5)!
    [138.2, 139.8, 141.4].forEach((hz) => {
      for (let hx = 125.2; hx < 138.6; hx += 1.1) {
        const tgt = Math.round(hx * 10) % 2 === 0 ? bPaintY : bKerbB;
        tgt.addBox(hx, 0.0, hz - 0.28, Math.min(138.8, hx + 1.1), 0.09, hz + 0.28);
      }
    });

    // =========================================================================
    // M. 4-WAY CENTRAL TRAFFIC SIGNALS (INDEPENDENT NB / SB+ARROW / EW + GANTRIES!)
    //    Faithfully matches Official BBDC Handbook p. 128 & Singapore LTA standards:
    //    - NB (NW gantry + SW near-side): 3-aspect R/A/G WITHOUT right-turn arrow
    //    - SB (SE gantry + NE near-side): 4-aspect R/A/G + PROTECTED Green Right Arrow (→)
    //    - EB (NE gantry + NW near-side) & WB (SW gantry + SE near-side): 3-aspect R/A/G
    // =========================================================================
    const sigNames = [
      'NB_Signal_Red_Glow', 'NB_Signal_Amber_Glow', 'NB_Signal_Green_Glow',
      'SB_Signal_Red_Glow', 'SB_Signal_Amber_Glow', 'SB_Signal_Green_Glow', 'SB_Signal_RightArrow_Glow',
      'EW_Signal_Red_Glow', 'EW_Signal_Amber_Glow', 'EW_Signal_Green_Glow'
    ];
    sigNames.forEach((nm) => {
      const g = new THREE.Group();
      g.name = nm;
      root.add(g);
      signalNodes[nm] = g;
    });

    // Shared crisp canvas textures for glowing circular lenses & right-turn green arrow (→)
    function makeSignalLensTex(kind, lit) {
      const cv = document.createElement('canvas');
      cv.width = 128; cv.height = 128;
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#090d14';
      ctx.fillRect(0, 0, 128, 128);
      if (kind === 'arrow') {
        ctx.beginPath(); ctx.arc(64, 64, 56, 0, Math.PI * 2);
        ctx.fillStyle = lit ? '#052e16' : '#0b1410';
        ctx.fill();
        ctx.fillStyle = lit ? '#22ff66' : '#123822';
        // Crisp Singapore LTA Right-Turn Arrow pointing RIGHT (viewer's +X)
        ctx.beginPath();
        ctx.moveTo(22, 52); ctx.lineTo(66, 52); ctx.lineTo(66, 26);
        ctx.lineTo(108, 64);
        ctx.lineTo(66, 102); ctx.lineTo(66, 76); ctx.lineTo(22, 76);
        ctx.closePath();
        ctx.fill();
      } else {
        const cols = {
          red:   lit ? ['#ff4d4f', '#dc2626'] : ['#2a0b0b', '#1b0707'],
          amber: lit ? ['#ffd644', '#f59e0b'] : ['#2b1e06', '#1c1404'],
          green: lit ? ['#4ade80', '#16a34a'] : ['#072613', '#051a0d']
        };
        const [c0, c1] = cols[kind];
        const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 54);
        grad.addColorStop(0, c0);
        grad.addColorStop(1, c1);
        ctx.beginPath(); ctx.arc(64, 64, 54, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }
      const tex = new THREE.CanvasTexture(cv);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    const sigMatBody  = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.65 });
    const sigMatBoard = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 });
    const sigMatPole  = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.35 });
    const sigLensLit = {
      red:   new THREE.MeshBasicMaterial({ map: makeSignalLensTex('red', true) }),
      amber: new THREE.MeshBasicMaterial({ map: makeSignalLensTex('amber', true) }),
      green: new THREE.MeshBasicMaterial({ map: makeSignalLensTex('green', true) }),
      arrow: new THREE.MeshBasicMaterial({ map: makeSignalLensTex('arrow', true) })
    };
    const sigLensOff = {
      red:   new THREE.MeshBasicMaterial({ map: makeSignalLensTex('red', false) }),
      amber: new THREE.MeshBasicMaterial({ map: makeSignalLensTex('amber', false) }),
      green: new THREE.MeshBasicMaterial({ map: makeSignalLensTex('green', false) }),
      arrow: new THREE.MeshBasicMaterial({ map: makeSignalLensTex('arrow', false) })
    };

    // Build a vertical OR horizontal Singapore LTA traffic signal head at world (hx, hy, hz) facing faceYawDeg
    function addSignalHead(hx, hy, hz, faceYawDeg, prefix, hasRightArrow, isHorizontal) {
      const aspects = hasRightArrow ? ['red', 'amber', 'green', 'arrow'] : ['red', 'amber', 'green'];
      const pitch = 0.36;
      const span = aspects.length * pitch + 0.18;
      const bw = isHorizontal ? span : 0.44;
      const bh = isHorizontal ? 0.44 : span;
      const bd = 0.30;

      const rad = faceYawDeg * DEG;
      const sx = Math.sin(rad), cz = Math.cos(rad); // local +Z (forward facing driver)
      const rx = cz, rz = -sx;                      // local +X (viewer's RIGHT)

      // White reflective LTA border backplate
      const board = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.14, bh + 0.14, 0.05), sigMatBoard);
      board.position.set(hx - sx * 0.12, hy, hz - cz * 0.12);
      board.rotation.y = rad;
      root.add(board);

      // Matte black signal housing
      const housing = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), sigMatBody);
      housing.position.set(hx, hy, hz);
      housing.rotation.y = rad;
      root.add(housing);

      // Place unlit dark backing lenses + toggleable bright LED lenses cleanly inside housing!
      const startOff = -(aspects.length - 1) * 0.5 * pitch;
      aspects.forEach((kind, idx) => {
        const off = startOff + idx * pitch;
        // Horizontal: left-to-right = Red (-X), Amber, Green, Arrow (+X)
        // Vertical:   top-to-bottom = Red (+Y), Amber, Green, Arrow (-Y)
        const lx = isHorizontal ? hx + rx * off : hx;
        const ly = isHorizontal ? hy : hy - off;
        const lz = isHorizontal ? hz + rz * off : hz;

        const offPlane = new THREE.Mesh(new THREE.CircleGeometry(0.135, 16), sigLensOff[kind]);
        offPlane.position.set(lx + sx * (bd * 0.5 + 0.008), ly, lz + cz * (bd * 0.5 + 0.008));
        offPlane.rotation.y = rad;
        root.add(offPlane);

        const litPlane = new THREE.Mesh(new THREE.CircleGeometry(0.142, 16), sigLensLit[kind]);
        litPlane.position.set(lx + sx * (bd * 0.5 + 0.018), ly, lz + cz * (bd * 0.5 + 0.018));
        litPlane.rotation.y = rad;

        const grpKey = kind === 'arrow'
          ? (prefix + 'RightArrow_Glow')
          : (prefix + (kind === 'red' ? 'Red_Glow' : (kind === 'amber' ? 'Amber_Glow' : 'Green_Glow')));
        if (signalNodes[grpKey]) signalNodes[grpKey].add(litPlane);
      });
    }

    // Build a complete Singapore LTA corner mast pole:
    //  - Far-side vertical head (y=3.55m) + overhead cantilever gantry extending 4.5m RIGHT over the carriageway (y=5.15m)
    //  - Near-side primary vertical head (y=3.10m) facing the perpendicular approach stopping right beside this corner!
    function addCornerTrafficAssembly(x, z, farYawDeg, farPrefix, farArrow, nearYawDeg, nearPrefix, nearArrow) {
      // Main tall steel gantry mast pole (5.45m tall)
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 5.45, 10), sigMatPole);
      pole.position.set(x, 2.725, z);
      root.add(pole);

      const fRad = farYawDeg * DEG;
      const fsx = Math.sin(fRad), fcz = Math.cos(fRad);
      const frx = fcz, frz = -fsx; // local +X (reaches over carriageway from far-left pole)

      // Horizontal cantilever arm reaching 4.6m across the carriageway
      const armLen = 4.6;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(armLen, 0.14, 0.14), sigMatPole);
      arm.position.set(x + frx * (armLen * 0.5), 5.32, z + frz * (armLen * 0.5));
      arm.rotation.y = fRad;
      root.add(arm);

      // Far-side Overhead Horizontal Gantry Signal Head (matches Handbook p. 128!)
      addSignalHead(x + frx * (armLen - 0.65), 5.05, z + frz * (armLen - 0.65), farYawDeg, farPrefix, farArrow, true);

      // Far-side Pole-Mounted Vertical Secondary Head (offset slightly forward of pole)
      addSignalHead(x + fsx * 0.24, 3.65, z + fcz * 0.24, farYawDeg, farPrefix, farArrow, false);

      // Near-side Primary Vertical Head facing the perpendicular approach at its stop line
      const nRad = nearYawDeg * DEG;
      const nsx = Math.sin(nRad), ncz = Math.cos(nRad);
      addSignalHead(x + nsx * 0.24, 3.05, z + ncz * 0.24, nearYawDeg, nearPrefix, nearArrow, false);
    }

    // 4-corner Singapore LTA Traffic Signal Assemblies around Central Yellow Box (X=68..82, Z=87..102.6):
    // NW (67.2, 86.2):  Far-side gantry for NB (0°, NO arrow)  | Near-side for EB (-90°, NO arrow)
    addCornerTrafficAssembly(67.2, 86.2,   0, 'NB_Signal_', false, -90, 'EW_Signal_', false);
    // SE (82.8, 103.4): Far-side gantry for SB (180°, WITH →!) | Near-side for WB (90°, NO arrow)
    addCornerTrafficAssembly(82.8, 103.4, 180, 'SB_Signal_', true,  90, 'EW_Signal_', false);
    // NE (82.8, 86.2):  Far-side gantry for EB (-90°, NO arrow)| Near-side for SB (180°, WITH →!)
    addCornerTrafficAssembly(82.8, 86.2, -90, 'EW_Signal_', false, 180, 'SB_Signal_', true);
    // SW (67.2, 103.4): Far-side gantry for WB (90°, NO arrow) | Near-side for NB (0°, NO arrow)
    addCornerTrafficAssembly(67.2, 103.4,  90, 'EW_Signal_', false,  0, 'NB_Signal_', false);

    // Regulatory Signs (Official Singapore BTT p. 11 & p. 20 / BBDC Handbook p. 128–131!)
    function addRegSign(x, z, yawDeg, kind) {
      bDarkBarrier.addBox(x - 0.04, 0, z - 0.04, x + 0.04, 2.25, z + 0.04);
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 256;
      const ctx = cv.getContext('2d');
      if (kind === 'no_entry') {
        // Official BTT p. 11: Red disc with white outer rim + bold horizontal white bar
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(128, 128, 122, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(128, 128, 114, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.fillRect(36, 104, 184, 48);
      } else if (kind === 'no_left') {
        // Official BTT p. 11 & BBDC p. 128/131: White circle, red border, sharp black left-turn arrow + red slash
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(128, 128, 118, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 26; ctx.strokeStyle = '#dc2626'; ctx.stroke();
        // Crisp black left-turn arrow with triangular arrowhead
        ctx.fillStyle = '#111827';
        ctx.fillRect(132, 96, 26, 98);      // vertical stem
        ctx.fillRect(88, 96, 70, 26);       // horizontal left arm
        ctx.beginPath();
        ctx.moveTo(48, 109);                // sharp left tip
        ctx.lineTo(96, 72);                 // top barb
        ctx.lineTo(96, 146);                // bottom barb
        ctx.closePath(); ctx.fill();
        // Diagonal red prohibitory slash (top-left to bottom-right)
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 20;
        ctx.beginPath(); ctx.moveTo(46, 46); ctx.lineTo(210, 210); ctx.stroke();
      } else {
        // Official BTT p. 20 & BBDC p. 130: Blue rectangular ONE WAY plate with white border, arrow + "ONE WAY" text
        ctx.fillStyle = '#1d4ed8'; ctx.fillRect(8, 36, 240, 184);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10; ctx.strokeRect(16, 44, 224, 168);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(42, 106); ctx.lineTo(104, 64); ctx.lineTo(104, 88);
        ctx.lineTo(214, 88); ctx.lineTo(214, 124); ctx.lineTo(104, 124);
        ctx.lineTo(104, 148); ctx.closePath(); ctx.fill();
        ctx.font = 'bold 34px Inter, Arial, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('ONE WAY', 128, 182);
      }
      const tex = new THREE.CanvasTexture(cv);
      tex.encoding = THREE.sRGBEncoding;
      const signGrp = new THREE.Group();
      signGrp.position.set(x, 2.25, z);
      signGrp.rotation.y = yawDeg * DEG;
      let backMesh;
      if (kind === 'one_way') {
        backMesh = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.52, 0.04), sigMatPole);
      } else {
        backMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 24), sigMatPole);
        backMesh.rotation.x = Math.PI / 2;
      }
      backMesh.position.z = -0.025;
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(0.70, 0.70),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.FrontSide })
      );
      sign.position.z = 0.01;
      signGrp.add(backMesh, sign);
      root.add(signGrp);
    }
    addRegSign(99.5, 103.5,  90, 'one_way');   // Faces East toward WB drivers on Z=100.85, arrow points LEFT (South down one-way! p.130)
    addRegSign(99.5, 125.0, -90, 'no_left');   // Faces West toward EB drivers exiting 24/45 (blocks wrong-way left North up 1-way corridor! p.128)
    addRegSign(99.5, 131.9, -90, 'no_left');   // Faces West toward drivers leaving Dir. Change 45/46: "No left turn, you may go straight or turn right" (p.128, p.131)
    addRegSign(99.5, 139.4,   0, 'no_entry');  // Faces South at Blind Wall 46 south mouth of one-way southbound corridor (p.128 & p.131!)
    // No NO ENTRY signs at the west mouths of the parallel lanes: they are two-way (p.128 shows a car going straight in from the Dir. Change exit).

    // Station Number Blue Signposts (physical poles at all 49 stations!)
    { const l0 = LEGACY; LEGACY = false;
      PUB.stations.forEach((st) => {
        bDarkBarrier.addBox(st.x - 0.035, 0, st.z - 0.035, st.x + 0.035, 1.90, st.z + 0.035);
      });
      LEGACY = l0; }

    // Buildings: BBDC Main Office (East), South Sheltered Staging, NE Motor Workshop & Guardhouse (upgraded with realistic materials below!)
    // South Sheltered Staging Canopy
    bRoof.addBox(46.0, 3.4, 207.2, 96.0, 3.8, 212.5);
    for (let px = 48.0; px <= 94.0; px += 9.2) {
      bDarkBarrier.addBox(px - 0.14, 0, 209.6, px + 0.14, 3.4, 209.9);
    }

    // Tropical Trees cleanly positioned on outer verges & wide grass islands (organic multi-sphere canopies built below!)
    const trees = SURVEY ? SURVEY.trees : [
      [5.5, 42], [5.5, 76], [5.5, 114], [5.5, 152], [5.5, 188],
      [34, 26], [64, 26], [90, 26],
      [31, 108], [31, 56], [59, 52], [59, 81],
      [94, 113], [94, 129], [84, 176], [123, 187], [30, 176]
    ];

    // =========================================================================
    // N. FINALIZE BATCHED MESHES (CRISP MATERIALS & SHADOWS)
    // =========================================================================

    // =========================================================================
    // S. REAL KERB SURVEY (9 Dec 2026) — outer ring, every island, lots, blind walls, ramp and slope, from bbdc-survey-data.js
    // =========================================================================
    // Kerbs are one continuous mitred strip per path (no overlapping boxes), painted in real 3 ft (0.915 m) stones:
    // every straight stretch is divided into whole stones from corner to corner, and a curved corner is its own stone(s).
    function addKerbPath(pts, closed, opts) {
      opts = opts || {};
      const h = opts.h || 0.15, w = opts.w || 0.25, blk = opts.blk || 0.915, followH = !!opts.followHeight, hw = w * 0.5;
      const P = [];
      pts.forEach((p) => { const q = P[P.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.03) P.push(p); });
      if (closed && P.length > 2 && Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) <= 0.03) P.pop();
      const N = P.length;
      if (N < 2) return;
      // 13 Dec 2026: every drawn stone is exported (PUB.kerbStones) for the kerb counter and the wheel meeting point
      const kStones = PUB.kerbStones || (PUB.kerbStones = []), kPaths = PUB.kerbPaths || (PUB.kerbPaths = []);
      const kPath = { closed: !!closed, first: kStones.length, n: 0 };
      const kPathId = kPaths.push(kPath) - 1;
      const nSeg = closed ? N : N - 1;
      const dir = [], S = [0];
      for (let i = 0; i < nSeg; i++) {
        const a = P[i], c = P[(i + 1) % N], l = Math.hypot(c[0] - a[0], c[1] - a[1]);
        dir.push([(c[0] - a[0]) / l, (c[1] - a[1]) / l]);
        S.push(S[i] + l);
        PUB.kerbSegments.push([a[0], a[1], c[0], c[1], hw]);
      }
      const total = S[nSeg];
      // mitre offset at each vertex (left = p + off, right = p - off), mitre length capped at 2x
      const off = [], turn = [];
      for (let i = 0; i < N; i++) {
        const dP = (closed || i > 0) ? dir[(i - 1 + nSeg) % nSeg] : dir[0];
        const dN = (closed || i < N - 1) ? dir[i % nSeg] : dir[nSeg - 1];
        let mx = -dP[1] - dN[1], mz = dP[0] + dN[0];
        const ml = Math.hypot(mx, mz);
        if (ml < 1e-6) { mx = -dN[1]; mz = dN[0]; } else { mx /= ml; mz /= ml; }
        const c = Math.max(0.5, mx * -dN[1] + mz * dN[0]);
        off.push([mx * hw / c, mz * hw / c]);
        turn.push(Math.abs(Math.atan2(dP[0] * dN[1] - dP[1] * dN[0], dP[0] * dN[0] + dP[1] * dN[1])) * 180 / Math.PI);
      }
      // stretches: straight runs (>= 1.2 m, bends under 10 deg) and the curved pieces between them
      const brk = [];
      for (let i = 0; i < N; i++) if ((closed || (i > 0 && i < N - 1)) && turn[i] > 10) brk.push(i);
      const cuts = []; // arc-length stations where a stone must end
      if (!closed) cuts.push(0);
      if (brk.length) {
        const runs = [];
        for (let k = 0; k < brk.length; k++) {
          const i0 = brk[k], i1 = brk[(k + 1) % brk.length];
          if (!closed && k === brk.length - 1) break;
          const s0 = S[i0], s1 = i1 > i0 ? S[i1] : S[i1] + total;
          runs.push([s0, s1, s1 - s0 >= 1.2]);
        }
        if (!closed) { runs.unshift([0, S[brk[0]], true]); runs.push([S[brk[brk.length - 1]], total, true]); }
        runs.forEach((r, k) => {
          const prev = runs[(k - 1 + runs.length) % runs.length];
          // a stone ends wherever a straight run starts or ends
          if (r[2] || (prev && prev[2] && (closed || k > 0))) cuts.push(r[0]);
        });
        if (closed && !cuts.length) cuts.push(S[brk[0]]);
      } else if (closed) cuts.push(0);
      if (!closed) cuts.push(total);
      const cs = Array.from(new Set(cuts.map((v) => Math.round(v * 1000) / 1000))).sort((a, b) => a - b);
      const stones = []; // [sa, sb] in arc length (sb may exceed total on a closed path)
      const fixedCol = []; // colour measured for that stone ('w' / 'b'), or null
      const runsOv = (SURVEY && SURVEY.stoneRuns) || [];
      const nCut = closed ? cs.length : cs.length - 1;
      const ptAt = (sv) => { const sm = closed ? ((sv % total) + total) % total : Math.min(total, Math.max(0, sv)); let j = 0; while (j < nSeg - 1 && S[j + 1] < sm - 1e-4) j++; const t = sm - S[j]; return [P[j][0] + dir[j][0] * t, P[j][1] + dir[j][1] * t]; };
      for (let k = 0; k < nCut; k++) {
        const sa = cs[k], sb = k + 1 < cs.length ? cs[k + 1] : cs[0] + total;
        const L = sb - sa;
        if (L < 0.02) continue;
        const pa = ptAt(sa), pb = ptAt(sb - 1e-4);
        const proj = (x, z) => { // arc length from sa along the path, and distance off it
          let best = [0, 1e9];
          for (let j = 0; j < nSeg; j++) {
            for (const lap of (closed ? [0, total] : [0])) {
              const s0 = S[j] + lap, s1 = S[j + 1] + lap;
              if (s1 < sa - 1e-6 || s0 > sb + 1e-6) continue;
              const a = P[j], ex = dir[j][0], ez = dir[j][1];
              let t = (x - a[0]) * ex + (z - a[1]) * ez; t = Math.max(Math.max(0, sa - s0), Math.min(Math.min(s1 - s0, sb - s0), t));
              const d = Math.hypot(a[0] + ex * t - x, a[1] + ez * t - z);
              if (d < best[1]) best = [s0 + t - sa, d];
            }
          }
          return best;
        };
        let ov = null, ta = 0, tb = 0;
        runsOv.forEach((o) => {
          const A = proj(o[0], o[1]), Bq = proj(o[2], o[3]), Lo = Math.abs(Bq[0] - A[0]);
          if (ov || A[1] > 0.15 || Bq[1] > 0.15 || Lo < 1) return;
          const lo = Math.max(0, Math.min(A[0], Bq[0])), hi = Math.min(L, Math.max(A[0], Bq[0]));
          if (hi - lo < 0.7 * Lo) return;
          ov = o; ta = A[0]; tb = Bq[0];
        });
        if (ov) {
          const sgn = tb >= ta ? 1 : -1, Lo = Math.hypot(ov[2] - ov[0], ov[3] - ov[1]), sc = Math.abs(tb - ta) / Lo;
          const other = (c) => (c === 'w' ? 'b' : 'w');
          // pieces of the measured run, in interval coordinates
          let ed = [0].concat(ov[5], [Lo]).map((c) => ta + sgn * c * sc);
          let col = ed.slice(1).map((_, i) => (i % 2 === 0 ? ov[4] : other(ov[4])));
          if (sgn < 0) { ed = ed.reverse(); col = col.reverse(); }
          const lo = Math.max(0, ed[0]), hi = Math.min(L, ed[ed.length - 1]);
          const pieces = [];
          if (lo > 0.12) { const n = Math.max(1, Math.round(lo / blk)); for (let j = 0; j < n; j++) pieces.push([lo * j / n, lo * (j + 1) / n, null]); }
          for (let j = 0; j < ed.length - 1; j++) {
            const a0 = Math.max(ed[j], lo <= 0.12 ? 0 : lo), b0 = Math.min(ed[j + 1], hi >= L - 0.12 ? L : hi);
            if (b0 - a0 > 0.02) pieces.push([a0, b0, col[j]]);
          }
          if (hi < L - 0.12) { const r = L - hi, n = Math.max(1, Math.round(r / blk)); for (let j = 0; j < n; j++) pieces.push([hi + r * j / n, hi + r * (j + 1) / n, null]); }
          // stretch the outer pieces to the interval ends and fold slivers into their neighbour
          pieces[0][0] = 0; pieces[pieces.length - 1][1] = L;
          for (let j = pieces.length - 1; j >= 0 && pieces.length > 1; j--) {
            if (pieces[j][1] - pieces[j][0] >= 0.12) continue;
            if (j > 0) { pieces[j - 1][1] = pieces[j][1]; } else { pieces[1][0] = pieces[0][0]; }
            pieces.splice(j, 1);
          }
          pieces.forEach((q) => { stones.push([sa + q[0], sa + q[1]]); fixedCol.push(q[2]); });
          continue;
        }
        const n = Math.max(1, Math.round(L / blk));
        for (let j = 0; j < n; j++) { stones.push([sa + L * j / n, sa + L * (j + 1) / n]); fixedCol.push(null); }
      }
      if (closed && !fixedCol.some((c) => c) && stones.length % 2 === 1 && stones.length > 1) { // keep black/white alternating all the way round
        let bi = 0;
        stones.forEach((st, i) => { if (st[1] - st[0] > stones[bi][1] - stones[bi][0]) bi = i; });
        const st = stones[bi], mid = (st[0] + st[1]) / 2;
        stones.splice(bi, 1, [st[0], mid], [mid, st[1]]);
        fixedCol.splice(bi, 1, null, null);
      }
      // colours: measured runs keep theirs; the others alternate on from the stone before them
      const colOf = new Array(stones.length);
      const f0 = fixedCol.findIndex((c) => c);
      if (f0 < 0) stones.forEach((_, k) => { colOf[k] = k % 2 === 0 ? 'w' : 'b'; });
      else {
        const start = closed ? f0 : 0;
        for (let q = 0; q < stones.length; q++) {
          const k = (start + q) % stones.length;
          if (fixedCol[k]) colOf[k] = fixedCol[k];
          else if (q === 0) { // open path starting before the first measured run: count back from it
            colOf[k] = ((f0 - k) % 2 === 0) ? fixedCol[f0] : (fixedCol[f0] === 'w' ? 'b' : 'w');
          } else { const pc = colOf[(k - 1 + stones.length) % stones.length]; colOf[k] = pc === 'w' ? 'b' : 'w'; }
        }
      }
      const section = (s) => { // cross-section at arc length s
        let sm = closed ? ((s % total) + total) % total : Math.min(total, Math.max(0, s));
        let j = 0;
        while (j < nSeg - 1 && S[j + 1] < sm - 1e-4) j++;
        if (Math.abs(sm - S[j]) < 1e-3) return { x: P[j][0], z: P[j][1], ox: off[j][0], oz: off[j][1] };
        if (Math.abs(sm - S[j + 1]) < 1e-3) { const v = (j + 1) % N; return { x: P[v][0], z: P[v][1], ox: off[v][0], oz: off[v][1] }; }
        const t = sm - S[j];
        return { x: P[j][0] + dir[j][0] * t, z: P[j][1] + dir[j][1] * t, ox: -dir[j][1] * hw, oz: dir[j][0] * hw };
      };
      const emit = (B, a, c, capA, capB) => {
        const ya = followH ? heightAt(a.x, a.z) : 0, yb = followH ? heightAt(c.x, c.z) : 0;
        const aLx = a.x + a.ox, aLz = a.z + a.oz, aRx = a.x - a.ox, aRz = a.z - a.oz;
        const bLx = c.x + c.ox, bLz = c.z + c.oz, bRx = c.x - c.ox, bRz = c.z - c.oz;
        B.addQuad(aLx, ya + h, aLz, bLx, yb + h, bLz, bRx, yb + h, bRz, aRx, ya + h, aRz);
        B.addQuad(aLx, ya, aLz, bLx, yb, bLz, bLx, yb + h, bLz, aLx, ya + h, aLz);
        B.addQuad(bRx, yb, bRz, aRx, ya, aRz, aRx, ya + h, aRz, bRx, yb + h, bRz);
        if (capA) B.addQuad(aRx, ya, aRz, aLx, ya, aLz, aLx, ya + h, aLz, aRx, ya + h, aRz);
        if (capB) B.addQuad(bLx, yb, bLz, bRx, yb, bRz, bRx, yb + h, bRz, bLx, yb + h, bLz);
      };
      const plainBoxes = (SURVEY && SURVEY.plainKerb) || [];
      stones.forEach((st, k) => {
        const mid = section((st[0] + st[1]) / 2);
        const plain = plainBoxes.some((b) => mid.x >= b[0] && mid.x <= b[2] && mid.z >= b[1] && mid.z <= b[3]);
        const B = plain ? bConcrete : (colOf[k] === 'w' ? bKerbW : bKerbB);
        const stations = [st[0]];
        for (let lap = 0; lap <= (closed ? 1 : 0); lap++) for (let i = 0; i < (closed ? N : N); i++) {
          const sv = S[i] + lap * total;
          if (sv > st[0] + 1e-3 && sv < st[1] - 1e-3) stations.push(sv);
        }
        stations.push(st[1]);
        stations.sort((a, b) => a - b);
        const kp = stations.map((sv) => { const q = section(sv); return [+q.x.toFixed(3), +q.z.toFixed(3)]; });
        kStones.push({ path: kPathId, k, c: plain ? 'p' : colOf[k], a: kp[0], b: kp[kp.length - 1], pts: kp, hw, h, fh: followH ? 1 : 0 });
        kPath.n++;
        for (let q = 0; q < stations.length - 1; q++) {
          emit(B, section(stations[q]), section(stations[q + 1]), !closed && k === 0 && q === 0, !closed && k === stones.length - 1 && q === stations.length - 2);
        }
      });
    }
    if (SURVEY) {
      LEGACY = false; MUTE = false;
      const SV = SURVEY, KW = (SV.meta && SV.meta.kerbWidth) || 0.25;
      bAsphalt.addFlatPoly(SV.asphalt, 0.0);
      addKerbPath(SV.perimeterKerb, false, { h: 0.16, w: 0.26 });
      SV.islands.forEach((isl) => {
        if (isl.kind === 'fill') bGrass.addFlatPoly(isl.pts, 0.13); // ground between a bay's end kerb and the road kerb: no kerb of its own
        else if (isl.kind === 'median') { bKerbB.addFlatPoly(isl.pts, 0.13); addKerbPath(isl.pts, true, { w: 0.20 }); }
        else if (isl.kind === 'paved') { bConcrete.addFlatPoly(isl.pts, 0.12); addKerbPath(isl.pts, true, { w: KW, h: 0.14 }); }
        else { bGrass.addFlatPoly(isl.pts, 0.13); addKerbPath(isl.pts, true, { w: KW }); PUB.islands.push(isl.pts); }
      });
      SV.kerbLines.forEach((k) => addKerbPath(k.pts, false, { w: KW }));
      SV.walls.forEach((wl) => {
        for (let i = 0; i < wl.pts.length - 1; i++) {
          const a = wl.pts[i], c = wl.pts[i + 1];
          (wl.id === 'ramp_rail' ? bRail : bTeal).addSegBox(a[0], a[1], c[0], c[1], wl.w, 0.15, 0.15 + wl.h);
        }
      });
      // concrete slabs in the lanes (measured): the taught marks use their edges.
      // 13 Dec 2026: pale concrete only moderately lighter than the road (was a near-white sheet in Stage 3) with a dark 5 cm
      // sealed joint on the edge; own material lifted to 1 cm with polygonOffset so it never shimmers.
      (SV.pads || []).forEach((p) => {
        const x0 = p[0], z0 = p[1], x1 = p[2], z1 = p[3], J = 0.05, y = 0.010;
        bPad.setHex(0x34332f);
        bPad.addFlatRect(x0, z0, x1, z0 + J, y);
        bPad.addFlatRect(x0, z1 - J, x1, z1, y);
        bPad.addFlatRect(x0, z0 + J, x0 + J, z1 - J, y);
        bPad.addFlatRect(x1 - J, z0 + J, x1, z1 - J, y);
        bPad.setHex(0x8f8b83);
        bPad.addFlatRect(x0 + J, z0 + J, x1 - J, z1 - J, y);
      });
      SV.lots.forEach((lot) => {
        const r = lot.rect;
        if (lot.type === 'pp') {
          if (lot.open === 'N') bPaintW.addFlatStrip(r[0], r[1], r[2], r[1], 0.14, 0.020);
          else if (lot.open === 'S') bPaintW.addFlatStrip(r[0], r[3], r[2], r[3], 0.14, 0.020);
          else if (lot.open === 'E') bPaintW.addFlatStrip(r[2], r[1], r[2], r[3], 0.14, 0.020);
          else bPaintW.addFlatStrip(r[0], r[1], r[0], r[3], 0.14, 0.020);
        }
        const s = lot.stopper;
        if (s) {
          // yellow bar as measured from the lane side; carried on in black to the back kerb (s.ext) so it catches both rear wheels
          if (s.x !== undefined) {
            const inner = lot.open === 'S' ? s.z0 : s.z1;
            bPaintY.addBox(s.x - 0.09, 0, s.z0, s.x + 0.09, 0.10, s.z1);
            if (s.ext !== undefined) bKerbB.addBox(s.x - 0.09, 0, Math.min(inner, s.ext), s.x + 0.09, 0.10, Math.max(inner, s.ext));
          } else {
            const inner = lot.open === 'E' ? s.x0 : s.x1;
            bPaintY.addBox(s.x0, 0, s.z - 0.09, s.x1, 0.10, s.z + 0.09);
            if (s.ext !== undefined) bKerbB.addBox(Math.min(inner, s.ext), 0, s.z - 0.09, Math.max(inner, s.ext), 0.10, s.z + 0.09);
          }
        }
      });
      Object.keys(SV.yellowBoxes).forEach((k) => { const yb = SV.yellowBoxes[k]; addYellowBox(yb.x0, yb.z0, yb.x1, yb.z1); });

      // Brake-on-ramp lanes (both run westbound on the real circuit) and the two slope lanes
      const rm = PUB.ramp, sl = PUB.slope;
      bPaintW.addFlatStrip(rm.laneX0, rm.topLineZ, rm.laneX1 - 2.0, rm.topLineZ, 0.14, 0.019);
      addDashed(rm.laneX0 + 0.5, rm.laneLineZ, rm.x0 - 0.6, rm.laneLineZ, 0.13, 2.0, 2.0);
      addDashed(rm.x1 + 0.6, rm.laneLineZ, rm.laneX1 - 0.5, rm.laneLineZ, 0.13, 2.0, 2.0);
      [[rm.lane6Z0, rm.lane6Z1, rm.lane6Z], [rm.lane7Z0, rm.lane7Z1, rm.lane7Z]].forEach(([rz0, rz1, cz]) => {
        bSteel.addQuad(rm.x0, 0.005, rz0, rm.x0, 0.005, rz1, rm.flatX0, rm.peakY, rz1, rm.flatX0, rm.peakY, rz0);
        bSteel.addFlatRect(rm.flatX0, rz0, rm.flatX1, rz1, rm.peakY);
        bSteel.addQuad(rm.flatX1, rm.peakY, rz0, rm.flatX1, rm.peakY, rz1, rm.x1, 0.005, rz1, rm.x1, 0.005, rz0);
        bSteel.addQuad(rm.flatX0, 0, rz0, rm.flatX0, rm.peakY, rz0, rm.flatX1, rm.peakY, rz0, rm.flatX1, 0, rz0);
        bSteel.addQuad(rm.flatX1, 0, rz1, rm.flatX1, rm.peakY, rz1, rm.flatX0, rm.peakY, rz1, rm.flatX0, 0, rz1);
        bPaintY.addFlatStrip(rm.flatX0, rz0 + 0.08, rm.flatX1, rz0 + 0.08, 0.12, rm.peakY + 0.008);
        bPaintY.addFlatStrip(rm.flatX0, rz1 - 0.08, rm.flatX1, rz1 - 0.08, 0.12, rm.peakY + 0.008);
        addArrow(rm.x1 + 8.0, cz, -90, 'S');
      });
      [[rm.x0 - 0.4, rm.lane6Z0 - 0.3], [rm.x1 + 0.4, rm.lane6Z0 - 0.3], [rm.x0 - 0.4, rm.lane7Z1 + 0.2], [rm.x1 + 0.4, rm.lane7Z1 + 0.2]].forEach(([px, pz]) => {
        for (let s = 0; s < 6; s++) (s % 2 === 0 ? bKerbB : bKerbW).addBox(px - 0.05, s * 0.30, pz - 0.05, px + 0.05, (s + 1) * 0.30, pz + 0.05);
      });
      const slopeSegs = 16;
      for (let i = 0; i < slopeSegs; i++) {
        const xa = sl.x0 + (sl.x1 - sl.x0) * (i / slopeSegs), xb = sl.x0 + (sl.x1 - sl.x0) * ((i + 1) / slopeSegs);
        const ya = heightAt(xa, sl.lane8Z), yb = heightAt(xb, sl.lane8Z);
        if (i % 2 === 0) bPaintW.addQuad(xa, ya + 0.022, sl.laneLineZ - 0.07, xa, ya + 0.022, sl.laneLineZ + 0.07, xb, yb + 0.022, sl.laneLineZ + 0.07, xb, yb + 0.022, sl.laneLineZ - 0.07);
      }
      const addSlopeSide = (zEdge, southOutward) => {
        const pts = [[sl.x0, 0], [sl.crestX0, sl.peakY], [sl.crestX1, sl.peakY], [sl.x1, 0]];
        for (let i = 0; i < pts.length - 1; i++) {
          if (southOutward) bConcrete.addQuad(pts[i + 1][0], 0, zEdge, pts[i + 1][0], pts[i + 1][1], zEdge, pts[i][0], pts[i][1], zEdge, pts[i][0], 0, zEdge);
          else bConcrete.addQuad(pts[i][0], 0, zEdge, pts[i][0], pts[i][1], zEdge, pts[i + 1][0], pts[i + 1][1], zEdge, pts[i + 1][0], 0, zEdge);
        }
      };
      // ---- 13 Dec 2026: the slope drawn so its 1.5 m rise is easy to see (measured lanes, crest and heights unchanged) ----
      // Top: muted brick (a teaching colour, not the real surface), one shade lighter per 0.25 m of height, lightest on the crest;
      // a thin dark groove at every 0.25 m of rise (closer together where it is steeper) and darker lines at the feet and crest edges.
      // Side walls: dark wall with a yellow/black chevron band along the top edge; the south wall sits on the slope kerb's outer face.
      {
        const hOf = (x) => heightAt(x, sl.lane8Z);
        const H = sl.peakY, NB = 6, dH = H / NB;
        const cA = new THREE.Color(0x652415), cB = new THREE.Color(0xa36e44);
        const bandCol = (k) => { const t = k / NB; return [cA.r + (cB.r - cA.r) * t, cA.g + (cB.g - cA.g) * t, cA.b + (cB.b - cA.b) * t]; };
        const upX = (h) => sl.x0 + (h / H) * (sl.crestX0 - sl.x0), dnX = (h) => sl.x1 - (h / H) * (sl.x1 - sl.crestX1);
        const lines = [[sl.x0, sl.x0 + 0.12], [sl.x1 - 0.12, sl.x1], [sl.crestX0 - 0.06, sl.crestX0 + 0.06], [sl.crestX1 - 0.06, sl.crestX1 + 0.06]];
        for (let k = 1; k < NB; k++) { const a = upX(k * dH), c = dnX(k * dH); lines.push([a - 0.03, a + 0.03], [c - 0.03, c + 0.03]); }
        const cuts = [sl.x0, sl.x1, sl.crestX0, sl.crestX1];
        lines.forEach((l) => cuts.push(l[0], l[1]));
        const xs = Array.from(new Set(cuts.map((v) => Math.round(v * 1e4) / 1e4))).sort((a, c) => a - c);
        for (let i = 0; i < xs.length - 1; i++) {
          const xa = xs[i], xb = xs[i + 1];
          if (xb - xa < 1e-4) continue;
          const xm = (xa + xb) / 2, k = Math.min(NB, Math.floor(hOf(xm) / dH + 1e-6)), base = bandCol(k);
          bSlope.c = lines.some((l) => xm > l[0] && xm < l[1]) ? base.map((v) => v * 0.55) : base;
          const ya = hOf(xa) + 0.005, yb = hOf(xb) + 0.005;
          bSlope.addQuad(xa, ya, sl.z0, xa, ya, sl.z1, xb, yb, sl.z1, xb, yb, sl.z0);
        }
        const BAND = 0.30, SW = 0.32, xMid = (sl.crestX0 + sl.crestX1) / 2;
        const cY = new THREE.Color(0xc49a1f), cK = new THREE.Color(0x141518), cW = new THREE.Color(0x463c37);
        const clip = (poly, f) => { // keep the part with f(p) >= 0 (convex polygon, Sutherland-Hodgman)
          const out = [];
          for (let i = 0; i < poly.length; i++) {
            const p = poly[i], q = poly[(i + 1) % poly.length], fp = f(p), fq = f(q);
            if (fp >= 0) out.push(p);
            if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
          }
          return out;
        };
        const wallPoly = (poly, zF, outward, col) => { // poly in (x, y) on the vertical plane z = zF, facing +z (outward 1) or -z (-1)
          if (poly.length < 3) return;
          bSlope.c = [col.r, col.g, col.b];
          for (let i = 1; i < poly.length - 1; i++) {
            const a = poly[0], b = poly[i], c = poly[i + 1];
            const nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
            if (Math.abs(nz) < 1e-7) continue;
            if ((nz > 0) === (outward > 0)) bSlope.addTri(a[0], a[1], zF, b[0], b[1], zF, c[0], c[1], zF);
            else bSlope.addTri(a[0], a[1], zF, c[0], c[1], zF, b[0], b[1], zF);
          }
        };
        const brk = [sl.x0, upX(BAND), sl.crestX0, xMid, sl.crestX1, dnX(BAND), sl.x1];
        const sideWall = (zF, outward) => {
          for (let i = 0; i < brk.length - 1; i++) {
            const xa = brk[i], xb = brk[i + 1], ha = hOf(xa), hb = hOf(xb);
            const la = Math.max(0, ha - BAND), lb = Math.max(0, hb - BAND);
            if (la > 1e-4 || lb > 1e-4) wallPoly([[xa, 0], [xb, 0], [xb, lb], [xa, la]], zF, outward, cW);
            const band = [[xa, la], [xb, lb], [xb, hb], [xa, ha]];
            const right = xa >= xMid - 1e-6;
            const u = (p) => (right ? 2 * xMid - p[0] : p[0]) - p[1];
            const us = band.map(u), u0 = Math.min.apply(null, us), u1 = Math.max.apply(null, us);
            for (let s = Math.floor(u0 / SW); s * SW < u1; s++) {
              const c0 = s * SW, c1 = c0 + SW;
              const pg = clip(clip(band, (p) => u(p) - c0), (p) => c1 - u(p));
              wallPoly(pg, zF, outward, ((s % 2) + 2) % 2 === 0 ? cY : cK);
            }
          }
        };
        sideWall(sl.z0, -1);
        sideWall(sl.kerbZ + 0.155, 1);
      }
      const slopeKerbX = [];
      for (let x = sl.laneX0; x <= sl.laneX1 + 0.01; x += 2.0) slopeKerbX.push(x);
      addKerbPath(slopeKerbX.map((x) => [x, sl.kerbZ]), false, { h: 0.20, w: 0.30, followHeight: true });
      const xm8 = sl.x0 + 0.79 * (sl.crestX0 - sl.x0), xm51 = sl.x1 - 0.79 * (sl.x1 - sl.crestX1);
      // 13 Dec 2026: the yellow hill-start marks follow the slope. A flat strip sank its uphill edge into the slope and showed
      // a jagged edge; each mark is one quad with its two edges at the slope height (both marks sit on a straight part).
      const markOnSlope = (xm, zA, zB, laneZ) => {
        const xa = xm - 0.18, xb = xm + 0.18, ya = heightAt(xa, laneZ) + 0.025, yb = heightAt(xb, laneZ) + 0.025;
        bPaintY.addQuad(xa, ya, zA, xa, ya, zB, xb, yb, zB, xb, yb, zA);
      };
      markOnSlope(xm8, sl.z0 + 0.2, sl.laneLineZ - 0.2, sl.lane8Z);
      markOnSlope(xm51, sl.laneLineZ + 0.2, sl.z1 - 0.2, sl.lane51Z);
      addStopLine(sl.laneX1 - 0.8, sl.z0 + 0.2, sl.laneX1 - 0.8, sl.laneLineZ - 0.2);
      addStopLine(sl.laneX0 + 0.8, sl.laneLineZ + 0.2, sl.laneX0 + 0.8, sl.z1 - 0.2);
      // 13 Dec 2026: the two 'straight ahead' arrows on the slope lanes follow the slope surface. addArrow paints at road
      // level, so on the slope they were hidden under it. Same shapes and same places as addArrow; every piece is cut small
      // (quads into 0.25 m strips, triangles into 16) so the paint bends over the foot of the slope instead of sinking.
      const addArrowOnSlope = (cx, cz, yawDeg, type) => {
        const rad = yawDeg * DEG, sy = Math.sin(rad), cy = Math.cos(rad);
        const toW = (p) => { const x = cx + p[1] * sy + p[0] * cy, z = cz + p[1] * cy - p[0] * sy; return [x, heightAt(x, z) + 0.020, z]; };
        const mid = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
        const tri1 = (p0, p1, p2) => {
          const a = toW(p0), b = toW(p1), c = toW(p2);
          const ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
          if (ny >= 0) bPaintW.addTri(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
          else bPaintW.addTri(a[0], a[1], a[2], c[0], c[1], c[2], b[0], b[1], b[2]);
        };
        const tri = (p0, p1, p2, depth) => {
          if (depth === undefined) depth = 2;
          if (!depth) return tri1(p0, p1, p2);
          const m01 = mid(p0, p1, 0.5), m12 = mid(p1, p2, 0.5), m20 = mid(p2, p0, 0.5);
          tri(p0, m01, m20, depth - 1); tri(m01, p1, m12, depth - 1); tri(m20, m12, p2, depth - 1); tri(m01, m12, m20, depth - 1);
        };
        const quad = (p0, p1, p2, p3) => {
          const n = Math.max(1, Math.ceil(Math.hypot(p3[0] - p0[0], p3[1] - p0[1]) / 0.25));
          for (let i = 0; i < n; i++) {
            const a = mid(p0, p3, i / n), b = mid(p1, p2, i / n), c = mid(p1, p2, (i + 1) / n), d = mid(p0, p3, (i + 1) / n);
            tri1(a, b, c); tri1(a, c, d);
          }
        };
        quad([-0.14, -1.35], [0.14, -1.35], [0.14, 0.55], [-0.14, 0.55]);
        if (type === 'S' || type === 'SL' || type === 'SR') tri([-0.46, 0.48], [0.46, 0.48], [0.0, 1.38]);
        if (type === 'L' || type === 'SL' || type === 'LR') { quad([0.08, -0.08], [0.08, 0.22], [0.72, 0.22], [0.72, -0.08]); tri([0.65, -0.34], [0.65, 0.48], [1.22, 0.07]); }
        if (type === 'R' || type === 'SR' || type === 'LR') { quad([-0.72, -0.08], [-0.72, 0.22], [-0.08, 0.22], [-0.08, -0.08]); tri([-0.65, -0.34], [-0.65, 0.48], [-1.22, 0.07]); }
      };
      addArrowOnSlope(sl.laneX0 + 3.0, sl.lane8Z, 90, 'S');
      addArrowOnSlope(sl.laneX1 - 3.0, sl.lane51Z, -90, 'S');

      // Gate 50 driveway: centre line and stop line at the mouth
      const g = SV.gate;
      bPaintW.addFlatStrip(g.inner[0], g.inner[1], g.mouthMid[0], g.mouthMid[1], 0.18, 0.020);
      addStopLine(g.mouthA[0] - 1.0, g.mouthA[1] + 1.0, g.mouthMid[0] - 1.0, g.mouthMid[1] + 1.0);
      LEGACY = true;
    }

    const matAsphalt  = new THREE.MeshStandardMaterial({ color: 0x3b424d, roughness: 0.92, metalness: 0.02 });
    const matGrass    = new THREE.MeshStandardMaterial({ color: 0x6ea65b, roughness: 0.92, metalness: 0.0 });
    const matKerbW    = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.62 });
    const matKerbB    = new THREE.MeshStandardMaterial({ color: 0x161b22, roughness: 0.72 });
    const matPaintW   = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.50 });
    const matPaintY   = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
    const matConcrete = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.85 });
    const matSlope    = new THREE.MeshStandardMaterial({ color: 0xfcfbfa, vertexColors: true, roughness: 1.0, metalness: 0.0, envMapIntensity: 0.35 });
    const matPad      = new THREE.MeshStandardMaterial({ color: 0xfdfcfb, vertexColors: true, roughness: 0.95, metalness: 0.0, envMapIntensity: 0.5, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -2 });
    const matSteel    = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.35 });
    const matWall     = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.85 });
    const matBarrier  = new THREE.MeshStandardMaterial({ color: 0x262c36, roughness: 0.70 });
    const matBuilding = new THREE.MeshStandardMaterial({ color: 0xdbe3ec, roughness: 0.78 });
    const matRoof     = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.70 });
    const matTrunk    = new THREE.MeshStandardMaterial({ color: 0x7c5434, roughness: 0.90 });
    const matFoliage  = new THREE.MeshStandardMaterial({ color: 0x4d8b46, roughness: 0.88 });

    [
      [bAsphalt, matAsphalt, false, true],
      [bGrass, matGrass, false, true],
      [bKerbW, matKerbW, true, true],
      [bKerbB, matKerbB, true, true],
      [bPaintW, matPaintW, false, true],
      [bPaintY, matPaintY, false, true],
      [bConcrete, matConcrete, true, true],
      [bSlope, matSlope, true, true],
      [bPad, matPad, false, true],
      [bSteel, matSteel, true, true],
      [bWall, matWall, true, true],
      [bDarkBarrier, matBarrier, true, true],
      [bBuilding, matBuilding, true, true],
      [bRoof, matRoof, true, true]
    ].forEach(([batch, mat, cs, rs]) => {
      if (batch.pos.length > 0) root.add(batch.toMesh(mat, cs, rs));
    });

    // Realistic BBDC Main Office Building (East — textured glass window bands + BBDC blue fascia + sheltered canopy!)
    (function addBbdcMainOffice() {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#edf2f7'; ctx.fillRect(0, 0, 256, 128);
      ctx.fillStyle = '#1e4e8c'; ctx.fillRect(0, 0, 256, 18); // BBDC corporate blue top fascia
      for (let r = 0; r < 3; r++) {
        const y = 26 + r * 32;
        ctx.fillStyle = '#25446b';
        for (let c = 0; c < 10; c++) ctx.fillRect(6 + c * 25, y, 18, 18);
      }
      const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding;
      tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(3, 1);
      const officeMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72 });
      const office = new THREE.Mesh(new THREE.BoxGeometry(17.0, 11.5, 88.0), officeMat);
      office.position.set(153.5, 5.75, 136.0); office.castShadow = true; office.receiveShadow = true;
      const officeRoof = new THREE.Mesh(new THREE.BoxGeometry(18.2, 0.7, 89.2), matRoof);
      officeRoof.position.set(153.5, 11.85, 136.0); officeRoof.castShadow = true; officeRoof.receiveShadow = true;
      const porch = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.35, 34.0), new THREE.MeshStandardMaterial({ color: 0x1e4e8c, roughness: 0.6 }));
      porch.position.set(143.6, 3.8, 136.0);
      root.add(office, officeRoof, porch);
    })();

    // Rotated 45° Single Storey Motor Workshop & Guard House — Authentic Pale Slate-Blue Metal Cladding (Google Street View!)
    // Tucked strictly inside BBDC NE compound (x - z <= 99.5, clear of Bukit Batok West Ave 5!)
    const matWorkshopMetal = new THREE.MeshStandardMaterial({ color: 0x7a9bb2, roughness: 0.65, metalness: 0.18 });
    const matWorkshopTrim  = new THREE.MeshStandardMaterial({ color: 0x3b5870, roughness: 0.55, metalness: 0.25 });
    const matShutterBay    = new THREE.MeshStandardMaterial({ color: 0x263240, roughness: 0.85 });
    [
      { cx: 132.0, cz: 46.0, w: 11.0, h: 5.0, d: 16.0, bays: true  }, // Single Storey Motor Workshop
      { cx: 131.0, cz: 35.0, w: 5.0,  h: 3.6, d: 8.5,  bays: false }  // Guard House / Inspection Shed
    ].forEach((b) => {
      const grp = new THREE.Group();
      grp.position.set(b.cx, 0, b.cz);
      grp.rotation.y = Math.PI / 4;
      const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), matWorkshopMetal);
      body.position.y = b.h * 0.5; body.castShadow = true; body.receiveShadow = true;
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.5, 0.65, b.d + 0.5), matWorkshopTrim);
      fascia.position.y = b.h - 0.15;
      const rf = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.9, 0.32, b.d + 0.9), matRoof);
      rf.position.y = b.h + 0.28; rf.castShadow = true; rf.receiveShadow = true;
      grp.add(body, fascia, rf);
      if (b.bays) {
        [-4.5, 0, 4.5].forEach((bz) => {
          const door = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.0, 3.2), matShutterBay);
          door.position.set(-b.w * 0.5 - 0.04, 1.5, bz);
          grp.add(door);
        });
      }
      root.add(grp);
    });

    // Organic Multi-Sphere Tropical Singapore Rain Trees (replacing square leaf cubes!)
    const matFoliageDeep = new THREE.MeshStandardMaterial({ color: 0x3b7a38, roughness: 0.88 });
    trees.forEach(([tx, tz], ti) => {
      const tg = new THREE.Group();
      tg.position.set(tx, 0.15, tz);
      if (SURVEY) tg.userData.native = true;
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 3.1, 7), matTrunk);
      tr.position.y = 1.55; tr.castShadow = true; tg.add(tr);
      const fm = ti % 2 === 0 ? matFoliage : matFoliageDeep;
      const c1 = new THREE.Mesh(new THREE.SphereGeometry(2.1, 9, 7), fm);
      c1.scale.set(1.2, 0.75, 1.2); c1.position.set(0, 4.0, 0); c1.castShadow = true; tg.add(c1);
      const c2 = new THREE.Mesh(new THREE.SphereGeometry(1.5, 8, 6), fm);
      c2.scale.set(1.1, 0.78, 1.1); c2.position.set(1.0, 3.6, 0.5); tg.add(c2);
      const c3 = new THREE.Mesh(new THREE.SphereGeometry(1.4, 8, 6), fm);
      c3.scale.set(1.1, 0.78, 1.1); c3.position.set(-0.9, 3.7, -0.5); tg.add(c3);
      root.add(tg);
    });

    if (SURVEY) {
      if (bTeal.pos.length) rootAdd(bTeal.toMesh(new THREE.MeshStandardMaterial({ color: 0x86cfc6, roughness: 0.82 }), true, true));
      if (bRail.pos.length) rootAdd(bRail.toMesh(new THREE.MeshStandardMaterial({ color: 0x86cfc5, roughness: 0.82 }), true, true)); // 14 Dec 2026
      // Move every position-placed legacy object onto the surveyed circuit
      const moveObj = (o) => {
        if (o.userData && o.userData.native) return;
        const p = o.position;
        if (Math.abs(p.x) < 1e-6 && Math.abs(p.z) < 1e-6) { if (!o.isMesh && o.children && o.children.length) o.children.forEach(moveObj); return; }
        const w = warp(p.x, p.z); p.x = w[0]; p.z = w[1];
      };
      legacyObjs.forEach(moveObj);
      LEGACY = false;
    }
    return { root, signalNodes };
  }

  // Fast segment-distance check for Drive Mode live kerb strike / mount detection!
  function distToSeg(px, pz, ax, az, bx, bz) {
    const dx = bx - ax, dz = bz - az;
    const lenSq = dx * dx + dz * dz;
    let t = lenSq > 1e-8 ? ((px - ax) * dx + (pz - az) * dz) / lenSq : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
  }

  function checkKerbStrike(cx, cz, yawDeg) {
    const segs = PUB.kerbSegments;
    if (!segs.length) return false;
    const rad = yawDeg * DEG;
    const sy = Math.sin(rad), cy = Math.cos(rad);
    // Check all 4 tyre centers against every kerb segment!
    const tyres = [[0.745, 1.195], [-0.745, 1.195], [0.745, -1.335], [-0.745, -1.335]];
    for (let ti = 0; ti < tyres.length; ti++) {
      const wx = cx + tyres[ti][1] * sy + tyres[ti][0] * cy;
      const wz = cz + tyres[ti][1] * cy - tyres[ti][0] * sy;
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i];
        if (distToSeg(wx, wz, s[0], s[1], s[2], s[3]) < s[4] + 0.08) return true;
      }
    }
    return false;
  }

  return { SPEC: PUB, LEGACY_SPEC: SPEC, SURVEY, warp, warpPose, buildScene, heightAt, checkKerbStrike };
})();
