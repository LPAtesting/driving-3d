// routes-data.js — Official BBDC Class 3A Test Routes 1–8 Curriculum Metadata (Handbook pp. 209–212)
// Synced with routes-sim.html after the 8 Dec 2026 three-check rebuild (LTA DataMall GIS layers, OpenStreetMap centre lines,
// Google Street View screenshots; handbook route maps pp. 209–212). Route lengths are measured along the 3D model, whose roads
// now follow the OpenStreetMap centre lines. Speeds and school zones follow the LTA sign and school-zone layers.

window.BBDC_ROUTES = (function () {
  const ROUTES = [
    {
      id: '1',
      code: 'R1',
      title: 'Test Route 1 — Teck Whye Loop',
      shortTitle: 'Route 1 · Teck Whye Loop',
      handbookRef: 'Handbook p. 209 · Corridor A',
      color: '#38bdf8',
      maxSpeed: '70 km/h',
      uturns: 'Phoenix LRT (BP5)',
      distanceKm: '~5.2 km',
      gate50Exit: 'Exit Station 50 straight out perpendicular to Bukit Batok West Ave 5 → Mandatory 2s Stop at Stop Line → Turn LEFT onto Ave 5 (past Zu-Lin Temple) → Right onto Bukit Batok Rd.',
      gate50Return: 'Return along Choa Chu Kang Rd and south on Bukit Batok Rd → Turn LEFT onto Bukit Batok West Ave 5 → move to the right lane → Turn RIGHT across Ave 5 into BBDC Gate 50 (give way to oncoming traffic) → Turn LEFT at Station 50 into circuit toward Stn 20 Zebra Crossing & Main Office.',
      highlights: [
        'Bukit Batok Rd (70 km/h, 3+3 Major Arterial) & Choa Chu Kang Rd (3+3 — a 50 km/h sign covers the first stretch from Choa Chu Kang Way to just past Teck Whye Lane, then 60 km/h): Standard white dashed lanes (no peak yellow bus lane on this BBDC stretch) — keep left in Lane 1 unless overtaking/turning right, and yield to buses exiting Mandatory Give-Way-to-Buses bays on Choa Chu Kang Rd.',
        'Teck Whye Lane (40 km/h LTA Silver Zone): Narrow 1+1 estate loop road with humps, raised zebra crossings and elderly pedestrians. Three STOP lines on this route — where the stem from Choa Chu Kang Rd meets the loop, at the north-west corner of the loop, and at Choa Chu Kang Ave 1 — stay strictly ≤40 km/h!',
        'Choa Chu Kang Ave 1 / Teck Whye Ave (50 km/h): South View Pri and Teck Whye Pri are close by and Teck Whye Ave has a signalised crossing and a hump — watch for children. LTA’s data shows no 40 km/h school zone on these two stretches, so the limit is 50; drive to the conditions.',
        'U-Turn at Phoenix LRT (Choa Chu Kang Rd): Unsignalised median U-turn with white chevrons & dashed give-way lines — form up in extreme right lane early, yield to oncoming 3-lane traffic, and swing cleanly into Lane 2/3 without mounting kerb!'
      ],
      turns: [
        'Exit BBDC Gate 50 straight out (90° perpendicular) → 2s Stop → Turn LEFT onto Bukit Batok West Ave 5 (50)',
        'Turn RIGHT at Bukit Batok Rd / Ave 5 traffic light → Bukit Batok Rd (70, 3+3 white lanes)',
        'Continue straight onto Choa Chu Kang Rd (50 on this first stretch, Red Light Camera near Teck Whye Ln)',
        'Turn LEFT at the unsignalised T-junction into Teck Whye Lane (40 LTA Silver Zone) → STOP 2s where the stem meets the loop → Turn LEFT round the west side of the loop',
        'STOP 2s at the north-west corner of the loop → Turn LEFT → STOP 2s at Choa Chu Kang Ave 1 → Turn RIGHT onto Choa Chu Kang Ave 1 (50)',
        'Turn RIGHT onto Teck Whye Ave (50, signalised crossing & hump) → follow the road round the bends past Teck Whye Crescent',
        'Turn LEFT onto Choa Chu Kang Rd (60) → Unsignalised U-TURN at Phoenix LRT (BP5)',
        'Return straight along Choa Chu Kang Rd (60, Give-Way-to-Buses bays, then 50 from Teck Whye Ln) → Bukit Batok Rd (70)',
        'Turn LEFT onto Bukit Batok West Ave 5 (50) → Turn RIGHT across Ave 5 into BBDC Gate 50 → Turn LEFT into circuit toward Stn 20 / Main Office'
      ],
      traps: [
        { item: '#52', text: 'Fail to stop 2s at the Gate 50 stop line or any of the three Teck Whye Lane STOP lines', pen: 'IF' },
        { item: '#45', text: 'Exceeding 40 km/h inside the Teck Whye Lane Silver Zone (or 50 km/h on Teck Whye Ave)', pen: 'IF' },
        { item: '#67', text: 'Proceed on Red Light at Bukit Batok Rd / CCK Rd (Red Light Camera near Teck Whye Ln)', pen: 'IF' },
        { item: '#41', text: 'Failing to yield to oncoming traffic at unsignalised Phoenix LRT U-turn or buses exiting Mandatory Give-Way bays', pen: 'IF' }
      ]
    },
    {
      id: '2',
      code: 'R2',
      title: 'Test Route 2 — Bukit Batok West Estate',
      shortTitle: 'Route 2 · BB West Estate',
      handbookRef: 'Handbook p. 209 · Corridor B (Friendly Streets)',
      color: '#f97316',
      maxSpeed: '70 km/h',
      uturns: 'Bukit Batok Rd (South of Ave 2)',
      distanceKm: '~4.3 km',
      gate50Exit: 'Exit Station 50 straight out perpendicular to Ave 5 → 2s Stop → Turn LEFT onto Ave 5 → Turn LEFT onto Bukit Batok Rd (70 km/h).',
      gate50Return: 'Return NW along Bukit Batok West Ave 5 (past Bukit Gombak MRT, Blk 395A & Esso) → Turn LEFT into BBDC Gate 50 perpendicular straight road → After turning left into the straight road, turn LEFT at Station 50 into circuit!',
      highlights: [
        'Bukit Batok Rd (70 km/h, 3+3 white lanes — Red Light Cameras at Ave 7 & Ave 2 + Speed Camera south of Ave 2!): Keep ≤70 km/h and change lanes progressively Lane 1 → Lane 2 → Lane 3 (full M-S-M-BS per lane!) well before the signalised U-turn pocket.',
        'Bukit Batok West Ave 2 (60 km/h road with a marked School Zone outside Hong Kah Pri / Dunearn Sec — slow right down there; LTA’s sign data shows no “40 When Lights Flash” sign on this stretch) → Ave 4 (1+1 50 km/h with speed regulating strips, mid-block signalised crossing & unsignalised STOP T-junction exiting Ave 4): Watch for raised zebra crossings.',
        'LTA Friendly Streets (40 km/h — St 33 raised white concrete median & yellow chevrons, St 32 & St 31): Green-marked gateways, raised crossings, humps, STOP lines exiting St 33 onto St 32 and exiting St 32 onto St 31, and the signalised pedestrian crossing outside Hong Kah North CC. On this route Ave 5 (north of St 31, past Blk 395A) is 50 km/h; the 40 km/h Friendly Street part of Ave 5 is south of St 31, beside Bukit Gombak MRT.',
        'Coming back into BBDC from Ave 5 NW-bound: Turn LEFT (90°) into Gate 50 straight road, then turn LEFT at Station 50 past the Workshop toward Zebra Crossing 20!'
      ],
      turns: [
        'Exit BBDC Gate 50 straight out (90° perpendicular) → 2s Stop → Turn LEFT onto Bukit Batok West Ave 5 (50)',
        'Turn LEFT onto Bukit Batok Rd southbound (70, Speed Camera ahead) → Progressive lane change to rightmost lane',
        'U-TURN on Bukit Batok Rd (south of Ave 2) → Return northbound on Bukit Batok Rd (70)',
        'Turn RIGHT onto Bukit Batok West Ave 2 (60, School Zone outside Hong Kah Pri / Dunearn Sec — slow down)',
        'Turn LEFT at unsignalised junction onto Bukit Batok West Ave 4 (50) → RIGHT into Bukit Batok St 33 (40 Friendly Street, raised white median & humps)',
        'STOP 2s at St 33 / St 32 → Turn RIGHT onto Bukit Batok St 32 (40) → STOP 2s at St 32 / St 31 → Turn LEFT onto St 31 (40, Hong Kah N CC crossing & raised zebra) toward Bukit Gombak MRT',
        'Turn LEFT onto Bukit Batok West Ave 5 (50 — signalised crossing at Blk 395, then past Esso & BBDC frontage)',
        'Turn LEFT into BBDC Gate 50 perpendicular straight road → Turn LEFT at Station 50 into circuit toward Main Office'
      ],
      traps: [
        { item: '#38', text: 'Cutting across 2 lanes at once on Bukit Batok Rd to reach U-turn pocket (watch Speed Camera ≤70 km/h!)', pen: 'IF' },
        { item: '#42', text: 'Fail to give way to pedestrians at Friendly Street raised zebra crossings (St 31/32/33)', pen: 'IF' },
        { item: '#52', text: 'Rolling through the STOP line at St 33 / St 32, St 32 / St 31 or Gate 50', pen: 'IF' },
        { item: '#45', text: 'Exceeding 40 km/h on Friendly Street or School Zone stretch', pen: 'IF' }
      ]
    },
    {
      id: '3',
      code: 'R3',
      title: 'Test Route 3 — CCK Way & Teck Whye',
      shortTitle: 'Route 3 · CCK Way & Teck Whye',
      handbookRef: 'Handbook p. 210 · Corridor A (Teck Whye)',
      color: '#a78bfa',
      maxSpeed: '70 km/h',
      uturns: 'Phoenix LRT (BP5)',
      distanceKm: '~5.4 km',
      gate50Exit: 'Exit Station 50 straight out perpendicular to Ave 5 → 2s Stop → Turn LEFT onto Ave 5 → Right onto Bukit Batok Rd.',
      gate50Return: 'Return along Choa Chu Kang Rd and south on Bukit Batok Rd → Turn LEFT onto Bukit Batok West Ave 5 → move to the right lane → Turn RIGHT across Ave 5 into BBDC Gate 50 (give way to oncoming traffic) → Turn LEFT at Station 50 into circuit toward Stn 20 Zebra Crossing & Main Office.',
      highlights: [
        'Choa Chu Kang Way (60 km/h, 2+2 Arterial past ITE College West & Teck Whye LRT / Keat Hong LRT): Watch for elevated BPLRT viaduct piers & heavy bus traffic.',
        'Right turn from CCK Way onto CCK Ave 1 (Keat Hong LRT): Protected right-turn arrow junction — never rush a blinking green arrow!',
        'Teck Whye Ave (50 km/h, signalised crossing by Teck Whye Pri — watch for children) → RIGHT into Teck Whye Lane (40 km/h LTA Silver Zone): turn LEFT at the loop, follow the east side round the bends, turn LEFT down the stem, then STOP 2s at Choa Chu Kang Rd — left turn only!',
        'Unsignalised U-Turn at Phoenix LRT → Return along Choa Chu Kang Rd (60, Give-Way-to-Buses bays; 50 from Teck Whye Ln) & Bukit Batok Rd (70, standard white lanes).'
      ],
      turns: [
        'Exit BBDC Gate 50 straight out (90° perpendicular) → 2s Stop → Turn LEFT onto Bukit Batok West Ave 5 (50)',
        'Turn RIGHT onto Bukit Batok Rd (70, 3+3 white lanes) → Turn LEFT onto Choa Chu Kang Way (60)',
        'Turn RIGHT at Keat Hong LRT onto Choa Chu Kang Ave 1 (50)',
        'Turn RIGHT onto Teck Whye Ave (50, signalised crossing) → Turn RIGHT into Teck Whye Lane (40 LTA Silver Zone)',
        'Turn LEFT at the loop → follow the east side round the bends (humps, bus stops) → Turn LEFT down the stem → STOP 2s at Choa Chu Kang Rd',
        'Turn LEFT onto Choa Chu Kang Rd (50 for the first 100 m, then 60) → Unsignalised U-TURN at Phoenix LRT (BP5)',
        'Return straight along Choa Chu Kang Rd (60, then 50 from the Red Light Camera near Teck Whye Ln) → Bukit Batok Rd (70)',
        'Turn LEFT onto Bukit Batok West Ave 5 (50) → Turn RIGHT across Ave 5 into BBDC Gate 50 → Turn LEFT into circuit'
      ],
      traps: [
        { item: '#66', text: 'Crossing stop line on blinking green right arrow at CCK Way / CCK Ave 1', pen: '8 DP' },
        { item: '#41', text: 'Failing to yield to oncoming traffic at unsignalised Phoenix LRT U-turn or exiting buses on CCK Rd', pen: 'IF' },
        { item: '#52', text: 'Fail to stop 2s at Gate 50 or at the Teck Whye Lane STOP line before Choa Chu Kang Rd', pen: 'IF' },
        { item: '#45', text: 'Exceeding 40 km/h inside the Teck Whye Lane Silver Zone (or 50 km/h on Teck Whye Ave)', pen: 'IF' },
        { item: '#51a', text: 'Wide turn at Phoenix LRT U-turn (mounting kerb = IF)', pen: '2 DP (1st free)' }
      ]
    },
    {
      id: '4',
      code: 'R4',
      title: 'Test Route 4 (NEW) — Brickland / Keat Hong',
      shortTitle: 'Route 4 · Brickland / Keat Hong',
      handbookRef: 'Handbook p. 210 · Corridor C + St 34 Return Loop',
      color: '#34d399',
      maxSpeed: '60 km/h',
      uturns: 'Choa Chu Kang Ave 7',
      distanceKm: '~6.1 km',
      gate50Exit: 'Exit Station 50 straight out perpendicular to Ave 5 → 2s Stop → Turn LEFT onto Ave 5 → Go STRAIGHT across Bukit Batok Rd onto Brickland Rd.',
      gate50Return: 'Return straight across Bukit Batok Rd onto Ave 5 → Right onto Ave 7 → Left onto St 32 → Left onto St 34 → Left onto Ave 5 (NW) → Turn LEFT into Gate 50 straight road → Turn LEFT into circuit!',
      highlights: [
        'Straight across Bukit Batok Rd into Brickland Rd (60 km/h, 3+3 Arterial under elevated JRL viaduct — watch median Red Light Camera at CCK Ave 6!): Keep centered in lane across the wide signalised junction without drifting!',
        'CCK Grove (50, with a marked School Zone stretch after the signalised CCK Ave 7 junction — slow down) → CCK Way (60, 2+2) → CCK Ave 1 / CCK Ave 7 (confirmed signalised junction with yellow box!) → Signalised CCK Ave 7 / Keat Hong Link U-Turn.',
        'Handbook p. 210 Return Loop (Ave 5 → Right onto Ave 7 → Left onto St 32 → Left onto St 34 → Left onto Ave 5): Loops around St. Anthony’s Pri (School Zone — 40 km/h When Lights Flash — plus a mid-block signalised crossing on St 34!) so you approach BBDC on your LEFT and execute the exact two-left-turn Gate 50 return!',
        'Bukit Batok St 32 / St 34: St 32 is the through road here (the STOP line is for traffic leaving St 34), so slow down, check both ways and turn LEFT without a compulsory stop. Then watch the St. Anthony’s Primary Gate D mid-block signalised pedestrian crossing 40–60 m along St 34.'
      ],
      turns: [
        'Exit BBDC Gate 50 straight out (90° perpendicular) → 2s Stop → Turn LEFT onto Bukit Batok West Ave 5 (50)',
        'Go STRAIGHT across Bukit Batok Rd onto Brickland Rd (60, 3+3 under JRL viaduct)',
        'Turn RIGHT onto Choa Chu Kang Grove (50, School Zone stretch) → LEFT onto Choa Chu Kang Way (60)',
        'Turn LEFT onto Choa Chu Kang Ave 1 (50) → LEFT at signalised junction onto Choa Chu Kang Ave 7 (50) → Signalised U-TURN at Keat Hong Link',
        'Turn LEFT onto CCK Ave 1 (50) → LEFT onto CCK Ave 6 (50) → LEFT onto Brickland Rd (60, Red Light Camera at Ave 6)',
        'Go STRAIGHT across Bukit Batok Rd onto Ave 5 → Turn RIGHT at Ave 5 / Ave 7 onto Bukit Batok West Ave 7 (40 School Zone)',
        'Turn LEFT onto St 32 (School Zone, 40 When Lights Flash, St. Anthony’s Pri) → Turn LEFT onto St 34 (same School Zone, signalised school crossing) → LEFT onto Ave 5 (50 NW)',
        'Turn LEFT into BBDC Gate 50 perpendicular straight road → Turn LEFT at Station 50 into circuit'
      ],
      traps: [
        { item: '#52', text: 'Fail to make a full 2s stop at the Gate 50 stop line', pen: 'IF' },
        { item: '#67', text: 'Running red light at Brickland Rd / CCK Ave 6 (Red Light Camera) or St. Anthony’s St 34 school crossing', pen: 'IF' },
        { item: '#53', text: 'Wrong lane selection before CCK Ave 7 U-turn pocket (watch yellow box at CCK Ave 1 / Ave 7)', pen: 'IF' },
        { item: '#45', text: 'Exceeding 40 km/h through the Ave 7 / St 32 / St 34 School Zone return loop', pen: 'IF' }
      ]
    },
    {
      id: '5',
      code: 'R5',
      title: 'Test Route 5 — Bukit Batok West Estate Loop',
      shortTitle: 'Route 5 · BB West Loop',
      handbookRef: 'Handbook p. 211 · Corridor B (St 31→32→33→Ave 4→Ave 7)',
      color: '#f43f5e',
      maxSpeed: '70 km/h',
      uturns: 'Bukit Batok Rd (South of Ave 2)',
      distanceKm: '~5.6 km',
      gate50Exit: 'Exit Station 50 straight out perpendicular to Ave 5 → 2s Stop → Turn LEFT onto Ave 5 → Turn LEFT onto Bukit Batok Rd.',
      gate50Return: 'Return east along Bukit Batok West Ave 7 → Turn LEFT at Ave 5 / Ave 7 onto Bukit Batok West Ave 5 (NW) → Turn LEFT into BBDC Gate 50 perpendicular straight road → Turn LEFT at Station 50 into circuit!',
      highlights: [
        'Full Corridor B Estate Loop (Handbook p. 211): Bukit Batok Rd (70, Red Light Cameras at Ave 7 & Ave 2 + Speed Camera!) signalised U-turn → Ave 2 (60, Hong Kah Pri / Dunearn Sec) → Ave 5 (Bukit Gombak MRT) → St 31 → St 32 → St 33 (raised white median!) → Ave 4 → Ave 7 → Ave 5!',
        'Several 40 km/h stretches (Ave 5 Friendly Street beside Bukit Gombak MRT, St 31 / St 32 / St 33 Friendly Streets, Ave 7 School Zone by St. Anthony’s Pri), plus the Ave 2 School Zone outside Hong Kah Pri, the Hong Kah North CC & Ave 4 mid-block signalised crossings and the Ave 7 raised zebra — hold ≤40 km/h in every marked zone!',
        'Approaches BBDC from Ave 7 → Left at Ave 5 / Ave 7 onto Ave 5 → Left into Gate 50 perpendicular straight road → Left into circuit!'
      ],
      turns: [
        'Exit BBDC Gate 50 straight out (90° perpendicular) → 2s Stop → Turn LEFT onto Bukit Batok West Ave 5 (50)',
        'Turn LEFT onto Bukit Batok Rd southbound (70, Red Light Cameras at Ave 7 & Ave 2 + Speed Camera) → Signalised U-TURN south of Ave 2',
        'Turn RIGHT onto Bukit Batok West Ave 2 (60, School Zone outside Hong Kah Pri / Dunearn Sec — slow down) → LEFT onto Bukit Batok West Ave 5 (50 for 200 m, then 40 Friendly Street)',
        'Pass Bukit Gombak MRT → Turn LEFT onto Bukit Batok St 31 (40, Hong Kah N CC crossing & raised zebra) → Turn RIGHT onto St 32 (40)',
        'Turn LEFT onto Bukit Batok St 33 (40, raised white median & humps) → STOP 2s & turn RIGHT onto Bukit Batok West Ave 4 (50, mid-block signalised crossing)',
        'Turn RIGHT onto Bukit Batok West Ave 7 eastbound (50 with a raised zebra, then 40 School Zone from St 32)',
        'Turn LEFT at Ave 5 / Ave 7 onto Bukit Batok West Ave 5 (50 NW past Esso & BBDC frontage)',
        'Turn LEFT into BBDC Gate 50 perpendicular straight road → Turn LEFT at Station 50 into circuit'
      ],
      traps: [
        { item: '#42', text: 'Fail to yield to pedestrians at crossings outside Bukit Gombak MRT, Hong Kah North CC & Ave 7 raised zebra', pen: 'IF' },
        { item: '#52', text: 'Rolling stop at St 33 / Ave 4 STOP sign or Gate 50', pen: 'IF' },
        { item: '#38', text: 'Rushing lane changes on Bukit Batok Rd before the U-turn (watch Red Light & Speed Cameras ≤70 km/h)', pen: 'IF' },
        { item: '#45', text: 'Speeding over 40 km/h in Friendly Streets (St 31/32/33) or School Zones', pen: 'IF' }
      ]
    },
    {
      id: '6',
      code: 'R6',
      title: 'Test Route 6 (NEW) — Reverse Brickland',
      shortTitle: 'Route 6 · Reverse Brickland',
      handbookRef: 'Handbook p. 211 · Corridor C + Ave 7 / BB Rd Return',
      color: '#2dd4bf',
      maxSpeed: '70 km/h',
      uturns: 'CCK Way / CCK Ave 1 (Keat Hong LRT)',
      distanceKm: '~5.7 km',
      gate50Exit: 'Exit Station 50 straight out perpendicular to Ave 5 → 2s Stop → Turn LEFT onto Ave 5 → Straight across Bukit Batok Rd onto Brickland Rd.',
      gate50Return: 'Return straight across Bukit Batok Rd onto Ave 5 → Right at Ave 5 / Ave 7 onto Ave 7 → Right onto Bukit Batok Rd (Red Light Camera at Ave 7!) → Right onto Ave 5 (dedicated right-turn green arrow!) → Turn RIGHT across Ave 5 into BBDC Gate 50 (give way to oncoming traffic) → Turn LEFT into circuit!',
      highlights: [
        'Reverse of Route 4: Brickland Rd (60, 3+3 under JRL viaduct — Red Light Camera at CCK Ave 6!) → CCK Ave 6 (50) → CCK Ave 1 (50) → Signalised U-turn at Keat Hong LRT (CCK Way / CCK Ave 1) → CCK Ave 7 (50) → Right at signalised CCK Grove / Ave 7 → Brickland Rd!',
        'Keat Hong LRT U-turn: Signalised multi-lane intersection with protected right-turn arrow — watch oncoming traffic, yellow box & LRT viaduct pillar sightlines.',
        'Exact Handbook p. 211 Return: Straight onto Ave 5 → Right onto Ave 7 (40 School Zone as far as St 32, then 50 with a raised zebra) → Right onto Bukit Batok Rd (70 km/h, Red Light Camera at Ave 7!) → Dedicated right-turn arrow onto Ave 5 → RIGHT across Ave 5 into Gate 50 → Turn LEFT into circuit!'
      ],
      turns: [
        'Exit BBDC Gate 50 straight out (90° perpendicular) → 2s Stop → Turn LEFT onto Bukit Batok West Ave 5 (50)',
        'Go STRAIGHT across Bukit Batok Rd onto Brickland Rd (60, 3+3, Red Light Camera at CCK Ave 6)',
        'Turn RIGHT onto Choa Chu Kang Ave 6 (50) → RIGHT onto Choa Chu Kang Ave 1 (50)',
        'U-TURN at signalised Choa Chu Kang Way / CCK Ave 1 (Keat Hong LRT)',
        'Turn LEFT at signalised CCK Ave 1 / Ave 7 onto CCK Ave 7 (50) → RIGHT at signalised CCK Grove / Ave 7 onto CCK Grove (50) → LEFT onto Brickland Rd (60)',
        'Go STRAIGHT across Bukit Batok Rd onto Ave 5 → Turn RIGHT at Ave 5 / Ave 7 onto Bukit Batok West Ave 7 (40 School Zone → 50 from St 32, raised zebra)',
        'Turn RIGHT onto Bukit Batok Rd northbound (70, Red Light Camera at Ave 7; keep left then form up right) → RIGHT onto Bukit Batok West Ave 5 (50)',
        'Turn RIGHT across Ave 5 into BBDC Gate 50 → Turn LEFT at Station 50 into circuit'
      ],
      traps: [
        { item: '#67', text: 'Running red light at Brickland / CCK Ave 6 (Red Light Cam), Keat Hong LRT U-turn, or Bukit Batok Rd / Ave 7 (Red Light Cam)', pen: 'IF' },
        { item: '#38', text: 'Abrupt multi-lane cut from Bukit Batok Rd (70) to the right-turn pocket for Ave 5', pen: 'IF' },
        { item: '#52', text: 'Fail to stop 2s at Gate 50 exit stop line', pen: 'IF' },
        { item: '#55', text: 'Skipping left/right blind spot before right turn off Ave 7 onto Bukit Batok Rd', pen: '4 DP (2 free)' }
      ]
    },
    {
      id: '7',
      code: 'R7',
      title: 'Test Route 7 — Ave 7 / St 32 / St 31 / Ave 2',
      shortTitle: 'Route 7 · Ave 7 / St 32 / Ave 2',
      handbookRef: 'Handbook p. 212 · Corridor B (Friendly Streets)',
      color: '#facc15',
      maxSpeed: '70 km/h',
      uturns: 'Bukit Batok Rd (South of Ave 2)',
      distanceKm: '~6.0 km',
      gate50Exit: 'Exit Station 50 straight out perpendicular to Ave 5 → 2s Stop → Turn LEFT onto Ave 5 → Turn LEFT onto Bukit Batok Rd → Turn LEFT onto Bukit Batok West Ave 7.',
      gate50Return: 'After the U-turn go north on Bukit Batok Rd → Turn RIGHT onto Bukit Batok West Ave 7 (Red Light Camera at Ave 7!) → Turn LEFT at Ave 5 / Ave 7 onto Bukit Batok West Ave 5 (NW, past Esso) → Turn LEFT into BBDC Gate 50 perpendicular straight road → Turn LEFT at Station 50 into circuit (Handbook p. 212)!',
      highlights: [
        'Friendly Street & School Zone run: Ave 7 → St 32 (St. Anthony’s Pri School Zone, 40 When Lights Flash) → St 31 (40, Hong Kah N CC) → Ave 5 (40 Friendly Street beside Bukit Gombak MRT) → Ave 2 (School Zone outside Hong Kah Pri / Dunearn Sec) — hold ≤40 km/h in every marked zone and expect humps and raised crossings!',
        'Bukit Batok St 32 / St 31: St 32 ends at a STOP line — full 2s stop, then turn LEFT onto St 31 toward Bukit Gombak MRT.',
        'Bukit Batok Rd (70 km/h, Red Light Cameras at Ave 7 & Ave 2 + Speed Camera south of Ave 2!): After turning LEFT from Ave 2, move one lane at a time (full M-S-M-BS per lane!) to the right lane for the signalised U-turn, then again for the RIGHT turn onto Ave 7.',
        'Return: Ave 7 → LEFT onto Ave 5 → LEFT into Gate 50 → LEFT into circuit. BBDC is on your left, so you do not cross oncoming traffic to enter.'
      ],
      turns: [
        'Exit BBDC Gate 50 straight out (90° perpendicular) → 2s Stop → Turn LEFT onto Bukit Batok West Ave 5 (50)',
        'Turn LEFT onto Bukit Batok Rd southbound (70) → Turn LEFT onto Bukit Batok West Ave 7 (50)',
        'Pass Ave 4 → Turn RIGHT into Bukit Batok St 32 (40, St. Anthony’s Pri & speed humps)',
        'Continue along St 32 past St 34 and St 33 → STOP 2s at St 32 / St 31 → Turn LEFT onto Bukit Batok St 31 (40, raised zebra & Hong Kah N CC crossing)',
        'Turn RIGHT at Bukit Gombak MRT onto Bukit Batok West Ave 5 (40 Friendly Street, 50 for the last 200 m) → follow the bends → Turn RIGHT onto Bukit Batok West Ave 2 (60, School Zone outside Hong Kah Pri / Dunearn Sec — slow down)',
        'Turn LEFT onto Bukit Batok Rd southbound (70, Speed Camera ahead) → Signalised U-TURN south of Ave 2',
        'Go north on Bukit Batok Rd (70) past Ave 2 → Turn RIGHT onto Bukit Batok West Ave 7 (Red Light Camera at Ave 7)',
        'Pass Ave 4 (50, raised zebra) and St 32 (40 School Zone from here) → Turn LEFT at Ave 5 / Ave 7 onto Bukit Batok West Ave 5 (50 NW past Esso & BBDC frontage)',
        'Turn LEFT into BBDC Gate 50 perpendicular straight road → Turn LEFT at Station 50 into circuit'
      ],
      traps: [
        { item: '#52', text: 'Rolling through the STOP line at St 32 / St 31 or Gate 50', pen: 'IF' },
        { item: '#45', text: 'Exceeding 40 km/h past St. Anthony’s Pri or on the Friendly Streets, or not slowing for the Hong Kah Pri School Zone (or >70 km/h past Bukit Batok Rd Speed Camera)', pen: 'IF' },
        { item: '#67', text: 'Running red light at Bukit Batok Rd / Ave 7 or Ave 2 (Red Light Cameras)', pen: 'IF' },
        { item: '#38', text: 'Cutting across 2 lanes at once on Bukit Batok Rd before the U-turn or before the right turn onto Ave 7', pen: 'IF' },
        { item: '#42', text: 'Not yielding to school children or pedestrians at raised zebra crossings (St 31/32 & Ave 7)', pen: 'IF' }
      ]
    },
    {
      id: '8',
      code: 'R8',
      title: 'Test Route 8 — Reverse Teck Whye / CCK Way',
      shortTitle: 'Route 8 · Reverse Teck Whye',
      handbookRef: 'Handbook p. 212 · Corridor A (Reverse R3)',
      color: '#c084fc',
      maxSpeed: '70 km/h',
      uturns: 'Phoenix LRT (BP5)',
      distanceKm: '~5.8 km',
      gate50Exit: 'Exit Station 50 straight out perpendicular to Ave 5 → 2s Stop → Turn LEFT onto Ave 5 → Right onto Bukit Batok Rd.',
      gate50Return: 'From Choa Chu Kang Way turn RIGHT onto Bukit Batok Rd (south) → Turn LEFT onto Bukit Batok West Ave 5 → move to the right lane → Turn RIGHT across Ave 5 into BBDC Gate 50 (give way to oncoming traffic) → Turn LEFT at Station 50 into circuit toward Stn 20 Zebra Crossing & Main Office.',
      highlights: [
        'Reverses Route 3: Phoenix LRT unsignalised U-turn → RIGHT at the lights into Teck Whye Ave → Teck Whye Lane loop → CCK Ave 1 → CCK Way → Bukit Batok Rd!',
        'Watch Mandatory Give-Way-to-Buses boxes & Red Light Camera on Choa Chu Kang Rd (standard 3+3 white lanes, no peak yellow bus lane on this stretch).',
        'Teck Whye Lane (40 km/h LTA Silver Zone, humps, raised zebra crossings, elderly pedestrians): turn LEFT off Teck Whye Ave, go round the east side of the loop, stay on the loop past the stem, round the west side, STOP 2s at the north-west corner, then STOP 2s again at Choa Chu Kang Ave 1 before turning LEFT onto Choa Chu Kang Ave 1 (50 km/h, South View Pri close by)!'
      ],
      turns: [
        'Exit BBDC Gate 50 straight out (90° perpendicular) → 2s Stop → Turn LEFT onto Bukit Batok West Ave 5 (50)',
        'Turn RIGHT onto Bukit Batok Rd (70, 3+3 white lanes) → Straight onto Choa Chu Kang Rd (50 at first, 60 from just past Teck Whye Ln; Red Light Camera near Teck Whye Ln)',
        'Unsignalised U-TURN at Phoenix LRT (BP5) → Return along Choa Chu Kang Rd (60, Give-Way-to-Buses bays)',
        'Move to the right lane → Turn RIGHT at the lights onto Teck Whye Ave (50, hump & signalised crossing) → follow the bends → Turn LEFT into Teck Whye Lane (40 LTA Silver Zone)',
        'Turn LEFT at the loop → round the east side → stay on the loop past the stem → round the west side → STOP 2s at the north-west corner → Turn LEFT',
        'STOP 2s at Choa Chu Kang Ave 1 → Turn LEFT onto Choa Chu Kang Ave 1 (50, South View Pri close by) → LEFT onto Choa Chu Kang Way (60, 2+2)',
        'Turn RIGHT onto Bukit Batok Rd (70, 3+3 white lanes)',
        'Turn LEFT onto Bukit Batok West Ave 5 (50) → Turn RIGHT across Ave 5 into BBDC Gate 50 → Turn LEFT into circuit'
      ],
      traps: [
        { item: '#41', text: 'Failing to yield to oncoming traffic at unsignalised Phoenix LRT U-turn or buses exiting Mandatory Give-Way bays', pen: 'IF' },
        { item: '#67', text: 'Running red light at Teck Whye Ave / CCK Rd or CCK Rd Red Light Camera', pen: 'IF' },
        { item: '#52', text: 'Fail to stop 2s at Gate 50 or at either Teck Whye Lane STOP line (north-west corner and Choa Chu Kang Ave 1)', pen: 'IF' },
        { item: '#38', text: 'Skipping blind-spot check during rapid lane changes before Phoenix LRT U-turn', pen: 'IF' }
      ]
    }
  ];

  return { ROUTES };
})();
