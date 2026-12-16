// stage3-correction-drills.js — 14 Dec 2026: every correction is its own animated drill page (3.05.1, 3.05.2 …).
// Each drill starts the lesson, makes one typical test mistake, stops, then shows the correction with
// Gear · Signal · Mirrors twice · blind spot before every move, and ends with the car where it should be.
// Only lessons on the TP checklist get drills (not 3.02 Reversing or 3.10 Three-Point Turn).
// All paths were checked in node against the surveyed kerb stones and wheel stoppers (harness/clr.js):
// no tyre touches a kerb, the mistake stops before contact.
// Loaded after stage3-corrections.js and before stage3-engine.js (the engine compiles the kinematics at load).
(function () {
  const D = window.BBDC_STAGE3;
  if (!D || !D.courses) return;
  const clone = (o) => (o === undefined ? undefined : JSON.parse(JSON.stringify(o)));
  const byId = (id) => D.courses.find((c) => c.id === id);

  // Adds drills under a parent lesson. Each drill: { tag, title, subtitle, keyPoints, kinematics, steps, objectives? }
  // tag links the drill to the parent's corrective item with the same tag (the lesson page shows a Watch button there).
  function add(parentId, list) {
    const p = byId(parentId);
    if (!p) return;
    let at = D.courses.indexOf(p) + 1;
    while (D.courses[at] && D.courses[at].parent === parentId) at++;
    list.forEach((d) => {
      const n = D.courses.filter((c) => c.parent === parentId).length + 1;
      const id = parentId + '.' + n;
      const c = {
        id, code: id, parent: parentId, isCorrection: true, tag: d.tag || '',
        title: d.title, subtitle: d.subtitle || '',
        handbookRef: p.handbookRef, stationLabel: p.stationLabel, timeLimit: p.timeLimit,
        coord: clone(p.coord), camOffset: clone(p.camOffset), lookAt: clone(p.lookAt),
        diagram: p.diagram, objectives: d.objectives || [], keyPoints: d.keyPoints || [], sightings: clone(d.sightings || p.sightings || []),
        corrective: [], tpPenalties: clone(d.tpPenalties || p.tpPenalties || []),
        kinematics: d.kinematics, steps: d.steps, npcs: [], __resync: true
      };
      if (p.frame) c.frame = p.frame;
      if (p.curbGauge) c.curbGauge = p.curbGauge;
      // a parent already moved onto the surveyed grid keeps its legacy marks: copy them so the engine does not move the drill twice
      if (p.coord && p.coord.legacyX !== undefined) c.frame = 'survey';
      D.courses.splice(at++, 0, c);
      if (d.tag) (p.corrective || []).forEach((x) => { if (x.tag === d.tag) x.drill = id; });
    });
  }
  D.addCorrectionDrills = add;

  const hold = (dur, gear, extra) => Object.assign({ op: 'hold', dur, gear, brake: 1 }, extra || {});
  const MIR1 = 'MIRRORS 1st time: centre → left → right';
  const MIR2 = 'MIRRORS 2nd time: centre → left → right, then the blind spot';
  const MISTAKE = '⚠️ MISTAKE: ';
  const FIX = 'FIX: ';

  // ============================== 3.05 PARALLEL PARKING ==============================
  (function parallel() {
    // the parent lesson now opens with a forward drive past the lot; the drills start stopped, so they use the park-only copy
    const p0 = byId('3.05');
    const p = p0 && p0._park ? Object.assign({}, p0, p0._park) : p0;
    if (!p || !p.kinematics || !p.steps || p.steps.length < 31) return;
    const P = p.kinematics.maneuvers;
    const m = (i, over) => Object.assign(clone(P[i]), over || {});
    // parent step i (0-based) moved to segment seg, without its "if it goes wrong" text (the drill is the fix)
    const ps = (i, seg, over) => { const s = clone(p.steps[i]); delete s.fix; delete s.mistake; s.seg = seg; return Object.assign(s, over || {}); };
    const sightRR = clone(p.steps[9].sight), sightLine = clone(p.steps[11].sight), kc = clone(p.steps[6].kerbCount);
    const LR = 'LR';
    const gsm = (seg, gearTxt, sig, tilt, bs, extraDesc, f0) => { f0 = f0 || 0; const F = (f) => +(f0 + (1 - f0) * f).toFixed(3); return [
      { seg, frac: F(0), hb: 0, sig, focus: 'center', mirrorTilt: tilt || undefined, title: FIX + gearTxt, desc: 'Footbrake firm first. ' + (extraDesc || ''), action: 'Footbrake · ' + gearTxt },
      { seg, frac: F(0.36), hb: 0, sig, focus: 'left', mirrorTilt: tilt, title: 'MIRROR CHECK 1 OF 2', desc: 'Centre mirror, left mirror, right mirror.', mirrorNote: MIR1 },
      { seg, frac: F(0.68), hb: 0, sig, focus: bs, mirrorTilt: tilt, title: 'MIRROR CHECK 2 OF 2 · ' + (bs === 'bs_left' ? 'LEFT' : 'RIGHT') + ' BLIND SPOT', desc: 'Mirrors again, then the blind spot. Move only when it is clear.', mirrorNote: MIR2 }
    ]; };
    const PEN = p.tpPenalties;

    add('3.05', [
      // ---------------------------------------------------------------- 3.05.1
      {
        tag: 'START', title: 'Fix: Stopped Too Close to the Kerb',
        subtitle: 'The car stops only 0.7 m from the kerb. Nothing counts until you reverse, so move out, set up again at 1.2 m, then park.',
        keyPoints: [
          'The mistake: the car stops 0.7 m from the kerb instead of about 1.2 m. The kerb gauge in the 3D view shows it at once.',
          'Why it matters: starting close, the turn at the usual 1st point puts the rear wheel on the corner kerb of the lot.',
          'The fix: nothing is marked until you start to reverse. Gear D, signal right, mirrors twice, right blind spot, then a gentle move out to the right.',
          'Stop parallel at about 1.2 m, cancel the signal, left mirror down, then the normal GSM in R and reverse straight to the 1st point.',
          'From there the parking is the normal one: 2 kerbs, yellow out and black showing, wheel on the white line, parallel.'
        ],
        kinematics: {
          start: { x: 108.4, z: 128.69, yaw: -90, gear: 'D', frame: 'survey' },
          maneuvers: [
            hold(3.4, 'D'), hold(4.6, 'D'),
            { op: 'turn', dir: 'R', arcDeg: 14.4, steerMag: 360, v0: 0, v1: 1.2, gear: 'D', rampIn: 0.15, rampOut: 0.15 },
            { op: 'turn', dir: 'L', arcDeg: 14.4, steerMag: 360, v0: 1.2, v1: 0, gear: 'D', rampIn: 0.15, rampOut: 0.15 },
            hold(3.2, 'D'), m(1),
            { op: 'straight', dist: 6.12, v0: 0, v1: 0, vPeak: 1.0, gear: 'R', brake: 0 },
            m(3), m(4), m(5), m(6), m(7), m(8), m(9)
          ]
        },
        steps: [
          { seg: 0, frac: 0, hb: 0, sig: 0, focus: 'left', title: MISTAKE + 'STOPPED ONLY 0.7 m FROM THE KERB',
            desc: 'The start should be about 1.2 m from the left kerb. At 0.7 m the turn at the 1st point would put the rear wheel on the corner kerb of the lot.',
            mark: 'KERB gauge: about 0.7 m (should be 1.1 to 1.3 m)' },
          { seg: 0, frac: 0.55, hb: 0, sig: 0, focus: 'center', title: 'NOTHING COUNTS YET: SET UP AGAIN',
            desc: 'The tester marks the parking from the moment you reverse. Correct the start now instead of hoping the turn works.' },
          ...gsm(1, 'GEAR D · SIGNAL RIGHT', -1, '', 'bs_right', 'You move out a little to the right, so signal right.'),
          { seg: 2, frac: 0.05, hb: 0, sig: -1, focus: 'right', title: FIX + 'MOVE OUT GENTLY TO THE RIGHT',
            desc: 'A small turn right, then back to the left, like a lane change. Stay in your own half of the road.',
            action: 'About ½ turn right, then back' },
          { seg: 3, frac: 0.2, hb: 0, sig: -1, focus: 'left', title: FIX + 'STRAIGHTEN PARALLEL · GAUGE BACK TO 1.2 m',
            desc: 'Steer back to the left until the car is parallel with the kerb again.',
            mark: 'KERB gauge rising to about 1.2 m, front and rear the same' },
          { seg: 4, frac: 0, hb: 0, sig: 0, focus: 'left', mirrorTilt: 'L', title: FIX + 'STOP PARALLEL AT 1.2 m · CANCEL SIGNAL · LEFT MIRROR DOWN',
            desc: 'This is the start position you wanted. Tilt the left mirror down for the wheel and the kerb.',
            mark: 'KERB gauge about 1.2 m', action: 'Stop · cancel signal · left mirror down' },
          ps(2, 5), ps(3, 5), ps(4, 5),
          ps(5, 6, { title: 'REVERSE STRAIGHT BACK TO THE 1ST POINT', desc: 'Creep back straight, past the start of the kerb stones, with the gauge steady at about 1.2 m.' }),
          ps(6, 7), ps(7, 7), ps(8, 8), ps(9, 8), ps(10, 9), ps(11, 10), ps(12, 11), ps(13, 11), ps(14, 12),
          ps(15, 13, { title: '✓ PARKED FROM THE NEW START', desc: 'Handbrake up, P. Same result as a good first attempt: left wheels about 0.45 m from the kerb.' })
        ]
      },
      // ---------------------------------------------------------------- 3.05.2
      {
        tag: '1ST LATE', title: 'Fix: Rolled Past the 1st Point',
        subtitle: 'The left rear wheel rolls a stone past the mark. Do not turn there: drive forward back to 2 stones, check again, then turn.',
        keyPoints: [
          'The mistake: the car rolls about 0.9 m (one kerb stone) past the 1st point before you stop.',
          'Why it matters: turning that late puts the rear wheels on the wheel stopper before the car is straight in the lot.',
          'The fix: stop. Gear D (the left signal stays on), mirrors twice, then creep forward straight until the left rear wheel is back at 2 stones before the lot.',
          'Gear R again, mirrors twice, both blind spots, then carry on from the 1st point as normal.',
          'No penalty for the forward move as long as you do not touch a kerb or steer while stopped.'
        ],
        kinematics: {
          start: clone(p.kinematics.start),
          maneuvers: [
            m(0), m(1), m(2, { dist: 2.71 }), hold(3.4, 'R'), hold(4.6, 'D'),
            { op: 'straight', dist: 0.9, v0: 0, v1: 0, vPeak: 0.5, gear: 'D', brake: 0 },
            hold(5.6, 'R'), m(3), m(4), m(5), m(6), m(7), m(8), m(9)
          ]
        },
        steps: [
          ps(0, 0), ps(1, 0), ps(2, 1), ps(3, 1), ps(4, 1),
          ps(5, 2, { title: 'REVERSE STRAIGHT · TOO FAST, NO STOP AT THE MARK' }),
          { seg: 3, frac: 0, hb: 0, sig: 1, focus: 'left', mirrorTilt: 'L', title: MISTAKE + 'WHEEL A STONE PAST THE 1ST POINT',
            desc: 'The left rear wheel is now about 1 stone from the lot instead of 2. Turning here puts the rear wheels on the stopper before the car is straight.',
            mark: 'LEFT MIRROR: wheel at the LAST stone, the lit mark is behind it', sight: clone(p.steps[6].sight), kerbCount: clone(kc) },
          ...gsm(4, 'GEAR D · KEEP SIGNAL LEFT', 1, 'L', 'bs_right', 'The left signal stays on: you are still parking.'),
          { seg: 5, frac: 0.05, hb: 0, sig: 1, focus: 'left', mirrorTilt: 'L', title: FIX + 'CREEP FORWARD STRAIGHT TO 2 STONES',
            desc: 'Wheel straight. Watch the left mirror until the left rear wheel is back at 2 kerb stones before the lot.',
            mark: 'LEFT MIRROR: wheel back on the lit mark, 2 stones before the lot', sight: clone(p.steps[6].sight), kerbCount: clone(kc), action: 'Creep forward · stop on the mark' },
          ps(2, 6, { title: FIX + 'GEAR R · SIGNAL STILL LEFT' }), ps(3, 6), ps(4, 6),
          ps(6, 7, { title: '1ST POINT, NOW IN THE RIGHT PLACE → STOP' }), ps(7, 7), ps(8, 8), ps(9, 8), ps(10, 9), ps(11, 10), ps(12, 11), ps(13, 11), ps(14, 12),
          ps(15, 13, { title: '✓ PARKED · REAR WHEELS CLEAR OF THE STOPPER' })
        ]
      },
      // ---------------------------------------------------------------- 3.05.3
      {
        tag: '2ND EARLY', title: 'Fix: Straightened Too Early at the 2nd Point',
        subtitle: 'No black showing yet, so the car is not angled enough. Stop, full lock left again until the black shows, then carry on.',
        keyPoints: [
          'The mistake: you straighten while the right mirror still shows only the yellow part of the stopper (car at about 28° instead of 36°).',
          'Why it matters: with too little angle the car reaches the stopper before it is deep enough in the lot, and ends sticking out.',
          'The fix: stop. Creep back on full lock left again until a sliver of black shows in the right mirror, then straighten.',
          'If you only notice later: turn the 3rd point later, letting the right rear wheel go a little past the white line.',
          'Keep the left signal on. Steer only while the car is creeping (no dry steering, 2 DP).'
        ],
        kinematics: {
          start: clone(p.kinematics.start),
          maneuvers: [
            m(0), m(1), m(2), m(3), m(4, { arcDeg: 28, rampOut: 0.15 }), hold(3.4, 'R'),
            { op: 'turn', dir: 'L', arcDeg: 7.63, steerMag: 720, v0: 0, v1: 0, vPeak: 0.45, gear: 'R', rampIn: 0.2, rampOut: 0.2 },
            m(5), m(6), m(7), m(8, { dist: 0.15 }), m(9)
          ]
        },
        steps: [
          ps(0, 0), ps(1, 0), ps(2, 1), ps(3, 1), ps(4, 1), ps(5, 2), ps(6, 3), ps(7, 3), ps(8, 4),
          { seg: 4, frac: 0.85, hb: 0, sig: 1, focus: 'right', mirrorTilt: LR, title: 'STRAIGHTENED HERE · TOO SOON',
            desc: 'The wheel goes back to straight while the right mirror shows only the yellow part of the stopper.', sight: clone(sightRR) },
          { seg: 5, frac: 0, hb: 0, sig: 1, focus: 'right', mirrorTilt: LR, title: MISTAKE + 'NO BLACK SHOWING · NOT ENOUGH ANGLE',
            desc: 'Right mirror: yellow only. The car is at about 28°, it needs about 36°. Stop now, while it is easy to fix.',
            mark: 'RIGHT MIRROR: YELLOW only, no black yet', action: 'Stop', sight: clone(sightRR) },
          { seg: 5, frac: 0.55, hb: 0, sig: 1, focus: 'left', mirrorTilt: LR, title: FIX + 'CHECK AROUND BEFORE YOU MOVE AGAIN',
            desc: 'Gear stays in R, signal stays left. Mirrors, then a look back over the left shoulder.', mirrorNote: MIR1 },
          { seg: 6, frac: 0.05, hb: 0, sig: 1, focus: 'right', mirrorTilt: LR, title: FIX + 'FULL LOCK LEFT AGAIN WHILE CREEPING',
            desc: 'Release the footbrake a touch first, then wind left. Watch the right mirror for the black part of the stopper.',
            action: 'FULL LOCK LEFT while creeping', sight: clone(sightRR) },
          { seg: 6, frac: 0.88, hb: 0, sig: 1, focus: 'right', mirrorTilt: LR, title: FIX + 'BLACK JUST SHOWING → STRAIGHTEN',
            desc: 'Now the angle is right. Straighten and carry on as normal.', mark: 'RIGHT MIRROR: yellow out, a sliver of BLACK', action: 'Straighten', sight: clone(sightRR) },
          ps(10, 7), ps(11, 8), ps(12, 9), ps(13, 9), ps(14, 10),
          ps(15, 11, { title: '✓ PARKED · PARALLEL, INSIDE THE LOT' })
        ]
      },
      // ---------------------------------------------------------------- 3.05.4
      {
        tag: '2ND LATE', title: 'Fix: Straightened Too Late at the 2nd Point',
        subtitle: 'A lot of black shows: the car is angled too much. Stop, take a little angle off on right lock, then turn the 3rd point a bit sooner.',
        keyPoints: [
          'The mistake: you hold full lock left too long. The right mirror shows a lot of the black part of the stopper (car at about 43°).',
          'Why it matters: too much angle swings the left rear wheel into the back kerb and the nose across the lane.',
          'The fix: stop. Creep back with right lock until only a sliver of black shows, then straighten.',
          'The 3rd point then comes a little sooner: turn as the right rear wheel reaches the white line, not past it.',
          'Watch the left mirror and the kerb gauge all the way: stop before any contact (10 DP strike, mounting is a fail).'
        ],
        kinematics: {
          start: clone(p.kinematics.start),
          maneuvers: [
            m(0), m(1), m(2), m(3), m(4, { arcDeg: 43, rampOut: 0.15 }), hold(3.4, 'R'),
            { op: 'turn', dir: 'R', arcDeg: 7.37, steerMag: 720, v0: 0, v1: 0, vPeak: 0.45, gear: 'R', rampIn: 0.2, rampOut: 0.2 },
            m(5, { dist: 2.2 }), m(6), m(7), m(8, { dist: 0.4 }), m(9)
          ]
        },
        steps: [
          ps(0, 0), ps(1, 0), ps(2, 1), ps(3, 1), ps(4, 1), ps(5, 2), ps(6, 3), ps(7, 3), ps(8, 4),
          { seg: 4, frac: 0.9, hb: 0, sig: 1, focus: 'right', mirrorTilt: LR, title: 'STILL ON FULL LOCK · TOO LONG',
            desc: 'The black part of the stopper appeared, but the wheel stays on full lock.', sight: clone(sightRR) },
          { seg: 5, frac: 0, hb: 0, sig: 1, focus: 'right', mirrorTilt: LR, title: MISTAKE + 'A LOT OF BLACK SHOWING · TOO MUCH ANGLE',
            desc: 'Right mirror: a big block of black. The car is at about 43°, it needs about 36°. Stop.',
            mark: 'RIGHT MIRROR: lots of BLACK', action: 'Stop', sight: clone(sightRR) },
          { seg: 5, frac: 0.55, hb: 0, sig: 1, focus: 'left', mirrorTilt: LR, title: FIX + 'CHECK AROUND BEFORE YOU MOVE AGAIN',
            desc: 'Gear stays in R, signal stays left. Mirrors, then a look back over the left shoulder.', mirrorNote: MIR1 },
          { seg: 6, frac: 0.05, hb: 0, sig: 1, focus: 'right', mirrorTilt: LR, title: FIX + 'CREEP BACK WITH RIGHT LOCK',
            desc: 'Release the footbrake a touch, then turn the wheel to the right while creeping. The black part slides back out of view.',
            action: 'Right lock while creeping', sight: clone(sightRR) },
          { seg: 6, frac: 0.9, hb: 0, sig: 1, focus: 'right', mirrorTilt: LR, title: FIX + 'ONLY A SLIVER OF BLACK → STRAIGHTEN',
            desc: 'The angle is right again.', mark: 'RIGHT MIRROR: yellow out, a sliver of BLACK', action: 'Straighten', sight: clone(sightRR) },
          ps(10, 7, { title: 'REVERSE STRAIGHT · 3RD POINT COMES SOONER', desc: 'The car is already deeper in the lot, so the white line arrives sooner. Watch the right mirror.' }),
          ps(11, 8, { title: '3RD POINT: WHEEL REACHES THE WHITE LINE → STOP · MIRRORS TWICE', mark: 'RIGHT REAR WHEEL at the WHITE LINE, not past it' }),
          ps(12, 9), ps(13, 9), ps(14, 10),
          ps(15, 11, { title: '✓ PARKED · CLEAR OF THE BACK KERB' })
        ]
      },
      // ---------------------------------------------------------------- 3.05.5
      {
        tag: 'KERB', title: 'Fix: Rear Wheel Closing on the Back Kerb',
        subtitle: 'The 3rd point comes too late, and on full lock right the left rear wheel closes on the back kerb. Stop before contact, forward straight, then reverse again.',
        keyPoints: [
          'The mistake: you reverse about 0.8 m too far before full lock right. The left rear wheel then heads for the back kerb.',
          'How you notice: the left mirror shows the wheel closing on the kerb, the kerb gauge drops under 0.2 m.',
          'The fix: stop at once (a strike is 10 DP, mounting is an immediate fail). Gear D, mirrors twice, creep forward straight about 1.4 m: the wheel moves away from the kerb.',
          'Gear R, mirrors twice, left blind spot, then full lock right again to parallel, and reverse straight to just short of the stopper.',
          'The left signal stays on the whole time.'
        ],
        kinematics: {
          start: clone(p.kinematics.start),
          maneuvers: [
            m(0), m(1), m(2), m(3), m(4), m(5, { dist: 4.2 }), m(6), m(7, { arcDeg: 20 }), hold(3.4, 'R'), hold(4.6, 'D'),
            { op: 'straight', dist: 1.4, v0: 0, v1: 0, vPeak: 0.5, gear: 'D', brake: 0 }, hold(4.6, 'R'),
            { op: 'turn', dir: 'R', arcDeg: 15.63, steerMag: 720, v0: 0, v1: 0, vPeak: 0.6, gear: 'R', rampIn: 0.08, rampOut: 0.08 },
            m(8, { dist: 0.8, vPeak: 0.45 }), m(9)
          ]
        },
        steps: [
          ps(0, 0), ps(1, 0), ps(2, 1), ps(3, 1), ps(4, 1), ps(5, 2), ps(6, 3), ps(7, 3), ps(8, 4), ps(9, 4),
          ps(10, 5, { title: 'REVERSE STRAIGHT · PAST THE WHITE LINE', desc: 'The right rear wheel reaches the white line, but the car keeps going.' }),
          { seg: 6, frac: 0, hb: 0, sig: 1, focus: 'right', mirrorTilt: LR, title: '3RD POINT TOO LATE · WHEEL WELL PAST THE LINE',
            desc: 'The right rear wheel is about 0.8 m past the white line before the stop.', sight: clone(sightLine) },
          ps(12, 7, { title: 'FULL LOCK RIGHT · WATCH THE LEFT MIRROR' }),
          { seg: 8, frac: 0, hb: 0, sig: 1, focus: 'left', mirrorTilt: LR, title: MISTAKE + 'LEFT REAR WHEEL 15 cm FROM THE BACK KERB → STOP',
            desc: 'Left mirror: the wheel is closing on the back kerb and the gauge is under 0.2 m. Stop now, before contact.',
            mark: 'KERB gauge: rear about 0.15 m and falling', action: 'STOP', sight: clone(p.steps[12].sight) },
          ...gsm(9, 'GEAR D · KEEP SIGNAL LEFT', 1, LR, 'bs_right', 'The left signal stays on: you are still parking.'),
          { seg: 10, frac: 0.05, hb: 0, sig: 1, focus: 'left', mirrorTilt: LR, title: FIX + 'CREEP FORWARD STRAIGHT ABOUT 1.4 m',
            desc: 'Wheel straight. The car moves along its angle, so the rear wheel moves away from the back kerb. Stop well before the front kerb.',
            mark: 'KERB gauge: rear rising to about 0.5 m', action: 'Creep forward straight · stop' },
          ...gsm(11, 'GEAR R · SIGNAL STILL LEFT', 1, LR, 'bs_left', 'Rear windscreen as well.'),
          { seg: 12, frac: 0.03, hb: 0, sig: 1, focus: 'left', mirrorTilt: LR, title: FIX + 'FULL LOCK RIGHT AGAIN WHILE CREEPING',
            desc: 'The wheel now has room. Keep the left mirror on the back kerb.', mirrorNote: 'LEFT MIRROR: wheel stays clear of the back kerb', action: 'FULL LOCK RIGHT while creeping' },
          ps(13, 12), ps(14, 13),
          ps(15, 14, { title: '✓ PARKED · NO KERB CONTACT' })
        ]
      },
      // ---------------------------------------------------------------- 3.05.6
      {
        tag: 'NOT STRAIGHT', title: 'Fix: Not Parallel in the Lot',
        subtitle: 'Straightened before the car was parallel: the kerb gauge shows the front further out than the rear. Forward on left lock a little, then reverse straight.',
        keyPoints: [
          'The mistake: you straighten from full lock right too soon. The car sits at an angle, nose sticking out.',
          'How you notice: the kerb gauge front and rear differ by more than 10 cm (here 0.80 m front, 0.50 m rear). The right mirror shows the white line at an angle.',
          'The fix: Gear D, mirrors twice. Creep forward on LEFT lock (the opposite of the right lock you used) until front and rear read the same.',
          'Straighten, Gear R, mirrors twice, then reverse straight to just short of the stopper.',
          'All inside the 5-minute limit: one small forward move is quick.'
        ],
        kinematics: {
          start: clone(p.kinematics.start),
          maneuvers: [
            m(0), m(1), m(2), m(3), m(4), m(5), m(6), m(7, { arcDeg: 28 }), hold(3.4, 'R'), hold(4.6, 'D'),
            { op: 'turn', dir: 'L', arcDeg: 7.63, steerMag: 720, v0: 0, v1: 0, vPeak: 0.5, gear: 'D', rampIn: 0.15, rampOut: 0.15 }, hold(4.6, 'R'),
            { op: 'straight', dist: 1.25, v0: 0, v1: 0, vPeak: 0.5, gear: 'R', brake: 0 }, m(9)
          ]
        },
        steps: [
          ps(0, 0), ps(1, 0), ps(2, 1), ps(3, 1), ps(4, 1), ps(5, 2), ps(6, 3), ps(7, 3), ps(8, 4), ps(9, 4), ps(10, 5), ps(11, 6), ps(12, 7),
          { seg: 7, frac: 0.85, hb: 0, sig: 1, focus: 'left', mirrorTilt: LR, title: 'STRAIGHTENED HERE · TOO SOON', desc: 'The wheel goes back to straight before the car is parallel.' },
          { seg: 8, frac: 0, hb: 0, sig: 1, focus: 'left', mirrorTilt: LR, title: MISTAKE + 'NOT PARALLEL · FRONT 0.80 m, REAR 0.50 m',
            desc: 'The kerb gauge shows the front further out than the rear: the nose sticks out of the lot.',
            mark: 'KERB gauge: front and rear differ by about 30 cm', action: 'Stop' },
          ...gsm(9, 'GEAR D · KEEP SIGNAL LEFT', 1, LR, 'bs_right', 'The left signal stays on: you are still parking.'),
          { seg: 10, frac: 0.05, hb: 0, sig: 1, focus: 'left', mirrorTilt: LR, title: FIX + 'CREEP FORWARD ON LEFT LOCK',
            desc: 'Opposite of the right lock you used. The nose moves in towards the kerb. Watch the gauge.', action: 'Left lock while creeping forward' },
          { seg: 10, frac: 0.88, hb: 0, sig: 1, focus: 'left', mirrorTilt: LR, title: FIX + 'FRONT AND REAR THE SAME → STRAIGHTEN',
            desc: 'Both left wheels now the same distance from the kerb.', mark: 'KERB gauge: front and rear about 0.53 m', action: 'Straighten · stop' },
          ...gsm(11, 'GEAR R · SIGNAL STILL LEFT', 1, LR, 'bs_left', 'Rear windscreen as well.'),
          { seg: 12, frac: 0.05, hb: 0, sig: 1, focus: 'right', mirrorTilt: LR, title: FIX + 'REVERSE STRAIGHT · STOP BEFORE THE STOPPER',
            desc: 'Wheel straight. Stop with the rear wheels just short of the yellow stopper.', sight: clone(p.steps[14].sight), mark: 'Rear wheels just short of the YELLOW STOPPER' },
          ps(15, 13, { title: '✓ PARKED · PARALLEL' })
        ]
      },
      // ---------------------------------------------------------------- 3.05.7
      {
        tag: 'OUT', title: 'Fix: Nose Heading for the Front Kerb When Moving Out',
        subtitle: 'Move-out B stopped too early, so on full lock right the front-left corner heads for the front kerb. Stop, reverse on left lock to gain angle, then out again.',
        keyPoints: [
          'The mistake: in move-out B you stop far from the yellow stopper, so the car has only a small angle.',
          'How you notice: on full lock right, the front-left corner of the car heads for the corner of the front kerb.',
          'The fix: stop before contact. Gear R (signal right stays on), mirrors twice, rear windscreen, left blind spot. Reverse on full lock left to gain angle.',
          'Gear D, mirrors twice, right blind spot, then out on full lock right: the nose now clears the kerb.',
          'Do not try to squeeze past: a strike is 10 DP, mounting is an immediate fail. The 5 minutes include the move-out.'
        ],
        kinematics: {
          start: { x: 117.39, z: 131.45, yaw: -90, gear: 'P', frame: 'survey' },
          maneuvers: [
            hold(3.0, 'P', { hb: 1 }), m(10), m(11), m(12), m(13, { arcDeg: 4 }), m(14),
            { op: 'turn', dir: 'R', arcDeg: 13, steerMag: 720, v0: 0, v1: 0, vPeak: 0.6, gear: 'D', rampIn: 0.1, rampOut: 0.1 }, hold(2.0, 'D'), hold(4.6, 'R'),
            { op: 'turn', dir: 'L', arcDeg: 8, steerMag: 720, v0: 0, v1: 0, vPeak: 0.45, gear: 'R', rampIn: 0.12, rampOut: 0.12 }, hold(5.4, 'D'),
            { op: 'turn', dir: 'R', arcDeg: 25, steerMag: 720, v0: 0, v1: 1.0, gear: 'D', rampIn: 0.1, rampOut: 0.1 },
            m(16), m(17)
          ]
        },
        steps: [
          { seg: 0, frac: 0, hb: 1, sig: 0, focus: 'none', mirrorTilt: LR, title: 'PARKED · READY TO MOVE OUT',
            desc: 'Handbrake up, P, both side mirrors down. The move-out is part of the 5 minutes.' },
          ps(16, 1), ps(17, 1), ps(18, 1), ps(19, 2), ps(20, 3), ps(21, 3), ps(22, 3),
          ps(23, 4, { title: 'REVERSE ON FULL LOCK LEFT · STOPPED TOO EARLY' }),
          { seg: 4, frac: 0.93, hb: 0, sig: -1, focus: 'right', mirrorTilt: LR, title: 'STOPPED FAR FROM THE YELLOW STOPPER · SMALL ANGLE',
            desc: 'The rear wheel is still about 0.8 m from the stopper, so the car points out only a little.' },
          ps(25, 5, { frac: 0 }), ps(26, 5), ps(27, 5),
          ps(28, 6, { title: 'FORWARD ON FULL LOCK RIGHT' }),
          { seg: 6, frac: 0.6, hb: 0, sig: -1, focus: 'left', mirrorTilt: LR, title: MISTAKE + 'FRONT-LEFT CORNER HEADING FOR THE FRONT KERB',
            desc: 'Not enough angle: the nose will not clear the corner of the front kerb.', sight: Object.assign(clone(p.steps[28].sight), { label: 'FRONT KERB CORNER' }) },
          { seg: 7, frac: 0, hb: 0, sig: -1, focus: 'left', mirrorTilt: LR, title: '⚠️ STOP ABOUT 20 cm FROM THE KERB',
            desc: 'Stop before contact. Do not try to squeeze past.', action: 'STOP', sight: Object.assign(clone(p.steps[28].sight), { label: 'FRONT KERB CORNER' }) },
          ...gsm(8, 'GEAR R · KEEP SIGNAL RIGHT', -1, LR, 'bs_left', 'Rear windscreen as well: the tail swings towards the back kerb.'),
          { seg: 9, frac: 0.05, hb: 0, sig: -1, focus: 'right', mirrorTilt: LR, title: FIX + 'REVERSE ON FULL LOCK LEFT TO GAIN ANGLE',
            desc: 'The nose turns further out to the right. Right mirror: rear wheel stays clear of the yellow stopper. Left mirror: tail off the back kerb.',
            mirrorNote: 'RIGHT MIRROR: wheel to the YELLOW block · LEFT MIRROR: tail off the back kerb', action: 'FULL LOCK LEFT while creeping back', sight: clone(p.steps[23].sight) },
          ...gsm(10, 'GEAR D · SIGNAL RIGHT', -1, LR, 'bs_right', 'Go only when the lane is clear.'),
          ps(28, 11, { title: FIX + 'FORWARD ON FULL LOCK RIGHT · NOSE CLEARS THE KERB', desc: 'With the extra angle the front-left corner passes the front kerb with room to spare.' }),
          ps(29, 12), ps(30, 13, { title: '✓ OUT IN THE LANE · CANCEL SIGNAL · MIRRORS UP' })
        ]
      }
    ]);
  })();
})();

// drills-303.js (14 Dec 2026): correction drills for 3.03a Crank Course and 3.03b 'S' Course.
// One drill per corrective item. Each drill drives the lesson, makes one mistake, stops with every tyre at least
// 0.15 m from the kerb, reverses on the same lock (the handbook's "without turning the steering wheel"), straightens
// while still creeping, then drives on with the right mark and ends where the lesson ends.
// Paths checked in node against the surveyed kerb stones (harness/clr.js).
(function () {
  const D = window.BBDC_STAGE3;
  if (!D || !D.addCorrectionDrills || !D.courses) return;
  const clone = (o) => (o === undefined ? undefined : JSON.parse(JSON.stringify(o)));
  const byId = (id) => D.courses.find((c) => c.id === id);
  const hold = (dur, gear, extra) => Object.assign({ op: 'hold', dur, gear, brake: 1 }, extra || {});
  const MIR1 = 'MIRRORS 1st time: centre → left → right';
  const MIR2 = 'MIRRORS 2nd time: centre → left → right, then the blind spot';
  const MISTAKE = '⚠️ MISTAKE: ';
  const FIX = 'FIX: ';

  // Gear, signal, mirrors twice and the blind spot, spread over one hold segment
  const gsm = (seg, gearTxt, sig, bs, extraDesc) => [
    { seg, frac: 0, hb: 0, sig, focus: 'center', title: FIX + gearTxt, desc: 'Footbrake firm first. ' + (extraDesc || ''), action: 'Footbrake · ' + gearTxt },
    { seg, frac: 0.36, hb: 0, sig, focus: 'left', title: 'MIRROR CHECK 1 OF 2', desc: 'Centre mirror, left mirror, right mirror.', mirrorNote: MIR1 },
    { seg, frac: 0.68, hb: 0, sig, focus: bs, title: 'MIRROR CHECK 2 OF 2 · ' + (bs === 'bs_left' ? 'LEFT' : 'RIGHT') + ' BLIND SPOT',
      desc: 'Mirrors again, then the blind spot' + (/GEAR R/.test(gearTxt) ? ' and the rear windscreen' : '') + '. Move only when it is clear.', mirrorNote: MIR2 }
  ];
  const freeStep = (seg) => ({ seg, frac: 0.55, hb: 0, sig: 0, focus: 'center', title: 'STOPPED IN TIME · THE 1ST REVERSE IS FREE',
    desc: 'Do not try to squeeze past. The first reverse in the course costs nothing; striking the kerb is 10 DP and mounting it is a fail.' });

  // ============================== 3.03a CRANK COURSE ==============================
  (function crank() {
    const p = byId('3.03a');
    if (!p || !p.kinematics || !p.steps || p.steps.length < 9 || p.kinematics.maneuvers.length < 7) return;
    const P = p.kinematics.maneuvers;
    const m = (i, over) => Object.assign(clone(P[i]), over || {});
    const ps = (i, seg, over) => { const s = clone(p.steps[i]); delete s.fix; delete s.mistake; s.seg = seg; return Object.assign(s, over || {}); };
    const sightR = clone(p.steps[4].sight), sightL3 = clone(p.steps[7].sight);
    const PEN = p.tpPenalties;

    D.addCorrectionDrills('3.03a', [
      // ---------------------------------------------------------------- 3.03a.1
      {
        tag: 'LATE TURN', title: 'Fix: Turned Too Late at the Right Bend',
        subtitle: 'The car turns about 0.8 m late, so the front left wheel heads for the kerb ahead. Stop, reverse on the same lock until straight, then turn at the door handle.',
        keyPoints: [
          'The mistake: the turning kerb passes your door handle and you keep going straight. Full lock right comes about 0.8 m late.',
          'How you notice: the car runs wide and the front left wheel closes on the far kerb of the bend. Stop at about 15 cm, before it touches.',
          'The fix: Gear R, then reverse on full lock right without turning the wheel. The car goes back along the same curve until it is straight. Straighten the wheel while still creeping and stop before the turning point.',
          'Before each move: gear, signal (none needed inside the course), mirrors twice, blind spot. Then Gear D, creep forward and turn when the kerb meets your door handle.',
          'The 1st reverse in the course is free. The 2nd and 3rd are 2 DP each, the 4th is a fail. Striking the kerb is 10 DP, mounting it is a fail.'
        ],
        tpPenalties: clone(PEN),
        kinematics: {
          start: clone(p.kinematics.start),
          maneuvers: [
            m(0), m(1), m(2, { dist: 3.4 }),
            { op: 'turn', dir: 'R', arcDeg: 41, steerMag: 720, v0: 1.3, v1: 0, rampIn: 0.25, keepSteer: true },
            hold(3.4, 'D'), hold(4.6, 'R'),
            { op: 'turn', dir: 'R', arcDeg: 41, steerMag: 720, v0: 0, v1: 0.35, vPeak: 0.5, gear: 'R', rampIn: 0, rampOut: 0.25 },
            { op: 'straight', dist: 1.3, v0: 0.35, v1: 0, vPeak: 0.5, gear: 'R' },
            hold(4.6, 'D'),
            { op: 'straight', dist: 0.5, v0: 0, v1: 1.3, gear: 'D' },
            m(3), m(4), m(5), m(6)
          ]
        },
        steps: [
          ps(0, 0), ps(1, 0), ps(2, 1), ps(3, 2),
          { seg: 2, frac: 0.72, hb: 0, sig: 0, focus: 'right', title: 'KERB PASSES YOUR DOOR HANDLE · STILL GOING STRAIGHT',
            desc: 'The turning kerb has reached your door handle, but the wheel stays straight for about another 0.8 m.', sight: clone(sightR) },
          { seg: 3, frac: 0, hb: 0, sig: 0, focus: 'right', title: 'FULL LOCK RIGHT · ABOUT 0.8 m TOO LATE',
            desc: 'The car starts the bend too far forward, so it swings wide towards the kerb ahead.', action: 'FULL LOCK RIGHT' },
          { seg: 3, frac: 0.65, hb: 0, sig: 0, focus: 'left', title: 'LEFT SIDE: FRONT WHEEL CLOSING ON THE KERB AHEAD',
            desc: 'Glance down to the left. The front left wheel is heading straight for the outer kerb of the bend.' },
          { seg: 4, frac: 0, hb: 0, sig: 0, focus: 'left', title: MISTAKE + 'FRONT LEFT WHEEL 15 cm FROM THE KERB → STOP',
            desc: 'Turned late: the outer front wheel is about to hit the kerb. Stop now, with the wheel still on full lock right.',
            mark: 'FRONT LEFT WHEEL about 0.15 m from the outer kerb', action: 'STOP · footbrake',
            sight: { part: 'door_fl', target: [104.48, 169.39], label: 'FRONT WHEEL 15 cm FROM THE KERB' } },
          freeStep(4),
          ...gsm(5, 'GEAR R · NO SIGNAL NEEDED', 0, 'bs_right', 'You stay inside the course, so no signal. The tail will swing to the right.'),
          { seg: 6, frac: 0.05, hb: 0, sig: 0, focus: 'rear', title: FIX + 'REVERSE ON THE SAME LOCK · DO NOT TURN THE WHEEL',
            desc: 'Keep full lock right exactly as it is and creep back. The car goes back along the same curve and comes straight again.',
            mirrorNote: 'REAR WINDSCREEN, then the right mirror', action: 'Creep back · wheel stays on full lock right' },
          { seg: 6, frac: 0.75, hb: 0, sig: 0, focus: 'right', title: FIX + 'STRAIGHT AGAIN → STRAIGHTEN THE WHEEL WHILE CREEPING',
            desc: 'The car is parallel with the kerbs again. Unwind to straight while it is still rolling back.', mark: 'Car parallel with the kerbs, about 1 m from the right kerb', action: 'Unwind while creeping' },
          { seg: 7, frac: 0.2, hb: 0, sig: 0, focus: 'rear', title: FIX + 'BACK STRAIGHT · STOP BEFORE THE TURNING POINT',
            desc: 'Creep back straight until the turning kerb is ahead of your door handle again, then stop.', action: 'Stop', sight: clone(sightR) },
          ...gsm(8, 'GEAR D · NO SIGNAL NEEDED', 0, 'bs_right', 'You will turn right, so the right blind spot.'),
          { seg: 9, frac: 0.05, hb: 0, sig: 0, focus: 'right', title: FIX + 'CREEP FORWARD · WATCH YOUR DOOR HANDLE',
            desc: 'Wheel straight, crawl speed. Wait for the turning kerb to meet the inner door handle on your side.', sight: clone(sightR) },
          ps(4, 10, { title: FIX + 'KERB AT YOUR DOOR HANDLE → FULL LOCK RIGHT, ON TIME' }),
          ps(5, 10), ps(6, 11), ps(7, 12),
          ps(8, 13, { title: '✓ THROUGH THE CRANK · NO KERB TOUCHED', desc: 'One free reverse, no penalty. Straighten, then check cross traffic and the blind spot before you leave the course.' })
        ]
      },
      // ---------------------------------------------------------------- 3.03a.2
      {
        tag: 'EARLY TURN', title: 'Fix: Turned Too Early at the Last Bend',
        subtitle: 'Full lock left starts about 0.6 m early, so the left rear wheel cuts in towards the corner kerb. Stop, reverse on the same lock until straight, then turn a little later.',
        keyPoints: [
          'The mistake: you start full lock left before the left kerb reaches the front-left door handle, about 0.6 m too early.',
          'How you notice: in the left mirror the left rear wheel cuts in towards the corner of the inner kerb. Stop at about 18 cm, before it touches.',
          'The fix: Gear R, then reverse on full lock left without turning the wheel. The car goes back along the same curve until it is straight. Straighten the wheel while still creeping and stop.',
          'Before each move: gear, signal (none needed inside the course), mirrors twice, blind spot. Then Gear D, creep forward and turn when the left kerb meets the left door handle.',
          'The 1st reverse in the course is free. The 2nd and 3rd are 2 DP each, the 4th is a fail. Striking the kerb is 10 DP, mounting it is a fail.'
        ],
        tpPenalties: clone(PEN),
        kinematics: {
          start: clone(p.kinematics.start),
          maneuvers: [
            m(0), m(1), m(2), m(3), m(4, { dist: 3.6 }),
            { op: 'turn', dir: 'L', arcDeg: 57, steerMag: 720, v0: 1.3, v1: 0, rampIn: 0.25, keepSteer: true },
            hold(3.4, 'D'), hold(4.6, 'R'),
            { op: 'turn', dir: 'L', arcDeg: 57, steerMag: 720, v0: 0, v1: 0, vPeak: 0.5, gear: 'R', rampIn: 0, rampOut: 0.25 },
            hold(4.6, 'D'),
            { op: 'straight', dist: 0.6, v0: 0, v1: 1.3, gear: 'D' },
            m(5), m(6)
          ]
        },
        steps: [
          ps(0, 0), ps(1, 0), ps(2, 1), ps(3, 2), ps(4, 3), ps(5, 3), ps(6, 4),
          { seg: 5, frac: 0, hb: 0, sig: 0, focus: 'left', title: 'FULL LOCK LEFT · ABOUT 0.6 m TOO EARLY',
            desc: 'The left kerb has not reached the front-left door handle yet, but you start winding.', action: 'FULL LOCK LEFT', sight: clone(sightL3) },
          { seg: 5, frac: 0.6, hb: 0, sig: 0, focus: 'left', title: 'LEFT MIRROR: REAR WHEEL CUTTING IN',
            desc: 'The left rear wheel follows a tighter line than the front and closes on the corner of the inner kerb.', mirrorNote: 'LEFT MIRROR: rear wheel closing on the corner' },
          { seg: 6, frac: 0, hb: 0, sig: 0, focus: 'left', title: MISTAKE + 'LEFT REAR WHEEL 18 cm FROM THE CORNER → STOP',
            desc: 'Turned early: the inner rear wheel is about to hit the corner kerb. Stop now, with the wheel still on full lock left.',
            mark: 'LEFT REAR WHEEL about 0.18 m from the corner kerb', action: 'STOP · footbrake',
            sight: { part: 'wheel_rl', target: [112.18, 169.37], label: 'REAR WHEEL 18 cm FROM THE CORNER' } },
          freeStep(6),
          ...gsm(7, 'GEAR R · NO SIGNAL NEEDED', 0, 'bs_left', 'You stay inside the course, so no signal. The tail will swing to the left.'),
          { seg: 8, frac: 0.05, hb: 0, sig: 0, focus: 'rear', title: FIX + 'REVERSE ON THE SAME LOCK · DO NOT TURN THE WHEEL',
            desc: 'Keep full lock left exactly as it is and creep back. The rear wheel moves away from the corner and the car comes straight again.',
            mirrorNote: 'REAR WINDSCREEN, then the left mirror', action: 'Creep back · wheel stays on full lock left' },
          { seg: 8, frac: 0.78, hb: 0, sig: 0, focus: 'left', title: FIX + 'STRAIGHT AGAIN → STRAIGHTEN THE WHEEL · STOP',
            desc: 'The car is parallel with the kerbs again, about 1 m from the left kerb and before the turning point. Unwind while still rolling, then stop.',
            mark: 'Car parallel with the kerbs, about 1 m from the left kerb', action: 'Unwind while creeping · stop' },
          ...gsm(9, 'GEAR D · NO SIGNAL NEEDED', 0, 'bs_left', 'You will turn left, so the left blind spot.'),
          { seg: 10, frac: 0.05, hb: 0, sig: 0, focus: 'left', title: FIX + 'CREEP FORWARD · TURN A LITTLE LATER',
            desc: 'Wheel straight, crawl speed. This time wait until the left kerb really meets the front-left door handle.', sight: clone(sightL3) },
          ps(7, 11, { title: FIX + 'LEFT KERB AT THE LEFT DOOR HANDLE → FULL LOCK LEFT' }),
          ps(8, 12, { title: '✓ OUT OF THE CRANK · NO KERB TOUCHED', desc: 'One free reverse, no penalty. Straighten, then check cross traffic and the blind spot before you leave the course.' })
        ]
      }
    ]);
  })();

  // ============================== 3.03b 'S' COURSE ==============================
  (function sCourse() {
    const p = byId('3.03b');
    if (!p || !p.kinematics || !p.steps || p.steps.length < 9 || p.kinematics.maneuvers.length < 7) return;
    const P = p.kinematics.maneuvers;
    const m = (i, over) => Object.assign(clone(P[i]), over || {});
    const ps = (i, seg, over) => { const s = clone(p.steps[i]); delete s.fix; delete s.mistake; s.seg = seg; return Object.assign(s, over || {}); };
    const sightMid = clone(p.steps[2].sight), sightTri = clone(p.steps[5].sight);
    const PEN = p.tpPenalties;

    D.addCorrectionDrills('3.03b', [
      // ---------------------------------------------------------------- 3.03b.1
      {
        tag: 'EARLY TURN', title: 'Fix: Too Much Lock in the First Bend',
        subtitle: 'The car turns in too sharply and the left rear wheel closes on the inner kerb. Stop, reverse about 2 m on the same lock, straighten, then put the middle guide back on the right kerb.',
        keyPoints: [
          'The mistake: in the left bend you keep winding left. The middle guide slides off the right kerb and the car cuts to the inside.',
          'How you notice: a big gap on the right, and in the left mirror the left rear wheel closes on the inner kerb. Stop at about 16 cm, before it touches.',
          'The fix: Gear R, then reverse about 2 m without turning the wheel. Straighten the wheel while still creeping, and stop.',
          'Before each move: gear, signal (none needed inside the course), mirrors twice, blind spot. Then Gear D and steer so the middle guide sits on the right kerb again.',
          'The 1st reverse in the course is free. The 2nd and 3rd are 2 DP each, the 4th is a fail. Striking the kerb is 10 DP, mounting it is a fail.'
        ],
        tpPenalties: clone(PEN),
        kinematics: {
          start: clone(p.kinematics.start),
          maneuvers: [
            m(0), m(1), m(2),
            { op: 'turn', dir: 'L', arcDeg: 20, steerMag: 450, v0: 1.5, v1: 1.0, rampIn: 0.35, keepSteer: true },
            { op: 'turn', dir: 'L', arcDeg: 40, steerMag: 650, v0: 1.0, v1: 0, rampIn: 0.4, keepSteer: true },
            hold(3.4, 'D'), hold(4.6, 'R'),
            { op: 'turn', dir: 'L', arcDeg: 27, steerMag: 650, v0: 0, v1: 0, vPeak: 0.5, gear: 'R', rampIn: 0, rampOut: 0.4 },
            hold(4.6, 'D'),
            { op: 'turn', dir: 'L', arcDeg: 91.81, steerMag: 468, v0: 0, v1: 1.5, gear: 'D', rampIn: 0.218, rampOut: 0.142 },
            m(4), m(5), m(6)
          ]
        },
        steps: [
          ps(0, 0), ps(1, 0), ps(2, 3, { frac: 0.15 }),
          { seg: 4, frac: 0.05, hb: 0, sig: 0, focus: 'center', title: 'TOO MUCH LOCK · GUIDE SLIDES OFF THE RIGHT KERB',
            desc: 'You keep winding left. The middle guide moves left of the right kerb and the gap on the right grows.',
            sight: Object.assign(clone(sightMid), { label: 'GUIDE SLIDING OFF THE KERB' }) },
          { seg: 4, frac: 0.6, hb: 0, sig: 0, focus: 'left', title: 'LEFT MIRROR: REAR WHEEL CUTTING IN',
            desc: 'Big gap on the right, and the left rear wheel is closing on the inner kerb.', mirrorNote: 'LEFT MIRROR: rear wheel closing on the inner kerb' },
          { seg: 5, frac: 0, hb: 0, sig: 0, focus: 'left', title: MISTAKE + 'LEFT REAR WHEEL 16 cm FROM THE INNER KERB → STOP',
            desc: 'The car cut to the inside of the bend. Stop now, before the rear wheel touches.',
            mark: 'LEFT REAR WHEEL about 0.16 m from the inner kerb', action: 'STOP · footbrake',
            sight: { part: 'wheel_rl', target: [31.3, 124.01], label: 'REAR WHEEL 16 cm FROM THE KERB' } },
          freeStep(5),
          ...gsm(6, 'GEAR R · NO SIGNAL NEEDED', 0, 'bs_left', 'You stay inside the course, so no signal. The tail will swing to the left.'),
          { seg: 7, frac: 0.05, hb: 0, sig: 0, focus: 'rear', title: FIX + 'REVERSE ABOUT 2 m · DO NOT TURN THE WHEEL',
            desc: 'Keep the lock exactly as it is and creep back. The rear wheel moves away from the inner kerb.',
            mirrorNote: 'REAR WINDSCREEN, then the left mirror', action: 'Creep back about 2 m' },
          { seg: 7, frac: 0.7, hb: 0, sig: 0, focus: 'left', title: FIX + 'STRAIGHTEN THE WHEEL WHILE CREEPING · STOP',
            desc: 'Unwind to straight while the car is still rolling back, then stop. No steering while stopped.', action: 'Unwind while creeping · stop' },
          ...gsm(8, 'GEAR D · NO SIGNAL NEEDED', 0, 'bs_left', 'The bend goes left, so the left blind spot.'),
          { seg: 9, frac: 0.05, hb: 0, sig: 0, focus: 'center', title: FIX + 'MIDDLE GUIDE BACK ON THE RIGHT KERB',
            desc: 'Move off slowly and steer left only as much as keeps the middle guide of the dashboard on the right kerb.',
            mark: 'MIDDLE GUIDE of the dashboard touching the RIGHT kerb', action: 'Small steering while creeping', sight: clone(sightMid) },
          ps(3, 9, { frac: 0.5, title: 'CHECK THE SPACING · GAPS EVEN NOW' }), ps(4, 9, { frac: 0.92 }),
          ps(5, 11), ps(6, 11), ps(7, 12),
          ps(8, 12, { title: '✓ THROUGH THE S-COURSE · NO KERB TOUCHED', desc: 'One free reverse, no penalty. Go without stopping only if the road is clear.' })
        ]
      },
      // ---------------------------------------------------------------- 3.03b.2
      {
        tag: 'LATE TURN', title: 'Fix: Too Little Lock in the Second Bend',
        subtitle: 'The steering eases off in the right bend, so the car runs wide and the front left wheel closes on the outer kerb. Stop, reverse about 2 m on the same lock, straighten, then follow the corner mark.',
        keyPoints: [
          'The mistake: halfway round the right bend you ease the steering. The right corner triangle slides off the left kerb and the car runs wide.',
          'How you notice: the front left wheel closes on the outer (left) kerb and the gap on the right grows. Stop at about 15 cm, before it touches.',
          'The fix: Gear R, then reverse about 2 m without turning the wheel. Straighten the wheel while still creeping, and stop.',
          'Before each move: gear, signal (none needed inside the course), mirrors twice, blind spot. Then Gear D and steer right so the right corner triangle traces the left kerb again.',
          'The 1st reverse in the course is free. The 2nd and 3rd are 2 DP each, the 4th is a fail. Striking the kerb is 10 DP, mounting it is a fail.'
        ],
        tpPenalties: clone(PEN),
        kinematics: {
          start: clone(p.kinematics.start),
          maneuvers: [
            m(0), m(1), m(2), m(3), m(4),
            { op: 'turn', dir: 'R', arcDeg: 30, steerMag: 454, v0: 1.5, v1: 1.0, rampIn: 0.35, keepSteer: true },
            { op: 'turn', dir: 'R', arcDeg: 24, steerMag: 300, v0: 1.0, v1: 0, rampIn: 0.4, keepSteer: true },
            hold(3.4, 'D'), hold(4.6, 'R'),
            { op: 'turn', dir: 'R', arcDeg: 10.5, steerMag: 300, v0: 0, v1: 0, vPeak: 0.5, gear: 'R', rampIn: 0, rampOut: 0.4 },
            hold(4.6, 'D'),
            { op: 'turn', dir: 'R', arcDeg: 81.31, steerMag: 497, v0: 0, v1: 1.6, gear: 'D', rampIn: 0.116, rampOut: 0.254 },
            m(6)
          ]
        },
        steps: [
          ps(0, 0), ps(1, 0), ps(2, 3), ps(3, 3), ps(4, 3),
          ps(5, 5, { frac: 0.2 }),
          { seg: 6, frac: 0.05, hb: 0, sig: 0, focus: 'center', title: 'TOO LITTLE LOCK · TRIANGLE SLIDES OFF THE LEFT KERB',
            desc: 'You ease the steering halfway round. The right corner of the dashboard moves off the left kerb and the car runs wide.',
            sight: Object.assign(clone(sightTri), { label: 'CORNER SLIDING OFF THE KERB' }) },
          { seg: 6, frac: 0.6, hb: 0, sig: 0, focus: 'left', title: 'LEFT SIDE: FRONT WHEEL CLOSING ON THE OUTER KERB',
            desc: 'Glance down to the left. The front left wheel is heading for the outer kerb of the bend.' },
          { seg: 7, frac: 0, hb: 0, sig: 0, focus: 'left', title: MISTAKE + 'FRONT LEFT WHEEL 15 cm FROM THE OUTER KERB → STOP',
            desc: 'Too little lock: the outer front wheel is about to hit the kerb. Stop now, with the wheel where it is.',
            mark: 'FRONT LEFT WHEEL about 0.15 m from the outer kerb', action: 'STOP · footbrake',
            sight: { part: 'door_fl', target: [31.68, 107.49], label: 'FRONT WHEEL 15 cm FROM THE KERB' } },
          freeStep(7),
          ...gsm(8, 'GEAR R · NO SIGNAL NEEDED', 0, 'bs_right', 'You stay inside the course, so no signal. The tail will swing to the right.'),
          { seg: 9, frac: 0.05, hb: 0, sig: 0, focus: 'rear', title: FIX + 'REVERSE ABOUT 2 m · DO NOT TURN THE WHEEL',
            desc: 'Keep the lock exactly as it is and creep back. The front wheel moves away from the outer kerb.',
            mirrorNote: 'REAR WINDSCREEN, then the right mirror', action: 'Creep back about 2 m' },
          { seg: 9, frac: 0.7, hb: 0, sig: 0, focus: 'right', title: FIX + 'STRAIGHTEN THE WHEEL WHILE CREEPING · STOP',
            desc: 'Unwind to straight while the car is still rolling back, then stop. No steering while stopped.', action: 'Unwind while creeping · stop' },
          ...gsm(10, 'GEAR D · NO SIGNAL NEEDED', 0, 'bs_right', 'The bend goes right, so the right blind spot.'),
          { seg: 11, frac: 0.05, hb: 0, sig: 0, focus: 'center', title: FIX + 'RIGHT CORNER TRIANGLE BACK ON THE LEFT KERB',
            desc: 'Move off slowly and steer right, more firmly this time, so the right corner of the dashboard traces the left kerb.',
            mark: 'RIGHT CORNER TRIANGLE of the dashboard tracing the LEFT kerb', action: 'Steer right while creeping · hold it there', sight: clone(sightTri) },
          ps(6, 11, { frac: 0.5 }), ps(7, 12),
          ps(8, 12, { title: '✓ THROUGH THE S-COURSE · NO KERB TOUCHED', desc: 'One free reverse, no penalty. Go without stopping only if the road is clear.' })
        ]
      }
    ]);
  })();
})();

// drills-304-307.js — correction drills for 3.04 Directional Change and 3.07 Vertical Parking (14 Dec 2026).
// Each drill starts the lesson, makes one typical mistake, stops before kerb contact, then corrects with
// Gear · Signal · Mirrors twice · blind spot before every new move, and ends where the parent lesson ends.
// Paths checked against the surveyed kerb stones with harness/clr.js (tyres at least 0.16 m from any kerb).
(function () {
  const D = window.BBDC_STAGE3;
  if (!D || !D.addCorrectionDrills || !D.courses) return;
  const clone = (o) => (o === undefined ? undefined : JSON.parse(JSON.stringify(o)));
  const byId = (id) => D.courses.find((c) => c.id === id);
  const hold = (dur, gear, extra) => Object.assign({ op: 'hold', dur, gear, brake: 1 }, extra || {});
  const MIR1 = 'MIRRORS 1st time: centre → left → right';
  const MIR2 = 'MIRRORS 2nd time: centre → left → right, then the blind spot';
  const MISTAKE = '⚠️ MISTAKE: ';
  const FIX = 'FIX: ';
  // Gear / signal / mirrors twice / blind spot, spread over one hold segment
  const gsm = (seg, gearTxt, sig, tilt, bs, extraDesc) => [
    { seg, frac: 0, hb: 0, sig, focus: 'center', mirrorTilt: tilt || undefined, title: FIX + gearTxt, desc: 'Footbrake firm first. ' + (extraDesc || ''), action: 'Footbrake · ' + gearTxt },
    { seg, frac: 0.36, hb: 0, sig, focus: 'left', mirrorTilt: tilt || undefined, title: 'MIRROR CHECK 1 OF 2', desc: 'Centre mirror, left mirror, right mirror.', mirrorNote: MIR1 },
    { seg, frac: 0.68, hb: 0, sig, focus: bs, mirrorTilt: tilt || undefined, title: 'MIRROR CHECK 2 OF 2 · ' + (bs === 'bs_left' ? 'LEFT' : 'RIGHT') + ' BLIND SPOT', desc: 'Mirrors again, then the blind spot. Move only when it is clear.', mirrorNote: MIR2 }
  ];
  const mk = (p) => {
    const P = p.kinematics.maneuvers;
    return {
      m: (i, over) => Object.assign(clone(P[i]), over || {}),
      // parent step i (0-based) moved to segment seg, without its "if it goes wrong" text (the drill is the fix)
      ps: (i, seg, over) => { const s = clone(p.steps[i]); delete s.fix; delete s.mistake; s.seg = seg; return Object.assign(s, over || {}); }
    };
  };

  // ============================== 3.04 DIRECTIONAL CHANGE ==============================
  (function dirChange() {
    const p = byId('3.04');
    if (!p || !p.kinematics || !p.steps || p.steps.length < 11 || p.kinematics.maneuvers.length < 9) return;
    const { m, ps } = mk(p);
    const PEN = p.tpPenalties;
    if (!(p.corrective || []).length) return;

    D.addCorrectionDrills('3.04', [
      // ---------------------------------------------------------------- 3.04.1
      {
        tag: 'EARLY REV', title: 'Fix: Locked Right Too Early',
        subtitle: 'Full lock right straight away from the stop, so the right rear wheel closes on the corner kerb. Stop, drive forward on the same lock until parallel, then reverse to the mark and turn again.',
        keyPoints: [
          'The mistake: full lock right as soon as the car moves, before the right rear wheel reaches the last straight kerb stone.',
          'How you notice: in the tilted right mirror the right rear wheel heads for the corner where the kerb curves into the pocket. Stop at once, about 15 cm away.',
          'The fix: Gear D, mirrors twice, right blind spot, then creep forward on the same full lock right. The car retraces its path and comes back parallel. Straighten as it does and stop.',
          'Gear R, mirrors twice, left blind spot and rear windscreen, reverse straight until the wheel is level with the last straight kerb stone, then full lock right.',
          'This counts as one extra reverse (the 1st is free, the 2nd and 3rd are 2 DP each). Touching the kerb is 10 DP, mounting it is an immediate fail.'
        ],
        tpPenalties: clone(PEN),
        kinematics: {
          start: clone(p.kinematics.start),
          maneuvers: [
            m(0), hold(1.9, 'D'), m(1, { dur: 2.4 }),
            { op: 'turn', dir: 'R', arcDeg: 48, steerMag: 720, v0: 0, v1: 0, vPeak: 0.5, gear: 'R', rampIn: 0.225, keepSteer: true },
            hold(2.4, 'R'), hold(4.6, 'D'),
            { op: 'turn', dir: 'R', arcDeg: 48, steerMag: 720, v0: 0, v1: 0, vPeak: 0.5, gear: 'D', rampIn: 0, rampOut: 0.225 },
            hold(4.6, 'R'),
            m(2), m(3), m(4), m(5), m(6), m(7), m(8)
          ]
        },
        steps: [
          ps(0, 0), ps(1, 1), ps(2, 1, { frac: 0.5 }), ps(3, 2, { frac: 0 }),
          { seg: 3, frac: 0.02, hb: 0, sig: -1, focus: 'right', mirrorTilt: 'R', title: 'FULL LOCK RIGHT STRAIGHT AWAY · TOO EARLY',
            desc: 'The wheel goes to full lock as soon as the car moves. The right rear wheel has not reached the last straight kerb stone yet.',
            mark: 'Right rear wheel still about 0.3 m short of the LAST STRAIGHT KERB STONE', action: 'Full lock right too soon' },
          { seg: 4, frac: 0, hb: 0, sig: -1, focus: 'right', mirrorTilt: 'R', title: MISTAKE + 'RIGHT REAR WHEEL 15 cm FROM THE CORNER KERB → STOP',
            desc: 'Right mirror: the wheel is cutting inside the corner where the kerb curves into the pocket. Another half metre and it touches. Stop now.',
            mark: 'RIGHT MIRROR: rear wheel about 0.15 m from the CORNER KERB and closing', action: 'STOP · footbrake' },
          ...gsm(5, 'GEAR D · KEEP SIGNAL RIGHT', -1, 'R', 'bs_right', 'Look ahead too: the end kerb is in front of you. Keep the wheel on full lock right; do not turn it while stopped.'),
          { seg: 6, frac: 0.05, hb: 0, sig: -1, focus: 'right', mirrorTilt: 'R', title: FIX + 'CREEP FORWARD ON THE SAME LOCK',
            desc: 'Still on full lock right, creep forward. The car goes back along the same curve and the rear wheel moves away from the corner.',
            mirrorNote: 'RIGHT MIRROR: wheel moving away from the corner kerb', action: 'Creep forward · full lock right' },
          { seg: 6, frac: 0.8, hb: 0, sig: -1, focus: 'center', mirrorTilt: 'R', title: FIX + 'PARALLEL AGAIN → STRAIGHTEN · STOP',
            desc: 'As the car comes parallel with the bay kerbs, straighten while still creeping, then stop before the end kerb.',
            mark: 'Right corner of the end kerb back under the RIGHT MIRROR', action: 'Straighten · stop' },
          ...gsm(7, 'GEAR R · SIGNAL STILL RIGHT', -1, 'R', 'bs_left', 'Both blind spots and the rear windscreen: the nose swings left when you turn.'),
          ps(4, 8, { title: FIX + 'REVERSE STRAIGHT TO THE LAST STRAIGHT KERB' }), ps(5, 9), ps(6, 9), ps(7, 10),
          ps(8, 11, { frac: 0 }), ps(9, 13),
          ps(10, 14, { title: '✓ OUT OF THE BAY · NO KERB CONTACT' })
        ]
      },
      // ---------------------------------------------------------------- 3.04.2
      {
        tag: 'TOO LEFT', title: 'Fix: Too Close to the Left Kerb in the Pocket',
        subtitle: 'Full lock right came almost a stone late, so the car ends hard against the left kerb of the pocket. Drive forward, shift right, and reverse straight back in.',
        keyPoints: [
          'The mistake: the right rear wheel rolls about 0.8 m past the last straight kerb stone before full lock right.',
          'How you notice: in the pocket the left mirror shows almost no gap (left wheels about 0.2 m off the kerb) and the right mirror a wide one.',
          'The fix: Gear D, signal right, mirrors twice, right blind spot. Creep forward steering right, then back left, so the car comes out of the pocket parallel and about 0.8 m further right.',
          'Gear R, cancel the signal, mirrors twice, both blind spots and the rear windscreen, then reverse straight back in until the left mirror is level with the bay kerb.',
          'One extra reverse: the 1st is free, the 2nd and 3rd are 2 DP each. Touching the kerb is 10 DP, mounting it is an immediate fail.'
        ],
        tpPenalties: clone(PEN),
        kinematics: {
          start: clone(p.kinematics.start),
          maneuvers: [
            m(0), hold(1.9, 'D'), m(1, { dur: 2.4 }), m(2, { dist: 1.115 }), m(3), m(4),
            hold(2.4, 'R'), hold(4.6, 'D'),
            { op: 'turn', dir: 'R', arcDeg: 26.5, steerMag: 720, v0: 0, v1: 0.8, gear: 'D', rampIn: 0.15, rampOut: 0.15 },
            { op: 'turn', dir: 'L', arcDeg: 26.5, steerMag: 720, v0: 0.8, v1: 0, gear: 'D', rampIn: 0.15, rampOut: 0.15 },
            hold(4.6, 'R'),
            { op: 'straight', dist: 3.43, v0: 0, v1: 0, vPeak: 0.6, gear: 'R', brake: 0 },
            m(5), m(6), m(7), m(8)
          ]
        },
        steps: [
          ps(0, 0), ps(1, 1), ps(2, 1, { frac: 0.5 }), ps(3, 2, { frac: 0 }),
          ps(4, 3, { title: 'REVERSE SLOWLY · WHEEL GOES PAST THE MARK' }),
          { seg: 3, frac: 0.85, hb: 0, sig: -1, focus: 'right', mirrorTilt: 'R', title: 'STILL STRAIGHT · PAST THE LAST STRAIGHT KERB',
            desc: 'The right rear wheel passes the last straight kerb stone and the wheel stays straight.',
            mark: 'Right rear wheel almost a stone past the LAST STRAIGHT KERB STONE' },
          { seg: 4, frac: 0.02, hb: 0, sig: -1, focus: 'right', mirrorTilt: 'R', title: 'FULL LOCK RIGHT · ABOUT 0.8 m TOO LATE',
            desc: 'The car swings round further along the bay, so it will end up nearer the left side of the pocket.', action: 'FULL LOCK RIGHT while creeping' },
          ps(6, 4),
          { seg: 5, frac: 0.3, hb: 0, sig: 0, focus: 'left', mirrorTilt: 'R', title: 'REVERSE STRAIGHT INTO THE POCKET',
            desc: 'Left mirror: the gap to the left kerb is very small. Right mirror: a wide gap.' },
          { seg: 6, frac: 0, hb: 0, sig: 0, focus: 'left', mirrorTilt: 'R', title: MISTAKE + 'LEFT WHEELS ABOUT 0.2 m FROM THE LEFT KERB',
            desc: 'The car is in the pocket but about 0.8 m left of where it should be. Coming out like this, the left rear wheel would cut the pocket corner.',
            mark: 'KERB gauge: left side about 0.2 m · RIGHT MIRROR: gap over a metre', action: 'Stop' },
          ...gsm(7, 'GEAR D · SIGNAL RIGHT', -1, 'R', 'bs_right', 'You are about to move to the right, so signal right.'),
          { seg: 8, frac: 0.05, hb: 0, sig: -1, focus: 'right', mirrorTilt: 'R', title: FIX + 'CREEP FORWARD · STEER RIGHT',
            desc: 'Creep out of the pocket steering right. The bay is only 3.5 m wide, so a good amount of lock is needed.', action: 'Creep forward · steer right' },
          { seg: 9, frac: 0.05, hb: 0, sig: -1, focus: 'left', mirrorTilt: 'R', title: FIX + 'STEER BACK LEFT · STRAIGHT AGAIN',
            desc: 'Steer back to the left until the car is straight again, now in line with the middle of the pocket. Stop before the far kerb.',
            mirrorNote: 'BOTH MIRRORS: the pocket kerbs now equally far each side', action: 'Steer left · straighten · stop' },
          ...gsm(10, 'GEAR R · CANCEL SIGNAL', 0, 'R', 'bs_left', 'Both blind spots and the rear windscreen.'),
          { seg: 11, frac: 0.05, hb: 0, sig: 0, focus: 'right', mirrorTilt: 'R', title: FIX + 'REVERSE STRAIGHT BACK INTO THE POCKET',
            desc: 'Wheel straight. Both mirrors show the same gap all the way in.', mirrorNote: 'BOTH MIRRORS: equal gaps' },
          ps(7, 11, { title: FIX + 'LEFT MIRROR LEVEL WITH THE KERB → STOP' }),
          ps(8, 12, { frac: 0 }), ps(9, 14),
          ps(10, 15, { title: '✓ OUT OF THE BAY · NO KERB CONTACT' })
        ]
      }
    ]);
  })();

  // ============================== 3.07 VERTICAL PARKING ==============================
  (function vertical() {
    const p = byId('3.07');
    if (!p || !p.kinematics || !p.steps || p.steps.length < 13 || p.kinematics.maneuvers.length < 10) return;
    const { m, ps } = mk(p);
    const PEN = p.tpPenalties;
    const LR = 'LR';
    if (!(p.corrective || []).length) return;

    D.addCorrectionDrills('3.07', [
      // ---------------------------------------------------------------- 3.07.1
      {
        tag: 'ACTION A', title: 'Fix: Turned Too Early (Action A)',
        subtitle: 'Full lock left about a stone before the concrete edge, so the left rear wheel aims at the kerb short of the lot. Straighten, reverse straight about 1 m, then full lock left again.',
        keyPoints: [
          'The mistake: full lock left with the left rear wheel about 0.9 m (one kerb stone) short of the concrete edge.',
          'How you notice: early in the swing the left mirror shows the rear wheel aiming at the kerb stones before the lot, not at the opening. Stop while the angle is still small.',
          'The fix: signal stays left, mirrors twice, right blind spot. Straighten while creeping back and keep reversing straight about as far as you turned too early (here about 1 m in all).',
          'Stop, mirrors twice, right blind spot again, then full lock left while creeping. Left mirror, then right mirror: both wheels clear.',
          'Act early: once the car is well round, straightening drives the wheel into the corner kerb and you need Action B instead. Touching the kerb is 10 DP, mounting is an immediate fail, and the 3 minutes include all of this.'
        ],
        tpPenalties: clone(PEN),
        kinematics: {
          start: clone(p.kinematics.start),
          maneuvers: [
            m(0),
            m(1, { dist: 0.165 }), m(2),
            m(3, { arcDeg: 14, v1: 0, vPeak: 0.6, rampOut: 0, keepSteer: true }),
            hold(2.4, 'R'), hold(4.6, 'R'),
            { op: 'turn', dir: 'L', arcDeg: 3, steerMag: 720, v0: 0, v1: 0.5, gear: 'R', rampIn: 0, rampOut: 1 },
            { op: 'straight', dist: 0.8, v0: 0.5, v1: 0, gear: 'R', brake: 0 },
            hold(4.6, 'R'),
            m(3, { arcDeg: 73, rampIn: 0.219 }),
            m(4, { dist: 2.02 }),
            m(5), m(6), m(7), m(8), m(9)
          ]
        },
        steps: [
          ps(0, 0), ps(1, 0), ps(2, 0),
          ps(3, 1, { title: 'REVERSE STRAIGHT · LEFT MIRROR' }),
          { seg: 2, frac: 0, hb: 0, sig: 1, focus: 'left', mirrorTilt: LR, title: 'STOPPED A STONE SHORT OF THE CONCRETE EDGE',
            desc: 'The left rear wheel is still about one kerb stone (0.9 m) before the line where the road meets the concrete.',
            mark: 'Left rear wheel about 3½ kerb stones from the lot, not 2½', sight: clone(p.steps[3].sight) },
          { seg: 3, frac: 0.02, hb: 0, sig: 1, focus: 'left', mirrorTilt: LR, title: 'FULL LOCK LEFT FROM HERE · TOO EARLY',
            desc: 'The wheel goes to full lock a stone too soon.', action: 'Full lock left too soon' },
          { seg: 4, frac: 0, hb: 0, sig: 1, focus: 'left', mirrorTilt: LR, title: MISTAKE + 'LEFT REAR WHEEL AIMING AT THE KERB, NOT THE LOT',
            desc: 'Left mirror: the rear wheel is heading for the kerb stones before the lot opening. Kept on full lock it would touch the kerb just before the corner of the lot. Stop now, while the angle is small.',
            mark: 'LEFT MIRROR: rear wheel pointing at the kerb BEFORE the lot', action: 'Stop' },
          ...gsm(5, 'KEEP GEAR R · SIGNAL STILL LEFT', 1, LR, 'bs_right', 'Rear windscreen as well. Keep the wheel where it is until the car moves.'),
          { seg: 6, frac: 0.05, hb: 0, sig: 1, focus: 'left', mirrorTilt: LR, title: FIX + 'STRAIGHTEN WHILE CREEPING BACK',
            desc: 'Release the footbrake a touch and unwind to straight as the car starts to move.', action: 'Straighten while creeping' },
          { seg: 7, frac: 0.1, hb: 0, sig: 1, focus: 'left', mirrorTilt: LR, title: FIX + 'REVERSE STRAIGHT ABOUT 1 m',
            desc: 'The car moves along its angle towards the lot. Go back about as far as you turned too early (here about 1 m in all), then stop.',
            mark: 'LEFT MIRROR: rear wheel now lined up with the lot opening', action: 'Reverse straight · stop' },
          ...gsm(8, 'KEEP GEAR R · SIGNAL STILL LEFT', 1, LR, 'bs_right', 'The nose will swing out to the right again.'),
          { seg: 9, frac: 0.02, hb: 0, sig: 1, focus: 'left', mirrorTilt: LR, title: FIX + 'FULL LOCK LEFT AGAIN WHILE CREEPING',
            desc: 'Wind steadily to full lock as the car moves. Left mirror first, then the right mirror.', action: 'FULL LOCK LEFT while creeping' },
          ps(6, 9), ps(7, 9), ps(8, 10), ps(9, 11),
          ps(10, 12, { frac: 0, title: 'MOVE OUT: MIRRORS BACK · GEAR D · SIGNAL LEFT · CHECK BOTH SIDES (GSM)' }), ps(11, 14),
          ps(12, 15, { title: '✓ PARKED AND OUT · NO KERB CONTACT' })
        ]
      },
      // ---------------------------------------------------------------- 3.07.2
      {
        tag: 'ACTION B', title: 'Fix: Turned Too Late (Action B)',
        subtitle: 'The left rear wheel stops 0.6 m past the concrete edge, so on full lock left the right rear wheel closes on the far kerb of the lot. Stop, drive forward straightening, then reverse on full lock left again.',
        keyPoints: [
          'The mistake: you stop with the left rear wheel about 0.6 m past the concrete edge and turn from there.',
          'How you notice: as the car comes round, the right mirror shows the right rear wheel closing on the right-hand kerb of the lot. Stop before it touches.',
          'The fix: Gear D, signal stays left, mirrors twice, right blind spot. Straighten while creeping forward, then about 1 m straight on.',
          'Gear R, mirrors twice, right blind spot, rear windscreen, then full lock left while creeping: the car now comes in square and in the middle. Repeat if needed.',
          'Touching the kerb is 10 DP, mounting it is an immediate fail. The 3 minutes include the correction and the move out.'
        ],
        tpPenalties: clone(PEN),
        kinematics: {
          start: clone(p.kinematics.start),
          maneuvers: [
            m(0), m(1, { dist: 1.665 }), m(2),
            m(3, { arcDeg: 80, v1: 0, vPeak: 0.6, rampOut: 0, keepSteer: true }),
            hold(2.4, 'R'), hold(4.6, 'D'),
            { op: 'turn', dir: 'L', arcDeg: 10, steerMag: 720, v0: 0, v1: 0.5, gear: 'D', rampIn: 0, rampOut: 1 },
            { op: 'straight', dist: 1.0, v0: 0.5, v1: 0, gear: 'D', brake: 0 },
            hold(4.6, 'R'),
            m(3, { arcDeg: 20, rampIn: 0.2 }),
            m(4, { dist: 4.09 }),
            m(5), m(6), m(7), m(8), m(9)
          ]
        },
        steps: [
          ps(0, 0), ps(1, 0), ps(2, 0),
          ps(3, 1, { title: 'REVERSE STRAIGHT · NO STOP AT THE EDGE' }),
          { seg: 2, frac: 0, hb: 0, sig: 1, focus: 'left', mirrorTilt: LR, title: 'STOPPED 0.6 m PAST THE CONCRETE EDGE',
            desc: 'The left rear wheel has gone past the line where the road meets the concrete before the stop.',
            mark: 'Left rear wheel well PAST the concrete edge', sight: clone(p.steps[4].sight) },
          ps(5, 3, { title: 'FULL LOCK LEFT FROM HERE · TOO LATE' }),
          { seg: 3, frac: 0.7, hb: 0, sig: 1, focus: 'right', mirrorTilt: LR, title: 'RIGHT MIRROR: RIGHT REAR WHEEL CLOSING ON THE KERB',
            desc: 'The car swings in too far along: the right rear wheel heads for the right-hand kerb of the lot.', sight: clone(p.steps[7].sight) },
          { seg: 4, frac: 0, hb: 0, sig: 1, focus: 'right', mirrorTilt: LR, title: MISTAKE + 'RIGHT REAR WHEEL 15 cm FROM THE KERB → STOP',
            desc: 'Right mirror: the wheel is about 0.15 m from the right-hand kerb of the lot. Stop before contact.',
            mark: 'RIGHT MIRROR: rear wheel about 0.15 m from the lot kerb', action: 'STOP · footbrake' },
          ...gsm(5, 'GEAR D · KEEP SIGNAL LEFT', 1, LR, 'bs_right', 'The left signal stays on: you are still parking. Keep the wheel where it is until the car moves.'),
          { seg: 6, frac: 0.05, hb: 0, sig: 1, focus: 'right', mirrorTilt: LR, title: FIX + 'STRAIGHTEN WHILE CREEPING FORWARD',
            desc: 'Release the footbrake a touch and unwind to straight as the car moves. The right rear wheel moves away from the kerb.', action: 'Straighten while creeping forward' },
          { seg: 7, frac: 0.1, hb: 0, sig: 1, focus: 'center', mirrorTilt: LR, title: FIX + 'ABOUT 1 m STRAIGHT FORWARD · STOP',
            desc: 'Wheel straight, about a metre on, then stop.', action: 'Forward straight · stop' },
          ...gsm(8, 'GEAR R · SIGNAL STILL LEFT', 1, LR, 'bs_right', 'Rear windscreen as well.'),
          { seg: 9, frac: 0.02, hb: 0, sig: 1, focus: 'left', mirrorTilt: LR, title: FIX + 'FULL LOCK LEFT WHILE CREEPING',
            desc: 'Wind to full lock as the car moves. Left mirror for the corner, right mirror for the far kerb.', action: 'FULL LOCK LEFT while creeping' },
          { seg: 9, frac: 0.85, hb: 0, sig: 1, focus: 'right', mirrorTilt: LR, title: FIX + 'BOTH GAPS THE SAME → STRAIGHTEN',
            desc: 'The car is square in the lot. Straighten and keep creeping back.', mirrorNote: 'BOTH MIRRORS: equal gaps', action: 'Straighten · keep creeping back' },
          ps(8, 10), ps(9, 11),
          ps(10, 12, { frac: 0, title: 'MOVE OUT: MIRRORS BACK · GEAR D · SIGNAL LEFT · CHECK BOTH SIDES (GSM)' }), ps(11, 14),
          ps(12, 15, { title: '✓ PARKED AND OUT · NO KERB CONTACT' })
        ]
      }
    ]);
  })();
})();

// drills-306-309.js — 14 Dec 2026: correction drills for 3.06 Circuit Slope, 3.08 Brake on Ramp, 3.09 Emergency Brake.
// Loaded after stage3-correction-drills.js and before stage3-engine.js.
// The engine only moves the car backwards in gear R, so a roll back (handbrake or throttle mistake while the lever stays in D)
// is driven as a short slow straight in R; the step text says so.
(function () {
  const D = window.BBDC_STAGE3;
  if (!D || !D.addCorrectionDrills) return;
  const clone = (o) => (o === undefined ? undefined : JSON.parse(JSON.stringify(o)));
  const byId = (id) => D.courses.find((c) => c.id === id);
  const hold = (dur, gear, extra) => Object.assign({ op: 'hold', dur, gear, brake: 1 }, extra || {});
  const MIR1 = 'MIRRORS 1st time: centre → left → right';
  const MIR2 = 'MIRRORS 2nd time: centre → left → right, then the blind spot';
  const MISTAKE = '⚠️ MISTAKE: ';
  const FIX = 'FIX: ';
  const ROLL_NOTE = ' (The 3D car shows R only so that it can roll backwards. In your car the lever stays in D.)';
  // parent step i moved to segment seg, without its "if it goes wrong" text (the drill is the fix)
  const psOf = (p) => (i, seg, over) => { const s = clone(p.steps[i]); delete s.fix; delete s.mistake; s.seg = seg; return Object.assign(s, over || {}); };
  const mOf = (p) => (i, over) => Object.assign(clone(p.kinematics.maneuvers[i]), over || {});
  // Gear · Signal · Mirrors twice · blind spot, spread over the part of segment seg from f0 to f1
  const gsm = (seg, gearTxt, sig, bs, desc, o) => {
    o = o || {};
    const f0 = o.f0 || 0, f1 = o.f1 || 1, hb = o.hb || 0;
    const F = (f) => +(f0 + (f1 - f0) * f).toFixed(3);
    const bsName = bs === 'bs_left' ? 'LEFT' : 'RIGHT';
    return [
      { seg, frac: F(0), hb, sig, focus: 'center', title: FIX + gearTxt, desc: desc, action: (hb ? 'Handbrake up · ' : 'Footbrake · ') + gearTxt },
      { seg, frac: F(0.36), hb, sig, focus: 'left', title: 'MIRROR CHECK 1 OF 2', desc: 'Centre mirror, left mirror, right mirror.', mirrorNote: MIR1 },
      { seg, frac: F(0.68), hb, sig, focus: bs, title: 'MIRROR CHECK 2 OF 2 · ' + bsName + ' BLIND SPOT', desc: 'Mirrors again, then the ' + bsName.toLowerCase() + ' blind spot. Move only when it is clear.', mirrorNote: MIR2 }
    ];
  };
  const addItems = (p, items) => { p.corrective = p.corrective || []; items.forEach((it) => { if (!p.corrective.some((x) => x.tag === it.tag)) p.corrective.push(it); }); };

  // ============================== 3.06 CIRCUIT SLOPE ==============================
  (function slope() {
    const p = byId('3.06');
    if (!p || !p.kinematics || !p.steps || p.steps.length < 8) return;
    const ps = psOf(p), m = mOf(p);
    D.addCorrectionDrills('3.06', [
      {
        tag: 'ROLLBACK', title: 'Fix: Rolled Back on the Slope',
        subtitle: 'The handbrake goes down before the car pulls, so it rolls back. Footbrake at once, handbrake up, more throttle, then move off again.',
        keyPoints: [
          'The mistake: the throttle is too light, so the car is not pulling against the handbrake when you drop it. It rolls back about 0.4 m.',
          'How you notice: the car moves backwards instead of forwards, and the bonnet does not lift as the handbrake goes down.',
          'The fix: footbrake at once, then pull the handbrake up firmly. Do not try to catch it with the throttle alone.',
          'Before the next try: gear D, signal still right, mirrors twice, right blind spot. Then more throttle until you feel the pull, and release the handbrake while holding it.',
          'Penalty: a roll back under 1 m is 2 DP, 1 m or more is an immediate fail. Unable to move off after 5 attempts is also a fail.'
        ],
        kinematics: {
          start: clone(p.kinematics.start),
          maneuvers: [
            m(0, { gear: 'D' }), m(1, { gear: 'D' }),
            { op: 'straight', dist: 0.5, v0: 0, v1: 0, vPeak: 0.35, gear: 'R', hb: 0, brake: 0 },
            hold(1.2, 'D', { hb: 1 }),
            hold(5.4, 'D', { hb: 1, brake: 0 }),
            m(2, { gear: 'D', dist: 11.3 }), m(3, { gear: 'D' }), m(4, { gear: 'D' })
          ]
        },
        steps: [
          ps(0, 0), ps(1, 0, { title: 'EASE OFF THE GAS · BRAKE LIGHTLY BEFORE THE MARKER' }),
          ps(2, 1, { title: 'STOP ON THE SLOPE · HANDBRAKE UP FIRMLY (p.161)' }),
          ps(3, 1),
          ps(4, 1, { title: 'RIGHT BLIND SPOT · THROTTLE TOO LIGHT', desc: 'The blind spot is clear, but the throttle is only a touch: the car is not yet pulling against the handbrake.' }),
          { seg: 2, frac: 0, hb: 0, sig: -1, focus: 'none', title: MISTAKE + 'HANDBRAKE DOWN BEFORE THE PULL · ROLLING BACK',
            desc: 'Not enough throttle, so the car rolls back as the handbrake drops.' + ROLL_NOTE,
            mark: 'Rolling back about 0.4 m: under 1 m is 2 DP, 1 m or more is IF' },
          { seg: 3, frac: 0, hb: 1, sig: -1, focus: 'center', title: FIX + 'FOOTBRAKE AT ONCE · HANDBRAKE UP FIRMLY',
            desc: 'Stop the roll with the footbrake, then press the button and pull the handbrake up firmly. The car is held again.',
            action: 'Footbrake · handbrake up' },
          ...gsm(4, 'GEAR D · SIGNAL STILL RIGHT', -1, 'bs_right', 'Handbrake up holds the car. Check the gear is still D and the right signal is still on.', { f1: 0.8, hb: 1 }),
          { seg: 4, frac: 0.82, hb: 1, sig: -1, focus: 'none', title: FIX + 'MORE THROTTLE · FEEL THE CAR PULL',
            desc: 'Press the accelerator a little more than last time, until the bonnet lifts and the car strains forward against the handbrake.',
            action: 'Steady throttle, a bit more than before' },
          { seg: 5, frac: 0, hb: 0, sig: -1, focus: 'none', title: FIX + 'RELEASE THE HANDBRAKE · HOLD THE THROTTLE',
            desc: 'Drop the handbrake fully while the throttle stays steady. The car moves forwards straight away, no roll back.' },
          ps(6, 6, { title: 'CREST · OFF THE GAS · CANCEL THE SIGNAL' }),
          ps(7, 6, { title: 'CONTROL THE DESCENT WITH THE FOOTBRAKE · STOP AT THE LINE' }),
          { seg: 7, frac: 0, hb: 0, sig: 0, focus: 'center', title: '✓ STOPPED BEHIND THE BOTTOM LINE',
            desc: 'Second move off clean. The first roll back stays at 2 DP because you stopped it well under 1 m.' }
        ]
      }
    ]);
  })();

  // ============================== 3.08 BRAKE ON RAMP ==============================
  (function ramp() {
    const p = byId('3.08');
    if (!p || !p.kinematics || !p.steps || p.steps.length < 7 || p.kinematics.maneuvers.length < 10) return;
    const ps = psOf(p), m = mOf(p);
    addItems(p, [
      { tag: 'ROLL BACK', title: 'Rear Tyres Would Not Climb, Car Rolled Back',
        desc: 'Footbrake at once and hold it. Gear stays D, mirrors twice, then try again with one decisive press. Each failed try is 2 DP, the 4th is IF.' },
      { tag: 'ANGLE', title: 'Not Square to the Ramp',
        desc: 'Stop before the tyres reach the ramp. Gear R, check all round, reverse straight a little, then line up again and creep on with the wheels dead straight. Running off the ramp is IF.' }
    ]);
    D.addCorrectionDrills('3.08', [
      // ---------------------------------------------------------------- 3.08.1
      {
        tag: 'ROLL BACK', title: 'Fix: Rolled Back at the Rear Wheels',
        subtitle: 'The press for the rear wheels is too soft: they stall on the lip and the car rolls back. Footbrake, check, then one decisive press.',
        keyPoints: [
          'The mistake: with the front wheels already up, the press for the rear wheels is too gentle. The rear tyres stall on the lip and the car rolls back.',
          'How you notice: the car stops climbing and starts to move backwards, the car sinks back as the rear tyres drop off the lip.',
          'The fix: footbrake at once and hold the car. The gear stays in D. Do not let it roll back further down the ramp.',
          'Before the next try: gear D, mirrors twice, blind spot. Then one decisive press: release and brake firmly the moment all 4 wheels are up.',
          'Penalty: each failed try is 2 DP and the 4th is an immediate fail. Striking the pole or running off the ramp is also a fail.'
        ],
        kinematics: {
          start: clone(p.kinematics.start),
          maneuvers: [
            m(0, { gear: 'D' }), m(1), m(2), m(3), m(4), m(5),
            { op: 'straight', dist: 0.25, v0: 0, v1: 0, vPeak: 0.3, gear: 'D', brake: 0 },
            { op: 'straight', dist: 0.45, v0: 0, v1: 0, vPeak: 0.4, gear: 'R', brake: 0 },
            hold(6.2, 'D'),
            { op: 'straight', dist: 1.78, v0: 0, v1: 0, vPeak: 1.6, gear: 'D' },
            m(7), m(8), m(9)
          ]
        },
        steps: [
          ps(0, 0, { title: 'APPROACH RAMP 6 SQUARE · WHEELS DEAD STRAIGHT' }), ps(1, 1),
          ps(2, 2, { title: 'FRONT TYRES CLIMB → RELEASE AND BRAKE BEFORE THE POLE' }), ps(3, 4),
          { seg: 6, frac: 0, hb: 0, sig: 0, focus: 'left', title: 'PRESS TOO SOFT · REAR TYRES STALL ON THE LIP',
            desc: 'The throttle is only a touch. The rear tyres start up the lip, then stop climbing.' },
          { seg: 7, frac: 0, hb: 0, sig: 0, focus: 'none', title: MISTAKE + 'CAR ROLLS BACK (GEAR STILL D)',
            desc: 'The rear tyres drop back off the lip and the car rolls backwards. This try has failed (2 DP).' + ROLL_NOTE,
            mark: 'Rear tyres back off the lip, front tyres still on top' },
          { seg: 8, frac: 0, hb: 0, sig: 0, focus: 'center', title: FIX + 'FOOTBRAKE FIRM · GEAR STAYS D',
            desc: 'Stop the roll at once and hold the car on the footbrake. Front wheels stay up on the ramp.', action: 'Footbrake firm' },
          ...gsm(8, 'GEAR D · NO SIGNAL NEEDED', 0, 'bs_right', 'Footbrake held. Straight on over the ramp, so no signal.', { f0: 0.22 }),
          { seg: 9, frac: 0.05, hb: 0, sig: 0, focus: 'none', title: FIX + 'ONE DECISIVE PRESS · REAR TYRES CLIMB',
            desc: 'A firmer press than last time, in one go. Wheels dead straight.', action: 'Decisive throttle' },
          { seg: 9, frac: 0.8, hb: 0, sig: 0, focus: 'none', title: 'ALL 4 WHEELS UP → RELEASE AND BRAKE FIRMLY',
            desc: 'Off the gas and brake firmly the moment the rear tyres are up, well before the pole.' },
          ps(5, 11, { title: 'DOOR LEVER AT THE EDGE → INCH DOWN FOR A SOFT LANDING (p.170)' }),
          ps(6, 12, { title: '✓ ALL 4 WHEELS UP AND DOWN · NO POLE, NO RUN OFF', desc: 'Second try clean. One failed try costs 2 DP.' })
        ]
      },
      // ---------------------------------------------------------------- 3.08.2
      {
        tag: 'ANGLE', title: 'Fix: Not Square to the Ramp',
        subtitle: 'The nose drifts right on the approach, so the right tyres head for the edge of the ramp. Stop short, reverse straight, line up again.',
        keyPoints: [
          'The mistake: the wheel is not straight on the approach and the car comes in about 6° to the right of square.',
          'How you notice: the ramp edge is much closer on the right than on the left. Held on, the right tyres would leave the side of the ramp before the far end.',
          'The fix: stop before the tyres touch the ramp. Gear R, mirrors twice, look back through the rear windscreen, then reverse straight about 2.5 m.',
          'Gear D, mirrors twice, blind spot. Roll forward with a little left lock until square, then wheels dead straight and creep to the lip.',
          'Penalty: running off the ramp or striking the pole is an immediate fail. Lining up again before the ramp costs nothing.'
        ],
        kinematics: {
          start: clone(p.kinematics.start),
          maneuvers: [
            { op: 'turn', dir: 'R', arcDeg: 6, steerMag: 130, v0: 2.2, v1: 0, gear: 'D', brake: 1, rampIn: 0.35, rampOut: 0.25 },
            hold(1.0, 'D'),
            hold(4.6, 'R'),
            { op: 'straight', dist: 2.6, v0: 0, v1: 0, vPeak: 0.7, gear: 'R', brake: 0 },
            hold(4.6, 'D'),
            { op: 'turn', dir: 'L', arcDeg: 6, steerMag: 160, v0: 0, v1: 0.9, gear: 'D', rampIn: 0.25, rampOut: 0.25 },
            { op: 'straight', dist: 0.872, v0: 0.9, v1: 0, gear: 'D', brake: 1 },
            m(1), m(2), m(3), m(4), m(5), m(6), m(7), m(8), m(9)
          ]
        },
        steps: [
          ps(0, 0, { title: 'APPROACH RAMP 6 · WHEEL NOT QUITE STRAIGHT' }),
          { seg: 0, frac: 0.55, hb: 0, sig: 0, focus: 'right', title: 'NOSE DRIFTING RIGHT',
            desc: 'A little right lock on the approach: the car turns away from square to the ramp.' },
          { seg: 1, frac: 0, hb: 0, sig: 0, focus: 'right', title: MISTAKE + 'ANGLED · RIGHT TYRES HEADING FOR THE RAMP EDGE',
            desc: 'About 6° off square. Carried on, the right tyres would run off the side of the ramp before the far end (IF).',
            mark: 'Ramp edge much closer on the right than on the left', action: 'Stop before the tyres touch the ramp' },
          ...gsm(2, 'GEAR R · NO SIGNAL NEEDED', 0, 'bs_left', 'Footbrake firm. Rear windscreen as well.'),
          { seg: 3, frac: 0.05, hb: 0, sig: 0, focus: 'none', title: FIX + 'REVERSE STRAIGHT ABOUT 2.5 m',
            desc: 'Wheel straight, slow. This gives room to line up again before the ramp.', action: 'Reverse straight · stop' },
          ...gsm(4, 'GEAR D · NO SIGNAL NEEDED', 0, 'bs_right', 'Footbrake firm.'),
          { seg: 5, frac: 0.05, hb: 0, sig: 0, focus: 'center', title: FIX + 'A LITTLE LEFT LOCK WHILE ROLLING · LINE UP SQUARE',
            desc: 'Turn the wheel only while the car moves. Aim for the middle of the ramp.', action: 'Small left lock while creeping' },
          { seg: 6, frac: 0, hb: 0, sig: 0, focus: 'center', title: FIX + 'WHEELS DEAD STRAIGHT · CREEP TO THE LIP',
            desc: 'Square to the ramp, the same gap to both edges.', mark: 'Ramp edges even on both sides' },
          ps(1, 7), ps(2, 8, { title: 'FRONT TYRES CLIMB → RELEASE AND BRAKE BEFORE THE POLE' }), ps(3, 10),
          ps(4, 12), ps(5, 14, { title: 'DOOR LEVER AT THE EDGE → INCH DOWN FOR A SOFT LANDING (p.170)' }),
          ps(6, 15, { title: '✓ OVER THE RAMP SQUARE · NO RUN OFF', desc: 'Lined up again before the ramp, so no penalty.' })
        ]
      }
    ]);
  })();

  // ============================== 3.09 EMERGENCY BRAKE ==============================
  (function emergency() {
    const p = byId('3.09');
    if (!p || !p.kinematics || !p.steps || p.steps.length < 7 || p.kinematics.maneuvers.length < 4) return;
    const ps = psOf(p), m = mOf(p);
    addItems(p, [
      { tag: 'SWERVE', title: 'Swerved During the Stop',
        desc: 'Both hands firm at 9 and 3, wheel straight, keep the brake pressed and stop in a straight line. Swerving is incorrect technique (2 DP).' },
      { tag: 'LATE', title: 'Hesitated Before Braking',
        desc: 'No mirror or signal before this stop: eyes ahead and one firm press at once. Unable to stop within the stipulated distance is IF.' }
    ]);
    // move off after the stop: Gear D, centre mirror first, signal right, mirrors twice, right blind spot (p.172)
    const moveOff = (seg) => [
      { seg, frac: 0, hb: 0, sig: 0, focus: 'center', title: FIX + 'STAY STOPPED · GEAR D · CENTRE MIRROR FIRST',
        desc: 'Footbrake on. Check the traffic behind before anything else.', action: 'Footbrake · gear D' },
      { seg, frac: 0.3, hb: 0, sig: -1, focus: 'right', title: 'SIGNAL RIGHT · MIRROR CHECK 1 OF 2', desc: 'Signal right, then centre mirror, left mirror, right mirror.', mirrorNote: MIR1 },
      { seg, frac: 0.62, hb: 0, sig: -1, focus: 'bs_right', title: 'MIRROR CHECK 2 OF 2 · RIGHT BLIND SPOT', desc: 'Mirrors again, then over the right shoulder for about a second. Go only when it is clear.', mirrorNote: MIR2 }
    ];
    D.addCorrectionDrills('3.09', [
      // ---------------------------------------------------------------- 3.09.1
      {
        tag: 'SWERVE', title: 'Fix: Swerved During the Stop',
        subtitle: 'A hand slips as you brake and the car swerves towards the kerb. Both hands back at 9 and 3, wheel straight, keep braking.',
        keyPoints: [
          'The mistake: one hand comes off the wheel as you stamp on the brake, and the wheel turns. The car swerves about 35 cm to the left, towards the kerb.',
          'How you notice: the nose turns away from the lane line and the kerb comes closer in the left mirror.',
          'The fix: both hands firm at 9 and 3, wheel back to straight, and keep the brake pressed hard. Stop in a straight line.',
          'Before moving off: gear D, centre mirror first, signal right, mirrors twice, right blind spot. Drift back to your lane position as you pull away.',
          'Penalty: swerving or one hand steering is incorrect technique (2 DP). Touching the kerb would cost more.'
        ],
        kinematics: {
          start: clone(p.kinematics.start),
          maneuvers: [
            m(0, { gear: 'D' }),
            { op: 'turn', dir: 'L', arcDeg: 4.5, steerMag: 75.6, v0: 11.5, v1: 8.5, gear: 'D', brake: 1, rampIn: 0.4, rampOut: 0.4 },
            { op: 'turn', dir: 'R', arcDeg: 4.5, steerMag: 80.7, v0: 8.5, v1: 4, gear: 'D', brake: 1, rampIn: 0.4, rampOut: 0.4 },
            { op: 'straight', dist: 1.27, v0: 4, v1: 0, gear: 'D', brake: 1 },
            hold(4.6, 'D'),
            { op: 'laneChange', dist: 20, lat: -0.36, v0: 0, v1: 9, gear: 'D' }
          ]
        },
        steps: [
          ps(0, 0, { title: 'CRUISING ABOUT 40 km/h · HANDS AT 9 AND 3' }),
          ps(1, 0, { title: '⚠️ HAZARD! BRAKE AT ONCE', desc: 'The tester signals the stop. No signal or mirror check, just brake firmly.' }),
          { seg: 1, frac: 0.08, hb: 0, sig: 0, focus: 'none', title: MISTAKE + 'A HAND SLIPS · CAR SWERVES LEFT',
            desc: 'The left hand comes off the wheel as you stamp on the brake. The wheel turns and the nose heads for the kerb.',
            mark: 'Nose turning towards the left kerb' },
          { seg: 2, frac: 0, hb: 0, sig: 0, focus: 'none', title: FIX + 'BOTH HANDS AT 9 AND 3 · WHEEL STRAIGHT',
            desc: 'Grip firmly with both hands and bring the wheel back to straight. Keep the brake pressed hard.', action: 'Both hands · wheel straight · brake held' },
          { seg: 3, frac: 0, hb: 0, sig: 0, focus: 'none', title: FIX + 'STOP IN A STRAIGHT LINE',
            desc: 'The car stops straight, about 35 cm left of where it should be and still clear of the kerb.' },
          ...moveOff(4),
          { seg: 5, frac: 0.12, hb: 0, sig: 0, focus: 'center', title: 'MOVE OFF BRISKLY · BACK TO THE LANE POSITION · CANCEL SIGNAL',
            desc: 'Pull away smoothly, ease back to your normal lane position and cancel the signal.' },
          { seg: 5, frac: 0.7, hb: 0, sig: 0, focus: 'center', title: '✓ DRIVING ON STRAIGHT · SIGNAL CANCELLED',
            desc: 'Stopped straight with no kerb contact. Check the centre mirror as you build speed.' }
        ]
      },
      // ---------------------------------------------------------------- 3.09.2
      {
        tag: 'LATE', title: 'Fix: Hesitated Before Braking',
        subtitle: 'At the signal you glance at the mirror first and lose almost half a second. Eyes ahead, then one firm press all the way.',
        keyPoints: [
          'The mistake: at the stop signal you glance at the centre mirror before braking. At about 40 km/h that 0.4 s carries the car more than 4 m further.',
          'How you notice: your eyes are on the mirror and your foot is still off the brake while the car runs on at full speed.',
          'The fix: eyes ahead and press the footbrake firmly in one go, all the way. No signal or mirror check is needed for this stop.',
          'Here the car still stops straight, but about 3 m further down the road than a prompt stop. A longer hesitation or a softer press and you would not stop in the distance.',
          'Penalty: unable to stop within the stipulated distance is an immediate fail. After the stop: gear D, centre mirror, signal right, mirrors twice, right blind spot.'
        ],
        kinematics: {
          start: clone(p.kinematics.start),
          maneuvers: [
            m(0, { gear: 'D' }),
            { op: 'straight', dist: 4.6, v0: 11.5, v1: 11.5, gear: 'D', brake: 0 },
            { op: 'straight', dist: 9.45, v0: 11.5, v1: 0, gear: 'D', brake: 1 },
            hold(5.4, 'D'),
            { op: 'straight', dist: 16.45, v0: 0, v1: 9, gear: 'D' }
          ]
        },
        steps: [
          ps(0, 0, { title: 'CRUISING ABOUT 40 km/h · HANDS AT 9 AND 3' }),
          ps(1, 0, { title: '⚠️ HAZARD! BRAKE AT ONCE', desc: 'The tester signals the stop. No signal or mirror check, just brake firmly.' }),
          { seg: 1, frac: 0, hb: 0, sig: 0, focus: 'center', title: MISTAKE + 'GLANCING AT THE MIRROR · NOT BRAKING YET',
            desc: 'Eyes go to the centre mirror and the foot is still off the brake. The car carries on at full speed.',
            mark: 'More than 4 m covered before the brake goes on' },
          { seg: 2, frac: 0, hb: 0, sig: 0, focus: 'none', title: FIX + 'EYES AHEAD · ONE FIRM PRESS, ALL THE WAY',
            desc: 'Footbrake hard in one go, both hands firm, wheel straight. Do not brake in stages.', action: 'Footbrake firmly, at once' },
          { seg: 3, frac: 0, hb: 0, sig: 0, focus: 'none', title: 'STOPPED STRAIGHT · ABOUT 3 m LATER THAN A PROMPT STOP',
            desc: 'The firm press saved it this time. React at once next time: every half second at this speed is more than 5 m.' },
          ...moveOff(3).map((s, i) => Object.assign(s, { frac: [0.2, 0.47, 0.74][i] })),
          { seg: 4, frac: 0.15, hb: 0, sig: 0, focus: 'center', title: 'MOVE OFF BRISKLY · CANCEL SIGNAL',
            desc: 'Pull away smoothly and cancel the signal.' },
          { seg: 4, frac: 0.7, hb: 0, sig: 0, focus: 'center', title: '✓ DRIVING ON · SIGNAL CANCELLED',
            desc: 'Stopped straight. Check the centre mirror as you build speed.' }
        ]
      }
    ]);
  })();
})();
