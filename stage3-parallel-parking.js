// stage3-parallel-parking.js — 14 Dec 2026: parallel parking (3.05) rebuilt on top of stage3-survey-drills.js.
//  - starts in D (the gear only goes to R at the GSM step), every stage has Gear · Signal · Mirrors twice · blind spots
//  - the 4-step move-out from the handbook (p.158-159) is back: forward a little, reverse on full lock left to the
//    yellow stopper, then forward on full lock right into the lane
//  - every step carries "fix": what to do when it goes wrong in the test
//  - curbGauge: the 3D view shows the live distance from the left wheels to the kerb
// Exit path checked in node against the lot pp4_e kerbs: nose 0.5 m clear of the front kerb corner, tail 0.12 m clear
// of the back kerb, rear tyre about 0.2 m short of the stopper.
(function () {
  const D = window.BBDC_STAGE3;
  if (!D) return;
  const all = [].concat(D.stage31Spots || [], D.courses || []);
  const s = all.find((x) => x.id === '3.05');
  if (!s) return;

  const KERB_STONES = {
    part: 'wheel_rl', to: [111.6, 130.35], tol: 0.1, n: 2, label: '2 kerbs to the lot',
    corner: [113.42, 130.4], cornerTag: 'LOT',
    // 16 Dec 2026: stones as measured on the satellite view (corner piece 0.74 m, then full 0.93 m stones)
    stones: [[113.42, 130.4, null, 'corner'], [112.93, 130.35, '1', 'count'], [112.1, 130.35, '2', 'mark']]
  };
  const kc = (ref) => Object.assign({}, KERB_STONES, { ref });
  const LR = 'LR';

  s.subtitle = 'Drive forward past the lot, stop 1.2 m from the kerb, reverse in on three turning points, then the 4-step move-out. Gear, signal and mirrors twice at every stage, with the fix for every mistake.';
  s.curbGauge = 'L';

  s.kinematics = {
    start: { x: 108.4, z: 128.15, yaw: -90, gear: 'D', frame: 'survey' },
    maneuvers: [
      { op: 'hold', dur: 3.2, gear: 'D', brake: 1 },                                                              // 0 start, tilt left mirror
      { op: 'hold', dur: 5.6, gear: 'R', brake: 1 },                                                              // 1 GSM, mirrors twice
      { op: 'straight', dist: 1.81, v0: 0, v1: 0, vPeak: 0.7, gear: 'R', brake: 0 },                              // 2 reverse straight
      { op: 'hold', dur: 4.2, gear: 'R', brake: 1 },                                                              // 3 1st point
      { op: 'turn', dir: 'L', arcDeg: 35.63, steerMag: 720, v0: 0, v1: 0, vPeak: 0.7, gear: 'R', rampIn: 0.08, rampOut: 0.08 }, // 4
      { op: 'straight', dist: 3.4, v0: 0, v1: 0, vPeak: 0.8, gear: 'R', brake: 0 },                               // 5 to the white line
      { op: 'hold', dur: 2.6, gear: 'R', brake: 1 },                                                              // 6 3rd point
      { op: 'turn', dir: 'R', arcDeg: 35.63, steerMag: 720, v0: 0, v1: 0, vPeak: 0.7, gear: 'R', rampIn: 0.08, rampOut: 0.08 }, // 7
      { op: 'straight', dist: 0.3, v0: 0, v1: 0, vPeak: 0.35, gear: 'R', brake: 0 },                              // 8 a little more
      { op: 'hold', dur: 2.2, gear: 'P', hb: 1, brake: 1 },                                                       // 9 parked
      { op: 'hold', dur: 5.0, gear: 'D', hb: 0, brake: 1 },                                                       // 10 move out A: GSM
      { op: 'straight', dist: 1.0, v0: 0, v1: 0, vPeak: 0.5, gear: 'D', brake: 0 },                               // 11 forward a little
      { op: 'hold', dur: 4.6, gear: 'R', brake: 1 },                                                              // 12 move out B: GSM
      { op: 'turn', dir: 'L', arcDeg: 12, steerMag: 720, v0: 0, v1: 0, vPeak: 0.45, gear: 'R', rampIn: 0.12, rampOut: 0.14 },   // 13 full lock left to the stopper
      { op: 'hold', dur: 5.4, gear: 'D', brake: 1 },                                                              // 14 move out C: GSM
      { op: 'turn', dir: 'R', arcDeg: 38, steerMag: 720, v0: 0, v1: 1.0, gear: 'D', rampIn: 0.1, rampOut: 0.1 },  // 15 full lock right
      { op: 'turn', dir: 'L', arcDeg: 50, steerMag: 620, v0: 1.0, v1: 1.8, gear: 'D', rampIn: 0.12, rampOut: 0.12 }, // 16 into the lane
      { op: 'straight', dist: 3.0, v0: 1.8, v1: 2.6, gear: 'D' }                                                  // 17
    ]
  };

  const MIR1 = 'MIRRORS 1st time: centre → left → right';
  const MIR2 = 'MIRRORS 2nd time: centre → left → right, then the blind spot';
  s.steps = [
    { seg: 0, frac: 0, hb: 0, sig: 0, focus: 'center',
      title: 'START · PARALLEL · 1.2 m FROM THE LEFT KERB · GEAR D',
      desc: 'Stop parallel to the kerb, slightly ahead of the lot, towards the centre line but inside your lane. Footbrake on, still in D.',
      mark: 'KERB gauge: left wheels about 1.2 m from the kerb (1.1 to 1.3 m)',
      mirrorNote: 'RIGHT MIRROR: a small gap to the centre line',
      fix: 'Under 1 m from the kerb, or over the centre line? Nothing counts yet: drive on, come back and stop again at about 1.2 m. Starting closer means the turn must start later (about 1 stone from 0.65 m).' },
    { seg: 0, frac: 0.45, hb: 0, sig: 0, focus: 'left', mirrorTilt: 'L',
      title: 'TILT THE LEFT MIRROR DOWN (LEFT ONLY)',
      desc: 'Mirror switch to L, press down until the left rear wheel and the kerb stones fill the lower half of the mirror. Watch the mirror glass move.',
      mark: 'Left rear wheel AND the kerb next to it visible in the left mirror',
      action: 'Left mirror down',
      fix: 'Wheel not in view? Tilt further down. Kerb stones behind the car not in view? Tilt a little outwards. Do it now, while stopped.' },
    { seg: 1, frac: 0, hb: 0, sig: 1, focus: 'center', mirrorTilt: 'L',
      title: 'GEAR R · SIGNAL LEFT',
      desc: 'Footbrake firm, select R, signal left.',
      action: 'Footbrake · R · signal left',
      fix: 'Signalled right by mistake? Cancel it and signal left before you move. Gear still in D? The car will creep forward: footbrake, then R.' },
    { seg: 1, frac: 0.3, hb: 0, sig: 1, focus: 'left', mirrorTilt: 'L',
      title: 'MIRROR CHECK 1 OF 2',
      desc: 'Centre mirror, left mirror (kerb and wheel), right mirror.',
      mirrorNote: MIR1,
      fix: 'Saw something? Keep the footbrake on and wait. Start both mirror checks again once it is clear.' },
    { seg: 1, frac: 0.62, hb: 0, sig: 1, focus: 'bs_right', mirrorTilt: 'L',
      title: 'MIRROR CHECK 2 OF 2 · BOTH BLIND SPOTS · REAR WINDSCREEN',
      desc: 'Mirrors again, left blind spot, right blind spot, then turn and look through the rear windscreen.',
      mirrorNote: MIR2,
      fix: 'Car or person behind or beside you? Wait with the footbrake on, then repeat the checks. Missing a check is 4 DP (fail to confirm safety).' },
    { seg: 2, frac: 0.12, hb: 0, sig: 1, focus: 'left', mirrorTilt: 'L',
      title: 'REVERSE STRAIGHT · LEFT MIRROR ON THE KERB STONES',
      desc: 'Creep back. The left rear wheel runs along the black and white stones towards the corner of the lot. The kerb gauge should stay at about 1.2 m.',
      mark: 'Kerb gauge steady at about 1.2 m',
      sight: { part: 'wheel_rl', target: [111.55, 130.35], label: 'WHEEL TO 2 KERBS BEFORE THE LOT' },
      kerbCount: kc('next'),
      fix: 'Gauge falling (car drifting to the kerb)? Stop, then creep back with a touch of right lock until it is back at 1.2 m, and straighten. Gauge rising? A touch of left lock.' },
    { seg: 3, frac: 0, hb: 0, sig: 1, focus: 'left', mirrorTilt: 'L',
      title: '1ST POINT: 2 KERBS BEFORE THE LOT → STOP',
      desc: 'Left rear wheel about two kerb stones short of the lot opening. The tail of the car is then a little over one stone from it.',
      mark: 'Left rear wheel about 2 KERB STONES before the lot opening (meeting point lit on the kerb)',
      action: 'Stop',
      sight: { part: 'wheel_rl', target: [113.38, 130.35], label: '2 KERBS TO THE LOT' },
      kerbCount: kc('step'),
      fix: 'Rolled past the mark? Do not turn late: select D, drive forward until the wheel is back at 2 stones, then redo GSM. The range that works is 1⅝ to 2¼ stones; turning at the last stone puts the rear wheels on the stopper before the car is straight.' },
    { seg: 3, frac: 0.42, hb: 0, sig: 1, focus: 'bs_right', mirrorTilt: LR,
      title: 'TILT THE RIGHT MIRROR DOWN · MIRRORS TWICE · RIGHT BLIND SPOT',
      desc: 'You need the right mirror for the next two points. Tilt it, then mirrors twice, right blind spot and rear: the nose is about to swing out over the centre line.',
      mark: 'Right rear wheel visible in the right mirror',
      mirrorNote: 'MIRRORS TWICE, then RIGHT BLIND SPOT: the nose swings about 0.7 m over the centre line',
      fix: 'Traffic coming in the other half? Hold here with the footbrake on until it has passed, then check twice again.' },
    { seg: 4, frac: 0.03, hb: 0, sig: 1, focus: 'right', mirrorTilt: LR,
      title: 'FULL LOCK LEFT WHILE CREEPING',
      desc: 'Wind to full lock left (1¼ turns) as the car starts to move. Then look at the right mirror.',
      action: 'FULL LOCK LEFT while creeping',
      fix: 'Turning the wheel while the car stands still is dry steering (2 DP). Release the footbrake a touch first so the tyres roll.' },
    { seg: 4, frac: 0.86, hb: 0, sig: 1, focus: 'right', mirrorTilt: LR,
      title: '2ND POINT: YELLOW OUT, BLACK JUST SHOWING → STRAIGHTEN',
      desc: 'Right mirror: the yellow part of the wheel stopper is out beside the car body. As the black part starts to show, straighten the wheel.',
      mark: 'RIGHT MIRROR: yellow stopper out, a sliver of the BLACK part appearing',
      action: 'Straighten (1¼ turns back to the right)',
      sight: { part: 'wheel_rr', target: [119.2, 131.65], label: 'YELLOW OUT · BLACK JUST SHOWING' },
      fix: 'Straightened EARLY (no black yet)? Stop, creep back on full lock left again until the black shows, then straighten. Straightened LATE (a lot of black)? Stop, creep back with a little right lock until only a sliver of black shows. Noticed only later? Turn the 3rd point later (early case) or sooner (late case).' },
    { seg: 5, frac: 0.15, hb: 0, sig: 1, focus: 'right', mirrorTilt: LR,
      title: 'REVERSE STRAIGHT · RIGHT REAR WHEEL TO THE WHITE LINE',
      desc: 'Hold the wheel straight. In the right mirror the rear wheel closes on the white line of the lot. Glance at the left mirror for the back kerb.',
      sight: { part: 'wheel_rr', target: [115.98, 130.28], label: 'WHEEL TO THE WHITE LINE' },
      fix: 'Gone past the white line? Turn the 3rd point now and watch the left mirror: if the left rear wheel then closes on the back kerb, stop, select D, creep forward straight about 1 m, then reverse again on full lock right.' },
    { seg: 6, frac: 0, hb: 0, sig: 1, focus: 'bs_right', mirrorTilt: LR,
      title: '3RD POINT: WHEEL ON THE WHITE LINE → STOP · MIRRORS TWICE',
      desc: 'On the line or just before it. Stop, mirrors twice and the right blind spot before the nose swings back in.',
      mark: 'RIGHT REAR WHEEL touches the WHITE LINE (meeting point lit)',
      mirrorNote: 'MIRRORS TWICE + RIGHT BLIND SPOT',
      action: 'Stop · check twice',
      sight: { part: 'wheel_rr', target: [115.98, 130.28], label: 'WHEEL ON THE WHITE LINE' },
      fix: 'Past the line already? Turn now; the car ends nearer the kerb, so watch the left mirror. Short of the line by more than a stone? Creep back straight to the line first.' },
    { seg: 7, frac: 0.03, hb: 0, sig: 1, focus: 'left', mirrorTilt: LR,
      title: 'FULL LOCK RIGHT · LEFT MIRROR FOR THE BACK KERB',
      desc: 'Full lock right while creeping. Keep checking the left mirror and the kerb gauge so the left rear wheel stays off the kerb.',
      mirrorNote: 'LEFT MIRROR: left rear wheel well clear of the back kerb',
      action: 'FULL LOCK RIGHT while creeping',
      sight: { part: 'wheel_rl', target: [118.0, 132.76], label: 'L REAR WHEEL OFF THE KERB' },
      fix: 'Kerb gauge under 0.2 m, or the wheel about to touch? Stop at once, select D, mirrors twice, creep forward straight about 1 to 1.5 m so the wheel moves away from the kerb, then R and full lock right again. Striking the kerb is 10 DP, mounting it is an immediate fail.' },
    { seg: 7, frac: 0.9, hb: 0, sig: 1, focus: 'left', mirrorTilt: LR,
      title: 'PARALLEL IN THE LOT → STRAIGHTEN',
      desc: 'Straighten when the car is parallel with the kerb: both left wheels the same distance from it.',
      mark: 'KERB gauge: front and rear wheel the same, about 0.45 m',
      action: 'Straighten',
      fix: 'Front and rear distances differ by more than 10 cm? Drive forward a little on the opposite lock, straighten, then reverse straight.' },
    { seg: 8, frac: 0, hb: 0, sig: 0, focus: 'right', mirrorTilt: LR,
      title: 'REVERSE A LITTLE MORE · STOP BEFORE THE STOPPER',
      desc: 'Creep back a little. Stop before the rear wheels reach the wheel stopper. Cancel the signal.',
      mark: 'Rear wheels just short of the YELLOW STOPPER',
      sight: { part: 'wheel_rr', target: [119.11, 130.95], label: 'STOP BEFORE THE STOPPER' },
      fix: 'Bumped the stopper? Stop gently, select D and roll forward about 20 cm. Front of the car still outside the white line? Reverse a little more, straight.' },
    { seg: 9, frac: 0, hb: 1, sig: 0, focus: 'none', mirrorTilt: LR,
      title: 'HANDBRAKE UP · P · PARKED',
      desc: 'Right mirror inside the white line, car parallel, left wheels about 0.45 m from the kerb. Parked.',
      mark: 'KERB gauge about 0.45 m, both wheels the same',
      fix: 'Not inside the lot or not parallel? You may still correct now: D or R, small moves, no dry steering. Keep an eye on the 5-minute limit (in and out).' },
    // ---------------- move out (handbook p.158-159) ----------------
    { seg: 10, frac: 0, hb: 0, sig: -1, focus: 'center', mirrorTilt: LR,
      title: 'MOVE OUT A · GEAR D · SIGNAL RIGHT · HANDBRAKE DOWN',
      desc: 'Footbrake, select D, signal right, release the handbrake.',
      action: 'Footbrake · D · signal right · handbrake down',
      fix: 'Forgot the signal? Put it on before the car moves. Signalling left is wrong here: you are going out to the right.' },
    { seg: 10, frac: 0.36, hb: 0, sig: -1, focus: 'left', mirrorTilt: LR,
      title: 'MIRROR CHECK 1 OF 2',
      desc: 'Centre mirror, left mirror, right mirror.',
      mirrorNote: MIR1,
      fix: 'Saw something? Wait with the footbrake on, then start the checks again.' },
    { seg: 10, frac: 0.68, hb: 0, sig: -1, focus: 'bs_right', mirrorTilt: LR,
      title: 'MIRROR CHECK 2 OF 2 · RIGHT BLIND SPOT',
      desc: 'Mirrors again, then the right blind spot.',
      mirrorNote: MIR2,
      fix: 'A car passing? Let it go, then check twice again.' },
    { seg: 11, frac: 0.05, hb: 0, sig: -1, focus: 'left', mirrorTilt: LR,
      title: 'DRIVE FORWARD A LITTLE · STOP BEFORE THE FRONT KERB',
      desc: 'Straight forward about 1 m to make room behind. Stop with a clear gap to the front kerb.',
      mark: 'Front kerb about 0.7 m ahead of the bumper',
      action: 'Creep forward straight · stop',
      sight: { part: 'front', target: [113.75, 131.45], label: 'STOP BEFORE THE FRONT KERB' },
      fix: 'Too close to the front kerb? Stop: the front wheels must not touch it. A short forward move is enough; the reverse in B does the work.' },
    { seg: 12, frac: 0, hb: 0, sig: -1, focus: 'center', mirrorTilt: LR,
      title: 'MOVE OUT B · GEAR R · KEEP SIGNAL RIGHT',
      desc: 'Footbrake, select R. The right signal stays on.',
      action: 'Footbrake · R',
      fix: 'Gear still in D? Footbrake first, then R. Never move the gear lever while the car rolls.' },
    { seg: 12, frac: 0.36, hb: 0, sig: -1, focus: 'center', mirrorTilt: LR,
      title: 'MIRROR CHECK 1 OF 2 · REAR WINDSCREEN',
      desc: 'Centre mirror, left mirror, right mirror, then look through the rear windscreen.',
      mirrorNote: MIR1,
      fix: 'Someone walking behind? Wait. Start the checks again.' },
    { seg: 12, frac: 0.68, hb: 0, sig: -1, focus: 'bs_left', mirrorTilt: LR,
      title: 'MIRROR CHECK 2 OF 2 · LEFT BLIND SPOT',
      desc: 'Mirrors again and the left blind spot: the tail swings towards the back kerb.',
      mirrorNote: MIR2.replace('the blind spot', 'the LEFT blind spot'),
      fix: 'Unsure it is clear? Check again. A missed check is 4 DP.' },
    { seg: 13, frac: 0.05, hb: 0, sig: -1, focus: 'right', mirrorTilt: LR,
      title: 'REVERSE ON FULL LOCK LEFT TOWARDS THE YELLOW STOPPER',
      desc: 'Creep back winding to full lock left. The nose turns out to the right. Right mirror: rear wheel closing on the yellow stopper. Left mirror: tail closing on the back kerb.',
      mirrorNote: 'RIGHT MIRROR: wheel to the YELLOW block · LEFT MIRROR: tail off the back kerb',
      action: 'FULL LOCK LEFT while creeping back',
      sight: { part: 'wheel_rr', target: [119.11, 130.8], label: 'WHEEL TO THE YELLOW STOPPER' },
      fix: 'Rear wheel about to touch the stopper, or the tail near the back kerb? Stop there and return the wheel: even a small angle is enough to get out. If the angle is too small, go forward a little and repeat B.' },
    { seg: 14, frac: 0, hb: 0, sig: -1, focus: 'right', mirrorTilt: LR,
      title: 'STOP ABOUT 20 cm FROM THE YELLOW STOPPER · WHEEL STRAIGHT',
      desc: 'Stop just before the stopper with the wheel returned to straight. The car now points out towards the lane.',
      mark: 'RIGHT MIRROR: rear wheel about 20 cm from the YELLOW block (meeting point lit)',
      action: 'Stop · wheel straight',
      sight: { part: 'wheel_rr', target: [119.11, 130.8], label: '≈20 cm TO THE YELLOW STOPPER' },
      fix: 'Touched the stopper? Stop gently and go on to C; do not keep pushing back.' },
    { seg: 14, frac: 0.24, hb: 0, sig: -1, focus: 'center', mirrorTilt: LR,
      title: 'MOVE OUT C · GEAR D · SIGNAL RIGHT',
      desc: 'Footbrake, select D, signal still right.',
      action: 'Footbrake · D · signal right',
      fix: 'Signal cancelled itself? Put it back on before you move.' },
    { seg: 14, frac: 0.5, hb: 0, sig: -1, focus: 'left', mirrorTilt: LR,
      title: 'MIRROR CHECK 1 OF 2',
      desc: 'Centre mirror, left mirror, right mirror.',
      mirrorNote: MIR1,
      fix: 'Saw something? Wait, then check again.' },
    { seg: 14, frac: 0.75, hb: 0, sig: -1, focus: 'bs_right', mirrorTilt: LR,
      title: 'MIRROR CHECK 2 OF 2 · RIGHT BLIND SPOT',
      desc: 'Mirrors again, then the right blind spot. Go only when the lane is clear.',
      mirrorNote: MIR2.replace('the blind spot', 'the RIGHT blind spot'),
      fix: 'Traffic coming in the lane? Stay stopped with the footbrake on and check twice again before you go.' },
    { seg: 15, frac: 0.03, hb: 0, sig: -1, focus: 'left', mirrorTilt: LR,
      title: 'FORWARD ON FULL LOCK RIGHT',
      desc: 'Drive forward winding to full lock right. The nose clears the front kerb in one sweep.',
      mirrorNote: 'FRONT LEFT corner passes the front kerb · LEFT MIRROR: rear wheel leaves the lot cleanly',
      action: 'FULL LOCK RIGHT',
      sight: { part: 'front', target: [113.55, 130.5], label: 'NOSE CLEARS THE FRONT KERB' },
      fix: 'Front-left corner heading for the kerb corner? Stop, select R, reverse a little on left lock to gain angle, then go again. Do not try to squeeze past.' },
    { seg: 16, frac: 0.05, hb: 0, sig: -1, focus: 'center', mirrorTilt: LR,
      title: 'STRAIGHTEN INTO THE LANE · STAY LEFT OF THE CENTRE LINE',
      desc: 'Steer left to line up with the lane.',
      fix: 'Swinging over the centre line? Unwind earlier and check the right mirror.' },
    { seg: 17, frac: 0.3, hb: 0, sig: 0, focus: 'center',
      title: 'CANCEL SIGNAL · MIRRORS UP · DONE INSIDE 5 MINUTES',
      desc: 'Straight in the lane. Cancel the signal and set both side mirrors back up.',
      mirrorNote: 'CENTRE MIRROR before you speed up',
      fix: 'Signal still on? Cancel it now. Mirrors still tilted down? Put them back up when it is safe.' }
  ];

  s.keyPoints = [
    'Start: parallel, slightly ahead of the lot, about 1.2 m from the left kerb (the kerb gauge in the 3D view shows the live distance). Stay in your own lane.',
    'At every stage: Gear → Signal → Mirrors twice (centre, left, right, then again) → blind spot. That is GSM, and the tester watches for both mirror rounds.',
    'Tilt the left mirror down before you start, and the right mirror at the 1st point. Use the mirror switch: the glass really moves, and both views show the rear wheel and the kerb next to it.',
    '1st point: left rear wheel about 2 kerb stones before the lot opening. Stop, tilt the right mirror, check twice, full lock left while creeping.',
    '2nd point, right mirror: yellow part of the stopper out beside the car, black just showing → straighten (1¼ turns).',
    '3rd point, right mirror: right rear wheel on the white line → stop, check twice, full lock right. Watch the left mirror and the kerb gauge for the back kerb.',
    'Parallel → straighten, reverse a little, stop before the stopper. Handbrake, P. Left wheels end about 0.45 m from the kerb.',
    'Move out A: D, signal right, handbrake down, mirrors twice, right blind spot, forward about 1 m, stop before the front kerb.',
    'Move out B: R, mirrors twice, rear windscreen, left blind spot. Reverse on full lock left until the rear wheel is about 20 cm from the yellow stopper. Wheel straight, stop.',
    'Move out C: D, signal right, mirrors twice, right blind spot. Forward on full lock right, the nose clears the front kerb corner by about 0.5 m. Straighten into the lane, cancel the signal, mirrors back up.',
    'Every step has an IF IT GOES WRONG line. Mistakes happen in the test: stop before any kerb contact, correct with a small forward or back move, never dry-steer, and keep within 5 minutes in and out.',
    'Kerb check, 10 Dec 2026: from 1.2 m the turn works between 1⅝ and 2¼ stones at all 12 lots. Turning at the last straight kerb stone fails: the rear wheels reach the stopper before the car is straight.'
  ];

  s.sightings = [
    { tag: 'START', title: 'Further right, 1.2 m from the kerb', desc: 'Parallel, in your own lane. Left mirror down. Gear R, signal left, mirrors twice, both blind spots, rear.' },
    { tag: '1ST', title: 'Left rear wheel 2 kerbs before the lot', desc: 'Left mirror. Stop, tilt the right mirror, check twice, full lock left while creeping.' },
    { tag: '2ND', title: 'Yellow stopper out, black just showing', desc: 'Right mirror. Straighten.' },
    { tag: '3RD', title: 'Right rear wheel touches the white line', desc: 'Right mirror. Stop, check twice, full lock right, left mirror for the back kerb. Straighten when parallel.' },
    { tag: 'OUT A', title: 'D · signal right · forward a little', desc: 'Mirrors twice, right blind spot. About 1 m forward, stop before the front kerb.' },
    { tag: 'OUT B', title: 'R · full lock left to the yellow stopper', desc: 'Mirrors twice, left blind spot. Stop about 20 cm from the yellow block, wheel straight.' },
    { tag: 'OUT C', title: 'D · signal right · full lock right', desc: 'Mirrors twice, right blind spot. Out on full lock right, straighten into the lane.' }
  ];

  s.corrective = [
    { tag: 'START', title: 'Wrong distance from the kerb', desc: 'Under 1 m or over the centre line: drive on and set up again at about 1.2 m. Nothing counts until you reverse.' },
    { tag: '1ST LATE', title: 'Rolled past 2 stones', desc: 'Drive forward until the wheel is back at 2 stones, check again, then turn. Turning late puts the rear wheels on the stopper.' },
    { tag: '2ND EARLY', title: 'Straightened before the black showed', desc: 'Stop, creep back on full lock left again until the black shows, then straighten. Noticed late? Turn the 3rd point a little past the white line.' },
    { tag: '2ND LATE', title: 'Straightened with a lot of black showing', desc: 'Stop, creep back with a little right lock until only a sliver of black shows. The 3rd point then comes sooner: turn as the wheel reaches the white line.' },
    { tag: 'KERB', title: 'Rear wheel closing on the back kerb', desc: 'Stop before contact (10 DP strike, mounting = fail). D, creep forward straight about 1 to 1.5 m, then reverse again on full lock right.' },
    { tag: 'NOT STRAIGHT', title: 'Kerb gauge front and rear differ', desc: 'Forward a little on the opposite lock, straighten, reverse straight.' },
    { tag: 'OUT', title: 'Nose heading for the front kerb corner', desc: 'Stop, R, reverse a little on left lock to gain angle, then out again on full lock right.' }
  ];

  // 16 Dec 2026: the lesson starts with the approach. You drive forward along the lot, stop slightly ahead of it,
  // and only then reverse in. s._park keeps the stopped-start version: the correction drills (3.05.1 and on) build on it.
  // Checked in node: the 12 m approach keeps the left wheels 1.24 m from the kerb all the way.
  s._park = { kinematics: JSON.parse(JSON.stringify(s.kinematics)), steps: JSON.parse(JSON.stringify(s.steps)) };
  const APPROACH = 12;
  s.kinematics.start = Object.assign({}, s.kinematics.start, { x: s.kinematics.start.x + APPROACH });
  s.kinematics.maneuvers.unshift({ op: 'straight', dist: APPROACH, v0: 0, v1: 0, vPeak: 2.2, gear: 'D', brake: 0 });
  s.steps.forEach((st) => { st.seg += 1; });
  s.steps.unshift({ seg: 0, frac: 0.04, hb: 0, sig: 0, focus: 'left',
    title: 'DRIVE FORWARD PAST THE LOT · 1.2 m FROM THE KERB',
    desc: 'Drive forward slowly in D along the kerb and past the parking lot. You stop just ahead of the lot first, and only then reverse in on the left.',
    mark: 'KERB gauge: about 1.2 m as you pass the lot',
    fix: 'Drifting towards the kerb or the centre line? Ease back to about 1.2 m while still moving forward, before you stop.' });
  s.sightings.unshift({ tag: 'FORWARD', title: 'Drive forward past the lot', desc: 'In D, about 1.2 m from the kerb. Stop just ahead of the lot.' });
  s.keyPoints.unshift('Drive forward first: in D, along the kerb and past the lot, about 1.2 m from it. Stop just ahead of the lot, then reverse in.');

  delete s.frames; delete s._compiledTrack;
  s.__resync = true;
})();
