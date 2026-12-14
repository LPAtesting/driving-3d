// stage3-data.js — Comprehensive BBDC Class 3A Stage 3 Curriculum, 18 Stage 3.1 Real-Circuit Spots,
// Stage 3.02–3.10 Manoeuvre Keyframes (mapped to bbdc_circuit_real_scale.glb meters), Official TP Checklist (p.204-207),
// Asset Generation Audit, and Stage 3 Mastery Quiz.
//
// Coordinate system of bbdc_circuit_real_scale.glb (1 unit = 1.0 m, Right-Handed Y-Up):
//   +X = East, -X = West, +Z = South, -Z = North, +Y = Up.
// Honda Jazz GK3 (bbdc_honda_jazz_gk3.glb):
//   yaw = 0° faces +Z (South), yaw = 90° faces +X (East), yaw = 180° faces -Z (North), yaw = -90° / 270° faces -X (West).
//   Increasing yaw = CCW from above = Left Turn (forward).
//   steerMag (maneuvers): authored on a 0–720 scale where 720 = full lock; the engine scales it to the real
//   Honda Jazz wheel, ±450° (1¼ turns each way, 2½ turns lock-to-lock). Negative steer = LEFT, positive = RIGHT.
//   sig: 1 = Left (stalk UP), 0 = Off, -1 = Right (stalk DOWN).

window.BBDC_STAGE3 = (function () {
  // Exact 49 real circuit station markers synced to strict CAD BBDC_CIRCUIT.SPEC (meters)
  const CIRCUIT_STATIONS = [
    { num: '50', x: 96.5,  z: 33.2,  zone: 'North Exit / Petrol' },
    { num: '1',  x: 51.2,  z: 50,    zone: 'Motorcycle Fig-8' },
    { num: '21', x: 83.2,  z: 51.5,  zone: 'Motorcycle Obstacles' },
    { num: '22', x: 83.2,  z: 56.5,  zone: 'Motorcycle Obstacles' },
    { num: '2',  x: 41.2,  z: 62.5,  zone: 'S-Course North' },
    { num: '3',  x: 27.2,  z: 83.2,  zone: 'S-Course North' },
    { num: '38', x: 41.8,  z: 84.5,  zone: 'S-Course North' },
    { num: '40', x: 99.5,  z: 85.2,  zone: 'NE Slip Road / Moto Curve' },
    { num: '20', x: 123.5, z: 84.5,  zone: 'East Zebra Crossing' },
    { num: '41', x: 108,   z: 103.5, zone: 'Parallel Parking' },
    { num: '34', x: 51.2,  z: 103.8, zone: 'Vertical Parking' },
    { num: '23', x: 83.2,  z: 103.8, zone: 'Directional Change' },
    { num: '42', x: 108,   z: 106.2, zone: 'Parallel Parking' },
    { num: '19', x: 123.8, z: 104.2, zone: 'Parallel Parking' },
    { num: '35', x: 51.2,  z: 109.2, zone: 'Vertical Parking' },
    { num: '24', x: 83.2,  z: 115.6, zone: 'Directional Change' },
    { num: '43', x: 108,   z: 116.8, zone: 'Parallel Parking' },
    { num: '18', x: 123.8, z: 115.6, zone: 'Parallel Parking' },
    { num: '31', x: 66.8,  z: 118.8, zone: 'Vertical Parking / Small Yellow Box' },
    { num: '4',  x: 27.4,  z: 130.5, zone: 'S-Course South' },
    { num: '36', x: 51.2,  z: 124.2, zone: 'Vertical Parking' },
    { num: '45', x: 98.8,  z: 125.8, zone: 'Directional Change' },
    { num: '44', x: 108,   z: 126.2, zone: 'Parallel Parking' },
    { num: '17', x: 123.8, z: 126.6, zone: 'Parallel Parking' },
    { num: '30', x: 66.8,  z: 133.8, zone: 'Vertical Parking' },
    { num: '5',  x: 27.4,  z: 138.8, zone: 'S-Course South' },
    { num: '52', x: 41.5,  z: 138.8, zone: 'S-Course South' },
    { num: '25', x: 83.2,  z: 138.4, zone: 'Directional Change / Blind Wall' },
    { num: '46', x: 98.8,  z: 138.4, zone: 'Directional Change' },
    { num: '16', x: 123.8, z: 137.8, zone: 'Parallel Parking / Road Humps' },
    { num: '37', x: 51.2,  z: 139.2, zone: 'Vertical Parking' },
    { num: '6',  x: 27.2,  z: 149.8, zone: 'Brake on Ramp' },
    { num: '29', x: 66.8,  z: 149.8, zone: 'Brake on Ramp' },
    { num: '47', x: 102.2, z: 147.8, zone: 'Crank Course North' },
    { num: '15', x: 123.5, z: 147.8, zone: 'Crank Course North' },
    { num: '7',  x: 27.2,  z: 154,   zone: 'Brake on Ramp' },
    { num: '28', x: 66.8,  z: 154,   zone: 'Brake on Ramp' },
    { num: '8',  x: 27.2,  z: 158.3, zone: 'Circuit Slope' },
    { num: '51', x: 66.8,  z: 162.7, zone: 'Circuit Slope' },
    { num: '26', x: 83.4,  z: 164.2, zone: 'Crank Course North' },
    { num: '48', x: 102.2, z: 164.2, zone: 'Crank Course North' },
    { num: '27', x: 66.8,  z: 174,   zone: 'Directional Change South' },
    { num: '49', x: 102.2, z: 174,   zone: 'Crank Course South' },
    { num: '14', x: 123.5, z: 174,   zone: 'Crank Course South' },
    { num: '9',  x: 32.5,  z: 189.4, zone: 'Directional Change South' },
    { num: '10', x: 43.2,  z: 189.4, zone: 'Directional Change South' },
    { num: '11', x: 54.6,  z: 189.4, zone: 'Directional Change South' },
    { num: '12', x: 65.5,  z: 189.4, zone: 'Directional Change South' },
    { num: '13', x: 106.8, z: 190.8, zone: 'Crank Course South' }
  ];

  // Asset Audit across the 3 workspace generations
  const ASSET_AUDIT = [
    {
      category: '3D Circuit Environment',
      gen1: 'driving3d.previous.js — Isolated flat grey pad; no circuit roads, no Stage 3.1 scenes.',
      gen2: 'driving3d.js (03 Interactive 3D App) — Isolated procedural manoeuvre pads; Stage 3.01 had ZERO 3D scenes.',
      gen3: 'bbdc-circuit-builder.js (04 New Strict CAD) — 1:1 meter-scale CAD-exact BBDC circuit (164×216 m, strict 3.50 m lanes, 5.50×2.50 m parallel bays, 2.60×5.00 m vertical bays, 3.50 m Crank & S-Courses, 4.00 m Dir. Change + 2.35 m blind walls, 100% raised B&W kerbs, complete Singapore LHT markings, all 3 yellow boxes, 4-way animated signals, Belisha zebra crossing, road humps, 49 stations).',
      selected: 'Gen 3 Strict CAD Procedural Circuit (bbdc-circuit-builder.js) with 100% official kerbs, LHT markings & real-time kerb strike colliders'
    },
    {
      category: '3D Training Vehicle',
      gen1: 'driving3d.previous.js — Simple box hatchback, no interior rig or signals.',
      gen2: 'driving3d.js — Procedural generic hatchback + external ReadyPlayerMe avatar; inaccurate Honda Jazz door/pillar sighting geometry.',
      gen3: 'bbdc_honda_jazz_gk3.glb (04 New) — Exact BBDC #150 Honda Jazz GK3 1.3 i-VTEC (3.999×1.712×1.524m, SKT 4687G, L-plates, instructor mirror, rigged ±450° wheel (2½ turns lock-to-lock), signal stalk, handbrake, driver head pivot, reflective mirrors).',
      selected: 'Gen 3 (bbdc_honda_jazz_gk3.glb) + dynamically re-pivoted steerable/rolling wheels & POV head culling'
    },
    {
      category: '3D Interactive Features',
      gen1: 'Watch-only basic playback.',
      gen2: 'Watch + Drive It mode with RHD creep/brake physics & real-time 3-mirror views.',
      gen3: 'Static GLB animation clips (local coords only, not mapped to the 12 real Stage 3.1 circuit spots).',
      selected: 'Hybrid Best-of-All: Gen 3 real circuit + Jazz GLBs fused with Gen 2 Live 3-Mirror HUD + Real-Circuit Drive Mode + 12 Real-Spot Multi-Vehicle Drills'
    },
    {
      category: 'Handbook Rules & TP Scoring',
      gen1: 'Partial notes.',
      gen2: 'lessons-data.js — Missed Stage 3.1 spots & mislabelled 10+ Immediate Failure items as Demerit Points (e.g. #38, #52, #53, #54, #9, #14, #15, #20).',
      gen3: 'Official Handbook (Auto).pdf (11th Ed., p.127–175, p.194, p.204–208) + stage345_courses.json sighting cues.',
      selected: '100% Official Handbook PDF (p.127–175, p.194, p.204–208) audited visually page-by-page'
    }
  ];

  // =========================================================================
  // STAGE 3.01 — 12 EXACT REAL-CIRCUIT HIGH-RISK SPOTS
  // =========================================================================
  const STAGE31_SPOTS = [
    {
      id: 'spot-01',
      code: 'S3.1-01',
      priority: true,
      badge: 'IF TRAP',
      title: 'Small Yellow Box Before Central Turning Junction',
      shortTitle: 'Small Yellow Box (Stn 31)',
      location: 'Central Spine Northbound (Left Lane) outside Station 31/35 · X:68.0–71.5, Z:110.6–117.6',
      handbookRef: 'Handbook p. 128, p. 131, p. 194, p. 208',
      coord: { x: 69.75, z: 114.1 },
      camOffset: { x: -12, y: 14, z: 18 },
      lookAt: { x: 71, z: 110 },
      signalMode: 'spot1_cycle',
      diagram: 'small-yellow-box',
      summary: 'THE #1 Stage 3.1 trap in BBDC. Just 7 metres south of the central 4-way traffic light stop line sits a SMALL yellow box in the northbound left lane outside the Station 31/35 Vertical Parking exit. When traffic queues for the red/amber light ahead, learners habitually creep into this small box — blocking exiting vehicles and triggering an Immediate Failure (#44) or 6–8 demerit points.',
      whyHard: [
        'It arrives only ~7 m before the main traffic light stop line — your eyes lock onto the traffic light ahead and miss the yellow cross-hatch painted directly under your nose.',
        'If 1 car is already stopped behind the traffic light stop line (Z=103.4), there is NOT enough space for a second 4.0 m Honda Jazz between the stop line and the small yellow box (Z=110.6–117.6). You MUST stop BEFORE Z=117.6!',
        'When a vehicle exits Station 31/35 (blue car), it may only move into the small yellow box AFTER confirming you have stopped to give way (Handbook p. 131).',
        'Bonus trap: If the tester immediately calls "Turn right at the traffic light" while you are queued before the small yellow box, you must execute a compressed lane change to the right lane (X=73.25) — full M-S-M-BS!',
        'Instructor rule of thumb: "one car at a time". Only one car fits between this box and the stop line, so cross the box only after the car ahead has left that space, and stop before the box if it has not.'
      ],
      tpPenalties: [
        { item: '#44', text: 'Fail to Obey Traffic Rule (stopping inside yellow box)', pen: 'IF' },
        { item: '#50', text: 'Cause inconvenience to cross traffic (blocking Station 31 exit)', pen: '6 DP' },
        { item: '#60b', text: 'Fail to look out for traffic at junction', pen: '4 DP (1st free)' },
        { item: '#58b', text: 'Fail to check center mirror before slowing down', pen: '2 DP (1st free)' }
      ],
      signalPhases: {"greenAt": 10.2},
      duration: 16.73,
      kinematics: {
        start: {"x": 69.75, "z": 133.5, "yaw": 180, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 9, "v0": 4.4, "v1": 3},
          {"op": "straight", "dist": 4.3, "v0": 3, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 5.4, "brake": 1},
          {"op": "straight", "dist": 7.5, "v0": 0, "v1": 3.8},
          {"op": "straight", "dist": 6.5, "v0": 3.8, "v1": 2.4},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "title": "APPROACH STATIONS 30–31 · SCAN EARLY", "desc": "Driving north in left lane (X=69.75) toward central traffic light. Check Center Mirror & spot BOTH the red light AND the Small Yellow Box ahead!"},
        {"seg": 1, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "title": "TRAFFIC QUEUED AHEAD — DO NOT ENTER SMALL BOX!", "desc": "White car ahead is stopped at main stop line (Z=103.4). Space past small yellow box is FULL. Brake progressively!"},
        {"seg": 2, "frac": 0, "hb": 0, "sig": 0, "focus": "left", "title": "STOP CLEANLY BEFORE SMALL YELLOW BOX (Z=117.6)", "desc": "Hold footbrake firmly BEFORE the yellow boundary. Check Left side — blue car is waiting to exit Station 31/35!"},
        {"seg": 2, "frac": 0.35, "hb": 0, "sig": 0, "focus": "left", "title": "YIELD: EXITING CAR CLEARS SMALL YELLOW BOX", "desc": "Handbook p.131: \"Turning vehicle move into yellow box, when vehicle has stopped to give way.\" Blue car turns safely out into right lane!"},
        {"seg": 2, "frac": 0.85, "hb": 0, "sig": 0, "focus": "center", "title": "LIGHT TURNS GREEN · CONFIRM EXIT BEYOND BOX CLEAR", "desc": "Signal turns GREEN & white car moves off past Z=103.4. Confirm the space beyond the small yellow box is completely clear before moving!"},
        {"seg": 3, "frac": 0.05, "hb": 0, "sig": 0, "focus": "bs_left", "title": "CROSS SMALL BOX WITHOUT STOPPING", "desc": "Move smoothly across the small yellow box while scanning Station 31 exit for any second emerging vehicle."},
        {"seg": 4, "frac": 0.45, "hb": 0, "sig": 0, "focus": "center", "title": "ARRIVE AT CENTRAL JUNCTION STOP LINE CLEANLY", "desc": "Zero obstruction, zero demerit points. Ready for junction proceed/left turn!"},
      ],
      frames: [
        [0, 69.75, 0, 133.5, 180, 0, 0, 0, 0, "D", 0, "center", "APPROACH STATIONS 30–31 · SCAN EARLY", "Driving north in left lane (X=69.75) toward central traffic light. Check Center Mirror & spot BOTH the red light AND the Small Yellow Box ahead!"],
        [2.43, 69.75, 0, 124.5, 180, 0, 0, 0, 0, "D", 0, "center", "TRAFFIC QUEUED AHEAD — DO NOT ENTER SMALL BOX!", "White car ahead is stopped at main stop line (Z=103.4). Space past small yellow box is FULL. Brake progressively!"],
        [5.29, 69.75, 0, 120.2, 180, 0, 0, 0, 0, "D", 1, "left", "STOP CLEANLY BEFORE SMALL YELLOW BOX (Z=117.6)", "Hold footbrake firmly BEFORE the yellow boundary. Check Left side — blue car is waiting to exit Station 31/35!"],
        [7.18, 69.75, 0, 120.2, 180, 0, 0, 0, 0, "D", 1, "left", "YIELD: EXITING CAR CLEARS SMALL YELLOW BOX", "Handbook p.131: \"Turning vehicle move into yellow box, when vehicle has stopped to give way.\" Blue car turns safely out into right lane!"],
        [9.88, 69.75, 0, 120.2, 180, 0, 0, 0, 0, "D", 1, "center", "LIGHT TURNS GREEN · CONFIRM EXIT BEYOND BOX CLEAR", "Signal turns GREEN & white car moves off past Z=103.4. Confirm the space beyond the small yellow box is completely clear before moving!"],
        [10.89, 69.75, 0, 120.19, 180, 0, 0, 0, 0, "D", 0, "bs_left", "CROSS SMALL BOX WITHOUT STOPPING", "Move smoothly across the small yellow box while scanning Station 31 exit for any second emerging vehicle."],
        [15.57, 69.75, 0, 109.32, 180, 0.3, 0, 0, 0, "D", 1, "center", "ARRIVE AT CENTRAL JUNCTION STOP LINE CLEANLY", "Zero obstruction, zero demerit points. Ready for junction proceed/left turn!"],
      ],
      npcs: [
        {
          id: "queue_car", color: 0xf1f5f9, label: "Queued Car Ahead",
          kinematics: {
            start: {"x": 69.75, "z": 114, "yaw": 180, "gear": "D"},
            maneuvers: [
              {"op": "straight", "dist": 7.6, "v0": 3.4, "v1": 0, "brake": 1},
              {"op": "hold", "dur": 6.4, "brake": 1},
              {"op": "straight", "dist": 24, "v0": 0, "v1": 5.2},
            ]
          },
          frames: [
            [0, 69.75, 0, 114, 180, 0, 0, 0],
            [2.51, 69.75, 0, 107.4, 180, 0.3, 0, 1],
            [5.02, 69.75, 0, 106.4, 180, 0, 0, 1],
            [7.53, 69.75, 0, 106.4, 180, 0, 0, 1],
            [10.04, 69.75, 0, 106.4, 180, 0, 0, 1],
            [12.55, 69.75, 0, 106.12, 180, -0.1, 0, 0],
            [15.06, 69.75, 0, 102.89, 180, -0.2, 0, 0],
            [17.57, 69.75, 0, 94.62, 180, -0.2, 0, 0],
            [20.08, 69.75, 0, 82.4, 180, 0, 0, 0],
          ]
        },
        {
          id: "stn31_car", color: 0x2563eb, label: "Station 31 Exiting Car",
          kinematics: {
            start: {"x": 62.5, "z": 112.35, "yaw": 90, "gear": "D", "sig": 1},
            maneuvers: [
              {"op": "hold", "dur": 4.2, "brake": 1, "sig": 1},
              {"op": "straight", "dist": 7.9, "v0": 0, "v1": 2.8, "sig": 1},
              {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 640, "v0": 2.8, "v1": 0, "brake": 1, "sig": 1},
              {"op": "hold", "dur": 1.8, "brake": 1, "sig": 0},
              {"op": "straight", "dist": 22.6, "v0": 0, "v1": 5.2, "sig": 0},
            ]
          },
          frames: [
            [0, 62.5, 0, 112.35, 90, 0, 1, 0],
            [3.23, 62.5, 0, 112.35, 90, 0, 1, 1],
            [6.45, 63.32, 0, 112.35, 90, -0.2, 1, 0],
            [9.68, 69.96, 0, 112.35, 90, 0, 1, 0],
            [12.91, 73.83, 0, 107.37, 176.2, 0.2, 1, 1],
            [16.14, 73.76, 0, 106.32, 180, 0, 0, 1],
            [19.36, 73.76, 0, 105.65, 180, -0.2, 0, 0],
            [22.59, 73.76, 0, 98.63, 180, -0.2, 0, 0],
            [25.82, 73.76, 0, 83.72, 180, 0, 0, 0],
          ]
        },
      ]
    },
    {
      id: 'spot-02',
      code: 'S3.1-02',
      priority: true,
      badge: 'IF TRAP',
      title: 'Sudden Lane Switch AFTER Small Yellow Box / Before Central Right Turn',
      shortTitle: 'Pre-Junction Right Switch',
      location: 'Central Spine Northbound (Left → Right Lane between Stn 31 & Central Traffic Light)',
      handbookRef: 'Handbook p. 128, p. 130, p. 131',
      coord: { x: 72, z: 106 },
      camOffset: { x: -12, y: 14, z: 16 },
      lookAt: { x: 74, z: 96 },
      signalMode: 'ns_green_to_amber',
      diagram: 'pre-post-turn-lane-switch',
      summary: 'A classic tester stress test: you exit Station 31 or drive north in the left lane (X=69.75), and right as you pass the small yellow box the tester calls "Traffic light turn right!" You have ~12 metres to switch into the right lane (X=73.25), form up straight in the large yellow box on green, yield to oncoming traffic, and clear on amber WITHOUT remaining trapped in the junction.',
      whyHard: [
        'Compressed distance (~12 m): You CANNOT just yank the wheel right! Skipping Right Mirror + Right Blind Spot (~1s) is an Immediate Failure (#38 Change lane without due care).',
        'Circuit greens are short. The handbook says 2–3 vehicles pass from green to amber (p. 128); instructors say plan on two. If you are third in the queue, expect to stop rather than chase the light.',
        'While waiting inside the Large Yellow Box to turn right (no green right arrow northbound!), keep your front wheels DEAD STRAIGHT so a rear shunt won’t launch you into oncoming traffic.',
        'If the light turns AMBER while you are already inside the yellow box: confirm oncoming traffic is stopping, then clear the junction promptly — staying stuck inside is IF #54 (Remain in the junction)!'
      ],
      tpPenalties: [
        { item: '#38', text: 'Change lane without due care (skipping mirror/blind spot)', pen: 'IF' },
        { item: '#53', text: 'Fail to form up correctly (turning right from left lane)', pen: 'IF' },
        { item: '#54', text: 'Remain in the junction after light changes', pen: 'IF' },
        { item: '#66', text: 'Proceed past stop line on Amber Light', pen: '8 DP' },
        { item: '#67', text: 'Proceed on Red Light', pen: 'IF' }
      ],
      signalPhases: {"amberAt": 15.0, "redAt": 19.6},
      duration: 21.73,
      kinematics: {
        start: {"x": 69.75, "z": 124.5, "yaw": 180, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 5.5, "v0": 4.2, "v1": 3.4},
          {"op": "laneChange", "dist": 10.5, "lat": -3.5, "v0": 3.4, "v1": 3},
          {"op": "straight", "dist": 11.5, "v0": 3, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 2.8, "brake": 1},
          {"op": "straight", "dist": 0.6, "v0": 0, "v1": 1.3},
          {"op": "turn", "dir": "R", "arcDeg": 90, "steerMag": 560, "v0": 1.3, "v1": 3.8},
          {"op": "straight", "dist": 12, "v0": 3.8, "v1": 4.6},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "title": "TESTER CALLS: \"TRAFFIC LIGHT TURN RIGHT\"", "desc": "You are in Left lane before small yellow box. Immediately check Center Mirror & reduce speed (~12 km/h) to buy time!"},
        {"seg": 0, "frac": 0.65, "hb": 0, "sig": -1, "focus": "right", "title": "SIGNAL RIGHT (↓) · CHECK RIGHT SIDE MIRROR", "desc": "Flick signal stalk DOWN (Right). Confirm right lane clear in Right Side Mirror!"},
        {"seg": 1, "frac": 0.05, "hb": 0, "sig": -1, "focus": "bs_right", "title": "RIGHT BLIND SPOT CHECK (~1s) — SHORT SWITCH", "desc": "Quick 1-second right shoulder check without jerking wheel. Smooth S-curve glide into Right lane (X=73.25)!"},
        {"seg": 2, "frac": 0.05, "hb": 0, "sig": -1, "focus": "center", "title": "FORMED UP IN RIGHT LANE · GREEN LIGHT ON", "desc": "Straightened in Right lane before stop line (Z=103.4). Light is GREEN (no right arrow). Keep signal RIGHT on!"},
        {"seg": 3, "frac": 0, "hb": 0, "sig": -1, "focus": "none", "title": "ENTER LARGE YELLOW BOX · WHEELS DEAD STRAIGHT", "desc": "Move to center of junction, STOP with wheels STRAIGHT to yield to oncoming orange car going straight south!"},
        {"seg": 3, "frac": 0.68, "hb": 0, "sig": -1, "focus": "bs_left", "title": "ONCOMING PASSES · LIGHT TURNS AMBER — CLEAR NOW!", "desc": "Orange oncoming car clears south. Light turns AMBER (p.128/131): do NOT stay in box — scan left/pedestrians & turn promptly!"},
        {"seg": 5, "frac": 0, "hb": 0, "sig": -1, "focus": "right", "title": "DELAYED RIGHT TURN INTO EASTBOUND LANE", "desc": "Smooth brisk right turn into Eastbound lane (Z=92.25) without cutting the corner sharply."},
        {"seg": 6, "frac": 0.35, "hb": 0, "sig": 0, "focus": "center", "title": "STRAIGHTEN, CANCEL SIGNAL & CHECK MIRROR", "desc": "Unwind straight, cancel right signal, glance Center Mirror, proceed cleanly eastbound!"},
      ],
      frames: [
        [0, 69.75, 0, 124.5, 180, 0, 0, 0, 0, "D", 0, "center", "TESTER CALLS: \"TRAFFIC LIGHT TURN RIGHT\"", "You are in Left lane before small yellow box. Immediately check Center Mirror & reduce speed (~12 km/h) to buy time!"],
        [0.94, 69.75, 0, 120.76, 180, 0.2, 0, 0, -1, "D", 1, "right", "SIGNAL RIGHT (↓) · CHECK RIGHT SIDE MIRROR", "Flick signal stalk DOWN (Right). Confirm right lane clear in Right Side Mirror!"],
        [1.63, 69.79, 0, 118.4, 178.3, 0, 245, 0, -1, "D", 0, "bs_right", "RIGHT BLIND SPOT CHECK (~1s) — SHORT SWITCH", "Quick 1-second right shoulder check without jerking wheel. Smooth S-curve glide into Right lane (X=73.25)!"],
        [5.36, 73.25, 0, 107.35, 180, 0, 0, 0, -1, "D", 1, "center", "FORMED UP IN RIGHT LANE · GREEN LIGHT ON", "Straightened in Right lane before stop line (Z=103.4). Light is GREEN (no right arrow). Keep signal RIGHT on!"],
        [12.64, 73.25, 0, 97, 180, 0, 0, 0, -1, "D", 1, "none", "ENTER LARGE YELLOW BOX · WHEELS DEAD STRAIGHT", "Move to center of junction, STOP with wheels STRAIGHT to yield to oncoming orange car going straight south!"],
        [14.54, 73.25, 0, 97, 180, 0, 0, 0, -1, "D", 1, "bs_left", "ONCOMING PASSES · LIGHT TURNS AMBER — CLEAR NOW!", "Orange oncoming car clears south. Light turns AMBER (p.128/131): do NOT stay in box — scan left/pedestrians & turn promptly!"],
        [15.94, 73.25, 0, 96.4, 180, -0.2, 0, 0, -1, "D", 0, "right", "DELAYED RIGHT TURN INTO EASTBOUND LANE", "Smooth brisk right turn into Eastbound lane (Z=92.25) without cutting the corner sharply."],
        [19.87, 83.98, 0, 92.22, 90, -0.1, 0, 0, 0, "D", 0, "center", "STRAIGHTEN, CANCEL SIGNAL & CHECK MIRROR", "Unwind straight, cancel right signal, glance Center Mirror, proceed cleanly eastbound!"],
      ],
      npcs: [
        {
          id: "oncoming_south", color: 0xea580c, label: "Oncoming Straight Car",
          kinematics: {
            start: {"x": 76.75, "z": 48, "yaw": 0, "gear": "D"},
            maneuvers: [
              {"op": "straight", "dist": 30, "v0": 3.0, "v1": 3.2},
              {"op": "straight", "dist": 60, "v0": 3.2, "v1": 4.4},
            ]
          },
          frames: [
            [0, 76.75, 0, 48, 0, 0, 0, 0],
            [2.68, 76.75, 0, 59.25, 0, 0, 0, 0],
            [5.35, 76.75, 0, 70.5, 0, 0, 0, 0],
            [8.03, 76.75, 0, 81.75, 0, 0, 0, 0],
            [10.71, 76.75, 0, 93, 0, 0, 0, 0],
            [13.39, 76.75, 0, 104.25, 0, 0, 0, 0],
            [16.06, 76.75, 0, 115.5, 0, 0, 0, 0],
            [18.74, 76.75, 0, 126.75, 0, 0, 0, 0],
            [21.42, 76.75, 0, 138, 0, 0, 0, 0],
          ]
        },
      ]
    },
    {
      id: 'spot-03',
      code: 'S3.1-03',
      priority: true,
      badge: 'SUDDEN SWITCH',
      title: 'Sudden Multi-Lane Switch BEFORE Turn: West 4-Lane → Station 3 / 38',
      shortTitle: 'West 4-Lane Short Switch',
      location: 'West Outer 4-Lane Road Northbound → Eastbound into Central E-W Spine · X:13.75→17.25→40, Z:118→92',
      handbookRef: 'Handbook p. 130 (iii — Short Lane Change)',
      coord: { x: 19, z: 95 },
      camOffset: { x: -14, y: 15, z: 16 },
      lookAt: { x: 22, z: 94 },
      signalMode: 'auto',
      diagram: 'short-lane-change-west',
      summary: 'Directly illustrated on Handbook p. 130! Travelling north on the West Outer 4-lane road (leftmost lane X=13.75), you must switch RIGHT into the inner northbound lane (X=17.25) in a VERY SHORT distance and turn right past the keep-left chevron island toward Station 3 / 38.',
      whyHard: [
        'Because circuit straights are tiny, learners try to cut across diagonally in one sweep — triggering #37 (Change lane abruptly, 4 DP) or #38 (Change lane without due care, IF!).',
        'Even at 15–20 km/h, you MUST slow down first (buys reaction distance!), execute Center Mirror → Signal Right → Right Mirror → Right Blind Spot (~1s), straighten briefly in the inner northbound lane (X=17.25), then re-check safety before turning right past the median!',
        'Watch oncoming southbound traffic in opposite lanes (X=20.75–24.25) coming down past S-Course Station 3/2!',
        'Turning point (instructor tip): start steering right when the kerb is at the middle of your right front window. The lane you are entering is two lanes away, so this turn need not be a square 90° at full lock; a steadier, more gradual arc is accepted. It must still pass the keep-left median on the correct side and finish in your lane without cutting the corner.'
      ],
      tpPenalties: [
        { item: '#38', text: 'Change lane without due care (cutting across without checks)', pen: 'IF' },
        { item: '#37', text: 'Change lane abruptly', pen: '4 DP' },
        { item: '#46', text: 'Fail to give way to oncoming southbound traffic on West Rd', pen: 'IF' },
        { item: '#55', text: 'Fail to check right blind spot before lane change & turn', pen: '4 DP (after 2 free)' }
      ],
      duration: 19.92,
      kinematics: {
        start: {"x": 13.75, "z": 116.5, "yaw": 180, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 7, "v0": 4.2, "v1": 3},
          {"op": "laneChange", "dist": 11, "lat": -3.5, "v0": 3, "v1": 2.4},
          {"op": "straight", "dist": 2.8, "v0": 2.4, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 2.2, "brake": 1},
          {"op": "straight", "dist": 2.0, "v0": 0, "v1": 2.2},
          {"op": "turn", "dir": "R", "arcDeg": 90, "steerMag": 500, "v0": 2.2, "v1": 3.4},
          {"op": "straight", "dist": 14, "v0": 3.4, "v1": 4.4},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "title": "LEFT LANE ON WEST OUTER ROAD · CHECK MIRROR", "desc": "Instruction: \"Next junction turn right toward Station 38.\" Check Center Mirror & ease off accelerator immediately!"},
        {"seg": 0, "frac": 0.65, "hb": 0, "sig": -1, "focus": "right", "title": "REDUCE SPEED · SIGNAL RIGHT · CHECK R MIRROR", "desc": "Slow to ~12 km/h so the short lane change fits safely. Signal RIGHT (↓) & check Right Side Mirror!"},
        {"seg": 1, "frac": 0.05, "hb": 0, "sig": -1, "focus": "bs_right", "title": "RIGHT BLIND SPOT (~1s) → MOVE TO INNER NB LANE", "desc": "Check Right Blind Spot (~1s). Steer smoothly into Lane 2 (X=17.25) — do NOT cut diagonally across solid centre line!"},
        {"seg": 3, "frac": 0, "hb": 0, "sig": -1, "focus": "none", "title": "STRAIGHTEN IN LANE 2 · CHECK ONCOMING SB LANES", "desc": "Hold wheels straight before turning point; scan southbound traffic in X=20.75/24.25 (cyan car passes south first!)."},
        {"seg": 4, "frac": 0, "hb": 0, "sig": -1, "focus": "bs_right", "title": "CLEAR! RIGHT BLIND SPOT · TURN PAST MEDIAN", "desc": "Oncoming lanes clear. Quick Right Blind Spot check, turn right cleanly NORTH of the keep-left chevron median (Z=88.75)!"},
        {"seg": 5, "frac": 0.45, "hb": 0, "sig": -1, "focus": "left", "title": "ENTER EASTBOUND CARRIAGEWAY (STATION 3/38)", "desc": "Sweep cleanly past Station 3 & 38 keep-left island into the Eastbound lane without clipping kerb."},
        {"seg": 6, "frac": 0.45, "hb": 0, "sig": 0, "focus": "center", "title": "CANCEL SIGNAL · CHECK CENTER MIRROR", "desc": "Straighten, cancel signal, check Center Mirror! Ready for Central Junction or Station 38."},
      ],
      frames: [
        [0, 13.75, 0, 116.5, 180, 0, 0, 0, 0, "D", 0, "center", "LEFT LANE ON WEST OUTER ROAD · CHECK MIRROR", "Instruction: \"Next junction turn right toward Station 38.\" Check Center Mirror & ease off accelerator immediately!"],
        [1.26, 13.75, 0, 111.62, 180, 0.2, 0, 0, -1, "D", 1, "right", "REDUCE SPEED · SIGNAL RIGHT · CHECK R MIRROR", "Slow to ~12 km/h so the short lane change fits safely. Signal RIGHT (↓) & check Right Side Mirror!"],
        [2.16, 13.8, 0, 108.85, 178.3, 0, 231, 0, -1, "D", 0, "bs_right", "RIGHT BLIND SPOT (~1s) → MOVE TO INNER NB LANE", "Check Right Blind Spot (~1s). Steer smoothly into Lane 2 (X=17.25) — do NOT cut diagonally across solid centre line!"],
        [8.62, 17.25, 0, 95.7, 180, 0, 0, 0, -1, "D", 1, "none", "STRAIGHTEN IN LANE 2 · CHECK ONCOMING SB LANES", "Hold wheels straight before turning point; scan southbound traffic in X=20.75/24.25 (cyan car passes south first!)."],
        [10.82, 17.25, 0, 95.7, 180, 0, 0, 0, -1, "D", 1, "bs_right", "CLEAR! RIGHT BLIND SPOT · TURN PAST MEDIAN", "Oncoming lanes clear. Quick Right Blind Spot check, turn right cleanly NORTH of the keep-left chevron median (Z=88.75)!"],
        [14.29, 18.72, 0, 90.06, 148.5, -0.1, 500, 0, -1, "D", 0, "left", "ENTER EASTBOUND CARRIAGEWAY (STATION 3/38)", "Sweep cleanly past Station 3 & 38 keep-left island into the Eastbound lane without clipping kerb."],
        [17.95, 30.63, 0, 88.74, 90, -0.1, 0, 0, 0, "D", 0, "center", "CANCEL SIGNAL · CHECK CENTER MIRROR", "Straighten, cancel signal, check Center Mirror! Ready for Central Junction or Station 38."],
      ],
      npcs: [
        {
          id: "west_southbound", color: 0x0ea5e9, label: "Southbound Car (Lane 3)",
          kinematics: {
            start: {"x": 20.75, "z": 54, "yaw": 0, "gear": "D"},
            maneuvers: [
              {"op": "straight", "dist": 85, "v0": 4.2, "v1": 4.2},
            ]
          },
          frames: [
            [0, 20.75, 0, 54, 0, 0, 0, 0],
            [2.53, 20.75, 0, 64.62, 0, 0, 0, 0],
            [5.06, 20.75, 0, 75.25, 0, 0, 0, 0],
            [7.59, 20.75, 0, 85.87, 0, 0, 0, 0],
            [10.12, 20.75, 0, 96.5, 0, 0, 0, 0],
            [12.65, 20.75, 0, 107.12, 0, 0, 0, 0],
            [15.18, 20.75, 0, 117.75, 0, 0, 0, 0],
            [17.71, 20.75, 0, 128.37, 0, 0, 0, 0],
            [20.24, 20.75, 0, 139, 0, 0, 0, 0],
          ]
        },
      ]
    },
    {
      id: 'spot-04',
      code: 'S3.1-04',
      priority: true,
      badge: 'SUDDEN SWITCH',
      title: 'Sudden Lane Switch AFTER Turn: Station 41 → Right Turn BEFORE Sign 45',
      shortTitle: 'Post-Turn Switch (41 → 45)',
      location: 'Parallel 41 Exit → Southbound Corridor between 41–44 & 23–45 → Right Turn BEFORE Sign 45',
      handbookRef: 'Handbook p. 129 (Left after 41) & p. 130 (iv — Right BEFORE 45)',
      coord: { x: 103.5, z: 116 },
      camOffset: { x: 14, y: 15, z: 16 },
      lookAt: { x: 102, z: 120 },
      signalMode: 'auto',
      diagram: 'right-before-sign-45',
      summary: 'Directly illustrated on Handbook p. 129 & p. 130! You turn left AFTER sign 41 into the southbound East corridor (X=105.25 → X=101.75), then IMMEDIATELY switch into the right lane BEFORE Station 45 to turn right into the lane between 45 and 46. Turning right from the left lane is explicitly marked with a big RED X in the handbook!',
      whyHard: [
        'Double trap back-to-back: First, "Turn left AFTER number 41" (not before!). Second, immediately after completing the turn, you have a tiny stretch to change to the RIGHT lane before Station 45!',
        'Handbook p. 130 Rule #1: "Do not use the left lane to turn right" — Fail to form up correctly is an IMMEDIATE FAILURE (#53)!',
        'Handbook p. 130 Rule #2: "Right turns should be done BEFORE number sign" (turn BEFORE sign 45, not after!) and "delay right turn slightly to avoid making a sharp turn" in narrow 3.5 m lanes!',
        'Also watch the ONE WAY blue arrow & NO LEFT TURN prohibitory signs right along this corridor!',
        'Instructor tip for a very short lane change: after the signal and blind-spot check, crawl and steer across at up to about 45° to the lane line, then straighten at once. Treat 45° as the limit for crawl speed only: a jerk across at speed is #37 (abrupt lane change, 4 DP).',
        'Think one junction ahead: at the 46/16 stop line the left lane is LEFT-ONLY and the right lane is "straight or right". Crank Course 47 is straight across, so if the tester has said 47 is next you must already be in the right lane.'
      ],
      tpPenalties: [
        { item: '#53', text: 'Fail to form up correctly (turning right from left lane at 45)', pen: 'IF' },
        { item: '#51b/c', text: 'Improper turning — Sharp turn (2 DP) / Incorrect lane (4 DP)', pen: '4 DP' },
        { item: '#44', text: 'Fail to obey ONE WAY / NO LEFT TURN sign', pen: 'IF' },
        { item: '#38', text: 'Sudden lane switch after turn without mirror + blind spot', pen: 'IF' }
      ],
      duration: 18.64,
      kinematics: {
        start: {"x": 116.5, "z": 100.85, "yaw": -90, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 9.0, "v0": 3.8, "v1": 2.4},
          {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 700, "v0": 2.4, "v1": 2.4, "rampIn": 0.14, "rampOut": 0.14},
          {"op": "straight", "dist": 1.2, "v0": 2.4, "v1": 2.2},
          {"op": "laneChange", "dist": 11.0, "lat": -3.26, "v0": 2.2, "v1": 1.8},
          {"op": "straight", "dist": 1.45, "v0": 1.8, "v1": 1.4, "brake": 1},
          {"op": "turn", "dir": "R", "arcDeg": 90, "steerMag": 640, "v0": 1.6, "v1": 2.6, "rampIn": 0.12, "rampOut": 0.12},
          {"op": "straight", "dist": 9, "v0": 2.6, "v1": 3.6},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 1, "focus": "left", "title": "APPROACH SIGN 41 WESTBOUND · SIGNAL LEFT", "desc": "Travelling west south of median (Z=100.85). Signal LEFT (↑) & slow down — remember: LEFT turn is AFTER number sign 41 (p.129)!"},
        {"seg": 1, "frac": 0, "hb": 0, "sig": 1, "focus": "bs_left", "title": "LEFT BLIND SPOT · TURN LEFT AFTER SIGN 41", "desc": "Check Left Blind Spot (~1s). Turn AFTER sign 41 cleanly into the left southbound lane (X=105.25) — do not swing wide!"},
        {"seg": 2, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "title": "STRAIGHTEN · IMMEDIATE SWITCH RIGHT FOR STN 45!", "desc": "Cancel left signal, glance Center Mirror. Tester calls \"Right turn at 45!\" — NEVER turn right from left lane (p.130)!"},
        {"seg": 2, "frac": 0.55, "hb": 0, "sig": -1, "focus": "right", "title": "SIGNAL RIGHT (↓) · CHECK RIGHT MIRROR", "desc": "Crawl slowly (~10 km/h) to create space. Signal RIGHT, confirm right lane clear in Right Side Mirror!"},
        {"seg": 3, "frac": 0.05, "hb": 0, "sig": -1, "focus": "bs_right", "title": "RIGHT BLIND SPOT (~1s) → MOVE TO RIGHT LANE", "desc": "Check Right Blind Spot (~1s), glide smoothly into Right lane (X=101.75). Formed up correctly!"},
        {"seg": 4, "frac": 0, "hb": 0, "sig": -1, "focus": "none", "title": "HOLD BEFORE SIGN 45 · DELAY TURN SLIGHTLY", "desc": "Crawl before sign 45. Check oncoming traffic & delay steering slightly so rear-right wheel clears corner without sharp cut!"},
        {"seg": 5, "frac": 0.05, "hb": 0, "sig": -1, "focus": "right", "title": "TURN RIGHT BEFORE SIGN 45 INTO CORRIDOR", "desc": "Hand-over-hand RIGHT BEFORE sign 45! Confirm rear-right clears kerb in Right Mirror."},
        {"seg": 6, "frac": 0.35, "hb": 0, "sig": 0, "focus": "center", "title": "STRAIGHTEN INTO PROPER WESTBOUND LANE (Z=122.85)", "desc": "Straighten into the South/Westbound LHT half (Z=122.85), cancel signal, check Center Mirror — watch oncoming traffic on the unmarked corridor!"},
      ],
      frames: [
        [0, 116.5, 0, 100.85, -90, 0, 0, 0, 1, "D", 0, "left", "APPROACH SIGN 41 WESTBOUND · SIGNAL LEFT", "Travelling west south of median (Z=100.85). Signal LEFT (↑) & slow down — remember: LEFT turn is AFTER number sign 41 (p.129)!"],
        [2.81, 107.8, 0, 100.85, -90, 0, 0, 0, 1, "D", 0, "bs_left", "LEFT BLIND SPOT · TURN LEFT AFTER SIGN 41", "Check Left Blind Spot (~1s). Turn AFTER sign 41 cleanly into the left southbound lane (X=105.25) — do not swing wide!"],
        [5.39, 105.31, 0, 106.01, 0, 0, 0, 0, 0, "D", 0, "center", "STRAIGHTEN · IMMEDIATE SWITCH RIGHT FOR STN 45!", "Cancel left signal, glance Center Mirror. Tester calls \"Right turn at 45!\" — NEVER turn right from left lane (p.130)!"],
        [5.68, 105.31, 0, 106.69, 0, 0.2, 0, 0, -1, "D", 1, "right", "SIGNAL RIGHT (↓) · CHECK RIGHT MIRROR", "Crawl slowly (~10 km/h) to create space. Signal RIGHT, confirm right lane clear in Right Side Mirror!"],
        [6.2, 105.26, 0, 107.86, -1.7, 0, 229, 0, -1, "D", 0, "bs_right", "RIGHT BLIND SPOT (~1s) → MOVE TO RIGHT LANE", "Check Right Blind Spot (~1s), glide smoothly into Right lane (X=101.75). Formed up correctly!"],
        [11.78, 101.81, 0, 118.21, 0, 0, 0, 0, -1, "D", 0, "none", "HOLD BEFORE SIGN 45 · DELAY TURN SLIGHTLY", "Crawl before sign 45. Check oncoming traffic & delay steering slightly so rear-right wheel clears corner without sharp cut!"],
        [12.66, 101.8, 0, 119.62, -0.3, 0, 145, 0, -1, "D", 0, "right", "TURN RIGHT BEFORE SIGN 45 INTO CORRIDOR", "Hand-over-hand RIGHT BEFORE sign 45! Confirm rear-right clears kerb in Right Mirror."],
        [16.75, 93.51, 0, 122.24, -90, -0.1, 0, 0, 0, "D", 0, "center", "STRAIGHTEN INTO PROPER WESTBOUND LANE (Z=122.85)", "Straighten into the South/Westbound LHT half (Z=122.85), cancel signal, check Center Mirror — watch oncoming traffic on the unmarked corridor!"],
      ],
      npcs: [
        {
          id: "left_lane_car", color: 0x64748b, label: "Left-Lane Car Continuing South",
          kinematics: {
            start: {"x": 127.5, "z": 100.85, "yaw": -90, "gear": "D", "sig": 1},
            maneuvers: [
              {"op": "straight", "dist": 20.0, "v0": 3.4, "v1": 2.4, "sig": 1},
              {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 700, "v0": 2.4, "v1": 2.6, "sig": 1, "rampIn": 0.14, "rampOut": 0.14},
              {"op": "straight", "dist": 30, "v0": 2.6, "v1": 3.6, "sig": 0},
            ]
          },
          frames: [
            [0, 124.5, 0, 100.85, -90, 0, 1, 0],
            [2.25, 117.14, 0, 100.85, -90, 0.1, 1, 0],
            [4.49, 110.89, 0, 100.85, -90, 0.1, 1, 0],
            [6.74, 105.68, 0, 101.99, -59.7, 0, 1, 0],
            [8.99, 105.16, 0, 107.81, 0, 0, 0, 0],
            [11.24, 105.16, 0, 113.88, 0, 0, 0, 0],
            [13.48, 105.16, 0, 120.58, 0, 0, 0, 0],
            [15.73, 105.16, 0, 128.03, 0, 0, 0, 0],
            [17.98, 105.16, 0, 136.01, 0, 0, 0, 0],
          ]
        },
      ]
    },
    {
      id: 'spot-05',
      code: 'S3.1-05',
      priority: true,
      badge: 'IF TRAP',
      title: 'Dual Left-Turn Lanes (Outer → Outer) + Immediate Post-Turn Lane Switch',
      shortTitle: 'Dual Left Turn + Switch',
      location: 'Central N-S Spine Northbound → North Perimeter Westbound · Dual Left-Turn Corner',
      handbookRef: 'Handbook p. 129 (Bottom-Right: Outer Lane → Outer Lane) & p. 130',
      coord: { x: 71.5, z: 45.5 },
      camOffset: { x: 14, y: 15, z: 16 },
      lookAt: { x: 66, z: 45 },
      signalMode: 'auto',
      diagram: 'dual-left-outer-to-outer',
      summary: 'Directly from Handbook p. 129 bottom-right! When turning left using an OUTER lane (or multi-lane corner), you MUST turn into the OUTER lane — NEVER drift across into the inner lane (4 DP #51c Incorrect lane!). Only AFTER completing the turn and straightening do you execute a short lane switch if needed.',
      whyHard: [
        'Natural instinct pulls learners toward the inside kerb mid-turn — cutting across a car turning simultaneously in the inner left lane!',
        'If the tester then tells you to turn left into the next side road immediately after the corner, you MUST finish in the outer lane first, straighten, then run full Center Mirror → Signal Left → Left Mirror → Left Blind Spot (~1s) → switch left!',
        'Changing lane mid-bend is a separate 6 DP penalty (#31 Change lane at bend)!'
      ],
      tpPenalties: [
        { item: '#51c', text: 'Improper turning — Turn into incorrect lane', pen: '4 DP' },
        { item: '#31', text: 'Change lane at bend', pen: '6 DP' },
        { item: '#38', text: 'Change lane without due care (cutting inner car)', pen: 'IF' },
        { item: '#47', text: 'Cause other vehicles to slow down or take evasive action', pen: '8 DP' }
      ],
      duration: 15.66,
      kinematics: {
        start: {"x": 73.25, "z": 64.0, "yaw": 180, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 13.4, "v0": 4.2, "v1": 2.8},
          {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 355, "v0": 2.8, "v1": 3.4},
          {"op": "straight", "dist": 6.0, "v0": 3.4, "v1": 3.4},
          {"op": "laneChange", "dist": 11.0, "lat": 3.5, "v0": 3.4, "v1": 3.8},
          {"op": "straight", "dist": 8.0, "v0": 3.8, "v1": 4.4},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 1, "focus": "center", "title": "OUTER LANE APPROACH · SIGNAL LEFT EARLY", "desc": "Approaching North Perimeter T-junction on Central N-S Spine in the OUTER Northbound lane (X=73.25, LR arrow). Check Center Mirror & signal LEFT (↑)."},
        {"seg": 0, "frac": 0.65, "hb": 0, "sig": 1, "focus": "bs_left", "title": "SLOW DOWN · CHECK LEFT MIRROR & BLIND SPOT", "desc": "White car turns simultaneously in the INNER lane (X=69.75) to your left! Check Left Mirror & Blind Spot."},
        {"seg": 1, "frac": 0.05, "hb": 0, "sig": 1, "focus": "left", "title": "HOLD OUTER ARC — DO NOT CUT INTO INNER LANE!", "desc": "Handbook p.129: \"Turning left using the outer lane, you should turn to the outer lane\" (Z=42.75). Keep side clearance!"},
        {"seg": 2, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "title": "LAND CLEANLY IN OUTER LANE (Z=42.75) & STRAIGHTEN", "desc": "Completed turn strictly inside Outer Westbound lane! Cancel signal & glance Center Mirror."},
        {"seg": 2, "frac": 0.55, "hb": 0, "sig": 1, "focus": "left", "title": "NOW EXECUTE POST-TURN SHORT LANE SWITCH LEFT", "desc": "Inner car has pulled ahead. Signal LEFT (↑) & confirm clear gap in Left Side Mirror!"},
        {"seg": 3, "frac": 0.05, "hb": 0, "sig": 1, "focus": "bs_left", "title": "LEFT BLIND SPOT (~1s) → GLIDE TO INNER LANE", "desc": "1-second Left Blind Spot check, move cleanly into Inner Westbound lane (Z=46.25)."},
        {"seg": 4, "frac": 0.3, "hb": 0, "sig": 0, "focus": "center", "title": "KEEP LEFT · CANCEL SIGNAL", "desc": "Straightened in Left lane, signal cancelled — textbook dual-turn + post-turn switch!"},
      ],
      frames: [
        [0, 73.25, 0, 64, 180, 0, 0, 0, 1, "D", 0, "center", "OUTER LANE APPROACH · SIGNAL LEFT EARLY", "Approaching North Perimeter T-junction on Central N-S Spine in the OUTER Northbound lane (X=73.25, LR arrow). Check Center Mirror & signal LEFT (↑)."],
        [2.49, 73.25, 0, 54.54, 180, 0.1, 0, 0, 1, "D", 1, "bs_left", "SLOW DOWN · CHECK LEFT MIRROR & BLIND SPOT", "White car turns simultaneously in the INNER lane (X=69.75) to your left! Check Left Mirror & Blind Spot."],
        [4.07, 73.24, 0, 49.92, 180.2, 0, -37, 0, 1, "D", 0, "left", "HOLD OUTER ARC — DO NOT CUT INTO INNER LANE!", "Handbook p.129: \"Turning left using the outer lane, you should turn to the outer lane\" (Z=42.75). Keep side clearance!"],
        [8.69, 62.74, 0, 42.76, 270, 0, 0, 0, 0, "D", 0, "center", "LAND CLEANLY IN OUTER LANE (Z=42.75) & STRAIGHTEN", "Completed turn strictly inside Outer Westbound lane! Cancel signal & glance Center Mirror."],
        [9.66, 59.44, 0, 42.76, 270, 0, 0, 0, 1, "D", 0, "left", "NOW EXECUTE POST-TURN SHORT LANE SWITCH LEFT", "Inner car has pulled ahead. Signal LEFT (↑) & confirm clear gap in Left Side Mirror!"],
        [10.61, 56.18, 0, 42.79, 271.3, 0, -203, 0, 1, "D", 0, "bs_left", "LEFT BLIND SPOT (~1s) → GLIDE TO INNER LANE", "1-second Left Blind Spot check, move cleanly into Inner Westbound lane (Z=46.25)."],
        [14.29, 43.49, 0, 46.26, 270, -0.1, 0, 0, 0, "D", 0, "center", "KEEP LEFT · CANCEL SIGNAL", "Straightened in Left lane, signal cancelled — textbook dual-turn + post-turn switch!"],
      ],
      npcs: [
        {
          id: "inner_turn_car", color: 0xf8fafc, label: "Inner-Lane Turning Car",
          kinematics: {
            start: {"x": 69.75, "z": 60.0, "yaw": 180, "gear": "D", "sig": 1},
            maneuvers: [
              {"op": "straight", "dist": 10.4, "v0": 4.2, "v1": 2.9, "sig": 1},
              {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 640, "v0": 2.9, "v1": 3.8, "sig": 1},
              {"op": "straight", "dist": 31.5, "v0": 3.8, "v1": 3.0, "sig": 0},
              {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 520, "v0": 3.0, "v1": 3.6, "sig": 1},
              {"op": "straight", "dist": 30, "v0": 3.6, "v1": 4.8, "sig": 0},
            ]
          },
          frames: [
            [0, 69.75, 0, 60, 180, 0, 1, 0],
            [1.47, 69.75, 0, 54.18, 180, 0.2, 1, 1],
            [2.93, 69.75, 0, 49.56, 180, 0, 1, 0],
            [4.4, 66.86, 0, 46.14, 237.5, -0.2, 1, 0],
            [5.87, 61.25, 0, 46.24, 270, 0, 0, 0],
            [7.34, 55.5, 0, 46.24, 270, -0.1, 0, 0],
            [8.8, 49.33, 0, 46.24, 270, -0.1, 0, 0],
            [10.27, 42.69, 0, 46.24, 270, 0, 0, 0],
            [11.74, 35.72, 0, 46.24, 270, 0, 0, 0],
          ]
        },
      ]
    },
    {
      id: 'spot-06',
      code: 'S3.1-06',
      priority: true,
      badge: 'IF TRAP',
      title: 'Blind Wall + Stop Line WITHOUT Stop Sign + No-Entry / No-Left-Turn Cluster',
      shortTitle: 'Blind Wall & Stop Line',
      location: 'Station 46 / 16 One-Way Southbound Exit · 2.35 m L-Shaped Blind Walls & Solid Stop Line (Z=139.4)',
      handbookRef: 'Handbook p. 128 (Bottom) & p. 131 (vi — Blind Wall)',
      coord: { x: 101.75, z: 139.4 },
      camOffset: { x: 14, y: 14, z: 15 },
      lookAt: { x: 101.5, z: 141.5 },
      signalMode: 'auto',
      diagram: 'blind-wall-stop-line',
      summary: 'Directly highlighted on Handbook p. 128 & p. 131! Two 2.35-metre L-shaped solid blind walls at Station 46 and Station 16 completely block your view of cross traffic as you exit the one-way southbound corridor. Worse, there is a SOLID WHITE STOP LINE painted at Z=139.4 WITH NO RED OCTAGONAL STOP SIGN — rolling past it is an Instant Failure (#52)!',
      whyHard: [
        'Handbook p. 128: "Stop line, Stop! even if there is no stop sign." Failing to come to a COMPLETE standstill (0 km/h) behind the solid white line = IMMEDIATE FAILURE (#52)! Instructor rule: hold every stop-line stop for at least 2 seconds (count "one thousand, two thousand") so the stop is unmistakable. The handbook itself only says "Stop!".',
        'Because the 2.35 m blind walls flanking Station 46 & Station 16 block your sightline FROM behind the stop line, you must do a TWO-STAGE manoeuvre: (1) Full dead stop behind the stop line (Z=139.4); (2) Release brake slightly and INCH FORWARD slowly past the wall edge while scanning left & right!',
        'Signs here: NO ENTRY at Stn 46 facing the cross road (the corridor is one-way southbound), and NO LEFT TURN facing cars that leave Dir. Change 45/46 (p. 128: "No left turn, you may go straight or turn right"). Obeying them is mandatory (IF #44).',
        'At adjacent unmarked side roads with no lane markings/signs (p. 128 bottom), you MUST still give way to traffic on the major road!',
        'Lane choice at this stop line: left lane = LEFT turn only; right lane = straight or right. Crank Course 47 is straight ahead across the cross road, so if the tester says the crank at 47 is next you must be in the right lane. Only that lane may go straight.'
      ],
      tpPenalties: [
        { item: '#52', text: 'Fail to stop at Stop-line (even without a STOP sign!)', pen: 'IF' },
        { item: '#44', text: 'Fail to obey NO LEFT TURN / NO ENTRY sign', pen: 'IF' },
        { item: '#46', text: 'Fail to give way to cross traffic emerging from behind wall', pen: 'IF' },
        { item: '#60a', text: 'Fail to look out for traffic at side road', pen: '2 DP (2 free)' }
      ],
      duration: 20.73,
      kinematics: {
        start: {"x": 101.75, "z": 124.0, "yaw": 0, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 12.9, "v0": 4.0, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 2.2, "brake": 1},
          {"op": "straight", "dist": 0.95, "v0": 0, "v1": 0, "vPeak": 0.9, "brake": 1},
          {"op": "hold", "dur": 3.4, "brake": 1},
          {"op": "straight", "dist": 2.75, "v0": 0, "v1": 2.2},
          {"op": "turn", "dir": "R", "arcDeg": 90, "steerMag": 540, "v0": 2.2, "v1": 3.2, "rampIn": 0.12, "rampOut": 0.12},
          {"op": "straight", "dist": 10.0, "v0": 3.2, "v1": 4.0},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "title": "SOUTHBOUND ONE-WAY CORRIDOR · APPROACH BLIND WALL 46/16", "desc": "Heading south in right lane (X=101.75) toward the 2.35 m L-shaped Blind Walls at Stn 46 & Stn 16 (p.128 & p.131). Check Center Mirror & slow early!"},
        {"seg": 0, "frac": 0.55, "hb": 0, "sig": -1, "focus": "right", "title": "SPOT SOLID STOP LINE (NO STOP SIGN!) · SIGNAL R", "desc": "Signal RIGHT (↓) for E-W major cross-corridor. Spot the solid white stop line at Z=139.4 — MUST COME TO A COMPLETE STOP!"},
        {"seg": 1, "frac": 0, "hb": 0, "sig": -1, "focus": "none", "title": "STAGE 1: COMPLETE 0 km/h STOP BEHIND STOP LINE!", "desc": "Full stop ~0.5 m behind solid white line Z=139.4 and hold it at least 2 seconds (IF #52 if you roll!). The 2.35 m blind wall at Stn 46 hides traffic on your right!"},
        {"seg": 2, "frac": 0.15, "hb": 0, "sig": -1, "focus": "bs_right", "title": "STAGE 2: INCH FORWARD PAST BLIND WALL TO SCAN!", "desc": "Handbook p.131: \"After stopping behind stop line, inch forward slowly to check for oncoming traffic.\" A hidden red Eastbound car comes out from behind the wall, slows and passes cautiously — give way to it!"},
        {"seg": 3, "frac": 0.15, "hb": 0, "sig": -1, "focus": "bs_left", "title": "GIVE WAY TO HIDDEN CROSS TRAFFIC", "desc": "Nose only just past the line — hold clear of the Eastbound lane (Z=141.35) until the red car passes completely, then re-scan both Left & Right!"},
        {"seg": 5, "frac": 0, "hb": 0, "sig": -1, "focus": "right", "title": "CLEAR! DELAYED RIGHT TURN INTO WESTBOUND LANE", "desc": "Cross-road clear both ways. Check Right Blind Spot & turn cleanly into the South/Westbound lane (Z=144.85)."},
        {"seg": 6, "frac": 0.35, "hb": 0, "sig": 0, "focus": "center", "title": "STRAIGHTEN & CANCEL SIGNAL", "desc": "Cancel signal, check Center Mirror — survived the official Stn 46/16 Blind Wall stop-line trap!"},
      ],
      frames: [
        [0, 101.75, 0, 124, 0, 0, 0, 0, 0, "D", 0, "center", "SOUTHBOUND ONE-WAY CORRIDOR · APPROACH BLIND WALL 46/16", "Heading south in right lane (X=101.75) toward the 2.35 m L-shaped Blind Walls at Stn 46 & Stn 16 (p.128 & p.131). Check Center Mirror & slow early!"],
        [3.54, 101.75, 0, 135.07, 0, 0.3, 0, 0, -1, "D", 1, "right", "SPOT SOLID STOP LINE (NO STOP SIGN!) · SIGNAL R", "Signal RIGHT (↓) for E-W major cross-corridor. Spot the solid white stop line at Z=139.4 — MUST COME TO A COMPLETE STOP!"],
        [6.44, 101.75, 0, 136.9, 0, 0, 0, 0, -1, "D", 1, "none", "STAGE 1: COMPLETE 0 km/h STOP BEHIND STOP LINE!", "Full stop ~0.5 m behind solid white line Z=139.4 (IF #52 if you roll!). The 2.35 m blind wall at Stn 46 hides traffic on your right!"],
        [8.49, 101.75, 0, 136.96, 0, -0.6, 0, 0, -1, "D", 1, "bs_right", "STAGE 2: INCH FORWARD PAST BLIND WALL TO SCAN!", "Handbook p.131: \"After stopping behind stop line, inch forward slowly to check for oncoming traffic.\" A hidden red Eastbound car comes out from behind the wall, slows and passes cautiously — give way to it!"],
        [10.3, 101.75, 0, 138.2, 0, 0, 0, 0, -1, "D", 1, "bs_left", "GIVE WAY TO HIDDEN CROSS TRAFFIC", "Hold firm clear of the Eastbound lane (Z=141.35) until the red car passes completely, then re-scan both Left & Right!"],
        [14.86, 101.75, 0, 140.6, 0, 0, 0, 0, -1, "D", 0, "right", "CLEAR! DELAYED RIGHT TURN INTO WESTBOUND LANE", "Cross-road clear both ways. Check Right Blind Spot & turn cleanly into the South/Westbound lane (Z=144.85)."],
        [18.92, 92.04, 0, 144.45, -90, -0.1, 0, 0, 0, "D", 0, "center", "STRAIGHTEN & CANCEL SIGNAL", "Cancel signal, check Center Mirror — survived the official Stn 46/16 Blind Wall stop-line trap!"],
      ],
      npcs: [
        {
          id: "hidden_wall_car", color: 0xdc2626, label: "Hidden Eastbound Car Behind Blind Wall 46",
          kinematics: {
            start: {"x": 83.0, "z": 141.35, "yaw": 90, "gear": "D"},
            maneuvers: [
              {"op": "hold", "dur": 4.6, "brake": 1},
              {"op": "straight", "dist": 13, "v0": 3.6, "v1": 2.4, "brake": 1},
              {"op": "straight", "dist": 11, "v0": 2.4, "v1": 2.8},
              {"op": "straight", "dist": 18, "v0": 2.8, "v1": 4.2},
            ]
          },
          frames: [
            [0, 83, 0, 141.35, 90, 0, 0, 0],
            [2.06, 83, 0, 141.35, 90, 0, 0, 1],
            [4.11, 83, 0, 141.35, 90, 0, 0, 1],
            [6.17, 85.78, 0, 141.35, 90, 0, 0, 0],
            [8.23, 93.25, 0, 141.35, 90, 0, 0, 0],
            [10.29, 100.88, 0, 141.35, 90, 0, 0, 0],
            [12.34, 108.74, 0, 141.35, 90, 0, 0, 0],
            [14.4, 116.8, 0, 141.35, 90, 0, 0, 0],
            [16.46, 125, 0, 141.35, 90, 0, 0, 0],
          ]
        },
      ]
    },
    {
      id: 'spot-07',
      code: 'S3.1-07',
      priority: true,
      badge: 'IF TRAP',
      title: 'Small Yellow Box #2 on West Outer Road (Outside S-Course Station 4 / 5)',
      shortTitle: 'Small Yellow Box #2 (Stn 4/5)',
      location: 'West Outer Road Southbound (Left Lane) outside S-Course 4/5 · X:22.5–26.0, Z:131.5–137.0',
      handbookRef: 'Handbook p. 131, p. 194, p. 208 (Circuit Map)',
      coord: { x: 24.25, z: 134.25 },
      camOffset: { x: -13, y: 13, z: 15 },
      lookAt: { x: 25, z: 134.25 },
      signalMode: 'auto',
      diagram: 'small-yellow-box',
      summary: 'The SECOND Small Yellow Box on the BBDC Circuit Map (p. 208)! Located right in the Southbound West Outer left lane (X=24.25) directly outside the mouth of S-Course Station 4 / 5. When cars queue ahead for Ramp 6/7 or Slope 8, learners stop inside this box and block S-Course traffic!',
      whyHard: [
        'Southbound traffic on West Outer Rd regularly backs up right past Station 5 when cars wait to enter Ramp (6/7) or Slope (8) just 15 m ahead.',
        'Just like Station 31, if the road past Z=137.0 is occupied, you MUST hold BEFORE Z=131.5 so cars entering/exiting S-Course 4/5 have unobstructed passage!',
        'Also watch for sudden braking by the car in front when IT stops for the yellow box (Handbook p. 194: maintain a longer following distance + intermittent braking to warn drivers behind!).'
      ],
      tpPenalties: [
        { item: '#44', text: 'Fail to Obey Traffic Rule (stopping in yellow box)', pen: 'IF' },
        { item: '#30', text: 'Fail to keep a safe following distance', pen: '6 DP' },
        { item: '#50', text: 'Cause inconvenience to cross traffic at Station 4/5', pen: '6 DP' }
      ],
      duration: 16.3,
      kinematics: {
        start: {"x": 24.25, "z": 115, "yaw": 0, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 10, "v0": 4.4, "v1": 2.6},
          {"op": "straight", "dist": 4.2, "v0": 2.6, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 4.2, "brake": 1},
          {"op": "straight", "dist": 7.5, "v0": 0, "v1": 3.8},
          {"op": "straight", "dist": 8.5, "v0": 3.8, "v1": 4.4},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "title": "SOUTHBOUND WEST RD · SPOT QUEUE & SMALL YELLOW BOX #2", "desc": "Driving south in Lane 4 (X=24.25) past S-Course 4. Spot queued car ahead for Ramp 6 & Small Yellow Box #2 (Z=131.5–137.0). Check Center Mirror!"},
        {"seg": 1, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "title": "INTERMITTENT BRAKE TO WARN BEHIND (p.194)", "desc": "Tap brake progressively early so any learner behind notices you stopping before the small box."},
        {"seg": 2, "frac": 0, "hb": 0, "sig": 0, "focus": "left", "title": "STOP CLEANLY BEFORE Z=131.5 (KEEP BOX CLEAR)", "desc": "Full stop before the yellow box boundary. Exiting S-Course car at Station 4/5 can now emerge safely!"},
        {"seg": 2, "frac": 0.55, "hb": 0, "sig": 0, "focus": "left", "title": "WAIT UNTIL EXIT PAST Z=137.0 IS CLEAR", "desc": "Queued car turns into Ramp 6 and space beyond the box is now completely open!"},
        {"seg": 3, "frac": 0.15, "hb": 0, "sig": 0, "focus": "bs_left", "title": "PROCEED SMOOTHLY ACROSS SMALL YELLOW BOX #2", "desc": "Scan Station 4/5 mouth as you cross — zero hesitation, zero stopping inside the box."},
        {"seg": 4, "frac": 0.35, "hb": 0, "sig": 0, "focus": "center", "title": "CONTINUE SOUTH TOWARD RAMP 6 / SLOPE 8", "desc": "Glance Center Mirror & prepare for next station instruction!"},
      ],
      frames: [
        [0, 24.25, 0, 115, 0, 0, 0, 0, 0, "D", 0, "center", "SOUTHBOUND WEST RD · SPOT QUEUE & SMALL YELLOW BOX #2", "Driving south in Lane 4 (X=24.25) past S-Course 4. Spot queued car ahead for Ramp 6 & Small Yellow Box #2 (Z=131.5–137.0). Check Center Mirror!"],
        [2.86, 24.25, 0, 125, 0, 0, 0, 0, 0, "D", 0, "center", "INTERMITTENT BRAKE TO WARN BEHIND (p.194)", "Tap brake progressively early so any learner behind notices you stopping before the small box."],
        [6.09, 24.25, 0, 129.2, 0, 0, 0, 0, 0, "D", 1, "left", "STOP CLEANLY BEFORE Z=131.5 (KEEP BOX CLEAR)", "Full stop before the yellow box boundary. Exiting S-Course car at Station 4/5 can now emerge safely!"],
        [8.4, 24.25, 0, 129.2, 0, 0, 0, 0, 0, "D", 1, "left", "WAIT UNTIL EXIT PAST Z=137.0 IS CLEAR", "Queued car turns into Ramp 6 and space beyond the box is now completely open!"],
        [10.88, 24.25, 0, 129.25, 0, -0.2, 0, 0, 0, "D", 0, "bs_left", "PROCEED SMOOTHLY ACROSS SMALL YELLOW BOX #2", "Scan Station 4/5 mouth as you cross — zero hesitation, zero stopping inside the box."],
        [14.95, 24.25, 0, 139.5, 0, -0.1, 0, 0, 0, "D", 0, "center", "CONTINUE SOUTH TOWARD RAMP 6 / SLOPE 8", "Glance Center Mirror & prepare for next station instruction!"],
      ],
      npcs: [
        {
          id: "ramp_queuer", color: 0xe2e8f0, label: "Car Queued for Ramp 6",
          kinematics: {
            start: {"x": 24.25, "z": 140, "yaw": 0, "gear": "D", "sig": 1},
            maneuvers: [
              {"op": "hold", "dur": 6.4, "brake": 1, "sig": 1},
              {"op": "straight", "dist": 7.65, "v0": 0, "v1": 2.4, "sig": 1},
              {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 700, "v0": 2.4, "v1": 2.4, "sig": 1, "rampIn": 0.10, "rampOut": 0.10},
              {"op": "straight", "dist": 8, "v0": 2.4, "v1": 2.6, "sig": 0},
            ]
          },
          frames: [
            [0, 24.25, 0, 140, 0, 0, 1, 0],
            [2.28, 24.25, 0, 140, 0, 0, 1, 1],
            [4.55, 24.25, 0, 140, 0, 0, 1, 1],
            [6.83, 24.25, 0, 140.02, 0, 0, 1, 0],
            [9.11, 24.25, 0, 140.99, 0, -0.2, 1, 0],
            [11.39, 24.25, 0, 144.68, 0, -0.1, 1, 0],
            [13.66, 25.89, 0, 149.56, 39.9, 0, 1, 0],
            [15.94, 31.49, 0, 149.74, 90, 0, 0, 0],
            [18.22, 37.26, 0, 149.74, 90, 0, 0, 0],
          ]
        },
      ]
    },
    {
      id: 'spot-08',
      code: 'S3.1-08',
      priority: false,
      badge: '8 DP / IF',
      title: 'Central Traffic Light Southbound — Right-Turn Green Arrow & Blinking Arrow Trap',
      shortTitle: 'Right-Turn Arrow Signal',
      location: 'Central Spine Southbound Approaching Central Traffic Light · X:76.75, Z:66→97',
      handbookRef: 'Handbook p. 128 (Top-Right: Junction with Right Turn Signal Arrow)',
      coord: { x: 76.75, z: 86.2 },
      camOffset: { x: 14, y: 14, z: -16 },
      lookAt: { x: 75, z: 94 },
      signalMode: 'spot8_arrow',
      diagram: 'central-junction-signals',
      summary: 'Directly shown on Handbook p. 128 top-right! Unlike the northbound side, the southbound approach has a dedicated RIGHT-TURN GREEN ARROW signal (5 s solid → 3 s blinking → amber). Treating a blinking green arrow as "hurry up!" costs 8 Demerit Points (#66), and crossing on red is Immediate Failure (#67)!',
      whyHard: [
        'BBDC’s real 38-second traffic light cycle gives ONLY 5 seconds of solid right-turn green arrow followed by 3 seconds of flashing arrow — barely 2–3 cars (instructors say plan on two)!',
        'Handbook p. 128: When the green right-turn arrow begins BLINKING (flashing), it means "Slow down, prepare to stop — signal about to change." Do NOT accelerate to beat it!',
        'When the solid green right arrow IS lit, move off briskly without delaying behind the stop line (otherwise #24 Delay in moving off, 2 DP!).',
        'After this turn you are heading west to the West Ring T-junction, where each lane has ONE arrow: left lane (Z=100.85) is LEFT-ONLY, right lane (Z=97.35) is RIGHT-ONLY. Instructor tip: if the tester gives no instruction there, follow your lane’s arrow and signal for it. Asking "turn where?" gets no answer, because the lane has already decided.'
      ],
      tpPenalties: [
        { item: '#66', text: 'Proceed on Amber Light / Blinking Green Arrow', pen: '8 DP' },
        { item: '#67', text: 'Proceed on Red Light', pen: 'IF' },
        { item: '#54', text: 'Remain in the junction', pen: 'IF' },
        { item: '#24', text: 'Delay in moving off when arrow turns green', pen: '2 DP (1st free)' }
      ],
      signalPhases: {"flashAt": 3.1, "amberAt": 7.8, "redAt": 9, "goAt": 10.5},
      duration: 22.31,
      kinematics: {
        start: {"x": 76.75, "z": 66, "yaw": 0, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 11.2, "v0": 4.4, "v1": 2.8},
          {"op": "straight", "dist": 6.6, "v0": 2.8, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 3.4, "brake": 1},
          {"op": "straight", "dist": 7.97, "v0": 0, "v1": 3.2},
          {"op": "turn", "dir": "R", "arcDeg": 90, "steerMag": 460, "v0": 3.2, "v1": 3.8},
          {"op": "straight", "dist": 12, "v0": 3.8, "v1": 4.6},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": -1, "focus": "center", "title": "SOUTHBOUND APPROACH · SIGNAL RIGHT FOR CENTRAL JUNCTION", "desc": "Heading south on Central Spine (X=76.75) toward right-turn arrow junction (p.128 top-right). Check Center Mirror & signal RIGHT (↓)."},
        {"seg": 1, "frac": 0, "hb": 0, "sig": -1, "focus": "center", "title": "ARROW STARTS BLINKING! SLOW & PREPARE TO STOP!", "desc": "Blinking green arrow = signal about to change (p.128)! Do NOT rush — brake smoothly to stop behind Z=86.2!"},
        {"seg": 2, "frac": 0, "hb": 0, "sig": -1, "focus": "none", "title": "STOP CLEANLY BEHIND STOP LINE ON AMBER/RED", "desc": "Full stop ~0.5 m behind stop line, wheels straight, footbrake firm. Saved 8 DP (#66) / IF (#67)!"},
        {"seg": 2, "frac": 0.8, "hb": 0, "sig": -1, "focus": "bs_right", "title": "NEW CYCLE: SOLID GREEN RIGHT ARROW ON!", "desc": "Solid green right-turn arrow lights up! Quick check of oncoming / pedestrian clearance & right blind spot."},
        {"seg": 4, "frac": 0, "hb": 0, "sig": -1, "focus": "right", "title": "MOVE OFF BRISKLY THROUGH LARGE YELLOW BOX", "desc": "Brisk, controlled right turn into Westbound carriageway (Z=97.35) during the 5s solid arrow!"},
        {"seg": 5, "frac": 0.35, "hb": 0, "sig": 0, "focus": "center", "title": "STRAIGHTEN WESTBOUND & CANCEL SIGNAL", "desc": "Cancel right signal, check Center Mirror — textbook arrow discipline!"},
      ],
      frames: [
        [0, 76.75, 0, 66, 0, 0, 0, 0, -1, "D", 0, "center", "SOUTHBOUND APPROACH · SIGNAL RIGHT FOR CENTRAL JUNCTION", "Heading south on Central Spine (X=76.75) toward right-turn arrow junction (p.128 top-right). Check Center Mirror & signal RIGHT (↓)."],
        [3.11, 76.75, 0, 77.2, 0, 0, 0, 0, -1, "D", 0, "center", "ARROW STARTS BLINKING! SLOW & PREPARE TO STOP!", "Blinking green arrow = signal about to change (p.128)! Do NOT rush — brake smoothly to stop behind Z=86.2!"],
        [7.82, 76.75, 0, 83.8, 0, 0, 0, 0, -1, "D", 1, "none", "STOP CLEANLY BEHIND STOP LINE ON AMBER/RED", "Full stop ~0.5 m behind stop line, wheels straight, footbrake firm. Saved 8 DP (#66) / IF (#67)!"],
        [10.54, 76.75, 0, 83.8, 0, 0, 0, 0, -1, "D", 1, "bs_right", "NEW CYCLE: SOLID GREEN RIGHT ARROW ON!", "Solid green right-turn arrow lights up! Quick check of oncoming / pedestrian clearance & right blind spot."],
        [16.2, 76.75, 0, 91.77, 0, 0, 0, 0, -1, "D", 0, "right", "MOVE OFF BRISKLY THROUGH LARGE YELLOW BOX", "Brisk, controlled right turn into Westbound carriageway (Z=97.35) during the 5s solid arrow!"],
        [20.45, 64.62, 0, 97.35, -90, -0.1, 0, 0, 0, "D", 0, "center", "STRAIGHTEN WESTBOUND & CANCEL SIGNAL", "Cancel right signal, check Center Mirror — textbook arrow discipline!"],
      ],
      npcs: []
    },
    {
      id: 'spot-09',
      code: 'S3.1-09',
      priority: false,
      badge: 'SHARP/WIDE',
      title: 'Left Turn AFTER Number Sign (Narrow 3.5 m Circuit Lanes)',
      shortTitle: 'Left Turn AFTER Sign',
      location: 'Station 25 / Central Spine & Stations 41, 19, 16, 15, 14 · Narrow 3.5 m Lanes',
      handbookRef: 'Handbook p. 129 (ii — Left Turn After Number Sign)',
      coord: { x: 80.25, z: 141 },
      camOffset: { x: -13, y: 13, z: 14 },
      lookAt: { x: 83, z: 143 },
      signalMode: 'auto',
      diagram: 'left-after-number-sign',
      summary: 'Directly illustrated on Handbook p. 129! Every minor/side road in BBDC is numbered. When instructed "Turn left at 25" (or 41, 19, 16, 15, 14), you ALWAYS turn AFTER the number sign. In 3.5 m narrow lanes you must balance two opposing errors: turning too early (sharp turn — rear-left hits kerb) vs steering too slowly (wide turn — nose crosses centre line!).',
      whyHard: [
        'Turning BEFORE the number sign enters the WRONG lane or hits a One-Way / No-Entry road!',
        'Delay the start of your left turn slightly (until front-left wheel/door lever nears kerb corner) to prevent a sharp turn (#51b, rear-left cuts inner kerb).',
        'Once you start turning, steer FAST hand-over-hand to prevent a wide turn (#51a, nose swings across the centre line into oncoming car — #43 Drive across centre line is IF!).',
        'Position vehicle in the MIDDLE of your narrow 3.5 m lane when approaching/stopping.'
      ],
      tpPenalties: [
        { item: '#43', text: 'Drive across the centre line (wide turn into oncoming lane)', pen: 'IF' },
        { item: '#51a/b', text: 'Improper turning — Wide turn / Sharp turn', pen: '2 DP (1st free)' },
        { item: '#1/6', text: 'Strike kerb (10 DP) / Mount kerb (IF)', pen: '10 DP / IF' }
      ],
      duration: 10.45,
      kinematics: {
        start: {"x": 80.25, "z": 127, "yaw": 0, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 8, "v0": 4, "v1": 2.6},
          {"op": "straight", "dist": 4.0, "v0": 2.6, "v1": 1.8, "brake": 1},
          {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 720, "v0": 1.8, "v1": 2.6, "rampIn": 0.12, "rampOut": 0.12},
          {"op": "straight", "dist": 11, "v0": 2.6, "v1": 3.8},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "title": "SOUTHBOUND CENTRAL SPINE · \"TURN LEFT AT 25\"", "desc": "Check Center Mirror, position in MIDDLE of your 3.5 m lane (X=80.25). Locate blue sign 25 on left kerb!"},
        {"seg": 1, "frac": 0, "hb": 0, "sig": 1, "focus": "left", "title": "SIGNAL LEFT (↑) · SLOW TO ~10 km/h · CHECK L MIRROR", "desc": "Signal left ≥2s early; slow sufficiently for sharp 3.5 m lane turn; check Left Side Mirror (~1 m kerb offset)."},
        {"seg": 1, "frac": 0.72, "hb": 0, "sig": 1, "focus": "bs_left", "title": "PASS SIGN 25 · LEFT BLIND SPOT (~1s) · DELAY TURN!", "desc": "Turn AFTER sign 25! Delay steering until kerb corner aligns with door lever so rear-left wheel clears kerb!"},
        {"seg": 2, "frac": 0.05, "hb": 0, "sig": 1, "focus": "left", "title": "TURN STEERING FAST HAND-OVER-HAND (NO WIDE TURN!)", "desc": "Fast decisive left lock keeps front-right bumper clear of the green oncoming car waiting in opposite Westbound lane (p.129)!"},
        {"seg": 3, "frac": 0.1, "hb": 0, "sig": 0, "focus": "center", "title": "UNWIND QUICKLY INTO OWN LANE · CANCEL SIGNAL", "desc": "Return steering smoothly into your Eastbound left lane (Z=141.35), cancel signal, glance Center Mirror."},
        {"seg": 3, "frac": 0.65, "hb": 0, "sig": 0, "focus": "none", "title": "STEADY CIRCUIT CRUISE", "desc": "Clean narrow left turn — neither sharp nor wide!"},
      ],
      frames: [
        [0, 80.25, 0, 127, 0, 0, 0, 0, 0, "D", 0, "center", "SOUTHBOUND CENTRAL SPINE · \"TURN LEFT AT 25\"", "Check Center Mirror, position in MIDDLE of your 3.5 m lane (X=80.25). Locate blue sign 25 on left kerb!"],
        [2.42, 80.25, 0, 135, 0, 0, 0, 0, 1, "D", 0, "left", "SIGNAL LEFT (↑) · SLOW TO ~10 km/h · CHECK L MIRROR", "Signal left ≥2s early; slow sufficiently for sharp 3.5 m lane turn; check Left Side Mirror (~1 m kerb offset)."],
        [3.67, 80.25, 0, 137.9, 0, 0.2, 0, 0, 1, "D", 1, "bs_left", "PASS SIGN 25 · LEFT BLIND SPOT (~1s) · DELAY TURN!", "Turn AFTER sign 25! Delay steering until kerb corner aligns with door lever so rear-left wheel clears kerb!"],
        [4.29, 80.26, 0, 139.06, 0.4, 0, -173, 0, 1, "D", 0, "left", "TURN STEERING FAST HAND-OVER-HAND (NO WIDE TURN!)", "Fast decisive left lock keeps front-right bumper clear of the green oncoming car waiting in opposite Westbound lane (p.129)!"],
        [7.35, 86.38, 0, 141.36, 90, -0.1, 0, 0, 0, "D", 0, "center", "UNWIND QUICKLY INTO OWN LANE · CANCEL SIGNAL", "Return steering smoothly into your Eastbound left lane (Z=141.35), cancel signal, glance Center Mirror."],
        [9.25, 92.06, 0, 141.36, 90, -0.1, 0, 0, 0, "D", 0, "none", "STEADY CIRCUIT CRUISE", "Clean narrow left turn — neither sharp nor wide!"],
      ],
      npcs: [
        {
          id: "waiting_green_car", color: 0x16a34a, label: "Waiting Car in Opposite Westbound Lane",
          kinematics: {
            start: {"x": 85.5, "z": 144.85, "yaw": -90, "gear": "D"},
            maneuvers: [
              {"op": "hold", "dur": 15, "brake": 1},
            ]
          },
          frames: [
            [0, 85.5, 0, 144.85, -90, 0, 0, 0],
            [1.87, 85.5, 0, 144.85, -90, 0, 0, 1],
            [3.75, 85.5, 0, 144.85, -90, 0, 0, 1],
            [5.62, 85.5, 0, 144.85, -90, 0, 0, 1],
            [7.5, 85.5, 0, 144.85, -90, 0, 0, 1],
            [9.37, 85.5, 0, 144.85, -90, 0, 0, 1],
            [11.25, 85.5, 0, 144.85, -90, 0, 0, 1],
            [13.12, 85.5, 0, 144.85, -90, 0, 0, 1],
            [15, 85.5, 0, 144.85, -90, 0, 0, 1],
          ]
        },
      ]
    },
    {
      id: 'spot-10',
      code: 'S3.1-10',
      priority: false,
      badge: 'GIVE WAY IF',
      title: 'Ultra-Short Circuit Slip Road (NE Corner of Central Junction → Stn 40 / 20)',
      shortTitle: 'Ultra-Short Slip Road',
      location: 'NE Corner of Central Junction (Southbound → Eastbound Slip Road) · X:80–94, Z:79–89',
      handbookRef: 'Handbook p. 128 (Top-Right) & p. 129 (Bottom: Slip Road)',
      coord: { x: 88.5, z: 82 },
      camOffset: { x: 13, y: 14, z: -14 },
      lookAt: { x: 89, z: 84 },
      signalMode: 'auto',
      diagram: 'short-slip-road',
      summary: 'Directly called out on Handbook p. 129: "The slip road in the circuit is short – vehicle speed must be very slow in order to complete all necessary safety checks." Located on the NE corner of the central junction right beside the curved motorcycle wall (Station 40).',
      whyHard: [
        'The entire slip lane is barely ~9 metres long — at 20 km/h you cross it in 1.6 seconds, leaving ZERO time for Center Mirror + Signal Left + Left Blind Spot + Right-Traffic Give-Way Scan!',
        'You MUST crawl at 5–8 km/h (foot covering brake!) before entering the slip road, check traffic approaching from your RIGHT (Eastbound traffic exiting the central junction on Z=88.75!), and stop at the give-way line if a car is coming!',
        'Failing to give way to Eastbound major-road traffic = IMMEDIATE FAILURE (#46)!'
      ],
      tpPenalties: [
        { item: '#46', text: 'Fail to give way to traffic with right-of-way at merge', pen: 'IF' },
        { item: '#60b', text: 'Fail to look out for traffic at junction/slip merge', pen: '4 DP (1st free)' },
        { item: '#55', text: 'Fail to check blind spot before merging', pen: '4 DP (2 free)' }
      ],
      duration: 29.66,
      kinematics: {
        start: {"x": 80.25, "z": 64, "yaw": 0, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 2, "v0": 3.4, "v1": 2.2, "brake": 1},
          {"op": "turn", "dir": "L", "arcDeg": 44, "steerMag": 140, "v0": 2.2, "v1": 1.6, "rampIn": 0.16, "rampOut": 0.16},
          {"op": "straight", "dist": 3.5, "v0": 1.6, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 2.4, "brake": 1},
          {"op": "turn", "dir": "L", "arcDeg": 46, "steerMag": 180, "v0": 0, "v1": 3, "rampIn": 0.16, "rampOut": 0.2},
          {"op": "straight", "dist": 10, "v0": 3, "v1": 3.8},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 1, "focus": "center", "title": "APPROACH NE SLIP ROAD · SIGNAL LEFT EARLY", "desc": "Heading south approaching Central Junction NE Slip Road (Stn 40). Check Center Mirror & signal LEFT (↑)."},
        {"seg": 1, "frac": 0.15, "hb": 0, "sig": 1, "focus": "bs_left", "title": "CRAWL TO 5–8 km/h INSIDE SLIP LANE · L BLIND SPOT", "desc": "Handbook p.129: speed MUST be very slow so every safety check fits inside the short curved slip lane!"},
        {"seg": 2, "frac": 0.15, "hb": 0, "sig": 1, "focus": "right", "title": "GIVE-WAY LINE · SCAN RIGHT FOR EASTBOUND TRAFFIC!", "desc": "Pause at double-dashed give-way line; look right for Eastbound orange car crossing central junction!"},
        {"seg": 3, "frac": 0.1, "hb": 0, "sig": 1, "focus": "bs_right", "title": "YIELD UNTIL MAJOR ROAD IS CLEAR", "desc": "Hold brake firmly as orange car passes east — never force a merge (IF #46)!"},
        {"seg": 4, "frac": 0.05, "hb": 0, "sig": 1, "focus": "bs_right", "title": "CLEAR! MERGE SMOOTHLY INTO LEFT EASTBOUND LANE", "desc": "Confirm Right Blind Spot clear, accelerate smoothly into Left Eastbound lane (Z=88.75)."},
        {"seg": 5, "frac": 0.35, "hb": 0, "sig": 0, "focus": "center", "title": "CANCEL SIGNAL & CHECK CENTER MIRROR", "desc": "Cancel left signal, check Center Mirror — heading toward Station 40 & 20!"},
      ],
      frames: [
        [0, 80.25, 0, 64, 0, 0, 0, 0, 1, "D", 0, "center", "APPROACH NE SLIP ROAD · SIGNAL LEFT EARLY", "Heading south approaching Central Junction NE Slip Road (Stn 40). Check Center Mirror & signal LEFT (↑)."],
        [2.12, 80.44, 0, 69.07, 4.8, 0, -140, 0, 1, "D", 0, "bs_left", "CRAWL TO 5–8 km/h INSIDE SLIP LANE · L BLIND SPOT", "Handbook p.129: speed MUST be very slow so every safety check fits inside the short curved slip lane!"],
        [10.75, 88.36, 0, 82.38, 44, 0.1, 0, 0, 1, "D", 1, "right", "GIVE-WAY LINE · SCAN RIGHT FOR EASTBOUND TRAFFIC!", "Pause at double-dashed give-way line; look right for Eastbound orange car crossing central junction!"],
        [14.7, 90.08, 0, 84.16, 44, 0, 0, 0, 1, "D", 1, "bs_right", "YIELD UNTIL MAJOR ROAD IS CLEAR", "Hold brake firmly as orange car passes east — never force a merge (IF #46)!"],
        [17.35, 90.09, 0, 84.18, 44, 0, 0, 0, 1, "D", 0, "bs_right", "CLEAR! MERGE SMOOTHLY INTO LEFT EASTBOUND LANE", "Confirm Right Blind Spot clear, accelerate smoothly into Left Eastbound lane (Z=88.75)."],
        [27.75, 106.85, 0, 88.68, 90, -0.1, 0, 0, 0, "D", 0, "center", "CANCEL SIGNAL & CHECK CENTER MIRROR", "Cancel left signal, check Center Mirror — heading toward Station 40 & 20!"],
      ],
      npcs: [
        {
          id: "eb_priority_car", color: 0xf97316, label: "Eastbound Priority Car",
          kinematics: {
            start: {"x": 45, "z": 88.75, "yaw": 90, "gear": "D"},
            maneuvers: [
              {"op": "hold", "dur": 5.0, "brake": 1},
              {"op": "straight", "dist": 80, "v0": 4.5, "v1": 4.5},
            ]
          },
          frames: [
            [0, 45, 0, 88.75, 90, 0, 0, 0],
            [2.85, 45, 0, 88.75, 90, 0, 0, 1],
            [5.69, 48.13, 0, 88.75, 90, 0, 0, 0],
            [8.54, 60.94, 0, 88.75, 90, 0, 0, 0],
            [11.39, 73.75, 0, 88.75, 90, 0, 0, 0],
            [14.24, 86.56, 0, 88.75, 90, 0, 0, 0],
            [17.08, 99.38, 0, 88.75, 90, 0, 0, 0],
            [19.93, 112.19, 0, 88.75, 90, 0, 0, 0],
            [22.78, 125, 0, 88.75, 90, 0, 0, 0],
          ]
        },
      ]
    },
    {
      id: 'spot-11',
      code: 'S3.1-11',
      priority: false,
      badge: '10 DP / IF',
      title: 'Zebra Crossing (Belisha Beacons) + Road Humps + Main Office Staging',
      shortTitle: 'Zebra Crossing & Humps',
      location: 'East Perimeter Spine (Main Office, Stn 20 Zebra Crossing Z=74.0 & Stn 16 Road Humps Z=139.8)',
      handbookRef: 'Handbook p. 65–71 (Crossings), p. 127, p. 208 (Circuit Map) · FTT p. 93',
      coord: { x: 133.75, z: 74.0 },
      camOffset: { x: -12, y: 12, z: 14 },
      lookAt: { x: 132.5, z: 73.0 },
      signalMode: 'auto',
      diagram: 'zebra-and-humps',
      summary: 'Along the busy East Spine beside the BBDC Main Office sit the flashing Belisha-beacon Zebra Crossing (zig-zag lines Z=61–86) AND the 3 yellow-black Road Humps outside Station 16 (Z=138–141). Pedestrians (instructors, learners walking to cars, motorcycle trainees) cross here constantly!',
      whyHard: [
        'Zig-zag lines mean NO overtaking, NO parking, and heighten scan for pedestrians stepping off either kerb!',
        'Fail to give way to a pedestrian at the Zebra Crossing = IMMEDIATE FAILURE (#42)! Stopping ON top of the zebra stripes = 10 Demerit Points (#41)!',
        'Never wave pedestrians across (other vehicles might not stop). Wait until they have COMPLETELY crossed your carriageway before moving off.',
        'Further south at Z=139.8: slow down BEFORE the yellow-black Road Humps (#35 Fail to slow down for road hazard, 6 DP!) — brake before the hump, release slightly over it, and watch Parallel Parking 16–19 cars reversing!'
      ],
      tpPenalties: [
        { item: '#42', text: 'Fail to give way to pedestrian at Pedestrian Crossing', pen: 'IF' },
        { item: '#41', text: 'Stop ON the Pedestrian Crossing', pen: '10 DP' },
        { item: '#39', text: 'Fail to take precaution against pedestrian / cyclist', pen: '8 DP' },
        { item: '#35', text: 'Fail to slow down when approaching road hazards (humps)', pen: '6 DP' }
      ],
      duration: 19.03,
      kinematics: {
        start: {"x": 133.75, "z": 56.8, "yaw": 0, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 7.5, "v0": 4.2, "v1": 2.4, "brake": 1},
          {"op": "straight", "dist": 4.2, "v0": 2.4, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 3.2, "brake": 1},
          {"op": "straight", "dist": 12, "v0": 0, "v1": 3.6},
          {"op": "straight", "dist": 14, "v0": 3.6, "v1": 4.6},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "title": "SOUTHBOUND EAST SPINE · SPOT BELISHA BEACONS!", "desc": "Flashing amber Belisha Beacons ahead (Z=74.0). Check Center Mirror early & ease off accelerator!"},
        {"seg": 1, "frac": 0, "hb": 0, "sig": 0, "focus": "left", "title": "COVER BRAKE · SCAN BOTH KERBS AT CROSSING", "desc": "Slow smoothly to <15 km/h inside zig-zag zone (Z=61–70.4); scan left (Main Office) & right (Motorcycle area) for pedestrians."},
        {"seg": 2, "frac": 0, "hb": 0, "sig": 0, "focus": "none", "title": "STOP ~0.5 m BEFORE STOP LINE — GIVE WAY!", "desc": "Pedestrian steps onto crossing. Full stop BEFORE stop line (Z=70.8 — never on stripes!). Do NOT wave pedestrian across."},
        {"seg": 2, "frac": 0.55, "hb": 0, "sig": 0, "focus": "center", "title": "WAIT UNTIL PEDESTRIAN COMPLETELY CLEARS", "desc": "Hold footbrake firmly until pedestrian steps safely onto opposite kerb; check mirrors & both sides."},
        {"seg": 3, "frac": 0.15, "hb": 0, "sig": 0, "focus": "none", "title": "CROSS SMOOTHLY THROUGH ZIG-ZAG ZONE", "desc": "No lane changing or overtaking inside the zig-zag zone (Z=77.6–86.0)."},
        {"seg": 4, "frac": 0.35, "hb": 0, "sig": 0, "focus": "center", "title": "CONTINUE SOUTH · WATCH PARALLEL 19–16 & HUMPS", "desc": "Stay alert for reversing cars at Stations 19–16 and slow before Road Humps at Z=138–141!"},
      ],
      frames: [
        [0, 133.75, 0, 56.8, 0, 0, 0, 0, 0, "D", 0, "center", "SOUTHBOUND EAST SPINE · SPOT BELISHA BEACONS!", "Flashing amber Belisha Beacons ahead (Z=74.0). Check Center Mirror early & ease off accelerator!"],
        [2.27, 133.75, 0, 64.3, 0, 0, 0, 0, 0, "D", 1, "left", "COVER BRAKE · SCAN BOTH KERBS AT CROSSING", "Slow smoothly to <15 km/h inside zig-zag zone (Z=61–70.4); scan left (Main Office) & right (Motorcycle area) for pedestrians."],
        [5.76, 133.75, 0, 68.5, 0, 0, 0, 0, 0, "D", 1, "none", "STOP ~0.5 m BEFORE STOP LINE — GIVE WAY!", "Pedestrian steps onto crossing. Full stop BEFORE stop line (Z=70.8 — never on stripes!). Do NOT wave pedestrian across."],
        [7.52, 133.75, 0, 68.5, 0, 0, 0, 0, 0, "D", 1, "center", "WAIT UNTIL PEDESTRIAN COMPLETELY CLEARS", "Hold footbrake firmly until pedestrian steps safely onto opposite kerb; check mirrors & both sides."],
        [9.96, 133.75, 0, 68.59, 0, -0.1, 0, 0, 0, "D", 0, "none", "CROSS SMOOTHLY THROUGH ZIG-ZAG ZONE", "No lane changing or overtaking inside the zig-zag zone (Z=77.6–86.0)."],
        [16.81, 133.75, 0, 84.92, 0, -0.1, 0, 0, 0, "D", 0, "center", "CONTINUE SOUTH · WATCH PARALLEL 19–16 & HUMPS", "Stay alert for reversing cars at Stations 19–16 and slow before Road Humps at Z=138–141!"],
      ],
      npcs: []
    },
    {
      id: 'spot-12',
      code: 'S3.1-12',
      priority: false,
      badge: 'QUEUE / GIVE WAY',
      title: 'Slope Queueing Trap, Unmarked Side-Road Give-Way & Motorcycle Learner Zones',
      shortTitle: 'Slope Queue & Unmarked Give-Way',
      location: 'Slope 8/51 Entrance (X:26–68, Z:158.3 / 162.7) + Unmarked Side Roads + Fig-8 / Motorcycle Area (1/21/22/40)',
      handbookRef: 'Handbook p. 127, p. 128 (Bottom), p. 161 (Bottom: Do Not Queue in Junction)',
      coord: { x: 24.25, z: 158.3 },
      camOffset: { x: -13, y: 13, z: 14 },
      lookAt: { x: 35, z: 158.3 },
      signalMode: 'auto',
      diagram: 'slope-queue-and-unmarked',
      summary: 'Directly shown on Handbook p. 161 bottom & p. 128 bottom! Three recurring Stage 3.1 circuit traps: (1) Driving up the Circuit Slope one vehicle at a time — queuing INSIDE the lane/junction when occupied blocks traffic; (2) Unmarked minor-to-major intersections where you MUST give way despite having no signs; (3) Giving wide clearance to Motorcycle learners emerging from Stations 1, 21, 22, 40.',
      whyHard: [
        'Handbook p. 161: "Drive up the slope one vehicle at a time. Queue up before lane, if occupied. Do not queue here and obstruct traffic."',
        'If a car is already on Slope lane 8→51, wait cleanly on the approach BEFORE turning into the slope mouth so cross traffic behind you isn’t blocked!',
        'At unmarked side roads with no lane markings or signs (Handbook p. 128 bottom), major-road traffic ALWAYS has right-of-way (IF #46)!',
        'Motorcycle learners near Stations 1, 21, 22, 40 wobble at low speed — leave >1.5 m clearance (#40 Not enough side clearance = 8 DP!).'
      ],
      tpPenalties: [
        { item: '#46', text: 'Fail to give way to major-road traffic at unmarked junction', pen: 'IF' },
        { item: '#50', text: 'Cause inconvenience to cross traffic (queuing in slope junction)', pen: '6 DP' },
        { item: '#40', text: 'Not enough side clearance given to motorcycle learner', pen: '8 DP' },
        { item: '#51a/b', text: 'Sharp/wide turn into slope lane (crossing painted lines)', pen: '2 DP (1st free)' }
      ],
      duration: 19.53,
      kinematics: {
        start: {"x": 24.25, "z": 144, "yaw": 0, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 9, "v0": 3.8, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 3.4, "brake": 1},
          {"op": "straight", "dist": 2.8, "v0": 0, "v1": 1.6},
          {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 720, "v0": 1.6, "v1": 2.4, "rampIn": 0.12, "rampOut": 0.12},
          {"op": "straight", "dist": 11.5, "v0": 2.4, "v1": 2.2},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 1, "focus": "center", "title": "APPROACH SLOPE 8 · CHECK IF SLOPE IS OCCUPIED!", "desc": "Heading south on West Outer Rd (X=24.25). Signal LEFT (↑) for Slope 8 — check ahead: white car is STILL on the slope!"},
        {"seg": 1, "frac": 0, "hb": 0, "sig": 1, "focus": "left", "title": "QUEUE BEFORE LANE — DO NOT BLOCK JUNCTION (p.161)!", "desc": "Handbook p.161: \"Drive up slope one vehicle at a time. Queue before lane, if occupied.\" Hold straight on approach!"},
        {"seg": 1, "frac": 0.72, "hb": 0, "sig": 1, "focus": "bs_left", "title": "OCCUPYING CAR CRESTS & CLEARS SLOPE", "desc": "White car finishes descent past Station 51. Confirm left & right clear + Left Blind Spot (~1s)!"},
        {"seg": 3, "frac": 0.05, "hb": 0, "sig": 1, "focus": "left", "title": "SLOW CLEAN TURN — KEEP BACK WHEELS INSIDE LINES!", "desc": "Handbook p.161: No sharp turn (back wheels crossing lines) or wide turn into Ramp/Slope kerbs!"},
        {"seg": 4, "frac": 0.1, "hb": 0, "sig": 0, "focus": "center", "title": "STRAIGHTEN WHEELS BEFORE CLIMBING SLOPE", "desc": "Return steering straight, cancel signal, accelerate smoothly to climb Slope 8 (Z=158.3)!"},
        {"seg": 4, "frac": 0.7, "hb": 0, "sig": 0, "focus": "center", "title": "PREPARE TO STOP AT SLOPE MARKER", "desc": "Ready for Stage 3.06 Circuit Slope stop & handbrake move-off!"},
      ],
      frames: [
        [0, 24.25, 0, 144, 0, 0, 0, 0, 1, "D", 0, "center", "APPROACH SLOPE 8 · CHECK IF SLOPE IS OCCUPIED!", "Heading south on West Outer Rd (X=24.25). Signal LEFT (↑) for Slope 8 — check ahead: white car is STILL on the slope!"],
        [4.73, 24.25, 0, 153, 0, 0, 0, 0, 1, "D", 1, "left", "QUEUE BEFORE LANE — DO NOT BLOCK JUNCTION (p.161)!", "Handbook p.161: \"Drive up slope one vehicle at a time. Queue before lane, if occupied.\" Hold straight on approach!"],
        [7.18, 24.25, 0, 153, 0, 0, 0, 0, 1, "D", 1, "bs_left", "OCCUPYING CAR CRESTS & CLEARS SLOPE", "White car finishes descent past Station 51. Confirm left & right clear + Left Blind Spot (~1s)!"],
        [11.77, 24.26, 0, 156.03, 0.3, 0, -176, 0, 1, "D", 0, "left", "SLOW CLEAN TURN — KEEP BACK WHEELS INSIDE LINES!", "Handbook p.161: No sharp turn (back wheels crossing lines) or wide turn into Ramp/Slope kerbs!"],
        [15.03, 30.4, 0.04, 158.08, 90, -1.7, 0, 0, 0, "D", 0, "center", "STRAIGHTEN WHEELS BEFORE CLIMBING SLOPE", "Return steering straight, cancel signal, accelerate smoothly to climb Slope 8 (Z=158.3)!"],
        [18.03, 37.38, 0.8, 158.08, 90, -7.1, 0, 0, 0, "D", 0, "center", "PREPARE TO STOP AT SLOPE MARKER", "Ready for Stage 3.06 Circuit Slope stop & handbrake move-off!"],
      ],
      npcs: [
        {
          id: "slope_occupier", color: 0xf8fafc, label: "Car Already on Slope 8",
          kinematics: {
            start: {"x": 45, "z": 158.3, "yaw": 90, "gear": "D"},
            maneuvers: [
              {"op": "straight", "dist": 19.7, "v0": 3.0, "v1": 0, "brake": 1},
              {"op": "hold", "dur": 1.0, "brake": 1},
              {"op": "straight", "dist": 2.8, "v0": 0, "v1": 2.0, "sig": 1},
              {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 700, "v0": 2.0, "v1": 3.2, "sig": 1, "rampIn": 0.12, "rampOut": 0.12},
              {"op": "straight", "dist": 14, "v0": 3.2, "v1": 4.2, "sig": 0},
            ]
          },
          frames: [
            [0, 45, 1.5, 158.3, 90, 0, 0, 0],
            [2.88, 53.26, 1.22, 158.3, 90, 7.2, 0, 1],
            [5.75, 59.67, 0.42, 158.3, 90, 7.2, 0, 1],
            [8.63, 63.37, 0.06, 158.3, 90, 2.8, 0, 1],
            [11.51, 64.61, 0, 158.3, 90, 0, 0, 1],
            [14.39, 64.71, 0, 158.3, 90, -0.1, 1, 0],
            [17.26, 68.19, 0, 158.16, 95.4, -0.1, 1, 0],
            [20.14, 69.92, 0, 150.28, 180, -0.1, 0, 0],
            [23.02, 69.92, 0, 139.21, 180, 0, 0, 0],
          ]
        },
      ]
    },
    {
      id: 'spot-13',
      code: 'S3.1-13',
      priority: true,
      badge: 'IF TRAP',
      title: 'Going Straight After Yellow Box + Immediate North T-Junction Switch',
      shortTitle: 'Straight After Yellow Box',
      location: 'Central Spine NB (Small Box → Large Box Straight-Through → Immediate Switch Right for Z=48.5 Stop Line)',
      handbookRef: 'Handbook p. 128, p. 131 (Yellow Box Straight Rule) & p. 208',
      coord: { x: 71.5, z: 81.5 },
      camOffset: { x: -16, y: 18, z: 20 },
      lookAt: { x: 72.5, z: 74 },
      signalMode: 'spot13_straight',
      diagram: 'straight-after-yellow-box',
      summary: 'A weird, super-common BBDC trap when instructed to go STRAIGHT past the central traffic light! Unlike a right turn, you MUST NOT enter the Large Yellow Box even on a GREEN light if the exit beyond Z=87.0 is blocked by a queued car (IF #44 / #54). Then, the instant you clear the box going straight north, Lane 1 becomes LEFT-ONLY (L) at the Z=48.5 T-junction — forcing an immediate post-box short lane switch RIGHT into X=73.25 (LR) if turning right!',
      whyHard: [
        'Green light trap: Many learners see GREEN and drive straight into the Large Yellow Box behind a stopped car at Z=84.0 — getting trapped inside when lights change (IF #54 Remain in junction / IF #44 Yellow Box)!',
        'You MUST hold behind the main stop line (Z=103.4) EVEN ON GREEN until your entire 4.0 m Honda Jazz fits cleanly PAST Z=87.0!',
        'No lane changing inside a junction! Wait until you cross Z=87.0 completely, then immediately execute Center Mirror → Signal Right → Right Mirror → Right Blind Spot (~1s) to switch from Lane 1 (L-only) into Lane 2 (LR) before the Z=48.5 stop line!',
        'Stop Line Z=48.5 has NO red STOP sign — failing to come to a full 0 km/h stop there is IF #52!'
      ],
      tpPenalties: [
        { item: '#44', text: 'Enter & stop inside Large Yellow Box when exit is blocked', pen: 'IF' },
        { item: '#54', text: 'Remain in junction when traffic signal changes', pen: 'IF' },
        { item: '#38', text: 'Change lane right after yellow box without mirror + blind spot', pen: 'IF' },
        { item: '#52', text: 'Fail to stop at North T-junction Stop-line Z=48.5 (no STOP sign!)', pen: 'IF' }
      ],
      duration: 44.76,
      kinematics: {
        start: {"x": 69.75, "z": 118.0, "yaw": 180, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 12.2, "v0": 4.4, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 2.6, "brake": 1},
          {"op": "straight", "dist": 21.8, "v0": 0, "v1": 4.4},
          {"op": "laneChange", "dist": 12.5, "lat": -3.5, "v0": 4.4, "v1": 3.6},
          {"op": "straight", "dist": 20.6, "v0": 3.6, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 2.2, "brake": 1},
          {"op": "straight", "dist": 3.4, "v0": 0, "v1": 2.8},
          {"op": "turn", "dir": "R", "arcDeg": 90, "steerMag": 340, "v0": 2.8, "v1": 4.0},
          {"op": "straight", "dist": 12.0, "v0": 4.0, "v1": 4.8},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "mark": "White car queued past Large Yellow Box (Z=84)", "action": "Check Center Mirror, ease off gas, prepare to stop BEFORE Stop Line Z=103.4", "sight": {"part": "front", "target": [69.75, 103.4], "label": "HOLD BEFORE STOP LINE"}, "title": "APPROACH CENTRAL LIGHT STRAIGHT · SCAN BEYOND BOX!", "desc": "Light is GREEN, but white car is still stopped right after the Large Yellow Box! Never enter a yellow box going straight unless exit is clear!"},
        {"seg": 1, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "mark": "Front bumper ~0.5 m behind Stop Line Z=103.4", "action": "HOLD 0 km/h on footbrake EVEN ON GREEN until white car clears Z=80", "sight": {"part": "front", "target": [69.75, 103.4], "label": "0 km/h BEHIND LINE"}, "title": "WAIT BEHIND STOP LINE ON GREEN (DO NOT ENTER BOX!)", "desc": "Hold firmly behind Z=103.4! Entering now traps you inside the yellow box (IF #44 / #54). Watch white car move off past Z=80!"},
        {"seg": 2, "frac": 0.15, "hb": 0, "sig": 0, "focus": "center", "mark": "Space beyond Z=87.0 completely clear of white car", "action": "Drive STRAIGHT across Large Yellow Box — DO NOT change lanes inside junction!", "sight": {"part": "front", "target": [69.75, 87.0], "label": "CLEAR EXIT BEYOND BOX"}, "title": "EXIT CLEAR! GO STRAIGHT ACROSS LARGE YELLOW BOX", "desc": "White car has pulled away north. Cross the yellow box briskly in Lane 1 (X=69.75); spot LEFT-ONLY arrow ahead!"},
        {"seg": 2, "frac": 0.85, "hb": 0, "sig": -1, "focus": "right", "mark": "Car fully clear past Z=87.0 · Left-only arrow ahead", "action": "Center Mirror → Signal RIGHT (↓) → check Right Side Mirror clear", "sight": {"part": "mirror_r", "target": [73.25, 82.0], "label": "R MIRROR: RIGHT LANE CLEAR"}, "title": "CLEARED BOX! SIGNAL RIGHT FOR NORTH T-JUNCTION", "desc": "Tester calls \"T-junction turn right!\" Lane 1 is LEFT-ONLY — immediately signal RIGHT & check Right Mirror!"},
        {"seg": 3, "frac": 0.08, "hb": 0, "sig": -1, "focus": "bs_right", "mark": "Right Mirror clear · ~28 m remaining to Stop Line Z=48.5", "action": "Right Blind Spot (~1s) → smooth S-glide into Right Lane X=73.25 (LR)", "sight": {"part": "mirror_r", "target": [73.25, 76.0], "label": "R BLIND SPOT → LANE 2"}, "title": "RIGHT BLIND SPOT (~1s) · POST-BOX SHORT SWITCH!", "desc": "Quick 1-second right shoulder check, glide cleanly into Lane 2 (X=73.25, LR arrow) well before Stop Line Z=48.5!"},
        {"seg": 5, "frac": 0, "hb": 0, "sig": -1, "focus": "left", "mark": "Solid Stop Line Z=48.5 (NO STOP sign!)", "action": "Full 0 km/h stop ~0.5 m behind Z=48.5; yield to cyan Eastbound car", "sight": {"part": "front", "target": [73.25, 48.5], "label": "FULL STOP Z=48.5 (IF #52)"}, "title": "FULL STOP BEHIND Z=48.5 · YIELD TO NORTH RING TRAFFIC", "desc": "Complete standstill behind solid Stop Line Z=48.5 (IF #52 if you roll!). Scan Left & Right — cyan car passes east!"},
        {"seg": 7, "frac": 0.1, "hb": 0, "sig": -1, "focus": "bs_right", "mark": "North Perimeter clear both ways", "action": "Check Right Blind Spot → smooth delayed right turn into EB lane Z=39.25", "sight": {"part": "mirror_r", "target": [80.0, 39.25], "label": "TURN INTO EB LANE"}, "title": "CLEAR! TURN RIGHT INTO NORTH PERIMETER EASTBOUND", "desc": "Sweep smoothly into North Perimeter inner Eastbound lane (Z=39.25) without cutting the corner!"},
        {"seg": 8, "frac": 0.35, "hb": 0, "sig": 0, "focus": "center", "mark": "Straightened in Z=39.25 Eastbound", "action": "Cancel right signal & glance Center Mirror", "title": "STRAIGHTEN & CANCEL SIGNAL — COMPLETE!", "desc": "Conquered BOTH the Yellow Box straight-through trap AND the immediate post-box short lane change!"}
      ],
      frames: [
        [0, 69.75, 0, 118, 180, 0, 0, 0, 0, "D", 0, "center", "APPROACH CENTRAL LIGHT STRAIGHT · SCAN BEYOND BOX!", "Light is GREEN, but white car is still stopped right after the Large Yellow Box! Never enter a yellow box going straight unless exit is clear!"],
        [5.54, 69.75, 0, 105.8, 180, 0, 0, 0, 0, "D", 1, "center", "WAIT BEHIND STOP LINE ON GREEN (DO NOT ENTER BOX!)", "Hold firmly behind Z=103.4! Entering now traps you inside the yellow box (IF #44 / #54). Watch white car move off past Z=80!"],
        [9.62, 69.75, 0, 105.65, 180, -0.1, 0, 0, 0, "D", 0, "center", "EXIT CLEAR! GO STRAIGHT ACROSS LARGE YELLOW BOX", "White car has pulled away north. Cross the yellow box briskly in Lane 1 (X=69.75); spot LEFT-ONLY arrow ahead!"],
        [16.55, 69.75, 0, 90.4, 180, -0.1, 0, 0, -1, "D", 0, "right", "CLEARED BOX! SIGNAL RIGHT FOR NORTH T-JUNCTION", "Tester calls \"T-junction turn right!\" Lane 1 is LEFT-ONLY — immediately signal RIGHT & check Right Mirror!"],
        [18.3, 69.85, 0, 82.85, 176.6, 0, 247, 0, -1, "D", 0, "bs_right", "RIGHT BLIND SPOT (~1s) · POST-BOX SHORT SWITCH!", "Quick 1-second right shoulder check, glide cleanly into Lane 2 (X=73.25, LR arrow) well before Stop Line Z=48.5!"],
        [32.76, 73.25, 0, 50.9, 180, 0, 0, 0, -1, "D", 1, "left", "FULL STOP BEHIND Z=48.5 · YIELD TO NORTH RING TRAFFIC", "Complete standstill behind solid Stop Line Z=48.5 (IF #52 if you roll!). Scan Left & Right — cyan car passes east!"],
        [37.85, 73.28, 0, 46.19, 178.9, 0, 106, 0, -1, "D", 0, "bs_right", "CLEAR! TURN RIGHT INTO NORTH PERIMETER EASTBOUND", "Sweep smoothly into North Perimeter inner Eastbound lane (Z=39.25) without cutting the corner!"],
        [42.99, 88.09, 0, 39.23, 90, -0.1, 0, 0, 0, "D", 0, "center", "STRAIGHTEN & CANCEL SIGNAL — COMPLETE!", "Conquered BOTH the Yellow Box straight-through trap AND the immediate post-box short lane change!"],
      ],
      npcs: [
        {
          id: "ahead_straight_car", color: 0xf8fafc, label: "Queued Car Beyond Yellow Box",
          kinematics: {
            start: {"x": 69.75, "z": 84.0, "yaw": 180, "gear": "D"},
            maneuvers: [
              {"op": "hold", "dur": 5.5, "brake": 1},
              {"op": "straight", "dist": 34.4, "v0": 0, "v1": 4.2, "sig": 1},
              {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 640, "v0": 4.2, "v1": 4.2, "sig": 1},
              {"op": "straight", "dist": 24.0, "v0": 4.2, "v1": 4.8, "sig": 0},
            ]
          },
          frames: [
            [0, 69.75, 0, 84, 180, 0, 0, 0],
            [3.63, 69.75, 0, 84, 180, 0, 0, 1],
            [7.26, 69.75, 0, 83.89, 180, 0, 1, 0],
            [10.89, 69.75, 0, 81.92, 180, -0.1, 1, 0],
            [14.52, 69.75, 0, 75.63, 180, -0.1, 1, 0],
            [18.15, 69.75, 0, 64.48, 180, -0.1, 1, 0],
            [21.78, 69.75, 0, 49.94, 180, 0, 1, 0],
            [25.41, 56.46, 0, 46.24, 270, 0, 0, 0],
            [29.04, 39.72, 0, 46.24, 270, 0, 0, 0],
          ]
        },
        {
          id: "north_eb_car", color: 0x0ea5e9, label: "North Perimeter Eastbound Car",
          kinematics: {
            start: {"x": 26.0, "z": 39.25, "yaw": 90, "gear": "D"},
            maneuvers: [
              {"op": "hold", "dur": 22.8, "brake": 1},
              {"op": "straight", "dist": 87, "v0": 4.5, "v1": 4.0},
              {"op": "turn", "dir": "R", "arcDeg": 56.3, "steerMag": 330, "v0": 4.0, "v1": 4.0},
              {"op": "straight", "dist": 12, "v0": 4.0, "v1": 4.0},
              {"op": "turn", "dir": "R", "arcDeg": 33.7, "steerMag": 184, "v0": 4.0, "v1": 4.2},
              {"op": "straight", "dist": 30, "v0": 4.2, "v1": 4.6},
            ]
          },
          frames: [
            [0, 26, 0, 39.25, 90, 0, 0, 0],
            [4.85, 26, 0, 39.25, 90, 0, 0, 1],
            [9.7, 26, 0, 39.25, 90, 0, 0, 1],
            [14.55, 26, 0, 39.25, 90, 0, 0, 1],
            [19.4, 26, 0, 39.25, 90, 0, 0, 1],
            [24.25, 32.53, 0, 39.25, 90, 0, 0, 0],
            [29.1, 54.35, 0, 39.25, 90, 0, 0, 0],
            [33.95, 76.18, 0, 39.25, 90, 0, 0, 0],
            [38.8, 98, 0, 39.25, 90, 0, 0, 0],
          ]
        }
      ]
    },
    {
      id: 'spot-14',
      code: 'S3.1-14',
      priority: true,
      badge: 'EXTREME COMBO',
      title: 'Back-to-Back: Right at 17 → Left Lane First → Steep Short Lane Change → Right at Blind Wall 46',
      shortTitle: '17 Right → 46 Right',
      location: 'East Spine SB (X=137.25→133.75) → Right BEFORE Sign 17 into the two-way 17/43 lane (Z=122.85) → Left into the corridor’s LEFT lane (X=105.25) → short switch to X=101.75 → Blind Wall 46',
      handbookRef: 'Handbook p. 128, p. 130 (Right BEFORE Sign, Short Lane Change), p. 131 (Blind Wall) & p. 208',
      coord: {"x": 112.0, "z": 128.0},
      camOffset: {"x": 16, "y": 19, "z": 20},
      lookAt: {"x": 108, "z": 130},
      signalMode: 'auto',
      diagram: 'east-block-two-exits',
      summary: '"Turn right at 17, then right at 46." Right turns are made BEFORE the number sign, so 17 means the lane just north of sign 17 (lot 17 is in it). That lane is two-way: keep to its left half. Leaving it, turn left into the corridor’s LEFT lane as usual, then make a steep short lane change into the right lane, because the left lane is LEFT-ONLY at the Blind Wall stop line about 9 m ahead.',
      whyHard: [
        "Four traps in a row: (1) short switch right on the East Spine; (2) right turn BEFORE sign 17 while giving way to oncoming northbound cars; (3) left turn into the left lane, then a lane change in about 9 m; (4) full stop and two-stage exit at Blind Wall 46.",
        "The parallel-parking lanes are two-way with a dashed centre line (p. 128 & p. 130 pictures, p. 208 map). Westbound cars keep to the south half; the north half belongs to cars coming in from the corridor to lots 42/43/44.",
        "From this lane you have room to do it the normal way: finish the left turn in the LEFT lane (X=105.25), straighten, signal right, mirror, blind spot, then cross. Instructor tip: for a change this short, crawl and steer across at up to about 45° to the lane line, then straighten at once.",
        "Staying in the left lane traps you under a LEFT-ONLY arrow; turning right from it is IF #53. Spot 16 shows the one exit (the 16/44 lane) where there is no room for this and you turn directly into the right lane instead.",
      ],
      tpPenalties: [
        {"item": "#46", "text": "Fail to give way to East Spine NB traffic or to southbound cars in the corridor", "pen": "IF"},
        {"item": "#53", "text": "Fail to form up in Right Lane X=101.75 before the 46 right turn", "pen": "IF"},
        {"item": "#38", "text": "Change lane without due care (no mirror / blind spot on the short switch)", "pen": "IF"},
        {"item": "#52", "text": "Fail to come to a full stop at Blind Wall 46 Stop Line Z=139.4", "pen": "IF"},
      ],
      duration: 59.98,
      kinematics: {
        start: {"x": 137.25, "z": 99.5, "yaw": 0, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 4.0, "v0": 4.2, "v1": 3.0},
          {"op": "laneChange", "dist": 11.0, "lat": -3.5, "v0": 3.0, "v1": 2.2},
          {"op": "straight", "dist": 2.3, "v0": 2.2, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 2.4, "brake": 1},
          {"op": "straight", "dist": 1.1, "v0": 0, "v1": 2.2},
          {"op": "turn", "dir": "R", "arcDeg": 90, "steerMag": 500, "v0": 2.2, "v1": 2.8},
          {"op": "straight", "dist": 16.2, "v0": 2.8, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 3.0, "brake": 1},
          {"op": "straight", "dist": 2.6, "v0": 0, "v1": 1.8},
          {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 720, "v0": 1.8, "v1": 1.8, "rampIn": 0.1, "rampOut": 0.1},
          {"op": "straight", "dist": 0.3, "v0": 1.8, "v1": 1.6},
          {"op": "laneChange", "dist": 8.4, "lat": -3.37, "v0": 1.6, "v1": 1.4},
          {"op": "straight", "dist": 0.5, "v0": 1.4, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 2.2, "brake": 1},
          {"op": "straight", "dist": 0.95, "v0": 0, "v1": 0, "vPeak": 1.0, "brake": 1},
          {"op": "hold", "dur": 1.8, "brake": 1},
          {"op": "straight", "dist": 2.75, "v0": 0, "v1": 2.2},
          {"op": "turn", "dir": "R", "arcDeg": 90, "steerMag": 540, "v0": 2.2, "v1": 3.2, "rampIn": 0.12, "rampOut": 0.12},
          {"op": "straight", "dist": 10.0, "v0": 3.2, "v1": 4.0},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": -1, "focus": "right", "mark": "Outer East Spine SB (X=137.25) · sign 17 ahead on the right", "action": "Center Mirror → Signal RIGHT (↓) → check Right Side Mirror", "sight": {"part": "mirror_r", "target": [133.75, 108.0], "label": "R MIRROR: INNER SB LANE"}, "title": "EAST SPINE SB · SHORT SWITCH RIGHT FOR STN 17", "desc": "Instruction: \"Turn right at 17, then right at 46.\" Slow down early, signal RIGHT and check the Right Mirror."},
        {"seg": 1, "frac": 0.1, "hb": 0, "sig": -1, "focus": "bs_right", "mark": "Right lane X=133.75 clear", "action": "Right Blind Spot (~1s) → move into the inner SB lane", "sight": {"part": "mirror_r", "target": [133.75, 113.0], "label": "R BLIND SPOT → INNER LANE"}, "title": "RIGHT BLIND SPOT (~1s) → INNER SB LANE", "desc": "Finish the lane change into X=133.75 before you reach the lane north of sign 17."},
        {"seg": 3, "frac": 0, "hb": 0, "sig": -1, "focus": "none", "mark": "Oncoming NB lane X=126.75 occupied by blue car", "action": "STOP with wheels straight; give way until the blue car has passed", "sight": {"part": "front", "target": [126.75, 122.0], "label": "GIVE WAY TO ONCOMING NB CAR"}, "title": "HOLD BEFORE SIGN 17 · GIVE WAY TO ONCOMING NB TRAFFIC", "desc": "Wheels straight while the blue northbound car passes. Right turns are made BEFORE the number sign, so your lane is the one just before sign 17."},
        {"seg": 5, "frac": 0.15, "hb": 0, "sig": -1, "focus": "bs_right", "mark": "Oncoming clear · two-way lane ahead", "action": "Right Blind Spot → turn right before sign 17 into the south half of the lane", "sight": {"part": "mirror_r", "target": [123.8, 122.85], "label": "LEFT HALF OF THE LANE"}, "title": "TURN RIGHT BEFORE SIGN 17 · FINISH IN THE LEFT HALF", "desc": "The lane is two-way with a dashed centre line: finish in its left (south) half, Z=122.85. Lot 17 is on your left."},
        {"seg": 7, "frac": 0, "hb": 0, "sig": 1, "focus": "right", "mark": "Front bumper behind the exit line X=107.4 · orange car coming from the right", "action": "Signal LEFT (↑). Look right up the corridor across BOTH lanes; wait", "sight": {"part": "mirror_r", "target": [105.25, 116.0], "label": "LOOK RIGHT: BOTH SB LANES"}, "title": "STOP AT THE LANE EXIT · GIVE WAY TO BOTH SOUTHBOUND LANES", "desc": "Stop behind the line and signal LEFT. The orange car is coming down the corridor from your right: wait until it has passed."},
        {"seg": 9, "frac": 0.1, "hb": 0, "sig": 1, "focus": "left", "mark": "Both SB lanes clear", "action": "Left Blind Spot → left turn, finishing in the left lane X=105.25", "sight": {"part": "door_fl", "target": [107.0, 124.6], "label": "KERB CORNER AT DOOR LEVER"}, "title": "TURN LEFT INTO THE LEFT LANE FIRST (THE NORMAL WAY)", "desc": "From this lane there is room, so turn into the LEFT lane (X=105.25) as usual. Do not sweep across two lanes in one go."},
        {"seg": 10, "frac": 0, "hb": 0, "sig": -1, "focus": "right", "mark": "Straight in X=105.25 · LEFT-ONLY arrow ahead", "action": "Cancel left → Signal RIGHT (↓) → Right Side Mirror", "sight": {"part": "mirror_r", "target": [101.75, 126.0], "label": "R MIRROR: RIGHT LANE CLEAR"}, "title": "STRAIGHT → SIGNAL RIGHT AT ONCE · RIGHT MIRROR", "desc": "About 9 m to the stop line and this lane is LEFT-ONLY. Signal RIGHT the moment the wheels are straight and check the Right Mirror."},
        {"seg": 11, "frac": 0.06, "hb": 0, "sig": -1, "focus": "bs_right", "mark": "Right lane clear · crawl speed", "action": "Right Blind Spot (~1s) → steer across steeply → straighten in X=101.75", "sight": {"part": "mirror_r", "target": [101.75, 132.0], "label": "STRAIGHTEN IN RIGHT LANE"}, "title": "RIGHT BLIND SPOT → STEEP SHORT LANE CHANGE (UP TO ~45°)", "desc": "Crawl. Steer across at up to about 45° to the lane line, then straighten at once in the right lane (X=101.75), the \"straight or right\" lane."},
        {"seg": 13, "frac": 0, "hb": 0, "sig": -1, "focus": "none", "mark": "Solid Stop Line Z=139.4 between Blind Walls 46 & 16", "action": "Full stop behind the line; hold at least 2 seconds", "sight": {"part": "front", "target": [101.75, 139.4], "label": "STAGE 1: FULL STOP, 2 s"}, "title": "STAGE 1: FULL STOP BEHIND THE STOP LINE · HOLD 2 SECONDS", "desc": "Complete stop behind solid line Z=139.4 (no STOP sign, IF #52 if you roll). Count two seconds. Blind Wall 46 hides the cross road on your right."},
        {"seg": 14, "frac": 0.45, "hb": 0, "sig": -1, "focus": "bs_right", "mark": "Nose just past the wall edge", "action": "Inch forward slowly; scan left and right past both Blind Walls", "sight": {"part": "mirror_r", "target": [96.0, 141.35], "label": "SCAN PAST BLIND WALL 46"}, "title": "STAGE 2: INCH PAST BLIND WALL 46 TO SEE", "desc": "Creep forward until you can see past both walls, staying clear of the eastbound lane (Z=141.35). Look left and right."},
        {"seg": 17, "frac": 0.1, "hb": 0, "sig": -1, "focus": "right", "mark": "Cross road clear both ways", "action": "Right Blind Spot → delayed right turn into Z=144.85", "sight": {"part": "mirror_r", "target": [92.0, 144.85], "label": "TURN INTO WB LANE"}, "title": "RIGHT TURN AT 46 INTO THE WESTBOUND LANE", "desc": "Cross road clear both ways: Right Blind Spot, then a delayed right turn into the westbound lane (Z=144.85)."},
        {"seg": 18, "frac": 0.35, "hb": 0, "sig": 0, "focus": "center", "mark": "Straight in Z=144.85 westbound", "action": "Cancel right signal & glance Center Mirror", "title": "STRAIGHTEN & CANCEL SIGNAL", "desc": "Cancel the signal and check the Center Mirror."},
      ],
      frames: [
        [0, 137.25, 0, 99.5, 0, 0, 0, 0, -1, "D", 0, "right", "EAST SPINE SB · SHORT SWITCH RIGHT FOR STN 17", "Instruction: \"Turn right at 17, then right at 46.\" Slow down early, signal RIGHT and check the Right Mirror."],
        [1.66, 137.1, 0, 104.66, -4.91, -0.37, 213, 0, -1, "D", 0, "bs_right", "RIGHT BLIND SPOT (~1s) → INNER SB LANE", "Finish the lane change into X=133.75 before you reach the lane north of sign 17."],
        [7.89, 133.75, 0, 116.8, 0, 0.07, 0, 0, -1, "D", 1, "none", "HOLD BEFORE SIGN 17 · GIVE WAY TO ONCOMING NB TRAFFIC", "Wheels straight while the blue northbound car passes. Right turns are made BEFORE the number sign, so your lane is the one just before sign 17."],
        [11.91, 133.64, 0, 119.27, -3.7, -0.03, 202, 0, -1, "D", 0, "bs_right", "TURN RIGHT BEFORE SIGN 17 · FINISH IN THE LEFT HALF", "The lane is two-way with a dashed centre line: finish in its left (south) half, Z=122.85. Lot 17 is on your left."],
        [26.99, 109.92, 0, 122.86, -90, 0.02, 0, 0, 1, "D", 1, "right", "STOP AT THE LANE EXIT · GIVE WAY TO BOTH SOUTHBOUND LANES", "Stop behind the line and signal LEFT. The orange car is coming down the corridor from your right: wait until it has passed."],
        [33.41, 107.02, 0, 122.88, -89.05, 0.15, -233, 0, 1, "D", 0, "left", "TURN LEFT INTO THE LEFT LANE FIRST (THE NORMAL WAY)", "From this lane there is room, so turn into the LEFT lane (X=105.25) as usual. Do not sweep across two lanes in one go."],
        [37.48, 105.11, 0, 127.74, 0, -0.35, 0, 0, -1, "D", 0, "right", "STRAIGHT → SIGNAL RIGHT AT ONCE · RIGHT MIRROR", "About 9 m to the stop line and this lane is LEFT-ONLY. Signal RIGHT the moment the wheels are straight and check the Right Mirror."],
        [38.14, 105.06, 0, 128.51, -1.93, -0.36, 222, 0, -1, "D", 0, "bs_right", "RIGHT BLIND SPOT → STEEP SHORT LANE CHANGE (UP TO ~45°)", "Crawl. Steer across at up to about 45° to the lane line, then straighten at once in the right lane (X=101.75), the \"straight or right\" lane."],
        [44.82, 101.74, 0, 136.94, 0, 0.34, 0, 0, -1, "D", 1, "none", "STAGE 1: FULL STOP BEHIND THE STOP LINE · HOLD 2 SECONDS", "Complete stop behind solid line Z=139.4 (no STOP sign, IF #52 if you roll). Count two seconds. Blind Wall 46 hides the cross road on your right."],
        [47.72, 101.74, 0, 137.34, 0, -0.24, 0, 0, -1, "D", 1, "bs_right", "STAGE 2: INCH PAST BLIND WALL 46 TO SEE", "Creep forward until you can see past both walls, staying clear of the eastbound lane (Z=141.35). Look left and right."],
        [53.3, 101.7, 0, 141.2, -1.43, 0.23, 192, 0, -1, "D", 0, "right", "RIGHT TURN AT 46 INTO THE WESTBOUND LANE", "Cross road clear both ways: Right Blind Spot, then a delayed right turn into the westbound lane (Z=144.85)."],
        [57.98, 92.67, 0, 144.49, -90, -0.39, 0, 0, 0, "D", 0, "center", "STRAIGHTEN & CANCEL SIGNAL", "Cancel the signal and check the Center Mirror."],
      ],
      npcs: [
        {
          id: "east_nb_car", color: 0x2563eb, label: "Oncoming East Spine NB Car",
          kinematics: {
            start: {"x": 126.75, "z": 163.0, "yaw": 180, "gear": "D"},
            maneuvers: [
              {"op": "hold", "dur": 0.5, "brake": 1},
              {"op": "straight", "dist": 72.0, "v0": 4.6, "v1": 4.6},
            ]
          }
        },
        {
          id: "corridor_sb_car", color: 0xf97316, label: "Southbound Car in the Corridor (Left Lane)",
          kinematics: {
            start: {"x": 105.25, "z": 108.0, "yaw": 0, "gear": "D"},
            maneuvers: [
              {"op": "hold", "dur": 22.0, "brake": 1},
              {"op": "straight", "dist": 28.8, "v0": 3.8, "v1": 0, "brake": 1, "sig": 1},
              {"op": "hold", "dur": 2.0, "brake": 1, "sig": 1},
              {"op": "straight", "dist": 2.25, "v0": 0, "v1": 2.2, "sig": 1},
              {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 680, "v0": 2.2, "v1": 3.2, "sig": 1, "rampIn": 0.12, "rampOut": 0.12},
              {"op": "straight", "dist": 12.0, "v0": 3.2, "v1": 4.0, "sig": 0},
            ]
          }
        },
      ]
    },
    {
      id: 'spot-15',
      code: 'S3.1-15',
      priority: true,
      badge: 'EXTREME SWITCH',
      title: 'Extreme Turn Immediately Before Short Lane Change (North WB → Central SB Arrow)',
      shortTitle: 'Turn Before Short Switch',
      location: 'North Perimeter WB (Z=46.25) → Left Turn into Central SB Left Lane (X=80.25) → Immediate Switch Right (X=76.75) BEFORE Z=86.2',
      handbookRef: 'Handbook p. 129 (Lane Discipline), p. 130 (Short Lane Change) & p. 128 (Right Arrow)',
      coord: { x: 78.5, z: 62.0 },
      camOffset: { x: 16, y: 16, z: -16 },
      lookAt: { x: 78.5, z: 66.0 },
      signalMode: 'spot8_arrow',
      diagram: 'turn-before-short-switch',
      summary: 'A classic "turn BEFORE immediate lane change" pressure test! Turning left from North Perimeter WB (Z=46.25) onto Central Spine Southbound, you MUST land cleanly in Left Lane X=80.25 FIRST (cutting directly into X=76.75 mid-turn = 4 DP #51c + 6 DP #31!). Then, right as you straighten at Z=52, you have barely ~25 m to let an overtaking car pass in X=76.75, execute full M-S-M-BS, switch right, and form up before Central Traffic Light Stop Line Z=86.2!',
      whyHard: [
        'NEVER cut diagonally from North Perimeter WB directly into Southbound Right Lane X=76.75! That triggers #51c Incorrect lane (4 DP) + #31 Change lane at bend (6 DP) + risks side-swiping cars already in X=76.75!',
        'Immediately after straightening in X=80.25 (Z≈52), keep speed slow (~10–12 km/h) to expand your distance before Stop Line Z=86.2 AND before the NE Slip Road splits off on your left!',
        'Check Right Mirror & let the overtaking purple car in X=76.75 clear past BEFORE your Right Blind Spot (~1s) and smooth lane switch!',
        'Form up straight inside X=76.75 before Z=86.2 so you catch the Central Traffic Light Right-Turn Green Arrow cleanly!'
      ],
      tpPenalties: [
        { item: '#51c', text: 'Cut directly into Right Lane mid-turn (Incorrect lane)', pen: '4 DP' },
        { item: '#31', text: 'Change lane at bend', pen: '6 DP' },
        { item: '#38', text: 'Change lane without due care (cutting across overtaking car)', pen: 'IF' },
        { item: '#53', text: 'Fail to form up in Right Lane before Central Right Turn', pen: 'IF' }
      ],
      signalPhases: {"flashAt": 15.5, "amberAt": 20.5, "redAt": 22.5, "goAt": 26.5},
      duration: 37.19,
      kinematics: {
        start: {"x": 96.0, "z": 46.25, "yaw": -90, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 12.87, "v0": 4.2, "v1": 2.2},
          {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 640, "v0": 2.2, "v1": 2.4, "rampIn": 0.12, "rampOut": 0.12},
          {"op": "straight", "dist": 5.5, "v0": 2.4, "v1": 2.4},
          {"op": "laneChange", "dist": 12.0, "lat": -3.5, "v0": 2.4, "v1": 2.8},
          {"op": "straight", "dist": 14.4, "v0": 2.8, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 2.0, "brake": 1},
          {"op": "straight", "dist": 8.15, "v0": 0, "v1": 3.2},
          {"op": "turn", "dir": "R", "arcDeg": 90, "steerMag": 460, "v0": 3.2, "v1": 3.8},
          {"op": "straight", "dist": 10.0, "v0": 3.8, "v1": 4.4},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 1, "focus": "left", "mark": "North Perimeter WB Left Lane (Z=46.25) approaching Central Spine", "action": "Center Mirror → Signal LEFT (↑) → slow to ~10 km/h & check Left Mirror", "sight": {"part": "mirror_l", "target": [82.0, 48.0], "label": "KEEP LEFT FOR TURN"}, "title": "NORTH PERIMETER WB · PREPARE LEFT TURN TO CENTRAL SB", "desc": "Tester calls \"Turn left, then at the traffic light turn RIGHT!\" Slow early so you land cleanly in Left lane first!"},
        {"seg": 1, "frac": 0.08, "hb": 0, "sig": 1, "focus": "bs_left", "mark": "Left kerb corner aligned near front-left door lever", "action": "Left Blind Spot (~1s) → turn strictly into LEFT SB Lane X=80.25 (NO cutting right!)", "sight": {"part": "door_fl", "target": [82.0, 48.0], "label": "TURN INTO LEFT LANE X=80.25"}, "title": "TURN INTO LEFT LANE (X=80.25) FIRST — DO NOT CUT RIGHT!", "desc": "Land strictly inside Left Lane X=80.25! Cutting across mid-bend = 4 DP (#51c) + 6 DP (#31) + collision risk!"},
        {"seg": 2, "frac": 0.15, "hb": 0, "sig": -1, "focus": "right", "mark": "Straightened in X=80.25 · Purple car passing in Right Lane X=76.75!", "action": "Cancel Left → immediately Signal RIGHT (↓), crawl ~10 km/h & let purple car clear in Right Mirror!", "sight": {"part": "mirror_r", "target": [76.75, 62.0], "label": "R MIRROR: LET PURPLE CAR PASS"}, "title": "STRAIGHTEN → SIGNAL RIGHT · CHECK R MIRROR FOR OVERTAKER!", "desc": "Wheels straight! Immediately flick Signal RIGHT (↓); watch Right Mirror as purple car clears ahead in X=76.75!"},
        {"seg": 3, "frac": 0.08, "hb": 0, "sig": -1, "focus": "bs_right", "mark": "Purple car cleared ahead · Right lane X=76.75 open", "action": "Right Blind Spot (~1s) → smooth short lane switch into Right Lane X=76.75!", "sight": {"part": "mirror_r", "target": [76.75, 68.0], "label": "R BLIND SPOT → LANE X=76.75"}, "title": "RIGHT BLIND SPOT (~1s) · SHORT SWITCH TO RIGHT LANE!", "desc": "1-second Right Blind Spot check without jerking wheel; glide smoothly into X=76.75 well before Stop Line Z=86.2!"},
        {"seg": 5, "frac": 0, "hb": 0, "sig": -1, "focus": "center", "mark": "Front bumper ~0.5 m behind Central Light Stop Line Z=86.2", "action": "Hold cleanly behind Stop Line Z=86.2 with wheels straight; wait for Solid Green Right Arrow!", "sight": {"part": "front", "target": [76.75, 86.2], "label": "FORMED UP AT STOP LINE"}, "title": "FORMED UP AT STOP LINE Z=86.2 · WAIT FOR SOLID ARROW", "desc": "Straightened neatly in Right Lane X=76.75 before stop line! Wait for Solid Green Right-Turn Arrow."},
        {"seg": 7, "frac": 0.1, "hb": 0, "sig": -1, "focus": "bs_right", "mark": "Solid Green Right-Turn Arrow ON", "action": "Check Right Blind Spot & oncoming clear → brisk right turn into Westbound Z=97.35", "sight": {"part": "mirror_r", "target": [68.0, 97.35], "label": "TURN INTO WB LANE Z=97.35"}, "title": "SOLID GREEN ARROW → TURN RIGHT INTO WESTBOUND!", "desc": "Move off briskly during the 5-second solid green arrow cleanly into Westbound lane Z=97.35!"},
        {"seg": 8, "frac": 0.35, "hb": 0, "sig": 0, "focus": "center", "mark": "Straightened Westbound Z=97.35", "action": "Cancel right signal & check Center Mirror", "title": "STRAIGHTEN & CANCEL SIGNAL — COMPLETE!", "desc": "Mastered the extreme post-turn short lane switch without cutting corners or skipping blind spot checks!"}
      ],
      frames: [
        [0, 96, 0, 46.25, -90, 0, 0, 0, 1, "D", 0, "left", "NORTH PERIMETER WB · PREPARE LEFT TURN TO CENTRAL SB", "Tester calls \"Turn left, then at the traffic light turn RIGHT!\" Slow early so you land cleanly in Left lane first!"],
        [4.26, 82.61, 0, 46.3, -88, 0, -437, 0, 1, "D", 0, "bs_left", "TURN INTO LEFT LANE (X=80.25) FIRST — DO NOT CUT RIGHT!", "Land strictly inside Left Lane X=80.25! Cutting across mid-bend = 4 DP (#51c) + 6 DP (#31) + collision risk!"],
        [7.31, 80.25, 0, 52.62, 0, 0, 0, 0, -1, "D", 0, "right", "STRAIGHTEN → SIGNAL RIGHT · CHECK R MIRROR FOR OVERTAKER!", "Wheels straight! Immediately flick Signal RIGHT (↓); watch Right Mirror as purple car clears ahead in X=76.75!"],
        [9.65, 80.18, 0, 58.24, -2.6, 0, 239, 0, -1, "D", 0, "bs_right", "RIGHT BLIND SPOT (~1s) · SHORT SWITCH TO RIGHT LANE!", "1-second Right Blind Spot check without jerking wheel; glide smoothly into X=76.75 well before Stop Line Z=86.2!"],
        [24.41, 76.75, 0, 83.7, 0, 0, 0, 0, -1, "D", 1, "center", "FORMED UP AT STOP LINE Z=86.2 · WAIT FOR SOLID ARROW", "Straightened neatly in Right Lane X=76.75 before stop line! Wait for Solid Green Right-Turn Arrow."],
        [31.83, 76.71, 0, 92.89, -1.4, 0, 169, 0, -1, "D", 0, "bs_right", "SOLID GREEN ARROW → TURN RIGHT INTO WESTBOUND!", "Move off briskly during the 5-second solid green arrow cleanly into Westbound lane Z=97.35!"],
        [35.6, 65.2, 0, 97.43, -90, -0.1, 0, 0, 0, "D", 0, "center", "STRAIGHTEN & CANCEL SIGNAL — COMPLETE!", "Mastered the extreme post-turn short lane switch without cutting corners or skipping blind spot checks!"],
      ],
      npcs: [
        {
          id: "sb_right_car", color: 0x9333ea, label: "Southbound Car in Right Lane",
          kinematics: {
            start: {"x": 76.75, "z": 49.0, "yaw": 0, "gear": "D"},
            maneuvers: [
              {"op": "hold", "dur": 2.2, "brake": 1},
              {"op": "straight", "dist": 95.0, "v0": 4.5, "v1": 4.5},
            ]
          },
          frames: [
            [0, 76.75, 0, 49, 0, 0, 0, 0],
            [2.91, 76.75, 0, 52.22, 0, 0, 0, 0],
            [5.83, 76.75, 0, 65.33, 0, 0, 0, 0],
            [8.74, 76.75, 0, 78.44, 0, 0, 0, 0],
            [11.66, 76.75, 0, 91.55, 0, 0, 0, 0],
            [14.57, 76.75, 0, 104.66, 0, 0, 0, 0],
            [17.49, 76.75, 0, 117.78, 0, 0, 0, 0],
            [20.4, 76.75, 0, 130.89, 0, 0, 0, 0],
            [23.32, 76.75, 0, 144, 0, 0, 0, 0],
          ]
        }
      ]
    },
    {
      id: 'spot-16',
      code: 'S3.1-16',
      priority: true,
      badge: 'SPECIAL CASE',
      title: 'Right at 16 → Straight Out and 90° Directly into the RIGHT Lane → Right at Blind Wall 46',
      shortTitle: '16 Right → 46 (Direct Turn)',
      location: 'East Spine SB → Right BEFORE Sign 16 into the two-way 16/44 lane (Z≈133.2) → exit straight, full lock left into the corridor’s RIGHT lane (X=101.75) → Blind Wall 46',
      handbookRef: 'Handbook p. 128 (lane arrows at the stop line), p. 130, p. 131 & p. 208',
      coord: {"x": 116.0, "z": 133.6},
      camOffset: {"x": 14, "y": 17, "z": 18},
      lookAt: {"x": 106, "z": 135},
      signalMode: 'auto',
      diagram: 'east-block-two-exits',
      summary: 'The one exit where the normal "left lane first, then change lanes" does not fit. The 16/44 lane meets the corridor only a few metres before the Blind Wall stop line, and the left lane there is LEFT-ONLY. If you need to go straight (Crank 47) or right (46), turn out directly into the RIGHT lane: drive straight out, and when the corridor’s centre dotted line reaches your left door handle, go full lock left.',
      whyHard: [
        "Instructor special case: from every other exit you turn left into the left lane first (Spot 14). Here the stop line is too close for a lane change, so the turn itself must finish in the right lane.",
        "Reference point: go out straight; when the centre dotted line of the corridor meets your LEFT door handle, full lock LEFT. In this model that lands the car on the right-lane centre (X=101.75) to within a few centimetres.",
        "You cross the left lane to do it, so give way to BOTH southbound lanes before you leave the line, and check that no car is waiting in the left lane at the stop line.",
        "Limit of this model: starting from the proper (south) half of the lane, a full-lock turn is still about 15° short of straight when the bumper reaches the stop line. Keep to the right of your half, stop at the line as you are, hold 2 seconds, then straighten while you inch forward past the wall. The real circuit may give a little more room.",
        "Keep the left signal on for the turn out, then signal for your next move (right for 46; none for straight into 47).",
      ],
      tpPenalties: [
        {"item": "#46", "text": "Fail to give way to southbound cars in either corridor lane", "pen": "IF"},
        {"item": "#53", "text": "Fail to form up: turning right, or going straight, from the LEFT-ONLY lane", "pen": "IF"},
        {"item": "#52", "text": "Fail to come to a full stop at Blind Wall 46 Stop Line Z=139.4", "pen": "IF"},
        {"item": "#51a", "text": "Wide turn: nose swings to the far kerb beside Dir. Change 46", "pen": "2 DP (1st free)"},
      ],
      duration: 63.44,
      kinematics: {
        start: {"x": 137.25, "z": 109.84, "yaw": 0, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 4.0, "v0": 4.2, "v1": 3.0},
          {"op": "laneChange", "dist": 11.0, "lat": -3.5, "v0": 3.0, "v1": 2.2},
          {"op": "straight", "dist": 2.3, "v0": 2.2, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 2.0, "brake": 1},
          {"op": "straight", "dist": 1.1, "v0": 0, "v1": 2.2},
          {"op": "turn", "dir": "R", "arcDeg": 90, "steerMag": 500, "v0": 2.2, "v1": 2.8},
          {"op": "straight", "dist": 16.22, "v0": 2.8, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 6.5, "brake": 1},
          {"op": "straight", "dist": 5.85, "v0": 0, "v1": 1.5},
          {"op": "turn", "dir": "L", "arcDeg": 76, "steerMag": 720, "v0": 1.5, "v1": 0, "brake": 1, "rampIn": 0.07, "keepSteer": true},
          {"op": "hold", "dur": 2.2, "brake": 1},
          {"op": "turn", "dir": "L", "arcDeg": 14, "steerMag": 720, "v0": 0, "v1": 0, "vPeak": 0.9, "rampIn": 0, "rampOut": 0.3, "brake": 1},
          {"op": "hold", "dur": 1.8, "brake": 1},
          {"op": "straight", "dist": 2.75, "v0": 0, "v1": 2.2},
          {"op": "turn", "dir": "R", "arcDeg": 90, "steerMag": 540, "v0": 2.2, "v1": 3.2, "rampIn": 0.12, "rampOut": 0.12},
          {"op": "straight", "dist": 10.0, "v0": 3.2, "v1": 4.0},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": -1, "focus": "right", "mark": "Outer East Spine SB (X=137.25) · sign 16 ahead on the right", "action": "Center Mirror → Signal RIGHT (↓) → check Right Side Mirror", "sight": {"part": "mirror_r", "target": [133.75, 118.0], "label": "R MIRROR: INNER SB LANE"}, "title": "EAST SPINE SB · SHORT SWITCH RIGHT FOR STN 16", "desc": "Instruction: \"Turn right at 16, then right at 46.\" Slow down early, signal RIGHT and check the Right Mirror."},
        {"seg": 1, "frac": 0.1, "hb": 0, "sig": -1, "focus": "bs_right", "mark": "Right lane X=133.75 clear", "action": "Right Blind Spot (~1s) → move into the inner SB lane", "sight": {"part": "mirror_r", "target": [133.75, 124.0], "label": "R BLIND SPOT → INNER LANE"}, "title": "RIGHT BLIND SPOT (~1s) → INNER SB LANE", "desc": "Finish the lane change into X=133.75 before the lane north of sign 16."},
        {"seg": 3, "frac": 0, "hb": 0, "sig": -1, "focus": "none", "mark": "Oncoming NB lane X=126.75 occupied by blue car", "action": "STOP with wheels straight; give way until the blue car has passed", "sight": {"part": "front", "target": [126.75, 132.0], "label": "GIVE WAY TO ONCOMING NB CAR"}, "title": "HOLD BEFORE SIGN 16 · GIVE WAY TO ONCOMING NB TRAFFIC", "desc": "Wheels straight while the blue northbound car passes. Right turns are made BEFORE the number sign."},
        {"seg": 5, "frac": 0.15, "hb": 0, "sig": -1, "focus": "bs_right", "mark": "Oncoming clear · two-way lane ahead", "action": "Right Blind Spot → turn right before sign 16; settle just left of the centre line", "sight": {"part": "mirror_r", "target": [123.8, 133.2], "label": "LEFT HALF · NEAR CENTRE LINE"}, "title": "TURN RIGHT BEFORE SIGN 16 · LEFT HALF, NEAR THE CENTRE LINE", "desc": "Two-way lane: stay in the left (south) half, but keep to the right of it, close to the dashed centre line. That buys room for the turn out."},
        {"seg": 7, "frac": 0, "hb": 0, "sig": 1, "focus": "right", "mark": "Front bumper behind the exit line X=107.4 · orange car coming from the right", "action": "Signal LEFT (↑). Look right up the corridor across BOTH lanes; wait", "sight": {"part": "mirror_r", "target": [105.25, 126.0], "label": "LOOK RIGHT: BOTH SB LANES"}, "title": "STOP AT THE LANE EXIT · GIVE WAY TO BOTH SOUTHBOUND LANES", "desc": "Signal LEFT. You are about to cross the left lane, so both lanes must be clear. The orange car passes and stops at the line in the left lane: wait until it has gone."},
        {"seg": 8, "frac": 0.55, "hb": 0, "sig": 1, "focus": "left", "mark": "Both SB lanes clear · crossing the left lane", "action": "Creep straight out; no steering yet", "sight": {"part": "door_fl", "target": [103.5, 133.6], "label": "DOOR HANDLE ↔ CENTRE DOTTED LINE"}, "title": "GO OUT STRAIGHT · WATCH THE CENTRE DOTTED LINE", "desc": "Drive straight out across the left lane. Watch the corridor’s centre dotted line come toward your left door handle."},
        {"seg": 9, "frac": 0.04, "hb": 0, "sig": 1, "focus": "left", "mark": "Centre dotted line X=103.5 level with the left door handle", "action": "FULL LOCK LEFT at crawl speed", "sight": {"part": "door_fl", "target": [103.5, 133.9], "label": "FULL LOCK LEFT NOW"}, "title": "LINE AT LEFT DOOR HANDLE → FULL LOCK LEFT", "desc": "Centre dotted line at the left door handle: full lock LEFT, hand over hand. The car turns 90° directly into the RIGHT lane (X=101.75)."},
        {"seg": 10, "frac": 0, "hb": 0, "sig": -1, "focus": "none", "mark": "Solid Stop Line Z=139.4 · car in the right lane, a few degrees short of straight", "action": "Full stop behind the line; hold 2 seconds; signal RIGHT (↓)", "sight": {"part": "front", "target": [101.75, 139.4], "label": "STAGE 1: FULL STOP, 2 s"}, "title": "STAGE 1: STOP AT THE LINE (EVEN IF NOT QUITE STRAIGHT) · 2 SECONDS", "desc": "Bumper at the stop line before the car is fully straight: stop here anyway (IF #52 if you roll) and hold 2 seconds. Now signal RIGHT for 46."},
        {"seg": 11, "frac": 0.3, "hb": 0, "sig": -1, "focus": "bs_right", "mark": "Nose just past the wall edge", "action": "Inch forward and straighten; scan left and right past both Blind Walls", "sight": {"part": "mirror_r", "target": [96.0, 141.35], "label": "SCAN PAST BLIND WALL 46"}, "title": "STAGE 2: STRAIGHTEN AS YOU INCH PAST BLIND WALL 46", "desc": "Creep forward, unwinding the wheel so the car is straight in the right lane, until you can see past both walls. Stay clear of the eastbound lane."},
        {"seg": 14, "frac": 0.1, "hb": 0, "sig": -1, "focus": "right", "mark": "Cross road clear both ways", "action": "Right Blind Spot → delayed right turn into Z=144.85", "sight": {"part": "mirror_r", "target": [92.0, 144.85], "label": "TURN INTO WB LANE"}, "title": "RIGHT TURN AT 46 INTO THE WESTBOUND LANE", "desc": "Cross road clear both ways: Right Blind Spot, then a delayed right turn into Z=144.85. (For Crank 47 you would go straight across from this same lane.)"},
        {"seg": 15, "frac": 0.35, "hb": 0, "sig": 0, "focus": "center", "mark": "Straight in Z=144.85 westbound", "action": "Cancel right signal & glance Center Mirror", "title": "STRAIGHTEN & CANCEL SIGNAL", "desc": "Cancel the signal and check the Center Mirror."},
      ],
      frames: [
        [0, 137.25, 0, 109.84, 0, 0, 0, 0, -1, "D", 0, "right", "EAST SPINE SB · SHORT SWITCH RIGHT FOR STN 16", "Instruction: \"Turn right at 16, then right at 46.\" Slow down early, signal RIGHT and check the Right Mirror."],
        [1.66, 137.1, 0, 115, -4.91, -0.37, 213, 0, -1, "D", 0, "bs_right", "RIGHT BLIND SPOT (~1s) → INNER SB LANE", "Finish the lane change into X=133.75 before the lane north of sign 16."],
        [7.89, 133.75, 0, 127.14, 0, 0.07, 0, 0, -1, "D", 1, "none", "HOLD BEFORE SIGN 16 · GIVE WAY TO ONCOMING NB TRAFFIC", "Wheels straight while the blue northbound car passes. Right turns are made BEFORE the number sign."],
        [11.51, 133.64, 0, 129.61, -3.7, -0.03, 202, 0, -1, "D", 0, "bs_right", "TURN RIGHT BEFORE SIGN 16 · LEFT HALF, NEAR THE CENTRE LINE", "Two-way lane: stay in the left (south) half, but keep to the right of it, close to the dashed centre line. That buys room for the turn out."],
        [26.6, 109.9, 0, 133.2, -90, 0.02, 0, 0, 1, "D", 1, "right", "STOP AT THE LANE EXIT · GIVE WAY TO BOTH SOUTHBOUND LANES", "Signal LEFT. You are about to cross the left lane, so both lanes must be clear. The orange car passes and stops at the line in the left lane: wait until it has gone."],
        [37.44, 108.41, 0, 133.2, -90, -0.08, 0, 0, 1, "D", 0, "left", "GO OUT STRAIGHT · WATCH THE CENTRE DOTTED LINE", "Drive straight out across the left lane. Watch the corridor’s centre dotted line come toward your left door handle."],
        [41.26, 103.93, 0, 133.21, -89.78, 0.33, -133, 0, 1, "D", 1, "left", "LINE AT LEFT DOOR HANDLE → FULL LOCK LEFT", "Centre dotted line at the left door handle: full lock LEFT, hand over hand. The car turns 90° directly into the RIGHT lane (X=101.75)."],
        [47.74, 101.75, 0, 136.95, -14, 0.01, -450, 0, -1, "D", 1, "none", "STAGE 1: STOP AT THE LINE (EVEN IF NOT QUITE STRAIGHT) · 2 SECONDS", "Bumper at the stop line before the car is fully straight: stop here anyway (IF #52 if you roll) and hold 2 seconds. Now signal RIGHT for 46."],
        [50.57, 101.81, 0, 137.24, -9.21, -0.3, -450, 0, -1, "D", 1, "bs_right", "STAGE 2: STRAIGHTEN AS YOU INCH PAST BLIND WALL 46", "Creep forward, unwinding the wheel so the car is straight in the right lane, until you can see past both walls. Stay clear of the eastbound lane."],
        [56.75, 101.94, 0, 141.23, -1.43, 0.23, 192, 0, -1, "D", 0, "right", "RIGHT TURN AT 46 INTO THE WESTBOUND LANE", "Cross road clear both ways: Right Blind Spot, then a delayed right turn into Z=144.85. (For Crank 47 you would go straight across from this same lane.)"],
        [61.43, 92.91, 0, 144.52, -90, -0.39, 0, 0, 0, "D", 0, "center", "STRAIGHTEN & CANCEL SIGNAL", "Cancel the signal and check the Center Mirror."],
      ],
      npcs: [
        {
          id: "east_nb_car", color: 0x2563eb, label: "Oncoming East Spine NB Car",
          kinematics: {
            start: {"x": 126.75, "z": 168.0, "yaw": 180, "gear": "D"},
            maneuvers: [
              {"op": "hold", "dur": 0.5, "brake": 1},
              {"op": "straight", "dist": 72.0, "v0": 4.6, "v1": 4.6},
            ]
          }
        },
        {
          id: "corridor_sb_car", color: 0xf97316, label: "Southbound Car in the Corridor (Left Lane)",
          kinematics: {
            start: {"x": 105.25, "z": 108.0, "yaw": 0, "gear": "D"},
            maneuvers: [
              {"op": "hold", "dur": 17.5, "brake": 1},
              {"op": "straight", "dist": 28.8, "v0": 3.8, "v1": 0, "brake": 1, "sig": 1},
              {"op": "hold", "dur": 2.0, "brake": 1, "sig": 1},
              {"op": "straight", "dist": 2.25, "v0": 0, "v1": 2.2, "sig": 1},
              {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 680, "v0": 2.2, "v1": 3.2, "sig": 1, "rampIn": 0.12, "rampOut": 0.12},
              {"op": "straight", "dist": 12.0, "v0": 3.2, "v1": 4.0, "sig": 0},
            ]
          }
        },
      ]
    },
    {
      id: 'spot-17',
      code: 'S3.1-17',
      priority: false,
      badge: 'ALLOWED · GIVE WAY',
      title: 'Straight Across the Central Spine: Lane in Front of 35 → Dir. Change 23',
      shortTitle: 'Straight Across to DC 23',
      location: 'Vertical Parking lane in front of 35 (eastbound, Z=112.35) → across the small yellow box and all 4 spine lanes → Dir. Change 23/24 mouth (Z=107.6)',
      handbookRef: 'Handbook p. 128 (top picture: yellow box at 31, Dir. Change 23/24 opposite), p. 131 (yellow box) & p. 208',
      coord: {"x": 79.0, "z": 110.5},
      camOffset: {"x": -4, "y": 20, "z": 20},
      lookAt: {"x": 75, "z": 110},
      signalMode: 'spot1_cycle',
      signalPhases: {"greenAt": 60},
      diagram: 'straight-across-to-dc23',
      summary: 'From the lane in front of 35 you are allowed to go straight across the Central Spine into Dir. Change 23. The eastbound half of this lane has no arrow marking (p. 208 map), which means left, right and straight are all open. No signal and no lane change: stop at the line, make sure traffic from all four directions is clear, then cross in one move without stopping in the yellow box or in a lane.',
      whyHard: [
        "You cross four lanes. Give way to: northbound traffic from your RIGHT, southbound traffic from your LEFT, and cars turning off the Central E-W road into the southbound lanes (left-turners from the east arm and right-turners from the west arm). All of them have right of way over you.",
        "The small yellow box at your exit is what makes the gap: northbound cars queuing for the light must stop BEFORE it. Cross it only when you can clear the whole spine in one go, since stopping in the box is IF #44.",
        "Look into the Dir. Change mouth before you leave the line. If a car is still using Dir. Change 23, there is nowhere for you to go and you would be left across live lanes.",
        "Going straight needs no signal. Signalling left or right here would tell other drivers the wrong thing.",
        "In this model the Dir. Change mouth sits about 5 m north of the lane, so \"straight\" is a gentle drift left as you cross. On the real circuit the two are closer to opposite each other.",
      ],
      tpPenalties: [
        {"item": "#46", "text": "Fail to give way to traffic with right of way (any of the four directions)", "pen": "IF"},
        {"item": "#44", "text": "Stop inside the small yellow box", "pen": "IF"},
        {"item": "#60b", "text": "Fail to look out for traffic at junction", "pen": "4 DP (1st free)"},
        {"item": "#47", "text": "Cause other vehicles to slow down or take evasive action", "pen": "8 DP"},
      ],
      duration: 33.99,
      kinematics: {
        start: {"x": 56.0, "z": 112.35, "yaw": 90, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 6.0, "v0": 2.4, "v1": 1.6},
          {"op": "straight", "dist": 2.9, "v0": 1.6, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 11.0, "brake": 1},
          {"op": "straight", "dist": 3.0, "v0": 0, "v1": 2.0},
          {"op": "laneChange", "dist": 12.6, "lat": 4.75, "v0": 2.0, "v1": 2.6, "offsetOnly": true},
          {"op": "straight", "dist": 4.4, "v0": 2.6, "v1": 1.4},
          {"op": "straight", "dist": 2.6, "v0": 1.4, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 1.5, "brake": 1},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "mark": "Eastbound half of the lane (Z=112.35) · no lane arrow", "action": "Center Mirror; slow down; NO signal for going straight", "title": "LANE IN FRONT OF 35 · EASTBOUND TO THE SPINE", "desc": "Instruction: \"Go straight to Directional Change 23.\" No arrow is painted in this half of the lane, so straight is allowed. No signal."},
        {"seg": 1, "frac": 0.2, "hb": 0, "sig": 0, "focus": "none", "mark": "Stop line X=67.4 · small yellow box just beyond", "action": "Full stop; hold 2 seconds", "sight": {"part": "front", "target": [67.4, 112.35], "label": "FULL STOP, 2 s"}, "title": "STOP BEHIND THE LINE · HOLD 2 SECONDS", "desc": "Full stop behind the stop line, short of the small yellow box. Hold at least 2 seconds."},
        {"seg": 2, "frac": 0.05, "hb": 0, "sig": 0, "focus": "right", "mark": "Northbound car slowing to stop before the yellow box", "action": "Look right down the spine: both northbound lanes", "sight": {"part": "mirror_r", "target": [69.75, 121.0], "label": "RIGHT: NORTHBOUND"}, "title": "LOOK RIGHT: NORTHBOUND TRAFFIC", "desc": "The light is red for northbound. One car waits at the stop line; the next one stops BEFORE the yellow box and leaves you the gap."},
        {"seg": 2, "frac": 0.32, "hb": 0, "sig": 0, "focus": "left", "mark": "Blue and orange cars turning into the southbound lanes", "action": "Look left to the junction; wait for both turning cars to pass", "sight": {"part": "mirror_l", "target": [78.5, 100.0], "label": "LEFT: TURNING + SOUTHBOUND"}, "title": "LOOK LEFT: CARS TURNING IN FROM THE E-W ROAD", "desc": "E-W has green: a blue car turns right and an orange car turns left into the southbound lanes, straight across your path. They have right of way. Wait."},
        {"seg": 2, "frac": 0.78, "hb": 0, "sig": 0, "focus": "center", "mark": "All four spine lanes clear · Dir. Change 23 empty", "action": "Final check: right, left, ahead, right", "sight": {"part": "front", "target": [82.0, 107.6], "label": "DC 23 MOUTH EMPTY"}, "title": "LOOK AHEAD: IS DIR. CHANGE 23 EMPTY?", "desc": "Both turning cars have gone south. Check the mouth of Dir. Change 23 is empty, then look right, left, right again."},
        {"seg": 3, "frac": 0.1, "hb": 0, "sig": 0, "focus": "none", "mark": "Clear in all four directions", "action": "Cross without stopping; drift gently left toward the Dir. Change mouth", "title": "GO: STRAIGHT ACROSS IN ONE MOVE", "desc": "Move off briskly through the yellow box and across all four lanes. Do not stop in the box or in a lane."},
        {"seg": 5, "frac": 0.1, "hb": 0, "sig": 0, "focus": "center", "mark": "Dir. Change 23 mouth X=82.0", "action": "Straighten; ease off", "title": "INTO THE MOUTH OF DIR. CHANGE 23", "desc": "Straighten in the middle of the 4 m bay and slow down."},
        {"seg": 6, "frac": 0.6, "hb": 0, "sig": 0, "focus": "none", "mark": "Rear bumper well inside the bay", "action": "Stop; continue with Stage 3.04", "title": "CLEAR OF THE SPINE · READY FOR THE MANOEUVRE", "desc": "Whole car inside the bay, clear of the road behind. Carry on with the Directional Change (Stage 3.04)."},
      ],
      frames: [
        [0, 56, 0, 112.35, 90, 0, 0, 0, 0, "D", 0, "center", "LANE IN FRONT OF 35 · EASTBOUND TO THE SPINE", "Instruction: \"Go straight to Directional Change 23.\" No arrow is painted in this half of the lane, so straight is allowed. No signal."],
        [3.72, 63.11, 0, 112.35, 90, 0.1, 0, 0, 0, "D", 1, "none", "STOP BEHIND THE LINE · HOLD 2 SECONDS", "Full stop behind the stop line, short of the small yellow box. Hold at least 2 seconds."],
        [7.16, 64.9, 0, 112.35, 90, 0, 0, 0, 0, "D", 1, "right", "LOOK RIGHT: NORTHBOUND TRAFFIC", "The light is red for northbound. One car waits at the stop line; the next one stops BEFORE the yellow box and leaves you the gap."],
        [10.13, 64.9, 0, 112.35, 90, 0, 0, 0, 0, "D", 1, "left", "LOOK LEFT: CARS TURNING IN FROM THE E-W ROAD", "E-W has green: a blue car turns right and an orange car turns left into the southbound lanes, straight across your path. They have right of way. Wait."],
        [15.19, 64.9, 0, 112.35, 90, 0, 0, 0, 0, "D", 1, "center", "LOOK AHEAD: IS DIR. CHANGE 23 EMPTY?", "Both turning cars have gone south. Check the mouth of Dir. Change 23 is empty, then look right, left, right again."],
        [17.91, 64.91, 0, 112.35, 90, -0.04, 0, 0, 0, "D", 0, "none", "GO: STRAIGHT ACROSS IN ONE MOVE", "Move off briskly through the yellow box and across all four lanes. Do not stop in the box or in a lane."],
        [26.81, 81.06, 0, 107.6, 90, 0.01, 0, 0, 0, "D", 0, "center", "INTO THE MOUTH OF DIR. CHANGE 23", "Straighten in the middle of the 4 m bay and slow down."],
        [31.01, 87.22, 0, 107.6, 90, 0.16, 0, 0, 0, "D", 1, "none", "CLEAR OF THE SPINE · READY FOR THE MANOEUVRE", "Whole car inside the bay, clear of the road behind. Carry on with the Directional Change (Stage 3.04)."],
      ],
      npcs: [
        {
          id: "nb_queue_car", color: 0xf1f5f9, label: "Northbound Car Waiting at the Red Light",
          kinematics: {
            start: {"x": 69.75, "z": 106.4, "yaw": 180, "gear": "D", "brake": 1},
            maneuvers: [
              {"op": "hold", "dur": 45.0, "brake": 1},
            ]
          }
        },
        {
          id: "nb_second_car", color: 0x94a3b8, label: "Northbound Car Stopping Before the Yellow Box",
          kinematics: {
            start: {"x": 69.75, "z": 142.0, "yaw": 180, "gear": "D"},
            maneuvers: [
              {"op": "hold", "dur": 1.0, "brake": 1},
              {"op": "straight", "dist": 21.9, "v0": 3.6, "v1": 0, "brake": 1},
              {"op": "hold", "dur": 40.0, "brake": 1},
            ]
          }
        },
        {
          id: "ew_right_turner", color: 0x2563eb, label: "Car Turning Right from the West Arm",
          kinematics: {
            start: {"x": 50.0, "z": 92.25, "yaw": 90, "gear": "D", "sig": -1},
            maneuvers: [
              {"op": "hold", "dur": 3.4, "brake": 1, "sig": -1},
              {"op": "straight", "dist": 20.43, "v0": 3.6, "v1": 2.6, "sig": -1},
              {"op": "turn", "dir": "R", "arcDeg": 90, "steerMag": 420, "v0": 2.6, "v1": 3.0, "sig": -1},
              {"op": "straight", "dist": 44.0, "v0": 3.0, "v1": 4.4, "sig": 0},
            ]
          }
        },
        {
          id: "ew_left_turner", color: 0xf97316, label: "Car Turning Left from the East Arm",
          kinematics: {
            start: {"x": 100.0, "z": 100.3, "yaw": -90, "gear": "D", "sig": 1},
            maneuvers: [
              {"op": "hold", "dur": 5.6, "brake": 1, "sig": 1},
              {"op": "straight", "dist": 17.2, "v0": 3.4, "v1": 2.2, "sig": 1},
              {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 720, "v0": 2.2, "v1": 2.6, "sig": 1, "rampIn": 0.12, "rampOut": 0.12},
              {"op": "straight", "dist": 44.0, "v0": 2.6, "v1": 4.4, "sig": 0},
            ]
          }
        },
      ]
    },
    {
      id: 'spot-18',
      code: 'S3.1-18',
      priority: false,
      badge: 'ALLOWED · NO LEFT',
      title: 'Leaving Dir. Change 45/46: Straight Across to Parallel Lot 44 (No Left Turn)',
      shortTitle: 'DC 46 Exit → Straight to 44',
      location: 'Dir. Change 25/45/46 exit (eastbound, Z=134.4) → across both southbound corridor lanes → eastbound half of the 16/44 lane (Z=130.35), lot 44 on the left',
      handbookRef: 'Handbook p. 128 (lower picture: "No left turn, you may go straight or turn right"), p. 131 & p. 208',
      coord: {"x": 96.0, "z": 134.4},
      camOffset: {"x": -2, "y": 18, "z": 18},
      lookAt: {"x": 106, "z": 132},
      signalMode: 'auto',
      diagram: 'east-block-two-exits',
      summary: 'Drawn on Handbook p. 128: a car leaving Dir. Change 45/46 may go STRAIGHT across the corridor into the parallel-parking lane opposite, or turn RIGHT. It may never turn left, because the corridor is one-way southbound. Going straight takes you into the eastbound half of the 16/44 lane with parallel lot 44 on your left. No signal; give way to both southbound lanes first.',
      whyHard: [
        "NO LEFT TURN: left is against the one-way corridor (IF #44). Your only choices are straight, or right toward the Blind Wall stop line.",
        "Straight means no signal. Stop at the give-way line, look LEFT up the corridor (both lanes come from there) and ahead into the parallel lane, then cross in one move.",
        "The parallel lane is two-way. Enter its LEFT (north) half; a car coming out toward you will be in the other half. Lot 44 is then on your left, just inside: drive past it and stop ahead of the lot to reverse in (Stage 3.05).",
        "If you turn right instead: left lane = LEFT-ONLY at the stop line, right lane = straight or right. For Crank 47 (straight ahead), take the right lane. The blue car here does exactly that.",
      ],
      tpPenalties: [
        {"item": "#44", "text": "Fail to obey NO LEFT TURN sign / drive against the one-way corridor", "pen": "IF"},
        {"item": "#46", "text": "Fail to give way to southbound cars in the corridor", "pen": "IF"},
        {"item": "#60a", "text": "Fail to look out for traffic at side road", "pen": "2 DP (2 free)"},
        {"item": "#51c", "text": "Enter the wrong half of the two-way parallel lane", "pen": "4 DP"},
      ],
      duration: 32.78,
      kinematics: {
        start: {"x": 93.5, "z": 134.4, "yaw": 90, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 3.85, "v0": 1.6, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 12.0, "brake": 1},
          {"op": "straight", "dist": 2.15, "v0": 0, "v1": 1.8},
          {"op": "laneChange", "dist": 12.0, "lat": 4.05, "v0": 1.8, "v1": 2.4, "offsetOnly": true},
          {"op": "straight", "dist": 4.4, "v0": 2.4, "v1": 1.4},
          {"op": "straight", "dist": 2.55, "v0": 1.4, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 1.5, "brake": 1},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "mark": "Dir. Change bay, heading east to the give-way line", "action": "Center Mirror; slow; NO signal", "title": "LEAVING DIR. CHANGE 45/46 · \"GO STRAIGHT TO PARALLEL PARKING 44\"", "desc": "Directional Change done, heading out east. Straight is allowed here; left is not. No signal for straight."},
        {"seg": 1, "frac": 0, "hb": 0, "sig": 0, "focus": "none", "mark": "Give-way line X=99.75 · NO LEFT TURN sign on the left corner", "action": "Stop; hold", "sight": {"part": "front", "target": [99.75, 134.4], "label": "STOP AT THE LINE"}, "title": "STOP AT THE GIVE-WAY LINE · NO LEFT TURN SIGN", "desc": "Stop at the line. The NO LEFT TURN sign on your left is for you: the corridor is one-way southbound."},
        {"seg": 1, "frac": 0.18, "hb": 0, "sig": 0, "focus": "left", "mark": "Orange and blue cars coming down the corridor", "action": "Look left up the corridor across both lanes; wait", "sight": {"part": "mirror_l", "target": [103.5, 120.0], "label": "LEFT: BOTH SB LANES"}, "title": "LOOK LEFT: BOTH SOUTHBOUND LANES", "desc": "All corridor traffic comes from your left. The orange car (left lane) and the blue car (right lane) pass first. Give way to both."},
        {"seg": 1, "frac": 0.72, "hb": 0, "sig": 0, "focus": "center", "mark": "Corridor clear · parallel lane clear", "action": "Check ahead, then left again", "sight": {"part": "front", "target": [108.0, 131.0], "label": "AHEAD: 16/44 LANE"}, "title": "LOOK AHEAD: THE PARALLEL LANE", "desc": "Both cars are past. Check nobody is coming out of the parallel lane toward you, then look left once more."},
        {"seg": 2, "frac": 0.1, "hb": 0, "sig": 0, "focus": "none", "mark": "Clear both ways", "action": "Cross without stopping; aim for the left half of the lane (Z=130.35)", "title": "GO STRAIGHT ACROSS · INTO THE LEFT HALF", "desc": "Cross both lanes in one move and enter the LEFT (north) half of the two-way lane. No signal."},
        {"seg": 4, "frac": 0.0, "hb": 0, "sig": 0, "focus": "left", "mark": "Lot 44 alongside on the left", "action": "Left Mirror: about 1 m from the kerb; drive past the lot", "sight": {"part": "mirror_l", "target": [111.5, 128.6], "label": "LOT 44 ON THE LEFT"}, "title": "LOT 44 ON YOUR LEFT · DRIVE PAST IT", "desc": "Parallel lot 44 is the bay on your left. Keep about 1 m from the kerb and drive past the lot."},
        {"seg": 5, "frac": 0.6, "hb": 0, "sig": 0, "focus": "none", "mark": "Rear of the car ahead of the lot", "action": "Stop; continue with Stage 3.05", "title": "STOP AHEAD OF THE LOT · READY TO REVERSE IN", "desc": "Stop parallel to the kerb, ahead of the lot. Continue with Parallel Parking (Stage 3.05)."},
      ],
      frames: [
        [0, 93.5, 0, 134.4, 90, 0, 0, 0, 0, "D", 0, "center", "LEAVING DIR. CHANGE 45/46 · \"GO STRAIGHT TO PARALLEL PARKING 44\"", "Directional Change done, heading out east. Straight is allowed here; left is not. No signal for straight."],
        [4.8, 97.35, 0, 134.4, 90, 0, 0, 0, 0, "D", 1, "none", "STOP AT THE GIVE-WAY LINE · NO LEFT TURN SIGN", "Stop at the line. The NO LEFT TURN sign on your left is for you: the corridor is one-way southbound."],
        [6.96, 97.35, 0, 134.4, 90, 0, 0, 0, 0, "D", 1, "left", "LOOK LEFT: BOTH SOUTHBOUND LANES", "All corridor traffic comes from your left. The orange car (left lane) and the blue car (right lane) pass first. Give way to both."],
        [13.44, 97.35, 0, 134.4, 90, 0, 0, 0, 0, "D", 1, "center", "LOOK AHEAD: THE PARALLEL LANE", "Both cars are past. Check nobody is coming out of the parallel lane toward you, then look left once more."],
        [17.04, 97.36, 0, 134.4, 90, -0.03, 0, 0, 0, "D", 0, "none", "GO STRAIGHT ACROSS · INTO THE LEFT HALF", "Cross both lanes in one move and enter the LEFT (north) half of the two-way lane. No signal."],
        [25.33, 111.5, 0, 130.35, 90, 0, 0, 0, 0, "D", 0, "left", "LOT 44 ON YOUR LEFT · DRIVE PAST IT", "Parallel lot 44 is the bay on your left. Keep about 1 m from the kerb and drive past the lot."],
        [29.83, 118.18, 0, 130.35, 90, 0.16, 0, 0, 0, "D", 1, "none", "STOP AHEAD OF THE LOT · READY TO REVERSE IN", "Stop parallel to the kerb, ahead of the lot. Continue with Parallel Parking (Stage 3.05)."],
      ],
      npcs: [
        {
          id: "sb_left_car", color: 0xf97316, label: "Southbound Car, Left Lane (Turns Left at the Stop Line)",
          kinematics: {
            start: {"x": 105.25, "z": 124.0, "yaw": 0, "gear": "D", "sig": 1},
            maneuvers: [
              {"op": "straight", "dist": 12.9, "v0": 3.4, "v1": 0, "brake": 1, "sig": 1},
              {"op": "hold", "dur": 2.0, "brake": 1, "sig": 1},
              {"op": "straight", "dist": 2.25, "v0": 0, "v1": 2.2, "sig": 1},
              {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 680, "v0": 2.2, "v1": 3.2, "sig": 1, "rampIn": 0.12, "rampOut": 0.12},
              {"op": "straight", "dist": 12.0, "v0": 3.2, "v1": 4.0, "sig": 0},
            ]
          }
        },
        {
          id: "sb_right_car", color: 0x2563eb, label: "Southbound Car, Right Lane (Straight On into Crank 47)",
          kinematics: {
            start: {"x": 101.75, "z": 122.0, "yaw": 0, "gear": "D"},
            maneuvers: [
              {"op": "straight", "dist": 14.9, "v0": 3.4, "v1": 0, "brake": 1},
              {"op": "hold", "dur": 2.0, "brake": 1},
              {"op": "straight", "dist": 0.95, "v0": 0, "v1": 0, "vPeak": 1.0, "brake": 1},
              {"op": "hold", "dur": 1.4, "brake": 1},
              {"op": "straight", "dist": 1.5, "v0": 0, "v1": 1.6},
              {"op": "laneChange", "dist": 7.0, "lat": -2.5, "v0": 1.6, "v1": 2.0, "offsetOnly": true},
              {"op": "straight", "dist": 6.0, "v0": 2.0, "v1": 1.2},
            ]
          }
        },
      ]
    }
  ];

  // =========================================================================
  // STAGE 3.02 – 3.10 — COMPLETE CIRCUIT MANOEUVRE MODULES
  // Placed directly at their authentic stations inside bbdc_circuit_real_scale.glb!
  // =========================================================================
  const STAGE3_COURSES = [
    {
      id: '3.02',
      code: '3.02',
      title: 'Reversing Technique',
      subtitle: 'Rear-windscreen posture, creep-speed brake control, tail-steering & target estimation.',
      handbookRef: 'Handbook p. 132–135',
      stationLabel: 'Station 16–19 Access Corridor (East Parallel Zone)',
      timeLimit: 'No fixed limit (foundation for 3.04, 3.05, 3.07, 3.10)',
      coord: { x: 116, z: 121.1 },
      camOffset: { x: -11, y: 10, z: 11 },
      lookAt: { x: 116, z: 121.1 },
      diagram: 'reverse-posture',
      objectives: [
        'Adopt the correct reversing posture (sit slightly right, turn body LEFT looking through rear windscreen — BBDC p. 132 & FTT p. 63)',
        'Control the Honda Jazz at ultra-slow creep speed using progressive brake cover',
        'Steer the rear smoothly left or right and stop accurately at a target'
      ],
      keyPoints: [
        'Always look where you are heading: sit slightly to the right and turn your body & head to the LEFT to look directly through the REAR windscreen — mirrors have narrow blind areas and are supplementary aids only (BBDC p. 132 & FTT p. 63).',
        'In an automatic Class 3A car, R-gear idle creep moves the car without throttle; keep your right foot covering the brake pedal for smooth mm-by-mm speed control.',
        'Steering rule in reverse: turn steering LEFT → rear of car swings LEFT (nose swings right). Turn steering RIGHT → rear swings RIGHT (nose swings left).',
        'Glance to the front periodically during angled reverses — the front bumper swings wide on the opposite side!',
        'Always depress the footbrake firmly BEFORE pressing the shift-release button into R (#28 Fail to apply brake when shifting = 4 DP).'
      ],
      sightings: [
        { tag: 'POSTURE', title: 'Right-Hand-Drive Reversing Grip (BBDC p. 132)', desc: 'Right hand at 12 o’clock on steering wheel, left hand may hold the front passenger seat for balance; turn head & upper body to your LEFT over left shoulder looking cleanly out the rear hatch glass.' },
        { tag: 'TARGET', title: 'Stop-Target Estimation (p.134)', desc: 'Pick your rear kerb/pole marker through the rear windscreen and track it continuously; glance at both side mirrors to verify lateral clearance.' }
      ],
      corrective: [],
      tpPenalties: [
        { item: '#5/10', text: 'Fail to confirm safety before reversing', pen: '4 DP' },
        { item: '#28', text: 'Fail to apply brake when shifting to R', pen: '4 DP' },
        { item: '#27', text: 'Move off with gear selector in wrong position', pen: '4–6 DP' }
      ],
      duration: 15.91,
      kinematics: {
        start: {"x": 109.5, "z": 119.5, "yaw": -90, "gear": "P", "hb": 1},
        maneuvers: [
          {"op": "hold", "dur": 1.8, "gear": "P", "hb": 1, "brake": 1},
          {"op": "straight", "dist": 3.2, "v0": 0, "v1": 1.5, "gear": "R", "hb": 0},
          {"op": "laneChange", "dist": 8, "lat": 2, "v0": 1.5, "v1": 1.3, "gear": "R"},
          {"op": "straight", "dist": 1.5, "v0": 1.3, "v1": 0, "gear": "R", "brake": 1},
          {"op": "hold", "dur": 1.6, "gear": "P", "hb": 1, "brake": 1},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 1, "sig": 0, "focus": "center", "title": "FOOTBRAKE DOWN · CHECK MIRROR · SHIFT TO R", "desc": "Firm footbrake, check Center Mirror, press shift-release into R, release handbrake."},
        {"seg": 1, "frac": 0, "hb": 0, "sig": 0, "focus": "rear", "title": "TURN BODY & LOOK THROUGH REAR WINDSCREEN (p.132)", "desc": "Lean into center aisle & look cleanly through rear hatch glass; mirrors assist only."},
        {"seg": 1, "frac": 0.55, "hb": 0, "sig": 0, "focus": "left", "title": "CREEP SLOWLY · CONFIRM LEFT MIRROR", "desc": "Release brake gently to creep backward; glance Left Side Mirror to gauge clearance."},
        {"seg": 2, "frac": 0.05, "hb": 0, "sig": 0, "focus": "rear", "title": "STEER LEFT → REAR MOVES LEFT (SOUTH)", "desc": "Smooth left steering guides tail left; glance forward occasionally to verify nose swing!"},
        {"seg": 2, "frac": 0.55, "hb": 0, "sig": 0, "focus": "right", "title": "COUNTER-STEER RIGHT TO STRAIGHTEN", "desc": "Straighten parallel to corridor; confirm clearance in Right Side Mirror."},
        {"seg": 4, "frac": 0, "hb": 1, "sig": 0, "focus": "none", "title": "SMOOTH STOP · HANDBRAKE UP · SHIFT TO P", "desc": "Stop squarely at target, apply handbrake (button + pull up) & shift to P."},
      ],
      frames: [
        [0, 109.5, 0, 119.5, -90, 0, 0, 1, 0, "P", 0, "center", "FOOTBRAKE DOWN · CHECK MIRROR · SHIFT TO R", "Firm footbrake, check Center Mirror, press shift-release into R, release handbrake."],
        [1.8, 109.5, 0, 119.5, -90, 0, 0, 0, 0, "P", 1, "rear", "TURN BODY & LOOK THROUGH REAR WINDSCREEN (p.132)", "Lean into center aisle & look cleanly through rear hatch glass; mirrors assist only."],
        [4.14, 110.28, 0, 119.5, -90, 0.1, 0, 0, 0, "R", 0, "left", "CREEP SLOWLY · CONFIRM LEFT MIRROR", "Release brake gently to creep backward; glance Left Side Mirror to gauge clearance."],
        [6.35, 113.15, 0, 119.48, -91.2, 0, -237, 0, 0, "R", 0, "rear", "STEER LEFT → REAR MOVES LEFT (SOUTH)", "Smooth left steering guides tail left; glance forward occasionally to verify nose swing!"],
        [9.33, 117.36, 0, 120.2, -114.3, 0, 130, 0, 0, "R", 0, "right", "COUNTER-STEER RIGHT TO STRAIGHTEN", "Straighten parallel to corridor; confirm clearance in Right Side Mirror."],
        [14.31, 122.2, 0, 121.5, -90, 0, 0, 1, 0, "R", 1, "none", "SMOOTH STOP · HANDBRAKE UP · SHIFT TO P", "Stop squarely at target, apply handbrake (button + pull up) & shift to P."],
      ],
      npcs: []
    },
    {
      id: '3.03a',
      code: '3.03a',
      title: 'Crank Course (90° Narrow Bends)',
      subtitle: 'Wheel-track difference mastery with exact Honda Jazz door-lever sighting points & Early/Late recoveries.',
      handbookRef: 'Handbook p. 136–140',
      stationLabel: 'Crank Course South (Stations 13, 14, 49) & North (15, 26, 47, 48)',
      timeLimit: 'No fixed limit · 1st reverse movement = 0 DP (free warning!)',
      coord: { x: 114.2, z: 182.1 },
      camOffset: { x: -12, y: 15, z: 14 },
      lookAt: { x: 114.2, z: 182.1 },
      diagram: 'crank-sightings',
      objectives: [
        'Negotiate both 90° narrow bends without striking or mounting the kerb',
        'Apply the ~1 m kerb offset and door-lever full-lock sighting points',
        'Stop BEFORE contact and execute official Early-Turn / Late-Turn reverse recovery cleanly'
      ],
      keyPoints: [
        'Before entry: position car in the middle of the lane (~1 m from left kerb), check mirror, signal left, slow to creep speed, check Left Blind Spot (~1s).',
        'Entry & Every 90° Turn Sighting (p.137–139): Keep ~1 m from the kerb you are turning toward; when that kerb meets the FRONT DOOR LEVER (front wheel in line with kerb) → FULL LOCK (≈1¼ turns) hand-over-hand!',
        'After completing each 90° bend, unwind steering QUICKLY to straighten and position ~1 m from the NEXT inner kerb.',
        'Do NOT stare rigidly at sighting points (p.139 note): scan around to sense course width & vehicle size.',
        'CRITICAL SCORING SECRET (p.204): Your 1st reverse correction in Crank Course carries 0 DEMERIT POINTS (free diagonal box!), whereas striking the kerb = 10 DP and mounting = IMMEDIATE FAILURE!',
        'Leaving the crank at 15 with a right turn (instructor tip): stop at the give-way line, then drive straight out; when your door handle passes the centre dotted line of the cross road, go full lock right. That gives a clean 90° turn into the far (eastbound) lane without swinging wide.'
      ],
      sightings: [
        { tag: 'ENTRY', title: '1st Turn (Left into Crank, p.137)', desc: 'Position ~1 m from left kerb. When left kerb meets the front-left DOOR LEVER → FULL LOCK LEFT (≈1¼ turns).' },
        { tag: 'BEND 1', title: '2nd Turn (90° Right Bend, p.138)', desc: 'Straighten & keep ~1 m from right kerb. When right kerb meets the front-right DOOR LEVER → FULL LOCK RIGHT (≈1¼ turns).' },
        { tag: 'BEND 2', title: '3rd Turn (90° Left Exit, p.139)', desc: 'Straighten & keep ~1 m from left kerb. When left kerb meets the front-left DOOR LEVER → FULL LOCK LEFT (≈1¼ turns). Unwind quickly & exit if clear!' }
      ],
      corrective: [
        { tag: 'LATE TURN', title: 'Front Outer Wheel Closing on Front Kerb (p.140 Top)', desc: '1. STOP before front wheel hits kerb. 2. Check L/R & rear, select R. 3. Reverse WITHOUT turning the steering wheel until car is parallel with kerb. 4. Straighten wheels & stop before turning point. 5. Select D, re-approach & turn when sighting point hits.' },
        { tag: 'EARLY TURN', title: 'Rear Inner Wheel Closing on Inner Kerb (p.140 Bottom)', desc: '1. STOP before rear inner wheel hits kerb. 2. Check L/R & rear, select R. 3. Reverse WITHOUT turning the steering wheel until car is parallel with kerb. 4. Straighten wheels & stop before turning point. 5. Select D & re-turn slightly later!' }
      ],
      tpPenalties: [
        { item: '#1b', text: 'Strike kerb', pen: '10 DP' },
        { item: '#2b', text: 'Mount kerb', pen: 'IF' },
        { item: '#3b', text: 'Require reverse movement (1st = FREE, 2nd–3rd = 2 DP, 4th = IF)', pen: '0 / 2 DP / IF' },
        { item: '#5b', text: 'Fail to confirm safety (before reversing)', pen: '4 DP' }
      ],
      duration: 23.49,
      kinematics: {
        start: {"x": 98.0, "z": 194.1, "yaw": 90, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 8.7, "v0": 2.6, "v1": 1.5},
          {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 720, "v0": 1.5, "v1": 1.5, "rampIn": 0.05, "rampOut": 0.05},
          {"op": "straight", "dist": 4.75, "v0": 1.5, "v1": 1.5},
          {"op": "turn", "dir": "R", "arcDeg": 90, "steerMag": 720, "v0": 1.5, "v1": 1.5, "rampIn": 0.05, "rampOut": 0.05},
          {"op": "straight", "dist": 3.3, "v0": 1.5, "v1": 1.5},
          {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 720, "v0": 1.5, "v1": 1.6, "rampIn": 0.05, "rampOut": 0.05},
          {"op": "straight", "dist": 6.5, "v0": 1.6, "v1": 2.4},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 1, "focus": "center", "title": "APPROACH CRANK STATION 13 · ~1 m FROM LEFT KERB", "desc": "Keep ~1 m off left kerb (Z=194.1), check Center Mirror, signal LEFT (↑) & slow to creep speed!"},
        {"seg": 0, "frac": 0.62, "hb": 0, "sig": 1, "focus": "bs_left", "title": "LEFT BLIND SPOT (~1s) · SIGHT DOOR LEVER", "desc": "Check Left Blind Spot (~1s). Wait until left kerb meets front-left door lever (p.137)!"},
        {"seg": 1, "frac": 0.05, "hb": 0, "sig": 0, "focus": "left", "title": "1ST BEND: FULL LOCK LEFT (≈1¼ turns) · CHECK L MIRROR", "desc": "Full lock LEFT into strict 3.5 m Crank lane (Track 2 at Stn 13); confirm rear-left wheel clears kerb corner in Left Mirror!"},
        {"seg": 2, "frac": 0.05, "hb": 0, "sig": 0, "focus": "right", "title": "STRAIGHTEN · KEEP ~1 m FROM RIGHT KERB", "desc": "Unwind fast; keep ~1 m from right kerb until right kerb meets right door lever (p.138)!"},
        {"seg": 3, "frac": 0.05, "hb": 0, "sig": 0, "focus": "right", "title": "2ND BEND: FULL LOCK RIGHT (≈1¼ turns) · CHECK R MIRROR", "desc": "Right kerb meets door lever → full lock RIGHT; confirm rear-right clears inner corner!"},
        {"seg": 4, "frac": 0.05, "hb": 0, "sig": 0, "focus": "left", "title": "STRAIGHTEN · KEEP ~1 m FROM LEFT KERB", "desc": "Unwind fast; keep ~1 m from left kerb approaching 90° left exit toward Station 14 (p.139)."},
        {"seg": 5, "frac": 0.05, "hb": 0, "sig": 1, "focus": "bs_left", "title": "3RD BEND: DOOR LEVER → FULL LOCK LEFT OUT", "desc": "Check exit cross-traffic & Left Blind Spot; full lock LEFT out of Crank Course!"},
        {"seg": 6, "frac": 0.2, "hb": 0, "sig": 0, "focus": "center", "title": "UNWIND QUICKLY · CHECK CENTER MIRROR", "desc": "Straighten cleanly across give-way line at Station 14 & check Center Mirror — zero kerb contact!"},
      ],
      frames: [
        [0, 98, 0, 194.1, 90, 0, 0, 0, 1, "D", 0, "center", "APPROACH CRANK STATION 13 · ~1 m FROM LEFT KERB", "Keep ~1 m off left kerb (Z=194.1), check Center Mirror, signal LEFT (↑) & slow to creep speed!"],
        [2.63, 104.07, 0, 194.1, 90, 0.1, 0, 0, 1, "D", 1, "bs_left", "LEFT BLIND SPOT (~1s) · SIGHT DOOR LEVER", "Check Left Blind Spot (~1s). Wait until left kerb meets front-left door lever (p.137)!"],
        [4.42, 106.97, 0, 194.05, 92.2, 0, -718, 0, 0, "D", 0, "left", "1ST BEND: FULL LOCK LEFT (≈1¼ turns) · CHECK L MIRROR", "Full lock LEFT into strict 3.5 m Crank lane (Track 2 at Stn 13); confirm rear-left wheel clears kerb corner in Left Mirror!"],
        [7.98, 108.75, 0, 189.15, 180, 0, 0, 0, 0, "D", 0, "right", "STRAIGHTEN · KEEP ~1 m FROM RIGHT KERB", "Unwind fast; keep ~1 m from right kerb until right kerb meets right door lever (p.138)!"],
        [11.17, 108.8, 0, 184.37, 177.8, 0, 718, 0, 0, "D", 0, "right", "2ND BEND: FULL LOCK RIGHT (≈1¼ turns) · CHECK R MIRROR", "Right kerb meets door lever → full lock RIGHT; confirm rear-right clears inner corner!"],
        [14.68, 113.63, 0, 182.59, 90, 0, 0, 0, 0, "D", 0, "left", "STRAIGHTEN · KEEP ~1 m FROM LEFT KERB", "Unwind fast; keep ~1 m from left kerb approaching 90° left exit toward Station 14 (p.139)."],
        [16.94, 117.02, 0, 182.54, 92.1, 0, -711, 0, 1, "D", 0, "bs_left", "3RD BEND: DOOR LEVER → FULL LOCK LEFT OUT", "Check exit cross-traffic & Left Blind Spot; full lock LEFT out of Crank Course!"],
        [20.89, 118.81, 0, 176.81, 180, -0.1, 0, 0, 0, "D", 0, "center", "UNWIND QUICKLY · CHECK CENTER MIRROR", "Straighten cleanly across give-way line at Station 14 & check Center Mirror — zero kerb contact!"],
      ],
      npcs: []
    },
    {
      id: '3.03b',
      code: '3.03b',
      title: '‘S’ Course (Opposing Narrow Arcs)',
      subtitle: 'Exact Section A–F Honda Jazz dashboard sighting points so both rear wheels hug away from inner kerbs.',
      handbookRef: 'Handbook p. 141–145',
      stationLabel: 'S-Course #4 (Stations 4, 5, 52) & S-Course #2 (Stations 2, 3, 38)',
      timeLimit: 'No fixed limit · 1st reverse movement = 0 DP (free warning!)',
      coord: { x: 34.5, z: 124 },
      camOffset: { x: -14, y: 16, z: 16 },
      lookAt: { x: 35, z: 124 },
      diagram: 'scourse-sightings',
      objectives: [
        'Visualise wheel tracks through opposing narrow curves without striking or mounting kerbs',
        'Apply all 6 official Honda Jazz dashboard sighting points (Sections A through F)',
        'Execute clean ~2 m straight-lock reverse recovery if turned too early or too late'
      ],
      keyPoints: [
        'Golden rule: Hug the OUTER kerb in each arc (keep closer to right kerb during left curve; closer to left kerb during right curve) so the cutting rear wheel clears the inner kerb!',
        'Keep ultra-slow creep speed — Handbook p. 141 lists "Fail to maintain low speed (turning too wide)" as Common Mistake #1!',
        'Use the EXACT Honda Jazz dashboard markers across Sections A–F (p. 143–144): Centre of dash over right kerb → Right-end tip meets right kerb (straighten!) → Move dash over left kerb → ¼ dash from right in-line with left kerb!',
        'Just like Crank Course, your 1st reverse correction is 0 DP (free warning) — ALWAYS stop before touching the kerb!',
        'Entering S-Course 4/5 from the West Ring northbound is a right turn across both southbound lanes and through the small yellow box. Instructor turning point: begin steering when the kerb is at the middle of your right window / door. Go only when you can clear the box without stopping in it.'
      ],
      sightings: [
        { tag: 'ENTRY', title: 'Entry Turn (p.142)', desc: 'Keep ~1 m from left kerb, signal left, Left Blind Spot. When left kerb meets front-left DOOR LEVER → FULL LOCK LEFT.' },
        { tag: 'SEC A', title: 'Left Arc — Section A (p.143)', desc: 'Maintain the CENTRE OF THE DASHBOARD over the right (outer) kerb → keeps front-left wheel in middle & rear-left safe!' },
        { tag: 'SEC B–C', title: 'Transition — Sections B & C (p.143)', desc: 'When RIGHT-END TIP of dashboard meets right kerb → STRAIGHTEN wheel! Move straight ahead until dashboard glides over the left kerb.' },
        { tag: 'SEC D–E', title: 'Right Arc — Sections D & E (p.144)', desc: 'Steer right and maintain ¼ OF DASHBOARD FROM RIGHT in-line with the left (outer) kerb → keeps rear-right clear of inner kerb!' },
        { tag: 'SEC F', title: 'Exit — Section F (p.144)', desc: 'Reduce speed, turn right till straight, unwind fast, check cross traffic & exit smoothly without stopping if safe!' }
      ],
      corrective: [
        { tag: 'EARLY TURN', title: 'Rear Inner Wheel Closing on Inner Kerb (p.145 Top)', desc: '1. STOP before rear wheel touches kerb. 2. Check L/R & rear, engage R. 3. Reverse WITHOUT turning the steering wheel ~2 m. 4. Straighten wheels & stop. 5. Engage D & re-align bonnet to sighting points.' },
        { tag: 'LATE TURN', title: 'Front Outer Wheel Closing on Outer Kerb (p.145 Bottom)', desc: '1. STOP before front wheel hits outer kerb. 2. Check L/R & rear, engage R. 3. Reverse WITHOUT turning steering wheel ~2 m. 4. Straighten & stop. 5. Engage D & follow sighting line cleanly.' }
      ],
      tpPenalties: [
        { item: '#1a', text: 'Strike kerb', pen: '10 DP' },
        { item: '#2a', text: 'Mount kerb', pen: 'IF' },
        { item: '#3a', text: 'Require reverse movement (1st = FREE, 2nd–3rd = 2 DP, 4th = IF)', pen: '0 / 2 DP / IF' },
        { item: '#5a', text: 'Fail to confirm safety before reversing', pen: '4 DP' }
      ],
      duration: 31.01,
      kinematics: {
        start: {"x": 24.25, "z": 126.5, "yaw": 0, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 5.5, "v0": 2.6, "v1": 1.5},
          {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 720, "v0": 1.5, "v1": 1.5, "rampIn": 0.08, "rampOut": 0.08},
          {"op": "straight", "dist": 3.35, "v0": 1.5, "v1": 1.5},
          {"op": "turn", "dir": "L", "arcDeg": 135, "steerMag": 480, "v0": 1.5, "v1": 1.5, "rampIn": 0.1, "rampOut": 0.1},
          {"op": "straight", "dist": 0.9, "v0": 1.5, "v1": 1.5},
          {"op": "turn", "dir": "R", "arcDeg": 135, "steerMag": 450, "v0": 1.5, "v1": 1.6, "rampIn": 0.1, "rampOut": 0.1},
          {"op": "straight", "dist": 6.5, "v0": 1.6, "v1": 2.4},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 1, "focus": "center", "title": "APPROACH S-COURSE #4 · ~1 m FROM LEFT KERB", "desc": "Southbound on West Rd (X=24.25) approaching Station 4/5. Check Center Mirror, signal LEFT (↑) & crawl!"},
        {"seg": 0, "frac": 0.65, "hb": 0, "sig": 1, "focus": "bs_left", "title": "LEFT BLIND SPOT (~1s) · DOOR LEVER SIGHTING (p.142)", "desc": "Check Left Blind Spot; when left kerb meets front-left door lever → turn LEFT into strict 3.5 m S-Course!"},
        {"seg": 3, "frac": 0, "hb": 0, "sig": 0, "focus": "left", "title": "SECTION A: CENTRE OF DASH OVER RIGHT KERB (p.143)", "desc": "Hug the outer (right) kerb with centre of dashboard; check Left Mirror so rear-left clears inner kerb!"},
        {"seg": 4, "frac": 0, "hb": 0, "sig": 0, "focus": "none", "title": "SECTION B: RIGHT-END TIP MEETS RIGHT KERB → STRAIGHTEN", "desc": "Unwind to straight wheels as right-end of dashboard meets the right kerb!"},
        {"seg": 4, "frac": 0.5, "hb": 0, "sig": 0, "focus": "right", "title": "SECTION C: MOVE DASHBOARD GRADUALLY OVER LEFT KERB", "desc": "Move straight toward left kerb to set up wide for the opposing right bend!"},
        {"seg": 5, "frac": 0.05, "hb": 0, "sig": 0, "focus": "right", "title": "SECTION D–E: ¼ RIGHT DASH IN-LINE WITH LEFT KERB (p.144)", "desc": "Steer right keeping ¼ right dashboard on left kerb; check Right Mirror so rear-right clears inner kerb!"},
        {"seg": 6, "frac": 0, "hb": 0, "sig": 0, "focus": "bs_right", "title": "SECTION F: REDUCE SPEED · CHECK EXIT CROSS TRAFFIC", "desc": "Unwind wheels straight, scan left & right across give-way line before emerging!"},
        {"seg": 6, "frac": 0.55, "hb": 0, "sig": 0, "focus": "center", "title": "EXIT S-COURSE #4 CLEANLY", "desc": "Straighten & check Center Mirror — zero kerb touch!"},
      ],
      frames: [
        [0, 24.25, 0, 126.5, 0, 0, 0, 0, 1, "D", 0, "center", "APPROACH S-COURSE #4 · ~1 m FROM LEFT KERB", "Southbound on West Rd (X=24.25) approaching Station 4/5. Check Center Mirror, signal LEFT (↑) & crawl!"],
        [1.65, 24.25, 0, 130.27, 0, 0.2, 0, 0, 1, "D", 1, "bs_left", "LEFT BLIND SPOT (~1s) · DOOR LEVER SIGHTING (p.142)", "Check Left Blind Spot; when left kerb meets front-left door lever → turn LEFT into strict 3.5 m S-Course!"],
        [8.38, 32.26, 0, 133.84, 90, 0, 0, 0, 0, "D", 0, "left", "SECTION A: CENTRE OF DASH OVER RIGHT KERB (p.143)", "Hug the outer (right) kerb with centre of dashboard; check Left Mirror so rear-left clears inner kerb!"],
        [17.73, 33.98, 0, 123.25, 225, 0, 0, 0, 0, "D", 0, "none", "SECTION B: RIGHT-END TIP MEETS RIGHT KERB → STRAIGHTEN", "Unwind to straight wheels as right-end of dashboard meets the right kerb!"],
        [18, 33.7, 0, 122.97, 225, 0, 0, 0, 0, "D", 0, "right", "SECTION C: MOVE DASHBOARD GRADUALLY OVER LEFT KERB", "Move straight toward left kerb to set up wide for the opposing right bend!"],
        [18.74, 32.93, 0, 122.16, 223.8, 0, 215, 0, 0, "D", 0, "right", "SECTION D–E: ¼ RIGHT DASH IN-LINE WITH LEFT KERB (p.144)", "Steer right keeping ¼ right dashboard on left kerb; check Right Mirror so rear-right clears inner kerb!"],
        [27.76, 39.89, 0, 113.5, 90, 0, 0, 0, 0, "D", 0, "bs_right", "SECTION F: REDUCE SPEED · CHECK EXIT CROSS TRAFFIC", "Unwind wheels straight, scan left & right across give-way line before emerging!"],
        [29.55, 43.06, 0, 113.5, 90, -0.1, 0, 0, 0, "D", 0, "center", "EXIT S-COURSE #4 CLEANLY", "Straighten & check Center Mirror — zero kerb touch!"],
      ],
      npcs: []
    },
    {
      id: '3.04',
      code: '3.04',
      title: 'Directional Change',
      subtitle: 'Reversing into a T-recess and exiting facing the opposite direction with zero kerb strike.',
      handbookRef: 'Handbook p. 146–151',
      stationLabel: 'Directional Change Stations 23, 24, 25, 45, 46 (Central East) & 9–12, 27 (South-West)',
      timeLimit: 'No fixed limit · 1st extra reverse = 0 DP (free warning!)',
      coord: { x: 89.3, z: 109.5 },
      camOffset: { x: -11, y: 14, z: 12 },
      lookAt: { x: 89.3, z: 109.5 },
      diagram: 'dirchange-sightings',
      objectives: [
        'Position slightly right and stop accurately before the front kerb',
        'Reverse cleanly into the side recess using the rear-right window sighting point',
        'Confirm all-round safety (L/R blind spots & rear) before reversing and before exiting'
      ],
      keyPoints: [
        'Enter straight, position SLIGHTLY TO THE RIGHT of the lane, and stop when the front kerb appears UNDER THE RIGHT SIDE MIRROR (p.147).',
        'Signal RIGHT (↓), engage R, check ALL-ROUND SAFETY (left blind spot, right blind spot, and rear windscreen!).',
        'Turning Point (p.147 Step 8): Reverse slowly until the horizontal kerb meets the CENTRE OF THE REAR-RIGHT DOOR WINDOW → check LEFT side (nose swings left!) → FULL LOCK RIGHT (≈1¼ turns)!',
        'When almost straight inside the recess, straighten wheels, look through rear windscreen, and stop when the front bumper is fully inside the recess (kerb covered by side mirror, p.148).',
        'Exit (p.148 Step 14–16): Select D, look out for vehicles turning in from main road, signal LEFT (↑), check right & left blind spots; creep out until DOOR LEVER aligns with horizontal kerb → FULL LOCK LEFT out!',
        'Capacity (instructor note for Dir. Change 9–12): at most two cars in a bay at any time, one manoeuvring and one waiting. Once the car ahead has reversed into the lot, the waiting car moves forward. A third car waits outside on the road, clear of the mouth.'
      ],
      sightings: [
        { tag: 'STOP 1', title: 'Front Kerb Under Right Mirror (p.147)', desc: 'Stop before front kerb when it appears directly underneath your Right Side Mirror.' },
        { tag: 'REV TURN', title: 'Horizontal Kerb at Mid Rear-Right Window (p.147)', desc: 'Reverse straight until horizontal kerb hits center of rear-right door window → check left nose clearance → FULL LOCK RIGHT!' },
        { tag: 'STOP 2', title: 'Side Mirror Covers Kerb (p.148)', desc: 'Once parallel in recess, reverse straight & stop when side mirror covers the front kerb line (entire car inside recess).' },
        { tag: 'EXIT', title: 'Door Lever Meets Horizontal Kerb (p.148)', desc: 'In D, signal left, check R & L blind spots; when front-left DOOR LEVER meets horizontal kerb → FULL LOCK LEFT out!' }
      ],
      corrective: [
        { tag: 'EARLY REV', title: 'Rear-Right Wheel Closing on Right Kerb (p.149)', desc: '1. STOP before rear-right wheel hits kerb. 2. Select D, check ahead, move forward slowly until car is parallel with kerb. 3. Straighten & stop before turning point. 4. Re-select R, check safety & reverse to sighting point.' },
        { tag: 'TOO LEFT', title: 'Reversed Too Close to Left Kerb in Bay (p.150)', desc: 'Select D, signal right, check safety ahead, creep forward on near full lock right then back to the left so the car shifts right and ends straight, then reverse straight cleanly into recess!' }
      ],
      tpPenalties: [
        { item: '#1c', text: 'Strike kerb', pen: '10 DP' },
        { item: '#2c', text: 'Mount kerb', pen: 'IF' },
        { item: '#4c', text: 'Require additional reverse movement (1st = FREE, 2nd–3rd = 2 DP, 4th = IF)', pen: '0 / 2 DP / IF' },
        { item: '#5c', text: 'Fail to confirm safety (all-round checks!)', pen: '4 DP' }
      ],
      duration: 31.18,
      kinematics: {
        start: {"x": 80.5, "z": 107.85, "yaw": 90, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 13.65, "v0": 3, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 1.5, "gear": "R", "brake": 1},
          {"op": "straight", "dist": 0.15, "v0": 0, "v1": 0.4, "gear": "R"},
          {"op": "turn", "dir": "R", "arcDeg": 90, "steerMag": 720, "v0": 0.4, "v1": 1.1, "gear": "R", "rampIn": 0.08, "rampOut": 0.08},
          {"op": "straight", "dist": 2.1, "v0": 1.1, "v1": 0, "gear": "R", "brake": 1},
          {"op": "hold", "dur": 1.5, "gear": "D", "brake": 1},
          {"op": "straight", "dist": 2.4, "v0": 0, "v1": 1.3, "gear": "D"},
          {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 720, "v0": 1.3, "v1": 1.6, "gear": "D", "rampIn": 0.06, "rampOut": 0.06},
          {"op": "straight", "dist": 7, "v0": 1.6, "v1": 2.8, "gear": "D"},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "title": "ENTER BAY · POSITION SLIGHTLY RIGHT (p.147)", "desc": "Enter Station 23/24 straight heading east (4.0 m lane); position slightly right & slow for front kerb!"},
        {"seg": 1, "frac": 0, "hb": 0, "sig": -1, "focus": "right", "title": "FRONT KERB UNDER RIGHT MIRROR → STOP & ENGAGE R", "desc": "Stop cleanly before front kerb/blind wall (X=96.4); signal RIGHT (↓), footbrake firm, shift to R!"},
        {"seg": 1, "frac": 0.55, "hb": 0, "sig": -1, "focus": "bs_left", "title": "ALL-ROUND SAFETY CHECK (L/R BLIND SPOTS & REAR)", "desc": "Check left blind spot (nose swings left!), right blind spot & rear windscreen before moving!"},
        {"seg": 3, "frac": 0.05, "hb": 0, "sig": -1, "focus": "right", "title": "KERB AT MID REAR-RIGHT WINDOW → FULL LOCK RIGHT!", "desc": "Full lock RIGHT (≈1¼ turns) swings tail cleanly into the 3.4 × 5.2 m South T-recess; confirm rear-right clears corner!"},
        {"seg": 4, "frac": 0, "hb": 0, "sig": 0, "focus": "rear", "title": "STRAIGHTEN & REVERSE FULLY INTO RECESS (p.148)", "desc": "Straighten when parallel; look through rear windscreen; stop when side mirror covers front kerb!"},
        {"seg": 5, "frac": 0, "hb": 0, "sig": 1, "focus": "bs_right", "title": "SELECT D · SIGNAL LEFT · CHECK R & L BLIND SPOTS", "desc": "Check for incoming vehicles from main road, signal LEFT (↑), check both blind spots!"},
        {"seg": 7, "frac": 0.05, "hb": 0, "sig": 1, "focus": "left", "title": "DOOR LEVER AT HORIZONTAL KERB → FULL LOCK LEFT OUT", "desc": "Creep out till door lever aligns with horizontal kerb → full lock LEFT (≈1¼ turns) out!"},
        {"seg": 8, "frac": 0.25, "hb": 0, "sig": 0, "focus": "center", "title": "STRAIGHTEN & EXIT OPPOSITE DIRECTION", "desc": "Unwind when parallel with kerbs, cancel signal & check Center Mirror!"},
      ],
      frames: [
        [0, 80.5, 0, 107.85, 90, 0, 0, 0, 0, "D", 0, "center", "ENTER BAY · POSITION SLIGHTLY RIGHT (p.147)", "Enter Station 23/24 straight heading east (4.0 m lane); position slightly right & slow for front kerb!"],
        [9.09, 94.15, 0, 107.85, 90, 0, 0, 0, -1, "D", 1, "right", "FRONT KERB UNDER RIGHT MIRROR → STOP & ENGAGE R", "Stop cleanly before front kerb/blind wall (X=96.4); signal RIGHT (↓), footbrake firm, shift to R!"],
        [9.91, 94.15, 0, 107.85, 90, 0, 0, 0, -1, "R", 1, "bs_left", "ALL-ROUND SAFETY CHECK (L/R BLIND SPOTS & REAR)", "Check left blind spot (nose swings left!), right blind spot & rear windscreen before moving!"],
        [10.93, 93.82, 0, 107.82, 91.2, 0, 480, 0, -1, "R", 0, "right", "KERB AT MID REAR-RIGHT WINDOW → FULL LOCK RIGHT!", "Full lock RIGHT (≈1¼ turns) swings tail cleanly into the 3.4 × 5.2 m South T-recess; confirm rear-right clears corner!"],
        [15.73, 89.29, 0, 109.99, 180, 0, 0, 0, 0, "R", 0, "rear", "STRAIGHTEN & REVERSE FULLY INTO RECESS (p.148)", "Straighten when parallel; look through rear windscreen; stop when side mirror covers front kerb!"],
        [19.53, 89.29, 0, 112.09, 180, 0, 0, 0, 1, "R", 1, "bs_right", "SELECT D · SIGNAL LEFT · CHECK R & L BLIND SPOTS", "Check for incoming vehicles from main road, signal LEFT (↑), check both blind spots!"],
        [24.44, 89.26, 0, 109.75, 181.4, 0, -589, 0, 1, "D", 0, "left", "DOOR LEVER AT HORIZONTAL KERB → FULL LOCK LEFT OUT", "Creep out till door lever aligns with horizontal kerb → full lock LEFT (≈1¼ turns) out!"],
        [28.8, 83.22, 0, 107.91, 270, -0.1, 0, 0, 0, "D", 0, "center", "STRAIGHTEN & EXIT OPPOSITE DIRECTION", "Unwind when parallel with kerbs, cancel signal & check Center Mirror!"],
      ],
      npcs: []
    },
    {
      id: '3.05',
      code: '3.05',
      title: 'Parallel Parking (In & Out ≤ 5 Min)',
      subtitle: 'All 3 official turning points, wheel-stopper sighting, Early/Late 2nd-turn compensation & 4-step exit.',
      handbookRef: 'Handbook p. 152–160',
      stationLabel: 'Parallel Parking Stations 16–19 & 41–44 (East Block)',
      timeLimit: '5 MINUTES MAX (In + Out) — Exceeding 5 min = IMMEDIATE FAILURE (#9)!',
      coord: { x: 118.0, z: 135.6 },
      camOffset: { x: -9, y: 11, z: -11 },
      lookAt: { x: 117.6, z: 136 },
      diagram: 'parallel-3-points',
      objectives: [
        'Parallel park into the 5.5 × 2.5 m lot and move out within 5 minutes without kerb contact',
        'Execute all 3 turning-point sightings cleanly without dry steering',
        'Compensate for early or late 2nd-turn straightening by delaying or advancing the 3rd turn'
      ],
      keyPoints: [
        'Start position (p.152): Parallel, 0.5–0.8 m away from left kerb, slightly ahead of the lot. Signal LEFT, check Right Blind Spot, rear windscreen, engage R (left mirror may be angled slightly down BEFORE starting!).',
        '1st Turning Point (p.153): Base of rear-left wheel ~1 m from front kerb edge (Left Mirror) → confirm right clear → FULL LOCK LEFT (≈1¼ turns).',
        '2nd Turning Point (p.154): Car at ~45° — when BLACK SEGMENT of wheel stopper appears in-line with right side of car body (Right Mirror) → STRAIGHTEN wheels & check rear!',
        '3rd Turning Point (p.155): Reverse straight until outer edge of parking lot reaches MIDDLE OF REAR-RIGHT DOOR → FULL LOCK RIGHT (≈1¼ turns)! (Window down or door slightly open allowed ONLY when stationary in P with handbrake UP — #11 Fail to close door while moving = 4 DP!)',
        'Straighten & stop when the rear-right wheel is ~0.5 m before the wheel stopper at the rear of the lot (p.156), checking the Left Mirror at intervals. Then engage D, move forward and steer until parallel and in the middle of the lot (stop before the front kerb — it appears under the side mirror), Handbrake UP + P (p.157)!',
        'NO DRY STEERING (#8 Turn steering while stationary = 2 DP) — always keep tyres rolling slightly when turning the wheel!'
      ],
      sightings: [
        { tag: '1ST PT', title: 'Rear-Left Wheel ~1 m from Front Kerb (p.153)', desc: 'Left side mirror: base of rear-left wheel ~1 m before front kerb corner → check right → FULL LOCK LEFT.' },
        { tag: '2ND PT', title: 'Black Stopper Segment in Right Mirror (~45°, p.154)', desc: 'Right side mirror: black segment of yellow-black wheel stopper aligns with right body side → STRAIGHTEN!' },
        { tag: '3RD PT', title: 'Lot Outer Edge at Mid Rear-Right Door (p.155)', desc: 'Reverse straight until lot outer line reaches midpoint of rear-right door → FULL LOCK RIGHT!' },
        { tag: 'EXIT A–D', title: '4-Step Exit Sightings (p.158–159)', desc: 'A: D, release handbrake, straight forward till front kerb under mirror → B: Reverse full lock LEFT, return the wheel & stop ~0.5 m before stopper → C: Signal R, mirrors, R blind spot, forward full lock RIGHT → D: Windscreen bottom-left meets kerb = straighten; Left mirror meets kerb = steer left into lane, without crossing the centre line!' }
      ],
      corrective: [
        { tag: '2ND EARLY', title: 'Straightened Too Early (Car Protrudes, p.160)', desc: 'DELAY the 3rd turn — let the rear-right wheel move PAST the usual 3rd-turn point before applying full lock right!' },
        { tag: '2ND LATE', title: 'Straightened Too Late (Rear-Left Heading for Kerb, p.160)', desc: 'ADVANCE the 3rd turn — turn full lock right BEFORE the rear-right wheel reaches the usual 3rd-turn point!' },
        { tag: '1ST EARLY', title: 'Too Close to Kerb After 1st Turn (p.153)', desc: 'STOP before front-left/rear-left hits kerb! Pull forward out of lot and reposition 0.5–0.8 m from kerb.' }
      ],
      tpPenalties: [
        { item: '#6a', text: 'Strike kerb', pen: '10 DP' },
        { item: '#7a', text: 'Mount kerb', pen: 'IF' },
        { item: '#9a', text: 'Exceed 5 minutes (including moving out!)', pen: 'IF' },
        { item: '#8a', text: 'Turn steering while stationary (dry steering)', pen: '2 DP' },
        { item: '#10a/#11a', text: 'Fail to confirm safety / Fail to close door while moving', pen: '4 DP each' }
      ],
      duration: 22.49,
      kinematics: {
        start: {"x": 110.96, "z": 133.93, "yaw": -90, "gear": "R"},
        maneuvers: [
          {"op": "hold", "dur": 1.2, "gear": "R", "brake": 1},
          {"op": "straight", "dist": 2.0, "v0": 0, "v1": 1.0, "gear": "R"},
          {"op": "turn", "dir": "L", "arcDeg": 45, "steerMag": 720, "v0": 1.0, "v1": 1.0, "gear": "R", "rampIn": 0.08, "rampOut": 0.08},
          {"op": "straight", "dist": 1.3, "v0": 1.0, "v1": 1.0, "gear": "R"},
          {"op": "turn", "dir": "R", "arcDeg": 41, "steerMag": 720, "v0": 1.0, "v1": 0, "gear": "R", "rampIn": 0.08, "rampOut": 0.08, "brake": 1},
          {"op": "turn", "dir": "L", "arcDeg": 4, "steerMag": 420, "v0": 0, "v1": 0, "vPeak": 0.8, "gear": "D", "brake": 1, "rampIn": 0.25, "rampOut": 0.25},
          {"op": "hold", "dur": 1.6, "gear": "P", "hb": 1, "brake": 1},
          {"op": "straight", "dist": 0.55, "v0": 0, "v1": 0, "vPeak": 0.7, "gear": "D", "hb": 0, "brake": 1},
          {"op": "hold", "dur": 0.6, "gear": "R", "brake": 1},
          {"op": "turn", "dir": "L", "arcDeg": 17, "steerMag": 720, "v0": 0, "v1": 0, "vPeak": 0.9, "gear": "R", "rampIn": 0.1, "rampOut": 0.1},
          {"op": "hold", "dur": 1.0, "gear": "D", "brake": 1},
          {"op": "turn", "dir": "R", "arcDeg": 30, "steerMag": 720, "v0": 0, "v1": 1.3, "gear": "D", "rampIn": 0.1, "rampOut": 0.08},
          {"op": "straight", "dist": 0.6, "v0": 1.3, "v1": 1.5, "gear": "D"},
          {"op": "turn", "dir": "L", "arcDeg": 47, "steerMag": 500, "v0": 1.5, "v1": 2.0, "gear": "D", "rampIn": 0.1, "rampOut": 0.1},
          {"op": "straight", "dist": 3.0, "v0": 2.0, "v1": 2.8, "gear": "D"},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 1, "focus": "bs_right", "title": "START 0.5–0.8 m FROM LEFT KERB · SIGNAL L · R BLIND SPOT · R", "desc": "Parallel to the kerb about 0.7 m off it, slightly ahead of the Station 16 lot (5.5 × 2.5 m). Signal LEFT (↑), check Right Blind Spot, look through the rear windscreen & engage R, then reverse slowly towards the front kerb (p.152)."},
        {"seg": 1, "frac": 0.8, "hb": 0, "sig": 1, "focus": "left", "title": "1ST TURNING POINT · FULL LOCK LEFT (p.153)", "desc": "Left Mirror: base of the rear-left wheel about 1 m before the front kerb edge → confirm the right side is clear → turn the wheel FULLY LEFT while the car is creeping."},
        {"seg": 2, "frac": 0.8, "hb": 0, "sig": 1, "focus": "right", "title": "2ND TURNING POINT · ABOUT 45° · STRAIGHTEN (p.154)", "desc": "Right Mirror: the BLACK segment of the wheel stopper comes in line with the right side of the car body → straighten the wheel & check the rear."},
        {"seg": 3, "frac": 0.15, "hb": 0, "sig": 0, "focus": "rear", "title": "REVERSE STRAIGHT TO 3RD TURNING POINT (p.155)", "desc": "Look out of the rear windscreen and reverse slowly until the outer edge of the lot reaches the middle of the rear-right door."},
        {"seg": 3, "frac": 0.92, "hb": 0, "sig": 0, "focus": "left", "title": "3RD TURNING POINT · FULL LOCK RIGHT (p.155–156)", "desc": "Turn the wheel FULLY RIGHT and keep reversing. Check the Left Mirror at short intervals so the rear-left wheel stays off the kerb. Straighten & stop when the rear-right wheel is about 0.5 m before the wheel stopper."},
        {"seg": 5, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "title": "ENGAGE D · ADJUST PARALLEL & INTO THE MIDDLE (p.157)", "desc": "Move forward slowly and steer until the car is parallel with the lot, in the middle of the 5.5 × 2.5 m lot. Stop before the front kerb (front kerb appears under the side mirror)."},
        {"seg": 6, "frac": 0, "hb": 1, "sig": 0, "focus": "center", "title": "PARKED PARALLEL · HANDBRAKE UP · SHIFT TO P (p.157)", "desc": "Straight & in the middle of the lot: apply the handbrake & shift to P."},
        {"seg": 7, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "title": "MOVE OUT A: D · RELEASE HANDBRAKE · STRAIGHT FORWARD (p.158)", "desc": "Select D, release the handbrake and move straight forward. Stop before the front kerb — when the front kerb appears under the side mirror."},
        {"seg": 8, "frac": 0, "hb": 0, "sig": 0, "focus": "rear", "title": "MOVE OUT B: REVERSE · FULL LOCK LEFT (p.158)", "desc": "Select R and look through the rear windscreen. Move back with the wheel FULLY LEFT so the nose swings out; glance at the Left Mirror for the rear-left wheel. Return the wheel & stop when the rear-right wheel is about 0.5 m before the wheel stopper."},
        {"seg": 10, "frac": 0, "hb": 0, "sig": -1, "focus": "bs_right", "title": "MOVE OUT C: SIGNAL RIGHT · MIRRORS · R BLIND SPOT (p.159)", "desc": "Signal RIGHT (↓), check mirrors & Right Blind Spot, engage D, then move forward slowly with the wheel FULLY RIGHT. Make sure the front-left wheel passes the kerb safely."},
        {"seg": 12, "frac": 0, "hb": 0, "sig": -1, "focus": "left", "title": "MOVE OUT D: STRAIGHTEN, THEN STEER LEFT INTO LANE (p.159)", "desc": "Bottom-left corner of the windscreen meets the kerb → straighten the wheel. Left side mirror meets the kerb → steer left towards the middle of the lane. Do not cross the centre line!"},
        {"seg": 14, "frac": 0.25, "hb": 0, "sig": 0, "focus": "center", "title": "STRAIGHT IN LANE · CANCEL SIGNAL", "desc": "Clean parallel parking in & out, well under 5 minutes."},
      ],
      frames: [
        [0, 112.2, 0, 133.4, -90, 0, 0, 0, 1, "R", 0, "bs_right", "START 0.65 m FROM LOT · SIGNAL L · R BLIND SPOT · R", "Parallel 0.5–0.8 m off kerb at Station 16 (6.0 × 2.5 m lot). Signal LEFT (↑), check Right Blind Spot & engage R (p.152)."],
        [1.26, 112.2, 0, 133.4, -90, 0, 0, 0, 1, "R", 0, "left", "1ST TURNING POINT (LEFT MIRROR ~1 m, p.153)", "Rear-left wheel ~1 m from front kerb corner → confirm right clear → FULL LOCK LEFT (≈1¼ turns)!"],
        [2.06, 112.81, 0, 133.33, -93.1, 0, -720, 0, 1, "R", 0, "right", "2ND TURNING POINT (BLACK STOPPER IN R MIRROR, p.154)", "At ~45°, black segment of wheel stopper aligns with right body → STRAIGHTEN wheels!"],
        [4.13, 115.2, 0, 133.39, -132, 0, -3, 0, 0, "R", 0, "rear", "REVERSE STRAIGHT TO 3RD TURNING POINT (p.155)", "Look cleanly out rear windscreen; wait until outer lot edge reaches middle of rear-right door!"],
        [6.36, 116.98, 0, 135.08, -129, 0, 720, 0, 0, "R", 1, "left", "3RD TURNING POINT · FULL LOCK RIGHT (≈1¼ turns, p.156)", "Watch Left Mirror at intervals so rear-left clears kerb! Stop ~0.5 m before wheel stopper."],
        [10.89, 118.77, 0, 136.64, -90, -0.6, 0, 0, 0, "D", 1, "center", "ENGAGE D · ADJUST FORWARD & CENTRED (p.157)", "Creep forward until front kerb appears under side mirror — centred cleanly inside the 6.0 × 2.5 m lot!"],
        [11.89, 118.15, 0, 136.64, -90, 0, 0, 1, 0, "D", 1, "center", "PARKED PARALLEL · HANDBRAKE UP · SHIFT TO P (p.157)", "Straight & centred inside lot; apply handbrake & shift to P!"],
        [13.54, 118.15, 0, 136.64, -90, 0.7, -6, 0, 0, "R", 0, "rear", "MOVE OUT A–B: REVERSE FULL LOCK LEFT (p.158)", "Release handbrake, engage R, reverse full lock LEFT until ~0.5 m before wheel stopper to create front swing room."],
        [14.5, 118.79, 0, 136.47, -100, 0, 0, 0, -1, "R", 1, "bs_right", "MOVE OUT C: SIGNAL RIGHT · R BLIND SPOT · SHIFT D", "Signal RIGHT (↓), check mirrors + Right Blind Spot (~1s), engage D, FULL LOCK RIGHT out!"],
        [18.41, 117.25, 0, 134.84, -132, 0, 0, 0, -1, "D", 0, "left", "MOVE OUT D: WINDSCREEN CORNER → STRAIGHTEN (p.159)", "Windscreen bottom-left meets kerb → straighten wheels straight; when Left Mirror meets kerb → steer left into lane!"],
        [21.55, 112.5, 0, 133.55, -90, -0.2, 0, 0, 0, "D", 0, "center", "STRAIGHTEN INTO LANE · CANCEL SIGNAL", "Clean parallel parking in & out well under 5 minutes!"],
      ],
      npcs: []
    },
    {
      id: '3.06',
      code: '3.06',
      title: 'Circuit Slope (Gradient Stop & Move-Off)',
      subtitle: 'Move off in < 5 seconds with < 0.1 m rollback using exact handbrake-throttle coordination.',
      handbookRef: 'Handbook p. 161–162',
      stationLabel: 'Slope Lanes 8 & 51 (South-West Block, 1.50 m Peak Elevation)',
      timeLimit: 'Move off < 5 seconds · Rollback < 0.1 m (≥ 1 m rollback = IF!)',
      coord: { x: 47, z: 158.3 },
      camOffset: { x: -12, y: 9, z: 15 },
      lookAt: { x: 47, z: 158.3 },
      diagram: 'slope-handbrake',
      objectives: [
        'Climb smoothly without stalling, one vehicle at a time (never queue blocking junction)',
        'Stop cleanly before the slope marker & apply handbrake firmly',
        'Move off in < 5 seconds without rolling back > 0.1 m after full mirror + signal + right blind spot checks'
      ],
      keyPoints: [
        'One car at a time (p.161): If occupied, queue BEFORE entering the slope lane — never obstruct the road behind.',
        'Climb with steady progressive throttle; brake lightly & early before the stop marker (gravity helps slow you!), then pull HANDBRAKE UP FIRMLY (press button + pull up).',
        'Move-off sequence (p.161 Step 3): Check Center & Right Mirrors → Signal RIGHT (↓) → Check RIGHT BLIND SPOT (~1s) → gently press accelerator so the car strains forward against the handbrake → release handbrake cleanly (lift slightly + press button + push fully down)!',
        'Over the crest (Step 4–6): Release accelerator, cancel signal, check Center Mirror, apply gentle progressive footbrake downhill (never coast in N!), and come to a full stop behind the bottom stop line!'
      ],
      sightings: [
        { tag: 'STOP MARK', title: 'Stop Before Yellow Slope Marker', desc: 'Align stop marker beside door/mirror line; apply handbrake firmly so the car cannot roll even a centimetre.' },
        { tag: 'MOVE OFF', title: 'Hand-and-Foot Chord (< 5 s, < 0.1 m)', desc: 'Build gentle throttle (~1,500 rpm) BEFORE dropping the handbrake — drop handbrake smoothly while holding throttle steady!' }
      ],
      corrective: [
        { tag: 'ROLLBACK', title: 'If You Feel Slight Rollback', desc: 'Immediately press footbrake, re-apply handbrake, add slightly more throttle before releasing. Rollback < 1 m = 2 DP; ≥ 1 m = IMMEDIATE FAILURE (#12b)! Unable to move off after 5 attempts = IF (#13)!' }
      ],
      tpPenalties: [
        { item: '#12a', text: 'Roll backwards (< 1 metre)', pen: '2 DP' },
        { item: '#12b', text: 'Roll backwards (1 metre or more)', pen: 'IF' },
        { item: '#13', text: 'Unable to move off after 5 attempts', pen: 'IF' },
        { item: '#52', text: 'Fail to stop at bottom Stop-line', pen: 'IF' }
      ],
      duration: 26.45,
      kinematics: {
        start: {"x": 29, "z": 158.3, "yaw": 90, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 9.2, "v0": 3.6, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 3.6, "hb": 1, "brake": 0},
          {"op": "straight", "dist": 10.8, "v0": 0, "v1": 3.2, "hb": 0},
          {"op": "straight", "dist": 15.7, "v0": 3.2, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 1.2, "brake": 1},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "title": "APPROACH SLOPE 8 · ACCELERATE SMOOTHLY", "desc": "Straight wheels inside 3.8 m kerbed Slope Lane 8, progressive throttle to climb the gradient without hesitation."},
        {"seg": 0, "frac": 0.58, "hb": 0, "sig": 0, "focus": "center", "title": "EASE OFF GAS · BRAKE LIGHTLY BEFORE MARKER", "desc": "Gravity slows you naturally — gentle progressive brake toward yellow slope marker (X=40.5)."},
        {"seg": 1, "frac": 0, "hb": 1, "sig": 0, "focus": "center", "title": "STOP ON SLOPE · APPLY HANDBRAKE FIRMLY (p.161)", "desc": "Full stop before marker; press button & pull handbrake firmly UP!"},
        {"seg": 1, "frac": 0.35, "hb": 1, "sig": -1, "focus": "right", "title": "CHECK MIRRORS · SIGNAL RIGHT (↓)", "desc": "Check Center & Right Side Mirrors; flick signal stalk DOWN (Right)."},
        {"seg": 1, "frac": 0.7, "hb": 1, "sig": -1, "focus": "bs_right", "title": "RIGHT BLIND SPOT (~1s) · BUILD GENTLE THROTTLE", "desc": "Check Right Blind Spot (~1s). Squeeze gentle gas so car pulls against handbrake!"},
        {"seg": 2, "frac": 0, "hb": 0, "sig": -1, "focus": "none", "title": "RELEASE HANDBRAKE SMOOTHLY (< 0.1 m ROLLBACK!)", "desc": "Drop handbrake fully while maintaining throttle — climb cleanly over the crest (< 5 s)!"},
        {"seg": 3, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "title": "CREST FLAT TOP · OFF GAS · CANCEL SIGNAL", "desc": "Release accelerator, cancel right signal, glance Center Mirror before descending."},
        {"seg": 3, "frac": 0.55, "hb": 0, "sig": 0, "focus": "none", "title": "CONTROL DESCENT WITH FOOTBRAKE · STOP AT LINE!", "desc": "Progressive footbrake downhill; full stop ~0.5 m behind Stop-line at Station 51 (IF #52!)."},
      ],
      frames: [
        [0, 29, 0, 158.3, 90, 0, 0, 0, 0, "D", 0, "center", "APPROACH SLOPE 8 · ACCELERATE SMOOTHLY", "Straight wheels inside 3.8 m kerbed Slope Lane 8, progressive throttle to climb the gradient without hesitation."],
        [2.96, 37.12, 0.76, 158.3, 90, -6.8, 0, 0, 0, "D", 1, "center", "EASE OFF GAS · BRAKE LIGHTLY BEFORE MARKER", "Gravity slows you naturally — gentle progressive brake toward yellow slope marker (X=40.5)."],
        [5.11, 38.2, 0.9, 158.3, 90, -7.1, 0, 1, 0, "D", 1, "center", "STOP ON SLOPE · APPLY HANDBRAKE FIRMLY (p.161)", "Full stop before marker; press button & pull handbrake firmly UP!"],
        [6.37, 38.2, 0.9, 158.3, 90, -7.1, 0, 1, -1, "D", 0, "right", "CHECK MIRRORS · SIGNAL RIGHT (↓)", "Check Center & Right Side Mirrors; flick signal stalk DOWN (Right)."],
        [7.63, 38.2, 0.9, 158.3, 90, -7.1, 0, 1, -1, "D", 0, "bs_right", "RIGHT BLIND SPOT (~1s) · BUILD GENTLE THROTTLE", "Check Right Blind Spot (~1s). Squeeze gentle gas so car pulls against handbrake!"],
        [8.71, 38.2, 0.9, 158.3, 90, -7.1, 0, 0, -1, "D", 0, "none", "RELEASE HANDBRAKE SMOOTHLY (< 0.1 m ROLLBACK!)", "Drop handbrake fully while maintaining throttle — climb cleanly over the crest (< 5 s)!"],
        [15.45, 49, 1.5, 158.3, 90, 0, 0, 0, 0, "D", 0, "center", "CREST FLAT TOP · OFF GAS · CANCEL SIGNAL", "Release accelerator, cancel right signal, glance Center Mirror before descending."],
        [20.84, 62.47, 0.11, 158.3, 90, 5.4, 0, 0, 0, "D", 1, "none", "CONTROL DESCENT WITH FOOTBRAKE · STOP AT LINE!", "Progressive footbrake downhill; full stop ~0.5 m behind Stop-line at Station 51 (IF #52!)."],
      ],
      npcs: []
    },
    {
      id: '3.07',
      code: '3.07',
      title: 'Vertical Parking (In & Out ≤ 3 Min)',
      subtitle: 'Honda Jazz half-door-bar 2.5 m sighting, Corrective Actions A & B, and ¾-door delayed exit.',
      handbookRef: 'Handbook p. 163–166',
      stationLabel: 'Vertical Parking Stations 30–37 (Center-West Block)',
      timeLimit: '3 MINUTES MAX (In + Out) — Exceeding 3 min = IMMEDIATE FAILURE (#9)!',
      coord: { x: 62.5, z: 118.5 },
      camOffset: { x: -10, y: 12, z: -11 },
      lookAt: { x: 62.5, z: 119.5 },
      diagram: 'vertical-sightings',
      objectives: [
        'Reverse cleanly into the vertical lot with even clearance on both sides and move out within 3 minutes',
        'Use the exact Honda Jazz sighting point (right kerb meets half of vertical bar on rear-left door)',
        'Diagnose early vs late turn immediately and apply Corrective Action A or B before touching kerb'
      ],
      keyPoints: [
        'Position on the RIGHT side of the lane (~half a car length past the lot). Signal LEFT (↑), check mirrors & Right Blind Spot, engage R (mirrors may be adjusted slightly down BEFORE starting!).',
        'Honda Jazz Exact Sighting Point (p.164): Reverse slowly (~2.5 m from kerb edge) until the kerb on the RIGHT of the parking lot meets HALF OF THE VERTICAL BAR ON THE REAR-LEFT DOOR → check Right Blind Spot (stop if any car passes!) → FULL LOCK LEFT (≈1¼ turns)!',
        'Monitor BOTH side mirrors as the car swings in. Straighten wheels when almost parallel using the kerbs ahead as guides; stop when SIDE MIRROR COVERS THE KERB LINE, apply Handbrake + P (doors must be able to open wide on both sides!).',
        'Moving Out — Delayed Turn (p.165): Signal LEFT, shift to D, check left & right traffic; creep straight forward until the horizontal kerb on your left passes APPROX. ¾ OF THE FRONT-LEFT DOOR → FULL LOCK LEFT out (guards rear-left wheel, watch wide nose swing!).',
        'Queueing (instructor note): on the lane beside 5/52 leading to lot 37 there is room for only two waiting cars. If you are first in the queue, move forward a little so a second car can wait behind you without its tail blocking the West Ring road.'
      ],
      sightings: [
        { tag: 'REV TURN', title: 'Honda Jazz Rear-Left Door Vertical Bar (p.164)', desc: 'Right kerb of the vertical lot aligns with HALF of the vertical window bar on the rear-left passenger door (~2.5 m) → check Right Blind Spot → FULL LOCK LEFT!' },
        { tag: 'STOP IN', title: 'Side Mirror Covers Kerb (p.165)', desc: 'Straighten wheels when equal clearance appears in both mirrors; stop when side mirror covers the front kerb line. Handbrake + P.' },
        { tag: 'EXIT', title: 'Delayed Turn — ¾ of Front-Left Door (p.165)', desc: 'Creep straight out until left horizontal kerb passes ~¾ of front-left door → FULL LOCK LEFT. Guards rear-left wheel; watch wide front-right swing!' }
      ],
      corrective: [
        { tag: 'ACTION A', title: 'Turned Too Early — Rear-Left Closing on Left Kerb (p.166)', desc: 'Caught early: straighten wheels & continue reversing about as far as you turned early (~1 m) to gain clearance, then check Right Blind Spot & apply FULL LOCK LEFT again. (If it swings too wide toward right kerb → switch to Action B!)' },
        { tag: 'ACTION B', title: 'Turned Too Late — Rear-Right Closing on Right Kerb (p.166)', desc: '1. STOP. Shift to D, straighten steering while moving forward, then ~1 m more (~2 m in all). 2. Check rear & engage R. 3. Check Right Blind Spot & reverse with FULL LOCK LEFT! Repeat if needed.' }
      ],
      tpPenalties: [
        { item: '#6b', text: 'Strike kerb', pen: '10 DP' },
        { item: '#7b', text: 'Mount kerb', pen: 'IF' },
        { item: '#9b', text: 'Exceed 3 minutes (including moving out!)', pen: 'IF' },
        { item: '#8b', text: 'Turn steering while stationary (dry steering)', pen: '2 DP' },
        { item: '#10b', text: 'Fail to confirm safety (Right Blind Spot!)', pen: '4 DP' }
      ],
      duration: 25.71,
      kinematics: {
        start: {"x": 56.0, "z": 115.05, "yaw": -90, "gear": "R"},
        maneuvers: [
          {"op": "hold", "dur": 1.3, "gear": "R", "brake": 1},
          {"op": "straight", "dist": 1.6, "v0": 0, "v1": 1.2, "gear": "R"},
          {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 720, "v0": 1.2, "v1": 1.2, "gear": "R", "rampIn": 0.1, "rampOut": 0.1},
          {"op": "straight", "dist": 2.9, "v0": 1.2, "v1": 0, "gear": "R", "brake": 1},
          {"op": "hold", "dur": 1.6, "gear": "P", "hb": 1, "brake": 1},
          {"op": "straight", "dist": 2.9, "v0": 0, "v1": 1.3, "gear": "D", "hb": 0},
          {"op": "turn", "dir": "L", "arcDeg": 90, "steerMag": 720, "v0": 1.3, "v1": 1.6, "gear": "D", "rampIn": 0.1, "rampOut": 0.1},
          {"op": "straight", "dist": 4.5, "v0": 1.6, "v1": 2.4, "gear": "D"},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 1, "focus": "center", "title": "KEEP RIGHT OF WESTBOUND LANE · SIGNAL L · R (p.163)", "desc": "Station 31 corridor: right side of Westbound lane (Z=115.05, south of dashed centre line), half a car past 2.6 × 5.0 m bay. Signal LEFT (↑), check mirrors & engage R!"},
        {"seg": 1, "frac": 0.15, "hb": 0, "sig": 1, "focus": "bs_right", "title": "HONDA JAZZ SIGHTING (~2.5 m) · RIGHT BLIND SPOT!", "desc": "Lot right kerb meets HALF of vertical bar on rear-left door (p.164)! Check Right Blind Spot (~1s)!"},
        {"seg": 2, "frac": 0.05, "hb": 0, "sig": 1, "focus": "left", "title": "FULL LOCK LEFT (≈1¼ turns) · CHECK LEFT MIRROR", "desc": "Full lock LEFT; confirm rear-left wheel clears corner in Left Mirror — if too close, apply Action A!"},
        {"seg": 3, "frac": 0, "hb": 0, "sig": 0, "focus": "right", "title": "BOTH MIRRORS EQUAL → STRAIGHTEN WHEELS", "desc": "Confirm equal left & right kerb gaps in both mirrors; straighten wheels cleanly!"},
        {"seg": 4, "frac": 0, "hb": 1, "sig": 0, "focus": "rear", "title": "SIDE MIRROR COVERS KERB → STOP · HB UP · P (p.165)", "desc": "Stop squarely inside 2.6 × 5.0 m bay (X=62.50); apply handbrake & shift to P. Doors clear both kerbs!"},
        {"seg": 5, "frac": 0.05, "hb": 0, "sig": 1, "focus": "bs_right", "title": "MOVE OUT: SIGNAL L · D · DELAY TURN TO ¾ DOOR!", "desc": "Check L/R traffic, creep straight out until left horizontal kerb passes ~¾ of front-left door!"},
        {"seg": 6, "frac": 0.05, "hb": 0, "sig": 1, "focus": "left", "title": "FULL LOCK LEFT OUT · WATCH WIDE NOSE SWING", "desc": "Full lock LEFT; confirm rear-left clears kerb & front-right clears opposite kerb!"},
        {"seg": 7, "frac": 0.25, "hb": 0, "sig": 0, "focus": "center", "title": "STRAIGHTEN & EXIT WELL UNDER 3 MINUTES", "desc": "Cancel signal & check Center Mirror!"},
      ],
      frames: [
        [0, 56, 0, 115.05, -90, 0, 0, 0, 1, "R", 0, "center", "KEEP RIGHT OF WESTBOUND LANE · SIGNAL L · R (p.163)", "Station 31 corridor: right side of Westbound lane (Z=115.05, south of dashed centre line), half a car past 2.6 × 5.0 m bay. Signal LEFT (↑), check mirrors & engage R!"],
        [1.7, 56.02, 0, 115.05, -90, 0.1, 0, 0, 1, "R", 0, "bs_right", "HONDA JAZZ SIGHTING (~2.5 m) · RIGHT BLIND SPOT!", "Lot right kerb meets HALF of vertical bar on rear-left door (p.164)! Check Right Blind Spot (~1s)!"],
        [4.19, 57.88, 0, 115.03, -90.8, 0, -349, 0, 1, "R", 0, "left", "FULL LOCK LEFT (≈1¼ turns) · CHECK LEFT MIRROR", "Full lock LEFT; confirm rear-left wheel clears corner in Left Mirror — if too close, apply Action A!"],
        [8.69, 62.48, 0, 117.26, -180, 0, 0, 0, 0, "R", 0, "right", "BOTH MIRRORS EQUAL → STRAIGHTEN WHEELS", "Confirm equal left & right kerb gaps in both mirrors; straighten wheels cleanly!"],
        [13.5, 62.48, 0, 120.16, -180, 0, 0, 1, 0, "R", 1, "rear", "SIDE MIRROR COVERS KERB → STOP · HB UP · P (p.165)", "Stop squarely inside 2.6 × 5.0 m bay (X=62.50); apply handbrake & shift to P. Doors clear both kerbs!"],
        [15.32, 62.48, 0, 120.15, -180, 0, 0, 0, 1, "D", 0, "bs_right", "MOVE OUT: SIGNAL L · D · DELAY TURN TO ¾ DOOR!", "Check L/R traffic, creep straight out until left horizontal kerb passes ~¾ of front-left door!"],
        [19.74, 62.46, 0, 117, -179.4, 0, -292, 0, 1, "D", 0, "left", "FULL LOCK LEFT OUT · WATCH WIDE NOSE SWING", "Full lock LEFT; confirm rear-left clears kerb & front-right clears opposite kerb!"],
        [24.02, 56.68, 0, 115.05, -90, -0.1, 0, 0, 0, "D", 0, "center", "STRAIGHTEN & EXIT WELL UNDER 3 MINUTES", "Cancel signal & check Center Mirror!"],
      ],
      npcs: []
    },
    {
      id: '3.08',
      code: '3.08',
      title: 'Brake on Ramp (Forward & Reverse)',
      subtitle: 'Decisive climb throttle, instant brake before pole, soft-landing descent & Reverse Up Ramp.',
      handbookRef: 'Handbook p. 167–171',
      stationLabel: 'Ramp Lanes 6/29 & 7/28 (South-West Block, 0.16 m Steel Ramp + Poles)',
      timeLimit: 'Max 3 failed attempts (4th attempt = IF!) · Strike Pole = IF! · Run-Off Ramp = IF!',
      coord: { x: 47, z: 149.95 },
      camOffset: { x: -9, y: 7, z: 10 },
      lookAt: { x: 47, z: 149.95 },
      diagram: 'ramp-footwork',
      objectives: [
        'Align 90° straight onto the ramp and feel the tyres kiss the ramp edge before climbing',
        'Apply decisive throttle to overcome ramp height, then release & brake IMMEDIATELY before the pole',
        'Perform controlled inch-down soft landing for front & rear wheels, plus Reverse Up Ramp (p.171)'
      ],
      keyPoints: [
        'Align perpendicular (90°) with DEAD STRAIGHT wheels — running off the ramp edge is an IMMEDIATE FAILURE (#15)!',
        'Front Wheels Up (p.167–168): Creep until front door lever meets the ramp → inch forward slowly till front tyres touch the ramp edge (ramp appears under side mirrors). Height stops idle creep → press throttle decisively to climb → the INSTANT front tyres rise onto ramp, release gas & BRAKE FIRMLY before touching the pole (Strike Pole = IF #14)!',
        'Rear Wheels Up (p.169): Creep forward until END OF FRONT DOOR meets ramp (rear tyres touch ramp) → decisive throttle → release & BRAKE FIRMLY once all 4 wheels are on the ramp!',
        'Soft Landing Down (p.170): Creep until FRONT DOOR LEVER meets ramp edge → inch down slowly & brake firmly for soft front landing → then END OF FRONT DOOR meets edge → inch rear wheels down softly!',
        'Reverse Up Ramp (p.171): Reverse slowly until END OF FRONT DOOR meets ramp (rear tyres touch ramp) → decisive throttle → the instant rear tyres climb up, release gas & brake firmly before the rear pole!'
      ],
      sightings: [
        { tag: 'FRONT UP', title: 'Door Lever Meets Ramp → Front Tyres Touch & Climb (p.167–168)', desc: 'When front door lever meets ramp, inch forward slowly till front tyres touch edge (ramp under side mirrors) → firm throttle pulse → instant lift-off & hard brake before front pole!' },
        { tag: 'REAR UP', title: 'End of Front Door Meets Ramp (p.169)', desc: 'B-pillar / end of front door aligns with ramp edge → rear tyres touching ramp → climb & brake all 4 wheels up!' },
        { tag: 'SOFT DOWN', title: 'Door Lever (Front) / Door End (Rear) at Edge (p.170)', desc: 'Inch down with foot hovering on brake; clamp firmly the moment the tyres drop off the lip for a soft landing!' },
        { tag: 'REV RAMP', title: 'Reverse Up — End of Front Door at Ramp (p.171)', desc: 'Look through rear windscreen; rear tyres touch ramp → decisive throttle → instant brake before rear pole!' }
      ],
      corrective: [],
      tpPenalties: [
        { item: '#14', text: 'Strike pole', pen: 'IF' },
        { item: '#15', text: '“Runoff” Ramp', pen: 'IF' },
        { item: '#18', text: 'Unable to drive/reverse up ramp (1st–3rd = 2 DP each, 4th = IF)', pen: '2 DP / IF' },
        { item: '#16/#17', text: 'Incorrect technique (4 DP) / Incorrect positioning (2 DP)', pen: '4 DP / 2 DP' }
      ],
      duration: 20.7,
      kinematics: {
        start: {"x": 38, "z": 149.95, "yaw": 90, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 3.8, "v0": 2.2, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 1, "brake": 1},
          {"op": "straight", "dist": 1.8, "v0": 0, "v1": 0, "vPeak": 1.5},
          {"op": "hold", "dur": 1, "brake": 1},
          {"op": "straight", "dist": 0.74, "v0": 0, "v1": 0, "vPeak": 1.0},
          {"op": "hold", "dur": 0.8, "brake": 1},
          {"op": "straight", "dist": 2.66, "v0": 0, "v1": 0, "vPeak": 1.6},
          {"op": "hold", "dur": 1.2, "brake": 1},
          {"op": "straight", "dist": 3, "v0": 0, "v1": 0, "vPeak": 1.3},
          {"op": "straight", "dist": 4.2, "v0": 0, "v1": 0, "vPeak": 1.8},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "title": "APPROACH RAMP 6 AT 90° · WHEELS DEAD STRAIGHT", "desc": "Align squarely inside 3.5 m kerbed Ramp Lane 6 (Z=149.95); check Center Mirror & crawl!"},
        {"seg": 1, "frac": 0, "hb": 0, "sig": 0, "focus": "right", "title": "RAMP UNDER SIDE MIRROR · FRONT TYRES TOUCH EDGE", "desc": "Front tyres kiss steel ramp lip (X=43.0, p.167). Idle creep stops — prepare decisive right-foot throttle!"},
        {"seg": 2, "frac": 0.15, "hb": 0, "sig": 0, "focus": "none", "title": "ACCELERATE UP → INSTANT RELEASE & BRAKE BEFORE POLE!", "desc": "Front tyres climb onto ramp → release gas immediately & clamp brake firmly before pole (IF #14)!"},
        {"seg": 4, "frac": 0.2, "hb": 0, "sig": 0, "focus": "left", "title": "END OF FRONT DOOR MEETS RAMP (REAR TYRES TOUCH, p.169)", "desc": "Creep forward till B-pillar meets ramp lip; rear tyres touch ramp!"},
        {"seg": 6, "frac": 0.25, "hb": 0, "sig": 0, "focus": "none", "title": "ALL 4 WHEELS ON RAMP · BRAKE FIRMLY!", "desc": "Decisive throttle pulse lifts rear tyres up → release & brake firmly once all 4 wheels are on platform!"},
        {"seg": 8, "frac": 0.15, "hb": 0, "sig": 0, "focus": "center", "title": "DOOR LEVER AT EDGE → INCH DOWN FOR SOFT LANDING (p.170)", "desc": "Inch front wheels down gently & brake firmly; repeat when end of front door reaches edge!"},
        {"seg": 9, "frac": 0.5, "hb": 0, "sig": 0, "focus": "none", "title": "ALL 4 WHEELS DOWN SOFTLY · COMPLETE!", "desc": "Zero pole strike, zero run-off, textbook pedal timing!"},
      ],
      frames: [
        [0, 38, 0, 149.95, 90, 0, 0, 0, 0, "D", 0, "center", "APPROACH RAMP 6 AT 90° · WHEELS DEAD STRAIGHT", "Align squarely inside 3.5 m kerbed Ramp Lane 6 (Z=149.95); check Center Mirror & crawl!"],
        [3.45, 41.8, 0, 149.95, 90, 0, 0, 0, 0, "D", 1, "right", "RAMP UNDER SIDE MIRROR · FRONT TYRES TOUCH EDGE", "Front tyres kiss steel ramp lip (X=43.0, p.167). Idle creep stops — prepare decisive right-foot throttle!"],
        [4.75, 41.89, 0.01, 149.95, 90, -0.9, 0, 0, 0, "D", 0, "none", "ACCELERATE UP → INSTANT RELEASE & BRAKE BEFORE POLE!", "Front tyres climb onto ramp → release gas immediately & clamp brake firmly before pole (IF #14)!"],
        [7.61, 43.66, 0.08, 149.95, 90, -4.7, 0, 0, 0, "D", 0, "left", "END OF FRONT DOOR MEETS RAMP (REAR TYRES TOUCH, p.169)", "Creep forward till B-pillar meets ramp lip; rear tyres touch ramp!"],
        [9.83, 44.7, 0.11, 149.95, 90, -2.9, 0, 0, 0, "D", 0, "none", "ALL 4 WHEELS ON RAMP · BRAKE FIRMLY!", "Decisive throttle pulse lifts rear tyres up → release & brake firmly once all 4 wheels are on platform!"],
        [13.65, 47.14, 0.16, 149.95, 90, -0.3, 0, 0, 0, "D", 0, "center", "DOOR LEVER AT EDGE → INCH DOWN FOR SOFT LANDING (p.170)", "Inch front wheels down gently & brake firmly; repeat when end of front door reaches edge!"],
        [18.79, 52.1, 0.01, 149.95, 90, 0.7, 0, 0, 0, "D", 0, "none", "ALL 4 WHEELS DOWN SOFTLY · COMPLETE!", "Zero pole strike, zero run-off, textbook pedal timing!"],
      ],
      npcs: []
    },
    {
      id: '3.09',
      code: '3.09',
      title: 'Emergency Brake (< 1 Second Reaction)',
      subtitle: 'Hands firm at 9 & 3, NO mirror/signal during the stop, stop within distance, then safe brisk move-off.',
      handbookRef: 'Handbook p. 172',
      stationLabel: 'West Outer Straightaway (Clear Long Straight)',
      timeLimit: 'React < 1.0 second · Stop within stipulated distance (Fail = IF #20!)',
      coord: { x: 13.75, z: 120 },
      camOffset: { x: -12, y: 8, z: -12 },
      lookAt: { x: 13.75, z: 118 },
      diagram: 'stopping-distance',
      objectives: [
        'React in less than 1 second upon hazard / instructor knock signal',
        'Hold steering wheel firmly straight with both hands and depress brake firmly to stop within stipulated distance',
        'Perform full post-stop safety checks (mirrors → signal right → right blind spot) before moving off briskly'
      ],
      keyPoints: [
        'Handbook p. 172 explicit note: "It is NOT necessary to signal or check safety [during the emergency stop]. Your main concern is stopping the vehicle in time to prevent an accident or injuring someone."',
        'Grip the steering wheel FIRMLY with BOTH hands at 9 & 3, keeping it DEAD STRAIGHT — any swerve or one-hand steering is #21 Incorrect technique (2 DP).',
        'Depress the footbrake FIRMLY and immediately (< 1 s reaction) without hesitation — per FTT p. 70, at 40 km/h reaction distance is already 11 m (+ 11 m braking = 22 m), and at 50 km/h reaction is 14 m (+ 18 m braking = 32 m)!',
        'Unable to stop within the stipulated distance is an IMMEDIATE FAILURE (#20)!',
        'Moving Off after hazard clears (p.172 bottom): Check Center & Side Mirrors → Signal RIGHT (↓) → Check RIGHT BLIND SPOT (~1s) → move off briskly & cancel signal!'
      ],
      sightings: [
        { tag: 'STOPPING', title: 'Official FTT p. 70 Stopping Distances', desc: '30 km/h = 9 m react + 6 m brake (15 m); 40 km/h = 11 + 11 (22 m); 50 km/h = 14 + 18 (32 m); 60 km/h = 17 + 27 (44 m)!' },
        { tag: 'MOVE OFF', title: 'Don’t Forget Post-Stop Routine!', desc: 'Many learners nail the stop then forget Right Signal + Right Blind Spot when moving off — costing 4+2 DP unnecessarily!' }
      ],
      corrective: [],
      tpPenalties: [
        { item: '#20', text: 'Unable to stop within stipulated distance', pen: 'IF' },
        { item: '#21', text: 'Incorrect technique (swerving / staged soft braking)', pen: '2 DP' },
        { item: '#55/#64', text: 'Forget blind spot / right signal when moving off after stop', pen: '4 DP / 2 DP' }
      ],
      duration: 11.87,
      kinematics: {
        start: {"x": 13.75, "z": 152, "yaw": 180, "gear": "D"},
        maneuvers: [
          {"op": "straight", "dist": 24, "v0": 10.5, "v1": 11.5},
          {"op": "straight", "dist": 10.5, "v0": 11.5, "v1": 0, "brake": 1},
          {"op": "hold", "dur": 3.6, "brake": 1},
          {"op": "straight", "dist": 20, "v0": 0, "v1": 9},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": 0, "focus": "none", "title": "CRUISING ~40–45 km/h · HANDS FIRM AT 9 & 3", "desc": "Accelerate smoothly straight down West Outer Lane 1 (X=13.75); both hands firmly on wheel!"},
        {"seg": 0, "frac": 0.8, "hb": 0, "sig": 0, "focus": "none", "title": "⚠️ SIGNAL / HAZARD! REACT IN < 1 SECOND!", "desc": "Sudden hazard (p.172)! NO signal or mirror check needed — hit the footbrake NOW!"},
        {"seg": 1, "frac": 0.05, "hb": 0, "sig": 0, "focus": "none", "title": "EMERGENCY BRAKE — FULL FIRM STOP!", "desc": "Depress brake pedal firmly; keep both hands steady & wheels dead straight (nose dips smoothly)."},
        {"seg": 2, "frac": 0, "hb": 0, "sig": 0, "focus": "center", "title": "HAZARD CLEARED · CHECK CENTER MIRROR (p.172)", "desc": "Stay calm! Confirm traffic behind in Center Rearview Mirror before moving off."},
        {"seg": 2, "frac": 0.36, "hb": 0, "sig": -1, "focus": "right", "title": "SIGNAL RIGHT (↓) · CHECK RIGHT SIDE MIRROR", "desc": "Flick signal stalk DOWN (Right) & check Right Side Mirror!"},
        {"seg": 2, "frac": 0.68, "hb": 0, "sig": -1, "focus": "bs_right", "title": "RIGHT BLIND SPOT CHECK (~1s)", "desc": "Turn head over right shoulder (~1s) without turning steering wheel."},
        {"seg": 3, "frac": 0.15, "hb": 0, "sig": 0, "focus": "center", "title": "MOVE OFF BRISKLY · CANCEL SIGNAL", "desc": "Accelerate smoothly to merge with flow & cancel right signal!"},
      ],
      frames: [
        [0, 13.75, 0, 152, 180, 0, 0, 0, 0, "D", 0, "none", "CRUISING ~40–45 km/h · HANDS FIRM AT 9 & 3", "Accelerate smoothly straight down West Outer Lane 1 (X=13.75); both hands firmly on wheel!"],
        [1.74, 13.75, 0, 133, 180, -0.1, 0, 0, 0, "D", 0, "none", "⚠️ SIGNAL / HAZARD! REACT IN < 1 SECOND!", "Sudden hazard (p.172)! NO signal or mirror check needed — hit the footbrake NOW!"],
        [2.26, 13.75, 0, 127.05, 180, 0.5, 0, 0, 0, "D", 1, "none", "EMERGENCY BRAKE — FULL FIRM STOP!", "Depress brake pedal firmly; keep both hands steady & wheels dead straight (nose dips smoothly)."],
        [3.83, 13.75, 0, 118.5, 180, 0, 0, 0, 0, "D", 1, "center", "HAZARD CLEARED · CHECK CENTER MIRROR (p.172)", "Stay calm! Confirm traffic behind in Center Rearview Mirror before moving off."],
        [5.13, 13.75, 0, 118.5, 180, 0, 0, 0, -1, "D", 1, "right", "SIGNAL RIGHT (↓) · CHECK RIGHT SIDE MIRROR", "Flick signal stalk DOWN (Right) & check Right Side Mirror!"],
        [6.28, 13.75, 0, 118.5, 180, 0, 0, 0, -1, "D", 1, "bs_right", "RIGHT BLIND SPOT CHECK (~1s)", "Turn head over right shoulder (~1s) without turning steering wheel."],
        [8.1, 13.75, 0, 118.37, 180, -0.4, 0, 0, 0, "D", 0, "center", "MOVE OFF BRISKLY · CANCEL SIGNAL", "Accelerate smoothly to merge with flow & cancel right signal!"],
      ],
      npcs: []
    },
    {
      id: '3.10',
      code: '3.10',
      title: 'Three-Point Turn',
      subtitle: 'Turn around in 3 clean movements on a narrow road with full safety checks before EVERY movement.',
      handbookRef: 'Handbook p. 173–174',
      stationLabel: 'South Cross-Corridor (2-Lane Dashed Centerline, Away from Junctions & Double White Lines)',
      timeLimit: '3 movements (extra 5-point movement = DP) · Mount kerb = IF!',
      coord: { x: 46, z: 169.0 },
      camOffset: { x: 0, y: 14, z: 15 },
      lookAt: { x: 46, z: 169.0 },
      diagram: 'threept-stops',
      objectives: [
        'Turn the vehicle around in 3 movements using D → R → D without striking or mounting either kerb',
        'Confirm front, rear, left & right safety before EVERY single movement',
        'Show courtesy if another vehicle approaches mid-manoeuvre (complete current move, stop & yield)'
      ],
      keyPoints: [
        'Where NOT to do a 3-point turn (p.173): NEVER near junctions, pedestrian crossings, side roads, bends, or double white lines!',
        'Start (Steps 1–3): Signal left & pull to the left side; stop, check front & rear traffic, signal RIGHT (↓), check Right Blind Spot (~1s).',
        'Movement 1 (D, Steps 4–5): Move slowly & quickly turn FULL LOCK RIGHT (≈1¼ turns). Begin unwinding just before stopping when FRONT KERB APPEARS UNDER RIGHT SIDE MIRROR (p.173)!',
        'Movement 2 (R, Steps 6–8): Engage R, check LEFT, RIGHT & REAR! Look through rear windscreen, creep & turn FULL LOCK LEFT (≈1¼ turns). Unwind & stop when REAR KERB APPEARS AT MIDDLE OF REAR-RIGHT DOOR (p.174)!',
        'Movement 3 (D, Steps 9–11): Shift to D, check LEFT & RIGHT, signal RIGHT (↓), steer right smoothly into opposite lane & accelerate cleanly!'
      ],
      sightings: [
        { tag: 'MOVE 1 STOP', title: 'Front Kerb Under Right Side Mirror (p.173)', desc: 'Unwind steering slightly & stop before hitting far kerb when it appears under the Right Side Mirror.' },
        { tag: 'MOVE 2 STOP', title: 'Rear Kerb at Mid Rear-Right Door (p.174)', desc: 'Look through rear windscreen; unwind & stop before near kerb when it appears at the middle of the rear-right door.' },
        { tag: 'COURTESY', title: 'If Traffic Appears Mid-Turn', desc: 'Complete the current movement cleanly, stop, and let the approaching vehicle pass safely before starting the next movement!' }
      ],
      corrective: [],
      tpPenalties: [
        { item: '#1/#6', text: 'Strike kerb (10 DP) / Mount kerb (IF)', pen: '10 DP / IF' },
        { item: '#5', text: 'Fail to confirm safety before each of the 3 movements', pen: '4 DP' },
        { item: '#47', text: 'Cause approaching vehicle to slow down / take evasive action', pen: '8 DP' }
      ],
      duration: 19.4,
      kinematics: {
        start: {"x": 43.0, "z": 167.1, "yaw": 90, "gear": "D"},
        maneuvers: [
          {"op": "hold", "dur": 1.4, "gear": "D", "brake": 1},
          {"op": "turn", "dir": "R", "arcDeg": 62, "steerMag": 720, "v0": 0, "v1": 0, "vPeak": 1.6, "gear": "D", "rampIn": 0.1, "rampOut": 0.1},
          {"op": "hold", "dur": 1.2, "gear": "R", "brake": 1},
          {"op": "turn", "dir": "L", "arcDeg": 44, "steerMag": 720, "v0": 0, "v1": 0, "vPeak": 1.6, "gear": "R", "rampIn": 0.1, "rampOut": 0.1},
          {"op": "hold", "dur": 1.2, "gear": "D", "brake": 1},
          {"op": "turn", "dir": "R", "arcDeg": 74, "steerMag": 500, "v0": 0, "v1": 2.4, "gear": "D", "rampIn": 0.12, "rampOut": 0.16},
          {"op": "straight", "dist": 7.0, "v0": 2.4, "v1": 3.6, "gear": "D"},
        ]
      },
      steps: [
        {"seg": 0, "frac": 0, "hb": 0, "sig": -1, "focus": "bs_right", "title": "PULLED LEFT · SIGNAL RIGHT · CHECK FRONT/REAR & R BLIND SPOT", "desc": "Stopped near left kerb on straight 2-lane corridor (Z=167.1, away from junctions!). Check both directions & Right Blind Spot (~1s, p.173)!"},
        {"seg": 1, "frac": 0.05, "hb": 0, "sig": -1, "focus": "right", "title": "MOVE 1 (D): SLOW SPEED · QUICK FULL LOCK RIGHT (≈1¼ turns)", "desc": "Creep across road with full right lock — watch far kerb approaching right mirror!"},
        {"seg": 2, "frac": 0, "hb": 0, "sig": 0, "focus": "bs_left", "title": "FRONT KERB UNDER R MIRROR → UNWIND & STOP · SHIFT R", "desc": "Stop before far kerb (p.173 Step 5); engage R, check LEFT, RIGHT & REAR!"},
        {"seg": 3, "frac": 0.05, "hb": 0, "sig": 0, "focus": "rear", "title": "MOVE 2 (R): LOOK REAR WINDSCREEN · FULL LOCK LEFT (≈1¼ turns)", "desc": "Creep backward turning full lock LEFT; watch rear kerb at middle of rear-right door!"},
        {"seg": 4, "frac": 0, "hb": 0, "sig": -1, "focus": "bs_right", "title": "KERB AT MID REAR-RIGHT DOOR → STOP · SHIFT D · CHECK L/R", "desc": "Unwind & stop cleanly before near kerb (p.174 Step 8); shift D, check L/R & signal RIGHT!"},
        {"seg": 5, "frac": 0.05, "hb": 0, "sig": -1, "focus": "center", "title": "MOVE 3 (D): STEER RIGHT INTO WESTBOUND LANE (Z=170.5)", "desc": "Accelerate gradually, steer smoothly into proper Westbound LHT lane (Z=170.5) & check Center Mirror!"},
        {"seg": 6, "frac": 0.3, "hb": 0, "sig": 0, "focus": "none", "title": "STRAIGHTEN & CANCEL SIGNAL — 3-POINT TURN COMPLETE!", "desc": "Three clean movements, zero kerb strikes, full checks at every step!"},
      ],
      frames: [
        [0, 43, 0, 167.1, 90, 0, 0, 0, -1, "D", 0, "bs_right", "PULLED LEFT · SIGNAL RIGHT · CHECK FRONT/REAR & R BLIND SPOT", "Stopped near left kerb on straight 2-lane corridor (Z=167.1, away from junctions!). Check both directions & Right Blind Spot (~1s, p.173)!"],
        [1.6, 43.02, 0, 167.1, 90, -0.3, 4, 0, -1, "D", 0, "right", "MOVE 1 (D): SLOW SPEED · QUICK FULL LOCK RIGHT (≈1¼ turns)", "Creep across road with full right lock — watch far kerb approaching right mirror!"],
        [5.42, 45.46, 0, 170.18, 28, 0, 0, 0, 0, "D", 0, "bs_left", "FRONT KERB UNDER R MIRROR → UNWIND & STOP · SHIFT R", "Stop before far kerb (p.173 Step 5); engage R, check LEFT, RIGHT & REAR!"],
        [6.76, 45.45, 0, 170.17, 28, 0.4, -4, 0, 0, "R", 0, "rear", "MOVE 2 (R): LOOK REAR WINDSCREEN · FULL LOCK LEFT (≈1¼ turns)", "Creep backward turning full lock LEFT; watch rear kerb at middle of rear-right door!"],
        [9.47, 44.18, 0, 167.6, -16, 0, 0, 0, -1, "R", 0, "bs_right", "KERB AT MID REAR-RIGHT DOOR → STOP · SHIFT D · CHECK L/R", "Unwind & stop cleanly before near kerb (p.174 Step 8); shift D, check L/R & signal RIGHT!"],
        [10.99, 44.18, 0, 167.61, -16, 0, 0, 0, -1, "D", 0, "center", "MOVE 3 (D): STEER RIGHT INTO WESTBOUND LANE (Z=170.5)", "Accelerate gradually, steer smoothly into proper Westbound LHT lane (Z=170.5) & check Center Mirror!"],
        [17.77, 35.8, 0, 170.47, -90, -0.2, 0, 0, 0, "D", 0, "none", "STRAIGHTEN & CANCEL SIGNAL — 3-POINT TURN COMPLETE!", "Three clean movements, zero kerb strikes, full checks at every step!"],
      ],
      npcs: []
    }
  ];

  // =========================================================================
  // OFFICIAL BBDC CLASS 3A FINAL ASSESSMENT CHECKLIST (Handbook p. 204–207)
  // Verified visually line-by-line from scanned PDF pages 211–214!
  // =========================================================================
  const TP_CHECKLIST = [
    { group: 'Narrow Course (S-Course / Crank / Dir. Change)', items: [
      { id: 1, text: 'Strike kerb (S-Course / Crank / Dir. Change)', pts: 10, type: 'DP', free: 0, stage31: false },
      { id: 2, text: 'Mount kerb (S-Course / Crank / Dir. Change)', pts: 0, type: 'IF', free: 0, stage31: false },
      { id: 3, text: 'Require reverse movement (S-Course / Crank)', pts: 2, type: 'DP_IF4', free: 1, note: '1st FREE · 2nd–3rd: 2 DP · 4th: IF', stage31: false },
      { id: 4, text: 'Require additional reverse movement (Dir. Change)', pts: 2, type: 'DP_IF4', free: 1, note: '1st FREE · 2nd–3rd: 2 DP · 4th: IF', stage31: false },
      { id: 5, text: 'Fail to confirm safety (Narrow Course)', pts: 4, type: 'DP', free: 0, stage31: false }
    ]},
    { group: 'Parking (Parallel ≤ 5 min / Vertical ≤ 3 min)', items: [
      { id: 6, text: 'Strike kerb (Parallel / Vertical)', pts: 10, type: 'DP', free: 0, stage31: false },
      { id: 7, text: 'Mount kerb (Parallel / Vertical)', pts: 0, type: 'IF', free: 0, stage31: false },
      { id: 8, text: 'Turn steering whilst vehicle is stationary (dry steering)', pts: 2, type: 'DP', free: 0, stage31: false },
      { id: 9, text: 'Exceed stipulated time (> 5 min Parallel / > 3 min Vertical)', pts: 0, type: 'IF', free: 0, stage31: false },
      { id: 10, text: 'Fail to confirm safety (Parking)', pts: 4, type: 'DP', free: 0, stage31: false },
      { id: 11, text: 'Fail to close door when vehicle is in motion', pts: 4, type: 'DP', free: 0, stage31: false }
    ]},
    { group: 'Slope / Ramp / Emergency Stop', items: [
      { id: '12a', text: 'Slope: Roll backwards (< 1 metre)', pts: 2, type: 'DP', free: 0, stage31: false },
      { id: '12b', text: 'Slope: Roll backwards (1 metre or more)', pts: 0, type: 'IF', free: 0, stage31: false },
      { id: 13, text: 'Slope: Unable to move off after 5 attempts', pts: 0, type: 'IF', free: 0, stage31: false },
      { id: 14, text: 'Ramp: Strike pole', pts: 0, type: 'IF', free: 0, stage31: false },
      { id: 15, text: 'Ramp: “Runoff” Ramp', pts: 0, type: 'IF', free: 0, stage31: false },
      { id: 16, text: 'Ramp: Incorrect technique', pts: 4, type: 'DP', free: 0, stage31: false },
      { id: 17, text: 'Ramp: Incorrect positioning', pts: 2, type: 'DP', free: 0, stage31: false },
      { id: 18, text: 'Ramp: Unable to drive / reverse up ramp (4th attempt = IF)', pts: 2, type: 'DP_IF4', free: 0, note: '1st–3rd: 2 DP · 4th: IF', stage31: false },
      { id: 19, text: 'Ramp: Strike kerb', pts: 4, type: 'DP', free: 0, stage31: false },
      { id: 20, text: 'Emergency Stop: Unable to stop within stipulated distance', pts: 0, type: 'IF', free: 0, stage31: false },
      { id: 21, text: 'Emergency Stop: Incorrect technique', pts: 2, type: 'DP', free: 0, stage31: false }
    ]},
    { group: 'Stage 3.1 Critical — Forward Driving & Lane Switching', items: [
      { id: 31, text: 'Change lane at bend', pts: 6, type: 'DP', free: 0, stage31: true },
      { id: 32, text: 'Fail to keep within lane (Straight: 4 DP / Bend: 6 DP)', pts: 4, type: 'DP', free: 0, stage31: true },
      { id: 35, text: 'Fail to slow down when approaching road hazards (humps / blind walls)', pts: 6, type: 'DP', free: 0, stage31: true },
      { id: 37, text: 'Change lane abruptly (sudden circuit lane switch!)', pts: 4, type: 'DP', free: 0, stage31: true },
      { id: 38, text: 'Change lane without due care (skipping checks before/after turn!)', pts: 0, type: 'IF', free: 0, stage31: true },
      { id: 39, text: 'Fail to take precaution against pedestrian / cyclist', pts: 8, type: 'DP', free: 0, stage31: true },
      { id: 40, text: 'Not enough side clearance given to other road users / object', pts: 8, type: 'DP', free: 0, stage31: true },
      { id: 41, text: 'Stop on the Pedestrian Crossing (Zebra Crossing)', pts: 10, type: 'DP', free: 0, stage31: true },
      { id: 42, text: 'Fail to give way to pedestrian at Pedestrian Crossing', pts: 0, type: 'IF', free: 0, stage31: true },
      { id: 43, text: 'Drive across the centre line (wide turn in narrow 3.5 m lane!)', pts: 0, type: 'IF', free: 0, stage31: true },
      { id: 44, text: 'Fail to Obey Traffic Rule / Sign (Small Yellow Box / No-Entry / No-Left)', pts: 0, type: 'IF', free: 0, stage31: true },
      { id: 45, text: 'Exceed speed limit (School Zone / Friendly Street / Road limit)', pts: 0, type: 'IF', free: 0, stage31: true }
    ]},
    { group: 'Stage 3.1 Critical — Junctions, Signals & Safety Checks', items: [
      { id: 46, text: 'Fail to give way to traffic with right-of-way (slip road / unmarked road)', pts: 0, type: 'IF', free: 0, stage31: true },
      { id: 47, text: 'Cause other vehicles to slow down or take evasive action', pts: 8, type: 'DP', free: 0, stage31: true },
      { id: 50, text: 'Cause inconvenience to cross traffic (blocking small box / slope)', pts: 6, type: 'DP', free: 0, stage31: true },
      { id: '51a/b', text: 'Improper turning — Wide turn / Sharp turn (1st FREE)', pts: 2, type: 'DP', free: 1, stage31: true },
      { id: '51c', text: 'Improper turning — Turn into incorrect lane', pts: 4, type: 'DP', free: 0, stage31: true },
      { id: 52, text: 'Fail to stop at Stop-line (including Blind Wall lines with NO Stop sign!)', pts: 0, type: 'IF', free: 0, stage31: true },
      { id: 53, text: 'Fail to form up correctly (e.g. turning right from left lane at Stn 45)', pts: 0, type: 'IF', free: 0, stage31: true },
      { id: 54, text: 'Remain in the junction (trapped in central yellow box after amber!)', pts: 0, type: 'IF', free: 0, stage31: true },
      { id: 55, text: 'Fail to check blind spot (1st & 2nd FREE, 3rd+ = 4 DP)', pts: 4, type: 'DP', free: 2, stage31: true },
      { id: '58a', text: 'Fail to check mirror before Moving off (0 free)', pts: 2, type: 'DP', free: 0, stage31: true },
      { id: '58b/c', text: 'Fail to check mirror before Slowing down / Turning (1st FREE)', pts: 2, type: 'DP', free: 1, stage31: true },
      { id: 59, text: 'Fail to check mirror before changing lane / overtaking', pts: 2, type: 'DP', free: 1, stage31: true },
      { id: '60a', text: 'Fail to look out for traffic — Side road (1st & 2nd FREE)', pts: 2, type: 'DP', free: 2, stage31: true },
      { id: '60b', text: 'Fail to look out for traffic — Junction (1st FREE)', pts: 4, type: 'DP', free: 1, stage31: true },
      { id: 64, text: 'Fail to signal / Give wrong signal (Circuit: 2 free, 2 DP; Road: 1 free, 4 DP)', pts: 2, type: 'DP', free: 2, stage31: true },
      { id: 65, text: 'Fail to cancel signal (Circuit: 2 free, 2 DP; Road: 1 free, 4 DP)', pts: 2, type: 'DP', free: 2, stage31: true },
      { id: 66, text: 'Proceed on Amber Light / Blinking Green Arrow', pts: 8, type: 'DP', free: 0, stage31: true },
      { id: 67, text: 'Proceed on Red Light', pts: 0, type: 'IF', free: 0, stage31: true }
    ]}
  ];

  // =========================================================================
  // 16-QUESTION STAGE 3 MASTERY QUIZ (Heavy Stage 3.1 + Full Course Coverage)
  // =========================================================================
  const STAGE3_QUIZ = [
    {
      tag: 'Stage 3.1 · Small Yellow Box',
      q: 'Approaching the central traffic light northbound in the left lane beside Station 31, one car is already stopped at the red light stop line ahead. Where MUST you stop?',
      opts: [
        'Close behind that car (2 m away), even if your car sits inside the small yellow box',
        'Completely BEFORE the small yellow box (before Z=117.6) so vehicles exiting Station 31/35 can pass unobstructed',
        'Halfway inside the small yellow box so you can trigger the green light sensor',
        'Switch immediately into the opposing southbound lane to bypass it'
      ],
      a: 1,
      why: 'Handbook p.131: There is not enough room between the main stop line and the small yellow box for a second car. Stopping inside the small yellow box blocks Station 31/35 exits (IF #44 / 6 DP #50).'
    },
    {
      tag: 'Stage 3.1 · Small Yellow Box',
      q: 'You are exiting Station 31/35 onto the central spine where the small yellow box is painted. When may you move into the small yellow box?',
      opts: [
        'Immediately, because the yellow box gives side-road cars automatic priority',
        'Only after the approaching northbound vehicle has clearly stopped before the small yellow box to give way',
        'Whenever the central traffic light ahead turns red, even if northbound cars are still rolling',
        'Only by reversing out'
      ],
      a: 1,
      why: 'Handbook p.131 explicitly states: "Turning vehicle move into yellow box, when vehicle has stopped to give way."'
    },
    {
      tag: 'Stage 3.1 · Sudden Lane Switch',
      q: 'You just turned left AFTER sign 41 into the southbound corridor and the tester immediately says "Right turn at 45!" What is the ONLY legal & safe action?',
      opts: [
        'Stay in the left lane and cut across diagonally right before sign 45',
        'Slow down, complete Center Mirror → Signal Right → Right Mirror → Right Blind Spot (~1s) to switch into the right lane first, then delay slightly and turn right BEFORE sign 45',
        'Drive past sign 45 and turn right AFTER sign 45',
        'Stop in the left lane and turn on hazard lights'
      ],
      a: 1,
      why: 'Handbook p.130: "Do not use the left lane to turn right" (IF #53 Fail to form up correctly) and "Right turns should be done BEFORE number sign." Always complete full mirror + blind spot checks even in a short circuit lane switch (skipping = IF #38)!'
    },
    {
      tag: 'Stage 3.1 · Dual Left Turn',
      q: 'When turning left using the OUTER lane of a two-lane turn, which lane must you turn into — and when can you change lanes if the next turn is immediately left?',
      opts: [
        'Cut directly into the inner lane mid-turn to save distance',
        'Turn strictly into the OUTER lane first, straighten the car, then perform full M-S-M-BS to switch into the inner lane',
        'Straddle both lanes until the road widens',
        'Accelerate faster than the inner car and overtake mid-bend'
      ],
      a: 1,
      why: 'Handbook p.129: "Turning left using the outer lane, you should turn to the outer lane." Turning into the wrong lane = 4 DP (#51c), and changing lane at a bend = 6 DP (#31).'
    },
    {
      tag: 'Stage 3.1 · Number Sign Rule',
      q: 'What is the official BBDC circuit rule for turning with reference to blue station number signs?',
      opts: [
        'Always turn BEFORE the number sign for both left and right turns',
        'Always turn AFTER the number sign for both left and right turns',
        'Turn LEFT AFTER the number sign (p.129), and turn RIGHT BEFORE the number sign (p.130)',
        'Number signs are only for motorcycle learners'
      ],
      a: 2,
      why: 'Crucial BBDC rule: Left turns = AFTER the number sign (e.g. 25, 41, 19); Right turns = BEFORE the number sign (e.g. 45)!'
    },
    {
      tag: 'Stage 3.1 · Blind Wall',
      q: 'At a circuit blind wall (e.g. Station 46/16), there is a solid white stop line on the road, but NO red octagonal STOP sign. What must you do?',
      opts: [
        'Slow down to 5 km/h and roll slowly past the line so you can see around the wall',
        'Come to a COMPLETE 0 km/h stop behind the stop line first, then inch forward slowly past the wall edge to scan cross traffic',
        'Honk twice and proceed without stopping',
        'Only stop if you can already see another car'
      ],
      a: 1,
      why: 'Handbook p.128 & p.131: "Stop line, Stop! even if there is no stop sign." Failing to stop completely behind the solid stop line is an IMMEDIATE FAILURE (#52)!'
    },
    {
      tag: 'Stage 3.1 · Central Signals',
      q: 'Approaching the central traffic light southbound (junction WITH a right-turn green arrow), the green right-turn arrow starts BLINKING while you are 10 m before the stop line. What should you do?',
      opts: [
        'Accelerate quickly to clear the junction before amber',
        'Treat the blinking green arrow as amber — slow down and stop cleanly behind the stop line',
        'Proceed into the yellow box and wait there until the next green cycle',
        'Turn left instead'
      ],
      a: 1,
      why: 'Handbook p.128 & p.207: Proceeding on an Amber Light or Blinking Green Arrow carries 8 Demerit Points (#66), and crossing once Red is Immediate Failure (#67)!'
    },
    {
      tag: 'Stage 3.1 · Central Yellow Box',
      q: 'You entered the central Large Yellow Box on GREEN (northbound, no right arrow) to turn right, yielded to oncoming traffic, and the light now turns AMBER. What must you do?',
      opts: [
        'Reverse back behind the stop line',
        'Stay frozen inside the yellow box until the next green light',
        'Confirm oncoming traffic is stopping/clear and complete your right turn promptly to clear the junction',
        'Put the gear in P and wait for the tester’s instruction'
      ],
      a: 2,
      why: 'Handbook p.128 & p.131: "Do not stay in the yellow box if the traffic light has changed to amber. Proceed only if safe to do so." Remaining stuck in the junction is IF #54!'
    },
    {
      tag: 'Stage 3.1 · Slip Road & Slope Queue',
      q: 'Why must you crawl at ultra-low speed on the BBDC NE slip road — and where should you wait if the Circuit Slope (Station 8) is occupied?',
      opts: [
        'Drive fast on the slip road to merge quickly; queue halfway up the slope behind the car in front',
        'Crawl on the short slip road so all safety/give-way checks complete before merging; queue BEFORE entering the slope lane so you don’t block the junction',
        'Stop at the start of the slip road for 10 seconds regardless of traffic; wait inside the slope bay',
        'Sound the horn on the slip road; overtake the car on the slope'
      ],
      a: 1,
      why: 'Handbook p.129 (short slip road = very slow speed for checks) and p.161 ("Drive up the slope one vehicle at a time. Queue up before lane, if occupied. Do not queue here and obstruct traffic.").'
    },
    {
      tag: 'Stage 3.03a · Crank Course',
      q: 'In the Crank Course, what is the official Honda Jazz sighting point to turn full lock — and how many demerit points does your FIRST corrective reverse movement cost?',
      opts: [
        'Side mirror aligns with kerb; 4 demerit points',
        'Front kerb meets the front door lever (~1 m offset); 0 demerit points (1st reverse is a FREE diagonal warning!)',
        'Rear wheel aligns with kerb; Immediate Failure',
        'Centre of windscreen aligns with kerb; 10 demerit points'
      ],
      a: 1,
      why: 'Handbook p.137–139 (door lever meets kerb) & p.204 Final Assessment Checklist: 1st reverse in S-Course / Crank / Dir. Change is a diagonal box = 0 DP! Always stop & correct rather than risking a 10 DP kerb strike or IF kerb mount!'
    },
    {
      tag: 'Stage 3.03b · S-Course',
      q: 'In the S-Course, what is the exact Honda Jazz dashboard sighting point for Section A (left arc) vs Sections D–E (right arc)?',
      opts: [
        'Section A: Left edge of dash on left kerb; Section D–E: Right edge of dash on right kerb',
        'Section A: Centre of dashboard over right (outer) kerb; Section D–E: ¼ of dashboard from right in-line with left (outer) kerb',
        'Keep the centre of the hood strictly in the middle of the lane at all times',
        'Only look at the rear-view mirror'
      ],
      a: 1,
      why: 'Handbook p.143–144: Hugging the outer kerb keeps the cutting rear wheel safely away from the inner kerb!'
    },
    {
      tag: 'Stage 3.04 · Directional Change',
      q: 'During Directional Change, when do you apply FULL LOCK RIGHT while reversing into the recess — and what must you watch at the same time?',
      opts: [
        'Immediately upon shifting to R; watch only the rear camera',
        'When the horizontal kerb meets the centre of the rear-right door window; also check the LEFT side because the front nose swings wide left!',
        'When the rear bumper hits the kerb; watch the speedometer',
        'When the front kerb is under the left mirror'
      ],
      a: 1,
      why: 'Handbook p.147 Steps 8–9: Sight horizontal kerb at center of rear-right door window, check left side for front swing clearance, then full lock right!'
    },
    {
      tag: 'Stage 3.05 · Parallel Parking',
      q: 'In Parallel Parking, you straightened the wheel TOO LATE at the 2nd turning point (so your rear-left wheel is heading closer to the left kerb). How do you compensate at the 3rd turning point?',
      opts: [
        'DELAY the 3rd turn (reverse past the usual midpoint)',
        'ADVANCE the 3rd turn (apply full lock right BEFORE the usual midpoint of the rear-right door)',
        'Stay straight until the tyre touches the kerb',
        'Turn full lock left instead'
      ],
      a: 1,
      why: 'Handbook p.160: Straightened TOO LATE → ADVANCE 3rd turn (swings rear-left away from kerb sooner). Straightened TOO EARLY → DELAY 3rd turn!'
    },
    {
      tag: 'Stage 3.06 · Circuit Slope',
      q: 'On the Circuit Slope, what rollback distance triggers an IMMEDIATE FAILURE — and what safety checks must you do before releasing the handbrake?',
      opts: [
        '0.1 m is IF; no signal or blind spot needed inside circuit',
        '1 metre or more is IF (< 1 m = 2 DP); check Center & Right Mirrors → Signal RIGHT → Check Right Blind Spot (~1s) before releasing handbrake',
        '2 metres is IF; signal LEFT and check left blind spot',
        'Rollback only carries 2 DP regardless of distance'
      ],
      a: 1,
      why: 'Handbook p.161 & p.204: Training target is < 0.1 m rollback in < 5 s; on the test checklist, rolling back < 1 m = 2 DP, ≥ 1 m = IMMEDIATE FAILURE (#12b)!'
    },
    {
      tag: 'Stage 3.07 · Vertical Parking',
      q: 'In Vertical Parking (3-minute IF limit), your REAR-RIGHT wheel is closing in on the right kerb of the lot (turned too late). What is Official Corrective Action B?',
      opts: [
        'Keep full lock left and reverse faster',
        'Stop, shift to D, straighten steering while moving forward, then ~1 m more (~2 m in all), check rear & shift R, check Right Blind Spot & reverse with full lock left',
        'Open the door while reversing slowly to look at the wheel',
        'Turn full lock right while reversing'
      ],
      a: 1,
      why: 'Handbook p.166 Corrective Action B: Straightening while moving forward, then ~1 m more in D, resets the arc cleanly so the rear-right wheel clears! (Never open the door while the car is in motion — 4 DP #11!)'
    },
    {
      tag: 'Stage 3.08 & 3.09 · Ramp & Emergency Brake',
      q: 'Which statement about Brake on Ramp (3.08) and Emergency Brake (3.09) is 100% accurate to the official BBDC Checklist?',
      opts: [
        'Striking the ramp pole is 4 DP; during Emergency Brake you must check mirrors & signal left before braking',
        'Striking the ramp pole, running off the ramp, AND failing to stop within the emergency brake distance are ALL Immediate Failures; during the emergency stop itself, NO signal or mirror check is required',
        'Idle creep is enough to climb the ramp; emergency brake reaction limit is 3 seconds',
        'Only mounting a kerb is an Immediate Failure in Stage 3'
      ],
      a: 1,
      why: 'Handbook p.172 & p.204–205: #14 Strike Pole = IF, #15 Run-off Ramp = IF, #20 Unable to stop within emergency distance = IF! And p.172 explicitly notes no signal/mirror check during the emergency stop itself (but full checks ARE required when moving off afterwards!).'
    }
  ];

  // =========================================================================
  // OFFICIAL STEP-BY-STEP SIGHTING MARKS, MIRROR NOTES & 3D SIGHTLINE TARGETS
  // Enriches all 25 Stage 3 scenarios with exact "WHEN / MARK", "MIRROR SPOT",
  // "DO NOW", and 3D glowing sightlines connecting Honda Jazz parts to circuit marks.
  // =========================================================================
  const STEP_MARKS = {
    'spot-01': {
      1: { mark: 'White car stopped at main stop line Z=103.4 (space past box FULL)', mirrorNote: 'CHECK: Following gap behind before braking', action: 'Brake progressively — DO NOT enter Small Yellow Box Z=117.6!', sight: { part: 'front', target: [69.75, 117.6], label: 'STOP BEFORE YELLOW BOX' } },
      2: { mark: 'Front bumper ~0.5 m BEFORE Small Yellow Box Z=117.6', mirrorNote: 'WATCH LEFT: Blue Stn 31 car emerging', action: 'Hold 0 km/h on footbrake before yellow boundary', sight: { part: 'front', target: [69.75, 117.6], label: '0 km/h BEFORE BOX EDGE' } },
      3: { mark: 'Blue Stn 31 car turning out across Small Yellow Box', mirrorNote: 'HOLD: Let Stn 31 car clear into right lane', action: 'Remain stopped until blue car clears completely' },
      4: { mark: 'Signal GREEN & white car clears past Z=103.4', mirrorNote: 'SCAN: Confirm space past Z=110.6 fits whole car', action: 'Verify exit clear, then cross Small Box without stopping', sight: { part: 'front', target: [69.75, 110.6], label: 'EXIT BEYOND BOX CLEAR' } }
    },
    'spot-02': {
      1: { mark: '~12 m to stop line — slow to ~12 km/h first', mirrorNote: 'SPOT: Clear gap in Right Lane X=73.25', action: 'Signal RIGHT (↓) → Right Mirror → prepare short switch', sight: { part: 'mirror_r', target: [73.25, 115.0], label: 'R MIRROR: CHECK RIGHT LANE' } },
      2: { mark: 'Right Mirror clear before Small Box clears', mirrorNote: 'B/S RIGHT (~1s): Confirm no bike beside rear-right', action: 'Right Blind Spot (~1s) → smooth glide to X=73.25', sight: { part: 'mirror_r', target: [73.25, 110.0], label: 'R BLIND SPOT → LANE 2' } },
      4: { mark: 'Inside Large Yellow Box on GREEN (no right arrow)', mirrorNote: 'WATCH FRONT: Orange oncoming car approaching', action: 'STOP with front wheels DEAD STRAIGHT — yield oncoming!', sight: { part: 'front', target: [76.75, 92.0], label: 'WHEELS STRAIGHT · YIELD' } },
      5: { mark: 'Orange car clears & signal turns AMBER!', mirrorNote: 'SCAN LEFT/CROSSWALK: Confirm oncoming stopping', action: 'Clear junction PROMPTLY — never stay trapped (IF #54)!', sight: { part: 'mirror_r', target: [84.0, 92.25], label: 'CLEAR BOX ON AMBER!' } }
    },
    'spot-03': {
      1: { mark: 'Approaching Stn 3/38 median on West 4-Lane Rd', mirrorNote: 'SPOT: Clear gap in NB Lane 2 (X=17.25)', action: 'Slow to ~12 km/h · Signal RIGHT (↓) · Right Mirror', sight: { part: 'mirror_r', target: [17.25, 108.0], label: 'R MIRROR: NB LANE 2' } },
      2: { mark: 'Lane 2 clear — compressed distance ahead', mirrorNote: 'B/S RIGHT (~1s): Confirm no bike beside rear-right', action: 'Right Blind Spot (~1s) → move into X=17.25 (do NOT cross solid line!)' },
      3: { mark: 'Straightened in Lane 2 before keep-left median', mirrorNote: 'SCAN ONCOMING: Cyan SB car in X=20.75', action: 'Hold wheels STRAIGHT — yield to oncoming Southbound car!', sight: { part: 'front', target: [20.75, 92.0], label: 'YIELD ONCOMING SB' } },
      4: { mark: 'Cyan SB car cleared · Median nose on your right', mirrorNote: 'B/S RIGHT + L MIRROR: Clear keep-left chevron island', action: 'Turn right cleanly NORTH of median into Z=88.75!', sight: { part: 'mirror_r', target: [26.0, 94.0], label: 'KEEP NORTH OF MEDIAN' } }
    },
    'spot-04': {
      1: { mark: 'Blue Sign 41 passed on left kerb (p.129)', mirrorNote: 'B/S LEFT (~1s) + L MIRROR: Rear-left clears kerb', action: 'Turn LEFT AFTER Sign 41 into Left Lane X=105.25', sight: { part: 'door_fl', target: [107.0, 102.6], label: 'TURN LEFT AFTER SIGN 41' } },
      3: { mark: 'Straightened in X=105.25 · Sign 45 only ~15 m ahead!', mirrorNote: 'SPOT: Right Lane X=101.75 completely clear', action: 'Crawl ~10 km/h · Signal RIGHT (↓) · Right Mirror', sight: { part: 'mirror_r', target: [101.75, 111.0], label: 'R MIRROR: SWITCH RIGHT' } },
      4: { mark: 'Right Mirror clear — NEVER turn right from Left Lane!', mirrorNote: 'B/S RIGHT (~1s): Confirm right lane clear', action: 'Right Blind Spot (~1s) → move into Right Lane X=101.75' },
      5: { mark: 'Formed up BEFORE Sign 45 (p.130)', mirrorNote: 'R MIRROR: Delay slightly so rear-right clears corner', action: 'Turn RIGHT BEFORE Sign 45 into Westbound South half (Z=122.25)!', sight: { part: 'door_fr', target: [100.0, 117.6], label: 'TURN RIGHT BEFORE SIGN 45' } }
    },
    'spot-05': {
      1: { mark: 'Approaching North T-junction in OUTER NB Lane (X=73.25)', mirrorNote: 'WATCH LEFT: White car turning in INNER lane X=69.75', action: 'Check Left Mirror & Blind Spot — prepare wide outer arc', sight: { part: 'mirror_l', target: [69.75, 50.0], label: 'L MIRROR: INNER TURN CAR' } },
      2: { mark: 'Mid-turn alongside inner white car (p.129)', mirrorNote: 'L MIRROR: Hold side clearance from inner lane!', action: 'Hold OUTER arc into OUTER WB lane Z=42.75 (NO cutting inside!)', sight: { part: 'mirror_l', target: [66.0, 46.25], label: 'HOLD OUTER LANE Z=42.75' } },
      4: { mark: 'Straightened in Outer WB lane · White car pulled ahead', mirrorNote: 'SPOT: Inner WB lane Z=46.25 clear in Left Mirror', action: 'Signal LEFT (↑) → Left Mirror → Left Blind Spot (~1s)', sight: { part: 'mirror_l', target: [54.0, 46.25], label: 'L MIRROR: POST-TURN SWITCH' } }
    },
    'spot-06': {
      2: { mark: 'Solid white Stop Line Z=139.4 (NO STOP sign!)', mirrorNote: 'BLIND WALL 46 blocks view to right!', action: 'STAGE 1: Full 0 km/h stop ~0.5 m BEHIND Stop Line Z=139.4 (IF #52!)', sight: { part: 'front', target: [101.75, 139.4], label: 'STAGE 1: 0 km/h STOP LINE' } },
      3: { mark: 'Front bumper easing just past Blind Wall 46 edge (Z=139.55)', mirrorNote: 'SCAN RIGHT PAST WALL: Hidden red EB car emerging!', action: 'STAGE 2: Inch ~1.3 m forward slowly, STOP clear of Z=141.35!', sight: { part: 'mirror_r', target: [95.0, 141.35], label: 'STAGE 2: SCAN PAST WALL 46' } },
      4: { mark: 'Red Eastbound car passing on Z=141.35', mirrorNote: 'HOLD: Re-check BOTH Left & Right past walls', action: 'Hold footbrake until hidden red car clears completely!' },
      5: { mark: 'Cross-road clear both ways', mirrorNote: 'R BLIND SPOT + R MIRROR: Clear Blind Wall 46 corner', action: 'Delayed RIGHT turn cleanly into Westbound Z=144.85', sight: { part: 'mirror_r', target: [94.0, 144.85], label: 'TURN INTO WB LANE Z=144.85' } }
    },
    'spot-07': {
      2: { mark: 'Front bumper ~0.5 m BEFORE Small Yellow Box #2 (Z=131.5)', mirrorNote: 'WATCH LEFT: S-Course 4/5 mouth stays unobstructed', action: 'Hold 0 km/h BEFORE Z=131.5 until queued car turns into Ramp 6!', sight: { part: 'front', target: [24.25, 131.5], label: 'STOP BEFORE SMALL BOX #2' } },
      3: { mark: 'Queued white car enters Ramp 6 — exit past Z=137.0 clear', mirrorNote: 'SCAN LEFT: Confirm no S-Course car emerging', action: 'Verify space past Z=137.0 fits whole car before moving', sight: { part: 'front', target: [24.25, 137.0], label: 'EXIT BEYOND BOX CLEAR' } }
    },
    'spot-08': {
      1: { mark: 'Green Right-Turn Arrow starts BLINKING!', mirrorNote: 'CENTER MIRROR: Check following distance before braking', action: 'Treat blinking arrow as AMBER — slow & stop behind Z=86.2 (8 DP #66!)', sight: { part: 'front', target: [76.75, 86.2], label: 'BLINKING ARROW → STOP!' } },
      2: { mark: 'Front bumper ~0.5 m behind Stop Line Z=86.2', mirrorNote: 'HOLD: Wheels dead straight on Amber/Red', action: 'Hold 0 km/h cleanly behind solid white stop line' },
      3: { mark: 'SOLID Green Right-Turn Arrow lights up (5 s window!)', mirrorNote: 'R BLIND SPOT + SCAN CROSSWALK: Clear to move', action: 'Move off briskly — do not delay (2 DP #24)!', sight: { part: 'mirror_r', target: [66.0, 97.35], label: 'SOLID ARROW → TURN RIGHT' } }
    },
    'spot-09': {
      2: { mark: 'Blue Sign 25 passed · Kerb corner meets Front-Left Door Lever', mirrorNote: 'B/S LEFT (~1s) + L MIRROR: Watch rear-left kerb clearance', action: 'Delay start slightly → then steer FAST hand-over-hand LEFT!', sight: { part: 'door_fl', target: [82.0, 139.6], label: 'DOOR LEVER → TURN AFTER 25' } },
      3: { mark: 'Green oncoming car waiting in opposite WB lane (Z=144.85)', mirrorNote: 'L MIRROR: Keep nose strictly inside EB lane Z=141.35!', action: 'Fast left lock prevents wide swing across centerline (IF #43)!', sight: { part: 'mirror_r', target: [85.5, 144.85], label: 'CLEAR WAITING WB CAR' } }
    },
    'spot-10': {
      1: { mark: 'Entering ultra-short ~9 m NE Slip Road (Stn 40)', mirrorNote: 'L BLIND SPOT: Crawl 5–8 km/h so all checks fit!', action: 'Cover brake & crawl ultra-slow around slip curve', sight: { part: 'mirror_l', target: [86.0, 82.0], label: 'CRAWL 5–8 km/h SLIP LANE' } },
      2: { mark: 'Double-dashed Give-Way Line ahead', mirrorNote: 'LOOK RIGHT: Orange EB priority car approaching on Z=88.75!', action: 'Pause at Give-Way line & yield to Eastbound major road (IF #46)!', sight: { part: 'mirror_r', target: [82.0, 88.75], label: 'YIELD TO RIGHT EB TRAFFIC' } },
      4: { mark: 'Orange priority car cleared east', mirrorNote: 'R BLIND SPOT: Confirm Eastbound left lane Z=88.75 clear', action: 'Merge smoothly into Eastbound Left Lane Z=88.75' }
    },
    'spot-11': {
      1: { mark: 'Flashing amber Belisha Beacons & Zig-Zag zone (Z=61–70.4)', mirrorNote: 'SCAN BOTH KERBS: Pedestrian stepping onto Zebra Z=74.0', action: 'Cover brake, slow < 15 km/h — NO overtaking in zig-zag!', sight: { part: 'front', target: [133.75, 74.0], label: 'PEDESTRIAN ON CROSSING' } },
      2: { mark: 'Front bumper ~0.5 m BEFORE Stop Line Z=70.8', mirrorNote: 'DO NOT wave pedestrian — wait till kerb-to-kerb clear', action: 'Full 0 km/h stop BEFORE Z=70.8 (stopping on stripes = 10 DP #41!)', sight: { part: 'front', target: [133.75, 70.8], label: 'STOP ~0.5 m BEFORE LINE' } },
      3: { mark: 'Pedestrian stepping safely onto opposite kerb', mirrorNote: 'CENTER + SIDES: Confirm no second pedestrian', action: 'Hold brake until crossing is 100% empty, then move off' }
    },
    'spot-12': {
      1: { mark: 'White car STILL climbing/descending Slope 8 (p.161)', mirrorNote: 'HOLD BEFORE MOUTH: Keep West Rd junction unobstructed', action: 'Queue straight BEFORE Slope 8 entrance — one car at a time!', sight: { part: 'front', target: [26.0, 158.3], label: 'QUEUE BEFORE SLOPE MOUTH' } },
      3: { mark: 'White car cleared Station 51 · Left kerb meets Door Lever', mirrorNote: 'L BLIND SPOT + L MIRROR: Keep rear wheels inside slope lines', action: 'Slow clean left turn onto Slope 8 (Z=158.3)', sight: { part: 'door_fl', target: [26.0, 156.4], label: 'DOOR LEVER → CLEAN TURN' } }
    },
    '3.02': {
      1: { mark: 'Footbrake firm · Shifted to R · Handbrake DOWN', mirrorNote: 'LOOK REAR WINDSCREEN (p.132): Turn body LEFT over shoulder', action: 'Sit slightly right, look directly out rear hatch glass — mirrors assist only!' },
      3: { mark: 'Creeping smoothly backward at idle speed', mirrorNote: 'L MIRROR + FRONT GLANCE: Nose swings RIGHT as tail goes LEFT!', action: 'Steer LEFT → rear swings LEFT (South); cover brake for mm control', sight: { part: 'mirror_l', target: [117.0, 124.6], label: 'TAIL SWINGS LEFT (SOUTH)' } },
      4: { mark: 'Approaching parallel alignment in corridor', mirrorNote: 'R MIRROR: Confirm right clearance & straighten wheels', action: 'Counter-steer RIGHT smoothly until parallel with kerbs' }
    },
    '3.03a': {
      1: { mark: 'Position ~1 m off left kerb · Left kerb meets FRONT-LEFT DOOR LEVER (p.137)', mirrorNote: 'L BLIND SPOT (~1s) + L MIRROR: Track rear-left wheel at kerb', action: 'FULL LOCK LEFT (≈1¼ turns) hand-over-hand at ultra-slow creep!', sight: { part: 'door_fl', target: [107.39, 191.6], label: 'FL DOOR LEVER → FULL L' } },
      2: { mark: '1st 90° bend active inside strict 3.5 m Track 2', mirrorNote: 'SPOT IN L MIRROR: Rear-left clears inner corner (107.39, 191.6)', action: 'Hold full lock LEFT; stop & reverse (1st = FREE!) if closing in!', sight: { part: 'mirror_l', target: [107.39, 191.6], label: 'L MIRROR: REAR-L CLEARS CORNER' } },
      3: { mark: 'Straightened ~1 m off RIGHT kerb · Right kerb meets FRONT-RIGHT DOOR LEVER (p.138)', mirrorNote: 'SPOT IN R MIRROR: Confirm ~1 m right gap before bend', action: 'Unwind fast → wait till right kerb hits FR Door Lever → FULL LOCK RIGHT!', sight: { part: 'door_fr', target: [111.11, 183.96], label: 'FR DOOR LEVER → FULL R' } },
      4: { mark: '2nd 90° bend RIGHT active', mirrorNote: 'SPOT IN R MIRROR: Rear-right clears inner corner (111.11, 183.96)', action: 'Hold FULL LOCK RIGHT (≈1¼ turns) cleanly around 90° right corner!', sight: { part: 'mirror_r', target: [111.11, 183.96], label: 'R MIRROR: REAR-R CLEARS CORNER' } },
      5: { mark: 'Straightened ~1 m off LEFT kerb approaching 3rd bend (p.139)', mirrorNote: 'SPOT IN L MIRROR: Keep ~1 m left kerb offset', action: 'Wait until left kerb meets Front-Left Door Lever!' },
      6: { mark: 'Left kerb meets FRONT-LEFT DOOR LEVER at Bend 3 (p.139)', mirrorNote: 'L BLIND SPOT + L MIRROR: Rear-left clears corner (117.39, 180.24)', action: 'FULL LOCK LEFT (≈1¼ turns) out toward Station 14 give-way line!', sight: { part: 'door_fl', target: [117.39, 180.24], label: 'FL DOOR LEVER → FULL L OUT' } }
    },
    '3.03b': {
      1: { mark: '~1 m off left kerb · Left kerb meets FRONT-LEFT DOOR LEVER (p.142)', mirrorNote: 'L BLIND SPOT (~1s) + L MIRROR: Rear-left clears entry corner', action: 'FULL LOCK LEFT into S-Course #4 entry at creep speed!', sight: { part: 'door_fl', target: [26.0, 132.34], label: 'FL DOOR LEVER → ENTER' } },
      2: { mark: 'SECTION A (p.143): CENTRE OF DASHBOARD over RIGHT (outer) kerb!', mirrorNote: 'L MIRROR: Rear-left stays well clear of inner left kerb!', action: 'Hug outer right kerb using dashboard center — creep slow!', sight: { part: 'dash_mid', target: { side: 'R', dist: 2.1, fwd: 2.0 }, label: 'DASH CENTER ON RIGHT KERB' } },
      3: { mark: 'SECTION B (p.143): RIGHT-END TIP of dashboard meets RIGHT kerb!', mirrorNote: 'EYES AHEAD: Transition inflection point between arcs', action: 'STRAIGHTEN steering wheel immediately!', sight: { part: 'dash_r', target: { side: 'R', dist: 1.5, fwd: 2.2 }, label: 'DASH RIGHT TIP → STRAIGHTEN' } },
      4: { mark: 'SECTION C (p.143): Dashboard gliding smoothly over LEFT kerb', mirrorNote: 'R MIRROR: Set up wide toward left (outer) kerb for right bend', action: 'Drive straight briefly until ¼ right dash reaches left kerb', sight: { part: 'dash_qtr', target: { side: 'L', dist: 1.6, fwd: 2.2 }, label: 'GLIDE DASH OVER LEFT KERB' } },
      5: { mark: 'SECTIONS D–E (p.144): ¼ OF DASH FROM RIGHT in-line with LEFT (outer) kerb!', mirrorNote: 'SPOT IN R MIRROR: Rear-right clears inner right kerb!', action: 'Hold smooth RIGHT arc hugging left kerb — creep slow!', sight: { part: 'dash_qtr', target: { side: 'L', dist: 2.1, fwd: 2.0 }, label: '¼ RIGHT DASH ON LEFT KERB' } },
      6: { mark: 'SECTION F (p.144): Straightened approaching exit Give-Way line', mirrorNote: 'SCAN L & R + R BLIND SPOT: Check West Internal Corridor traffic', action: 'Unwind wheels fast, yield if traffic present, else exit cleanly!', sight: { part: 'front', target: [42.6, 114.1], label: 'EXIT GIVE-WAY CHECK' } }
    },
    '3.04': {
      1: { mark: 'FRONT KERB appears directly UNDER RIGHT SIDE MIRROR (p.147)', mirrorNote: 'SPOT UNDER R MIRROR: Front kerb line covered — STOP!', action: 'Full stop before front kerb · Signal RIGHT (↓) · Footbrake firm · Shift R!', sight: { part: 'mirror_r', target: [96.4, 109.50], label: 'KERB UNDER R MIRROR' } },
      2: { mark: 'Stationary in R before reversing', mirrorNote: 'ALL-ROUND CHECK: L Blind Spot (nose swing!) + R Blind Spot + Rear', action: 'Confirm all 4 sides clear before releasing brake!' },
      3: { mark: 'Horizontal kerb meets CENTRE OF REAR-RIGHT DOOR WINDOW (p.147 Step 8)', mirrorNote: 'CHECK LEFT NOSE SWING + R MIRROR: Rear-right clears corner (91.0, 109.6)!', action: 'FULL LOCK RIGHT (≈1¼ turns) — reverse slowly into T-recess!', sight: { part: 'win_rr', target: [91.0, 109.6], label: 'MID REAR-R WINDOW → FULL R' } },
      4: { mark: 'Parallel in recess · Side mirror COVERS front kerb line (p.148)', mirrorNote: 'REAR WINDSCREEN + BOTH MIRRORS: Equal gap & whole car inside bay!', action: 'Straighten wheels, reverse fully inside recess (front bumper past Z=109.6), STOP!', sight: { part: 'mirror_r', target: [91.0, 109.6], label: 'MIRROR COVERS KERB → STOP' } },
      6: { mark: 'Creep out in D until FRONT-LEFT DOOR LEVER aligns with horizontal kerb (p.148)', mirrorNote: 'L BLIND SPOT + L MIRROR: Rear-left clears corner (87.6, 109.6)', action: 'FULL LOCK LEFT (≈1¼ turns) out to exit facing opposite direction!', sight: { part: 'door_fl', target: [87.6, 109.6], label: 'DOOR LEVER AT KERB → FULL L' } }
    },
    '3.05': {
      0: { mark: 'Parallel 0.5–0.8 m off left kerb, slightly ahead of the 5.5 × 2.5 m lot (p.152)', mirrorNote: 'R BLIND SPOT + REAR WINDSCREEN, then L MIRROR: Confirm 0.5–0.8 m kerb gap', action: 'Signal LEFT (↑) · Footbrake · Shift R · reverse slowly towards the front kerb · NO dry steering!' },
      1: { mark: '1ST TURNING POINT (p.153): Base of rear-left wheel ~1 m from the front kerb edge (Left Mirror)', mirrorNote: 'SPOT IN L MIRROR: RL tyre ~1 m before kerb corner (115.14, 135.6)', action: 'Confirm right clear → FULL LOCK LEFT while creeping!', sight: { part: 'mirror_l', target: [115.14, 135.6], label: '1ST PT: RL TYRE ~1 m (L MIRROR)' } },
      2: { mark: '2ND TURNING POINT (~45°, p.154): BLACK segment of wheel stopper aligns with right body in R Mirror!', mirrorNote: 'SPOT IN R MIRROR: Black inner half of stopper in-line with right body!', action: 'STRAIGHTEN the steering wheel & check the rear!', sight: { part: 'mirror_r', target: [120.85, 137.5], label: '2ND PT: BLACK STOPPER IN R MIRROR' } },
      3: { mark: 'Reversing straight at ~45° toward 3rd Turning Point (p.155)', mirrorNote: 'WATCH REAR-RIGHT DOOR: Wait for outer lot edge at door midpoint', action: 'Creep straight back looking rear until the lot edge reaches mid rear-right door!', sight: { part: 'win_rr', target: [118.2, 135.6], label: '3RD PT: LOT EDGE AT MID REAR-R DOOR' } },
      4: { mark: '3RD TURNING POINT (p.155–156): Outer lot edge at MIDDLE OF REAR-RIGHT DOOR!', mirrorNote: 'CHECK L MIRROR AT INTERVALS: Rear-left clears kerb; stop ~0.5 m before stopper!', action: 'FULL LOCK RIGHT — swing into the lot, straighten & stop ~0.5 m before the stopper!', sight: { part: 'mirror_l', target: [120.85, 137.5], label: 'L MIRROR: STOP ~0.5 m BEFORE STOPPER' } },
      5: { mark: 'Rear-right wheel ~0.5 m before stopper — Adjustment A & B (p.157)', mirrorNote: 'SIDE MIRROR: Stop when front kerb appears under side mirror', action: 'Shift D → creep forward, steer until parallel & in the middle of the lot!', sight: { part: 'mirror_l', target: [115.14, 137.9], label: 'FRONT KERB UNDER MIRROR' } },
      6: { mark: 'Car straight & in the middle of the 5.5 × 2.5 m lot (p.157)', mirrorNote: 'BOTH MIRRORS: Parallel & wholly inside the lot', action: 'Footbrake firm · Handbrake UP · Shift to P!' },
      7: { mark: 'MOVE OUT A (p.158): Straight forward to the front kerb', mirrorNote: 'SIDE MIRROR: Stop when front kerb appears under side mirror', action: 'Shift D · Release handbrake · creep straight forward & stop before the front kerb!', sight: { part: 'mirror_l', target: [115.14, 137.9], label: 'FRONT KERB UNDER MIRROR' } },
      8: { mark: 'MOVE OUT B (p.158): Swing the nose out', mirrorNote: 'REAR WINDSCREEN + L MIRROR: Rear-left wheel off the kerb; stop ~0.5 m before wheel stopper', action: 'Shift R · Reverse FULL LOCK LEFT · return the wheel & stop!', sight: { part: 'mirror_l', target: [120.85, 137.5], label: 'STOP ~0.5 m BEFORE STOPPER' } },
      9: { mark: 'MOVE OUT C (p.159): Ready to pull out into lane', mirrorNote: 'MIRRORS + R BLIND SPOT (~1s): Check passing cars on right!', action: 'Signal RIGHT (↓) · Shift D · forward FULL LOCK RIGHT!', sight: { part: 'mirror_r', target: [113.0, 132.5], label: 'R BLIND SPOT → FULL R OUT' } },
      10: { mark: 'MOVE OUT D (p.159): Bottom-left windscreen meets kerb → straighten; Left mirror meets kerb → steer LEFT!', mirrorNote: 'L MIRROR: Front-left then rear-left wheel clear the front kerb corner (115.14, 135.6)', action: 'Straighten at the windscreen mark → steer LEFT to the middle of the lane, stay off the centre line!', sight: { part: 'ws_bl', target: [115.14, 135.6], label: 'WINDSCREEN BL → STRAIGHTEN' } }
    },
    '3.06': {
      2: { mark: 'Front bumper strictly BEFORE Yellow Slope Stop Marker (X=40.5, p.161)', mirrorNote: 'STOP MARKER beside front mirror/door line — ZERO rollback!', action: 'Footbrake firm → press button & pull HANDBRAKE UP firmly!', sight: { part: 'front', target: [40.5, 158.3], label: 'STOP BEFORE YELLOW MARKER' } },
      4: { mark: 'Handbrake UP · Signal RIGHT (↓) ON', mirrorNote: 'R BLIND SPOT (~1s) + R MIRROR: Confirm safe move-off', action: 'Gentle throttle (~1,500 rpm) until nose lifts → drop handbrake smoothly (< 5 s, < 0.1 m rollback!)' },
      7: { mark: 'Descending slope toward Bottom Stop Line X=67.2', mirrorNote: 'FOOTBRAKE CONTROL: Never coast in N!', action: 'Progressive footbrake → full 0 km/h stop ~0.5 m behind Stop Line X=67.2 (IF #52!)', sight: { part: 'front', target: [67.2, 158.3], label: 'FULL STOP BEHIND LINE X=67.2' } }
    },
    '3.07': {
      0: { mark: 'Right side of Westbound lane (Z=115.05, south of dashed centerline), half a car past bay (p.163)', mirrorNote: 'MIRRORS + R BLIND SPOT: Parallel inside WB lane', action: 'Signal LEFT (↑) · Footbrake · Shift R!' },
      1: { mark: 'HONDA JAZZ SIGHTING (~2.5 m, p.164): Lot right kerb meets HALF OF VERTICAL BAR ON REAR-LEFT DOOR!', mirrorNote: 'R BLIND SPOT (~1s) BEFORE TURNING: Stop if any car approaches!', action: 'Confirm R Blind Spot clear → FULL LOCK LEFT (≈1¼ turns)!', sight: { part: 'bar_rl', target: [63.8, 117.6], label: 'REAR-L DOOR BAR → FULL L' } },
      2: { mark: 'Swinging backward into 2.6 × 5.0 m Vertical Bay', mirrorNote: 'SPOT IN L MIRROR: Rear-left clears corner (61.2, 117.6) — too close? Action A!', action: 'Hold FULL LOCK LEFT watching Left then Right mirror!', sight: { part: 'mirror_l', target: [61.2, 117.6], label: 'L MIRROR: REAR-L CLEARANCE' } },
      3: { mark: 'Equal kerb gaps appear in BOTH Left & Right Mirrors (p.165)', mirrorNote: 'BOTH MIRRORS EQUAL: Car parallel to bay kerbs!', action: 'STRAIGHTEN steering wheel immediately & reverse straight!', sight: { part: 'mirror_r', target: [63.8, 120.5], label: 'BOTH MIRRORS EQUAL → STRAIGHT' } },
      4: { mark: 'SIDE MIRROR COVERS front kerb line (Z=117.6, p.165)', mirrorNote: 'REAR + SIDES: Equal door clearance on both sides', action: 'STOP squarely in bay · Handbrake UP · Shift to P!', sight: { part: 'mirror_l', target: [61.2, 117.6], label: 'SIDE MIRROR COVERS KERB → P' } },
      5: { mark: 'MOVE OUT DELAYED TURN (p.165): Left horizontal kerb passes ~¾ OF FRONT-LEFT DOOR!', mirrorNote: 'L & R TRAFFIC CHECK: Never turn too early (rear-left hits kerb!)', action: 'Signal LEFT · Shift D · Creep straight until ¾ front-left door → FULL LOCK LEFT!', sight: { part: 'door_fl', target: [61.2, 117.6], label: '¾ FRONT-L DOOR → FULL L OUT' } }
    },
    '3.08': {
      1: { mark: 'Front Door Lever meets ramp → inch till RAMP UNDER SIDE MIRROR (front tyres kiss edge X=43.0, p.167)', mirrorNote: 'SIDE MIRRORS: Verify straight 90° alignment (no run-off IF #15!)', action: 'Stop when idle creep halts against lip → prepare decisive throttle!', sight: { part: 'door_fl', target: [43.0, 148.60], label: 'DOOR LEVER → TYRES TOUCH LIP' } },
      2: { mark: 'Front tyres climb onto 0.16 m steel ramp (p.168)', mirrorNote: 'EYES ON FRONT POLE: Strike pole = IF #14!', action: 'Decisive throttle pulse → INSTANT lift-off & FIRM BRAKE before pole!', sight: { part: 'front', target: [47.0, 149.95], label: 'BRAKE IMMEDIATELY BEFORE POLE!' } },
      3: { mark: 'END OF FRONT DOOR (B-pillar) meets ramp lip (rear tyres touch X=43.0, p.169)', mirrorNote: 'L MIRROR: B-pillar aligned with ramp edge', action: 'Creep till B-pillar meets lip → decisive throttle → instant brake (all 4 wheels up!)', sight: { part: 'b_pillar', target: [43.0, 148.60], label: 'END OF FRONT DOOR → REAR UP' } },
      5: { mark: 'SOFT LANDING (p.170): FRONT DOOR LEVER meets far edge X=51.0 (then End of Door for rear)', mirrorNote: 'FOOT COVERING BRAKE: Soft drop off ramp lip', action: 'Inch down gently & clamp brake immediately as tyres drop off lip!', sight: { part: 'door_fl', target: [51.0, 148.60], label: 'DOOR LEVER AT FAR LIP → SOFT DOWN' } }
    },
    '3.09': {
      1: { mark: '⚠️ SUDDEN HAZARD / INSTRUCTOR KNOCK (< 1.0 s reaction!)', mirrorNote: 'NO MIRROR / NO SIGNAL during emergency stop (p.172)!', action: 'Both hands FIRM at 9 & 3 · Hit footbrake HARD immediately!', sight: { part: 'front', target: [13.75, 116.5], label: 'STOP WITHIN STIPULATED DIST (IF #20)' } },
      3: { mark: 'Car stopped completely · Hazard cleared', mirrorNote: 'CENTER MIRROR FIRST: Mandatory post-stop routine (p.172)!', action: 'Check Center Mirror → Signal RIGHT (↓) → Right Mirror → Right Blind Spot!' },
      5: { mark: 'Right Signal ON · Right Mirror checked', mirrorNote: 'B/S RIGHT (~1s): Do not forget post-stop blind spot (4 DP #55)!', action: '1-second Right Blind Spot check → move off briskly & cancel signal!' }
    },
    '3.10': {
      0: { mark: 'Stopped near left kerb on straight 2-lane corridor (Z=167.1, dashed centerline, away from junctions)', mirrorNote: 'R BLIND SPOT (~1s) + FRONT/REAR: Both directions clear', action: 'Signal RIGHT (↓) · Check front, rear & R Blind Spot before Move 1!' },
      1: { mark: 'MOVE 1 (D, p.173): Slow creep + QUICK FULL LOCK RIGHT (≈1¼ turns)', mirrorNote: 'WATCH RIGHT SIDE MIRROR for far kerb approaching!', action: 'Keep ultra-slow speed so full right lock maximizes road width' },
      2: { mark: 'MOVE 1 STOP (p.173 Step 5): FAR KERB appears UNDER RIGHT SIDE MIRROR!', mirrorNote: 'SPOT UNDER R MIRROR: Unwind slightly & STOP before kerb!', action: 'STOP cleanly · Shift R · Check LEFT, RIGHT & REAR windscreen!', sight: { part: 'mirror_r', target: [45.3, 172.8], label: 'FAR KERB UNDER R MIRROR' } },
      3: { mark: 'MOVE 2 (R, p.174): Look out REAR windscreen + FULL LOCK LEFT (≈1¼ turns)', mirrorNote: 'WATCH REAR-RIGHT DOOR for near kerb approaching!', action: 'Creep backward turning full lock LEFT — watch rear kerb!' },
      4: { mark: 'MOVE 2 STOP (p.174 Step 8): REAR KERB appears at MIDDLE OF REAR-RIGHT DOOR!', mirrorNote: 'SPOT AT MID REAR-R DOOR: Unwind & STOP before kerb!', action: 'STOP cleanly · Shift D · Check L/R traffic · Signal RIGHT (↓)!', sight: { part: 'win_rr', target: [46.5, 165.2], label: 'KERB AT MID REAR-R DOOR → STOP' } },
      5: { mark: 'MOVE 3 (D): Front clear into proper Westbound lane (Z=170.5)', mirrorNote: 'CENTER MIRROR: Confirm road clear ahead & behind', action: 'Steer smoothly RIGHT into Westbound lane Z=170.5 & accelerate!' }
    }
  };

  function enrichScenarioSteps(list) {
    list.forEach((sc) => {
      const m = STEP_MARKS[sc.id] || {};
      (sc.steps || []).forEach((st, idx) => {
        const ov = m[idx];
        if (ov) {
          if (ov.mark && !st.mark) st.mark = ov.mark;
          if (ov.mirrorNote && !st.mirrorNote) st.mirrorNote = ov.mirrorNote;
          if (ov.action && !st.action) st.action = ov.action;
          if (ov.sight && !st.sight) st.sight = ov.sight;
        }
        // Smart clean defaults so EVERY single step across all 25 scenarios has structured cues!
        if (!st.mirrorNote && st.focus && st.focus !== 'none') {
          const defaultMirror = {
            left: 'CHECK LEFT MIRROR: Confirm left lane & rear-left kerb clearance',
            right: 'CHECK RIGHT MIRROR: Confirm right lane & side clearance',
            center: 'CHECK CENTER MIRROR: Judge following traffic before speed/lane change',
            bs_left: 'CHECK LEFT BLIND SPOT (~1s): Glance over left shoulder without jerking wheel',
            bs_right: 'CHECK RIGHT BLIND SPOT (~1s): Glance over right shoulder without jerking wheel',
            rear: 'LOOK THROUGH REAR WINDSCREEN (p.132): Mirrors supplement only'
          };
          st.mirrorNote = defaultMirror[st.focus] || '';
        }
      });
    });
  }
  enrichScenarioSteps(STAGE31_SPOTS);
  enrichScenarioSteps(STAGE3_COURSES);

  return {
    stations: CIRCUIT_STATIONS,
    assetAudit: ASSET_AUDIT,
    stage31Spots: STAGE31_SPOTS,
    courses: STAGE3_COURSES,
    checklist: TP_CHECKLIST,
    quiz: STAGE3_QUIZ
  };
})();
