// stage3-corrections.js (14 Dec 2026): the correction for every step, kept per lesson.
// Each lesson gets its own "If it goes wrong" list, shown as a separate section on that lesson page and on the
// current step in the 3D view. Only lessons tested in the TP checklist carry corrections: Reversing Technique (3.02)
// and the Three-Point Turn (3.10) are not in the checklist and have none. Parallel parking (3.05) keeps its own
// corrections from stage3-parallel-parking.js.
(function () {
  const D = window.BBDC_STAGE3;
  if (!D) return;
  // lesson id -> one [mistake, correction] per step, in step order
  const FIX = { "spot-01": [
  [ "Eyes fixed on the traffic light", "Looking only at the traffic light? Lower your eyes to the road just ahead and find the small yellow box now. Check the centre mirror before slowing; missing it is 2 DP (1st free)." ],
  [ "Rolling toward a full space", "Car already waiting at the stop line? The space past the box is full. Check the centre mirror, then brake progressively and plan to stop before the yellow box, not in it." ],
  [ "Stopping on the yellow box", "Rolling up to the yellow edge? Stop now with the footbrake firm, about half a metre before the box. Do not edge forward to close the gap; stopping inside the box is IF." ],
  [ "Creeping forward and blocking Station 31", "Blue car nosing out of Station 31? Stay stopped with the footbrake on and let it cross fully into the right lane. Creeping forward and blocking it is 6 DP." ],
  [ "Moving before the space opens", "Light green but the car ahead still close to the box? Stay before the box until your whole car fits beyond it. One car at a time: cross only when that space is empty." ],
  [ "Stopping for a second exiting car", "Second car coming out of Station 31? If you have not entered the box, stop before it and let it go. If you are already crossing, keep going steadily; never stop inside the box (IF)." ],
  [ "Overshooting the main stop line", "Rolling past the stop line? Check the centre mirror, brake earlier and stop with the bumper just behind it. Look out both ways at the junction before moving off; missing it is 4 DP (1st free)." ] ], "spot-02": [
  [ "Keeping speed after the call", "Kept your speed after the call? Check the centre mirror and ease off now to about 12 km/h. Speed is what makes this short lane change impossible." ],
  [ "Forcing into a closed gap", "No gap in the right lane mirror? Keep the signal on, stay in the left lane and slow further. If it never clears, give up the right turn; turning right from the left lane is IF." ],
  [ "Skipping the right blind spot", "About to steer without the shoulder check? Hold the wheel straight, look over the right shoulder for about 1 second, then glide across. Changing lane without it is IF." ],
  [ "Signal cancelled after lane change", "Signal clicked off after the lane change? Put it back on to the right before the stop line. Check the centre mirror before slowing for the junction." ],
  [ "Waiting with wheels turned right", "Waiting with the wheel already turned right? Next time stop with the wheels straight and steer only as you go. If you are hit from behind, straight wheels keep you out of the oncoming lane." ],
  [ "Freezing in the junction on amber", "Light turned amber while you wait inside? Confirm the oncoming cars are stopping and the crossing is clear, then complete the turn promptly. Remaining in the junction is IF." ],
  [ "Cutting the corner sharply", "Steering too early and cutting the corner? Delay the turn until you reach the centre of the junction, then turn briskly into the eastbound lane, keeping left of the centre line." ],
  [ "Signal left on after turn", "Signal still blinking after the turn? Cancel it as soon as you straighten, then check the centre mirror before you pick up speed." ] ], "spot-03": [
  [ "Holding speed after the instruction", "Still on the accelerator after the call? Check the centre mirror and ease off now. The lane change and the turn come quickly here, so the time must come from lower speed." ],
  [ "Too fast for the lane change", "Still above about 12 km/h when you signal? Brake gently after a centre mirror check. Signal right and wait for a clear gap in the right mirror; no gap means stay in lane." ],
  [ "Cutting diagonally across lanes", "Sweeping across in one diagonal? Check the right blind spot for about 1 second, move only into the next lane and straighten. An abrupt change is 4 DP; one without checks is IF." ],
  [ "Turning across oncoming traffic", "Southbound car coming down? Hold the wheels straight and wait in the inner lane until it has passed. Turning across it is IF (fail to give way)." ],
  [ "Turning without the shoulder check", "Oncoming clear but no shoulder check yet? Look over the right shoulder for about 1 second before steering, missing it is 4 DP (after 2 free). Turn with the median nose on your right." ],
  [ "Clipping the island kerb", "Rear-left wheel closing on the kerb in the left mirror? Unwind a little and finish in the middle of the eastbound lane. Do not brake sharply in the turn." ],
  [ "Signal left on after turn", "Signal still on after you straighten? Cancel it now and check the centre mirror before you set speed for the next instruction." ] ], "spot-04": [
  [ "Signalling too late for 41", "Signal not on yet as you reach sign 41? Check the left mirror, put it on now and slow down. The turn comes after the sign, so you still have a moment; do not rush the steering." ],
  [ "Turning before sign 41", "Front wheels starting to turn before sign 41? Hold straight until you have passed the sign, check the left blind spot, then turn. Keep the arc tight so you do not swing wide." ],
  [ "Staying in the left lane", "Instruction is right at 45 but you are in the left lane? Cancel the left signal, check the centre mirror and slow down now. Turning right from the left lane is IF." ],
  [ "Forcing into a closed gap", "Right lane not clear in the mirror? Crawl with the signal on and wait. If no gap comes before sign 45, let the turn go rather than turn right from the left lane (IF)." ],
  [ "Skipping the right blind spot", "Steering across without the shoulder check? Look over the right shoulder for about 1 second first, then crawl across at a shallow angle and straighten. Missing it is IF." ],
  [ "Steering early and cutting sharp", "Steering early so the corner is cut sharply? Check oncoming traffic, crawl a little further, still before sign 45, then turn so the rear-right wheel clears the corner." ],
  [ "Turning after sign 45", "Already level with sign 45? Do not turn after it; right turns here go before the sign. If you have passed it, carry on and let the tester redirect you. Watch the right mirror." ],
  [ "Straightening into the wrong half", "Ending up right of the middle of the unmarked corridor? Ease into the left half as you straighten, cancel the signal and check the centre mirror. Watch for oncoming traffic." ] ], "spot-05": [
  [ "Late or missing left signal", "Signal not on as you near the junction? Check the centre mirror, then signal left early so the inner car and traffic behind know your plan. Stay in the outer lane." ],
  [ "Not seeing the inner car", "Car turning in the inner lane beside you? Check the left mirror and blind spot and slow down so you can turn alongside it on a wider arc. Never squeeze toward it." ],
  [ "Cutting into the inner lane", "Drifting toward the inside mid-turn? Ease the steering and hold the outer arc into the outer lane. Changing lane in the bend is 6 DP; finishing in the wrong lane is 4 DP." ],
  [ "Landing across the lane line", "Finished across the lane line? Settle back into the outer lane only after a right mirror and blind spot check, then straighten. Cancel the signal and check the centre mirror." ],
  [ "Switching before inner car clears", "Inner car still beside or just ahead of you? Wait with the signal on and let it pull clear. Move only when the left mirror shows a safe gap." ],
  [ "Skipping the left blind spot", "About to steer without looking over the left shoulder? Hold straight, check the left blind spot for about 1 second, then glide across. Making another car brake is 8 DP." ],
  [ "Signal left on after switch", "Signal still on after the switch? Cancel it, keep left in the inner lane and check the centre mirror." ] ], "spot-06": [
  [ "Approaching the walls too fast", "Still at normal speed near the walls? Check the centre mirror and slow early. You must be able to stop comfortably behind the stop line." ],
  [ "Missing the unsigned stop line", "No stop sign, so you nearly rolled through? Treat the solid white line as a stop. Signal right, check the right mirror and brake to stop behind it." ],
  [ "Rolling stop at the line", "Wheels still creeping at the line? Stop fully behind it and hold for about 2 seconds before inching. Failing to stop at the stop line is IF." ],
  [ "Inching out too far", "Nose sliding toward the cross lane? Stop at once and hold. Inch only a little at a time past the wall edge, and keep looking right where the wall hides traffic." ],
  [ "Pulling out before hidden car passes", "Car appearing from behind the wall? Stay stopped with the footbrake on and let it pass completely. Look left and right again before you go; failing to give way is IF." ],
  [ "Cutting the corner at the wall", "Steering early around the wall corner? Check both ways and the right blind spot, then turn into the westbound lane, clear of the wall. A missed look is 2 DP (2 free)." ],
  [ "Signal left on after turn", "Signal still on after the turn? Cancel it, straighten in the westbound lane and check the centre mirror." ] ], "spot-07": [
  [ "Missing the yellow box ahead", "Eyes only on the queued car? Find the yellow box at Station 4/5 now and check the centre mirror. Keep a safe gap; following too closely is 6 DP." ],
  [ "Braking late and hard", "Braking late and hard? Check the centre mirror first, then tap the brake early so the car behind sees your brake lights before you slow firmly." ],
  [ "Stopping on the yellow box", "Rolling up to the yellow edge? Stop now, before the box, even if it leaves a gap to the car ahead. Stopping in the box is IF; blocking Station 4/5 is 6 DP." ],
  [ "Moving before space opens", "Queued car still close to the box? Stay before it until your whole car fits past the box. Also check that no S-Course car is coming out first." ],
  [ "Stopping for an exiting car", "S-Course car appears as you start? If you are not yet in the box, stop before it and let it out. If you are already crossing, keep going steadily and clear the box." ],
  [ "Closing up on the car ahead", "Closing up on the car going into the ramp? Ease off and keep a safe gap (6 DP if too close). Check the centre mirror and listen for the next instruction." ] ], "spot-08": [
  [ "Late right signal", "Signal not on yet? Check the centre mirror and signal right early, keeping in your lane. Watch the arrow from a distance so a change does not surprise you." ],
  [ "Chasing the blinking arrow", "Arrow blinking and you feel like chasing it? Treat it as amber: check the centre mirror and brake smoothly to stop behind the line. Going on is 8 DP." ],
  [ "Stopping over the stop line", "Bumper over the line? Stay where you are with the footbrake on and wheels straight; do not reverse. Never move on while the light is red (IF)." ],
  [ "Slow to react to the arrow", "Arrow green but you are still waiting? Check the crossing and the right blind spot quickly, then move off. A late move-off is 2 DP (1st free)." ],
  [ "Hesitating inside the junction", "Hesitating in the middle of the junction? Keep a steady, brisk turn into the westbound lane, stopping only for a pedestrian or vehicle in your path. Remaining in the junction is IF." ],
  [ "Signal left on after turn", "Signal still on after the turn? Cancel it as you straighten in the westbound lane, then check the centre mirror." ] ], "spot-09": [
  [ "Drifting off lane centre", "Drifting toward the kerb or the centre line? Check the centre mirror and settle in the middle of the lane. Spot sign 25 early so the turn is no surprise." ],
  [ "Too fast for the turn", "Still above about 10 km/h close to the sign? Check the centre mirror and brake gently now. Signal left at least 2 seconds before and check the left mirror." ],
  [ "Turning before sign 25", "Steering before the sign? Hold straight until sign 25 is passed and the kerb corner is level with the front door handle. Early steering puts the rear-left wheel on the kerb (10 DP / IF)." ],
  [ "Swinging wide over centre line", "Nose heading toward the oncoming car's lane? Add left lock faster, slowing almost to a stop if needed, and finish the turn tighter. Crossing the centre line is IF." ],
  [ "Unwinding late and drifting", "Car swinging toward the centre line after the turn? Unwind earlier and settle in the middle of the eastbound lane. Cancel the signal and check the centre mirror." ],
  [ "Signal on, car off centre", "Signal still on or car not centred? Cancel it and settle in the middle of the lane. A wide or sharp turn is 2 DP (1st free), so note where you started steering." ] ], "spot-10": [
  [ "Late signal for the slip road", "Signal left late, at the slip road mouth? Keep it on, check the centre mirror, then brake gently before the turn. Next time signal and check the mirror well before the slip road." ],
  [ "Entering the slip road too fast", "Entered the slip road too fast to fit the checks? Brake gently and crawl at 5 to 8 km/h, covering the brake. Do the left blind spot check now, before the give-way line." ],
  [ "No look right at the line", "Rolled up to the give-way line without looking right? Stop behind the line and look right for eastbound traffic. Do not edge over the line to see. Failing to look is 4 DP (1st free)." ],
  [ "Creeping out into the gap", "Creeping forward while the orange car is still coming? Hold the footbrake firmly and stay behind the line until it has passed. Forcing the merge is IF." ],
  [ "Merging without right blind spot", "About to merge on the mirror alone? Pause, glance over your right shoulder for about 1 second, then merge smoothly. A missed blind spot check is 4 DP (2 free)." ],
  [ "Left signal left on", "Left signal still flashing after the merge? Cancel it now and check the centre mirror before any change of speed." ] ], "spot-11": [
  [ "Seeing the beacons too late", "Spotted the flashing beacons late? Check the centre mirror first, then ease off and brake gently. Do not brake hard without that mirror check." ],
  [ "Too fast in the zig-zag zone", "Still above 15 km/h in the zig-zag zone? Ease off and cover the brake. Scan both kerbs for anyone about to step out; not taking precaution is 8 DP. No overtaking here." ],
  [ "Stopping on the zebra stripes", "Stopped with the car on the stripes? Do not reverse off; hold still until the crossing is clear. Next time stop about 0.5 m behind the stop line: stopping on the crossing is 10 DP." ],
  [ "Moving off before kerb clear", "Moving off while the pedestrian is still crossing? Footbrake on and wait until they reach the far kerb. Do not wave them across. Failing to give way is IF." ],
  [ "Overtaking inside the zig-zags", "Drifting toward the other lane or drawing level with a slow car? Stay behind it in your own lane until you are past the zig-zag lines." ],
  [ "Hitting the road humps fast", "Reaching the humps too fast? Centre mirror, then brake gently before the hump and release over it. Not slowing is 6 DP. Give way to any car reversing at Stations 19 to 16." ] ], "spot-12": [
  [ "Not seeing the occupied slope", "Signalled for the slope without looking up it? Look now. If a car is on it, check the centre mirror, slow down and plan to wait before the entrance." ],
  [ "Queuing inside the slope mouth", "Stopped across the slope mouth? Next time hold straight before the entrance; queuing in the junction is 6 DP. If already there, stay still until the slope clears; do not reverse." ],
  [ "Turning without left blind spot", "White car gone but no left shoulder check yet? Hold still, glance left for about 1 second and check for major-road traffic, then turn. Failing to give way is IF." ],
  [ "Rear wheels crossing slope lines", "Rear wheel about to cut the line? Slow to a crawl and turn a little later. Swinging wide toward the kerb? Turn a little earlier. A sharp or wide turn is 2 DP (1st free)." ],
  [ "Climbing with the wheel turned", "Still on lock as the climb starts? Straighten the wheel fully and cancel the signal before you accelerate, then press smoothly and steadily." ],
  [ "Overshooting the slope marker", "Coming up on the marker too fast? Ease off early, stop with the footbrake at the marker, then handbrake up. Overshot it? Stop and hold; never roll back to fix it." ] ], "spot-13": [
  [ "Following green into the box", "About to roll in on green behind the white car? Check the centre mirror, ease off and brake gently to stop before the stop line. Green does not mean the exit is clear." ],
  [ "Creeping into the yellow box", "Front edging over the stop line? Stop and stay behind it, even on green, until the whole car fits past the box. Stopping inside the box is IF." ],
  [ "Changing lane inside the junction", "Tempted to move right while crossing the box? Keep straight in your lane until the whole car is past the junction, then start the lane change routine." ],
  [ "Late signal for the right lane", "Missed that this lane is left only? Signal right as soon as you are past the box and check the centre and right mirrors. No gap yet? Slow down and wait; do not cut in." ],
  [ "Skipping the right blind spot", "Steering across on the mirror alone? Hold your line, glance over your right shoulder for about 1 second, then move over smoothly. Changing lane without it is IF." ],
  [ "Rolling through the stop line", "Rolling at the line because there is no STOP sign? Brake to a full stop about 0.5 m behind it and count two. Not stopping is IF. Then look left and right." ],
  [ "Cutting the right turn", "Turning early and cutting the corner? Let the cyan car pass, wait until the car reaches the turning point, check the right blind spot, then turn into the eastbound lane." ],
  [ "Right signal left on", "Right signal still on after the turn? Cancel it once the wheels are straight and glance at the centre mirror." ] ], "spot-14": [
  [ "Lane switch left too late", "Close to sign 17 and still in the outer lane? Centre mirror, slow down, signal right. If no safe gap comes in time, stay in lane and drive on; a missed turn is safer than a forced one." ],
  [ "Lane change without blind spot", "Moving over on the mirror alone? Hold your lane, glance over your right shoulder for about 1 second, then move. Changing lane without due care is IF." ],
  [ "Turning across the oncoming car", "Starting to turn while the blue car is still coming? Stop with the wheels straight and let it pass. Failing to give way is IF." ],
  [ "Finishing in the wrong half", "Swinging into the north half of the lane? Steer back left of the dashed centre line at a slow speed. Lot 17 should be on your left." ],
  [ "Rolling out into the corridor", "Bumper over the exit line, or the orange car still coming? Stop behind the line and wait until both southbound lanes are clear. Failing to give way is IF." ],
  [ "Sweeping across both lanes", "Heading across both lanes in one sweep? Finish the turn in the left lane and straighten first. From this lane there is room for a proper lane change." ],
  [ "No right signal after turn", "Still signalling left, or no signal? Cancel left, signal right as soon as the wheels are straight, and check the right mirror. This lane is left only." ],
  [ "Short lane change without checks", "Steering across without the shoulder glance? Look right for about 1 second first. Right lane not clear in time? Stop in the left lane and wait; never turn right from it (IF)." ],
  [ "Rolling the stop line", "Rolled because there is no STOP sign? Come to a full stop behind the line and count two seconds before you move. Not stopping is IF." ],
  [ "Nose into the eastbound lane", "Nose creeping into the eastbound lane? Stop and stay still, and let any car pass. Inch forward only far enough to see past both walls." ],
  [ "Cutting the right turn at 46", "Turning early and cutting the corner? Wait until the car reaches the turning point, check the right blind spot and that both ways are clear, then turn into the westbound lane." ],
  [ "Right signal left on", "Right signal still flashing? Cancel it once straight and check the centre mirror." ] ], "spot-15": [
  [ "Approaching the turn too fast", "Arriving too fast for a clean left turn? Centre mirror, then brake gently to about 10 km/h before the corner. Signal left and check the left mirror." ],
  [ "Cutting into the right lane", "Turning toward the right lane mid-bend? Steer to finish in the left lane first. Cutting across is 4 DP for incorrect lane and 6 DP for changing lane at a bend." ],
  [ "Moving over beside the purple car", "Purple car alongside in the right mirror? Signal right but stay in your lane at a crawl until it is well ahead. Cutting in beside it is IF." ],
  [ "Skipping the right blind spot", "Switching on the mirror alone? Glance over your right shoulder for about 1 second first. Still in the left lane at the line? Never turn right from it (IF); follow that lane instead." ],
  [ "Creeping over the stop line", "Crept over the stop line? Stay still and do not reverse. Keep the wheels straight and wait for the solid green right arrow before moving." ],
  [ "Slow to go on the arrow", "Slow to react when the arrow comes on? Check the right blind spot and that nothing oncoming is still crossing, then go briskly. Arrow gone before you start? Stay behind the line." ],
  [ "Right signal left on", "Right signal still on? Cancel it once straight in the westbound lane and check the centre mirror." ] ], "spot-16": [
  [ "Lane switch left too late", "Close to sign 16 and still in the outer lane? Centre mirror, slow down, signal right. If no safe gap comes in time, stay in lane and drive on; a missed turn is safer than a forced one." ],
  [ "Lane change without blind spot", "Moving over on the mirror alone? Hold your lane, glance over your right shoulder for about 1 second, then move into the inner lane." ],
  [ "Turning across the oncoming car", "Starting to turn while the blue car is still coming? Stop with the wheels straight and let it pass before you turn." ],
  [ "Settling too far left", "Settled near the left kerb? Ease right, staying just left of the dashed centre line. You need that room for the turn out into the right lane." ],
  [ "Going before both lanes clear", "Orange car still in the left lane? You cross that lane, so wait until it has gone and both southbound lanes are clear. Failing to give way is IF." ],
  [ "Steering too early on exit", "Started steering as you pulled out? Straighten and creep straight on until the centre dotted line is level with your left door handle." ],
  [ "Late lock and wide turn", "Nose heading for the far kerb? Crawl, keep full lock and stop short of the kerb if needed. A wide turn is 2 DP (1st free). Ended in the left lane? Never turn right from it (IF)." ],
  [ "Rolling on to straighten first", "Tempted to roll on until the car is straight? Stop at the line anyway and hold two seconds. Not stopping is IF. Then signal right." ],
  [ "Nose into the eastbound lane", "Nose creeping into the eastbound lane? Stop and stay still, and let any car pass. Straighten as you inch, only far enough to see past both walls." ],
  [ "Cutting the right turn at 46", "Turning early and cutting the corner? Wait until the car reaches the turning point, check the right blind spot and that both ways are clear, then turn into the westbound lane." ],
  [ "Right signal left on", "Right signal still flashing? Cancel it once straight and check the centre mirror." ] ], "spot-17": [
  [ "Signalling for going straight", "Put a signal on? Cancel it: going straight needs no signal here. Check the centre mirror and slow down early for the stop line." ],
  [ "Stopping short or in the box", "Not a full stop, or nose over the line? Stop completely behind the line, short of the small yellow box, and hold at least two seconds. Stopping inside the box is IF." ],
  [ "Checking only one northbound lane", "Looked at one lane only? Check both northbound lanes and make sure the next car is really stopping before the box. Missing a look is 4 DP (1st free)." ],
  [ "Pulling out before turners pass", "Moving off while the blue or orange car is still turning in? Stay behind the line until both have passed. They have right of way; failing to give way is IF." ],
  [ "Not checking the exit bay", "Going without checking Dir. Change 23 is empty? Look ahead first. If the mouth is blocked, wait behind the line; never cross and end up stopped in the box (IF)." ],
  [ "Hesitating halfway across", "Hesitating in the middle? Once all four directions are clear, keep going briskly. Stopping in the box is IF, and making other cars brake or swerve is 8 DP." ],
  [ "Entering the bay off centre", "Entering the bay off centre or too fast? Slow down and steer gently to the middle of the 4 m bay, then straighten." ],
  [ "Tail still out on the spine", "Rear still sticking out onto the spine? Creep further in until the whole car is inside the bay, then stop and carry on with the manoeuvre." ] ], "spot-18": [
  [ "Signalling left out of habit", "Signal on? Cancel it: going straight needs no signal, and left is not allowed. Check the centre mirror and slow for the give-way line." ],
  [ "Rolling over the give-way line", "Rolling past the give-way line? Stop behind it. Do not turn left: the corridor is one-way southbound, and ignoring the NO LEFT TURN sign is IF." ],
  [ "Missing the far southbound lane", "Watched only the orange car? The blue car in the right lane is coming too. Wait until both have passed. Failing to give way is IF." ],
  [ "Skipping the final left look", "Going as soon as the cars passed? Check ahead into the parallel lane, then look left up the corridor once more. Missing a look is 2 DP (2 free)." ],
  [ "Entering the wrong half", "Heading for the right (south) half of the lane? Aim for the left half as you cross. Entering the wrong half is 4 DP. Do not stop in the corridor to fix it." ],
  [ "Wrong distance from the kerb", "Too close to or too far from the kerb? Ease gently to about 1 m from it using the left mirror, and keep rolling slowly past the lot." ],
  [ "Stopping early or at an angle", "Stopped level with the lot or at an angle? Creep forward until the rear is ahead of the lot, parallel to the kerb at about 1 m, then stop." ] ], "3.03a": [
  [ "Entering too fast or too close", "Faster than a crawl? Brake now, before the turn. Hugging the left kerb? Ease out to about 1 m so the rear wheel has room at the first bend." ],
  [ "Missing the left blind spot", "Forgot the blind spot or the signal? Keep to a crawl and do both before the turn starts, not halfway round the bend." ],
  [ "Turning in too early", "Left rear wheel closing on the inner kerb? Stop before it touches, check all round, reverse on the same lock until parallel, straightening while still creeping, then turn slightly later. The 1st reverse is free." ],
  [ "Straightening too slowly", "Still angled as the next bend comes? Unwind faster while creeping. If you cannot get to about 1 m from the right kerb, stop, check, reverse on the same lock until parallel, straightening while still creeping and set up again." ],
  [ "Turning too late at right bend", "Front left wheel closing on the outer kerb? Stop before it touches, check all round, select R, reverse on the same lock until parallel, straightening while still creeping, then turn when the kerb meets your door handle." ],
  [ "Rear wheel cutting the corner", "Right rear wheel heading for the corner kerb? Stop before it touches, check all round, reverse on the same lock until parallel, straightening while still creeping, then turn again slightly later. Striking the kerb is 10 DP." ],
  [ "Unwinding too late after bend", "Car still angled or close to the right kerb? Unwind fully and settle about 1 m from the left kerb. No room? Stop, check, reverse on the same lock until parallel, straightening while still creeping and line up again." ],
  [ "Turning early at last bend", "Left rear wheel closing on the inner kerb? Stop before it touches, check, reverse on the same lock until parallel, straightening while still creeping, then turn slightly later. Only the 1st reverse is free; the 2nd and 3rd are 2 DP." ],
  [ "Exiting without checking traffic", "Rolling out without looking? Straighten fully, stop if needed, and check both ways and the blind spot before you leave the course." ] ], "3.03b": [
  [ "Entering too fast or too close", "Faster than a crawl? Brake now, before you turn in. Hugging the left kerb? Ease out to about 1 m so the rear wheel clears the entry." ],
  [ "Turning in before the mark", "Turned in before the kerb reached the door handle? Stop before the rear wheel touches, check all round, reverse about 2 m on the same lock, straightening while still creeping, then turn in at the mark." ],
  [ "Middle guide off the kerb", "Guide drifting off the right kerb? Correct with small steering while creeping. Front right wheel closing on the outer kerb? Stop, check, reverse about 2 m on the same lock, straightening while still creeping and re-align." ],
  [ "Too far left on the inside", "Big gap on the right and the left rear wheel near the inner kerb? Stop before it touches, check all round, reverse about 2 m on the same lock, straightening while still creeping, then put the middle guide back on the right kerb." ],
  [ "Straightening at the wrong place", "Still turning left past the middle? Unwind now while creeping. Car pointing at a kerb? Stop, check, reverse about 2 m on the same lock, straightening while still creeping and set up again." ],
  [ "Triangle off the left kerb", "Front left wheel closing on the outer kerb (turned late)? Stop before it touches, check all round, reverse about 2 m on the same lock, straightening while still creeping, then let the right corner triangle trace the kerb again." ],
  [ "Right rear on inner kerb", "Right rear wheel closing on the inner kerb? Stop before it touches, check, reverse about 2 m on the same lock, straightening while still creeping and re-align. The 1st reverse is free; the 2nd and 3rd are 2 DP." ],
  [ "Rolling over the give-way line", "Not straight yet at the give-way line? Unwind fully before you reach it. Traffic coming? Stop behind the line and wait; do not creep into the road." ],
  [ "Exiting without a final check", "Unsure the road is clear? Stop and check both ways and the centre mirror again. Go only when nobody has to slow down for you." ] ], "3.04": [
  [ "Entering crooked or too left", "Car angled or left of the middle? Straighten while still rolling in, a little right of the middle. A crooked car is the usual reason the pocket goes wrong." ],
  [ "Stopping short of the end", "Corner still well ahead of the right mirror? Creep forward until it sits just under it. Close to the end kerb? Stop now; the bumper must not touch it." ],
  [ "Rear wheel not in the mirror", "Right rear wheel or kerb stones not in view? Tilt the right mirror further down now, while stopped. Leave the left mirror alone." ],
  [ "Skipping checks after mirror adjustment", "Touched a mirror after the checks? Do the full GSM again: left blind spot, right blind spot, rear windscreen. Car behind? Wait with the footbrake on. Failing to confirm safety is 4 DP." ],
  [ "Drifting off the kerb line", "Wheel drifting towards the kerb stones? Slow down and add a touch of left lock while creeping until straight. Follow the wheel in the mirror, not a distance count." ],
  [ "Locking right too early", "Right rear wheel closing on the right kerb? Stop before it touches, select D, check ahead, drive forward slowly until parallel, straighten and stop, then reverse again to the mark." ],
  [ "Straightening too late", "Car angled across the pocket or too close to the left kerb? Select D, signal right, check ahead, creep forward on near full lock right then back to the left, so the car shifts right and ends straight, then select R and reverse straight in." ],
  [ "Stopping with the car half out", "Left mirror still short of the bay kerb? Keep reversing straight until it lines up. Rear close to the back kerb? Stop now; striking the kerb is 10 DP." ],
  [ "Moving off without reset or checks", "Right mirror still tilted down? Reset it first. Footbrake before D. Car turning into the bay? Wait, then check both blind spots again before you move." ],
  [ "Turning left too late", "Front right corner heading for the far kerb? Stop before it touches, select R, check all round, reverse a little straight, then start full lock left earlier. Mounting the kerb is IF." ],
  [ "Leaving the signal on", "Signal still on after the turn? Cancel it now. Swinging wide as you leave? Unwind earlier and check the centre mirror before you speed up." ] ], "3.06": [
  [ "Hesitating on the climb", "Car slowing on the climb? Add steady throttle and keep the wheels straight. Slope already occupied? Wait before the slope lane, not on it." ],
  [ "Overshooting the stop marker", "Coming up to the marker too fast? Ease off and brake early; gravity helps. Bumper past the marker? Stop where you are and secure the car; do not let it roll back to fix it." ],
  [ "Weak handbrake, car rolls back", "Car creeping back? Press the footbrake at once, then pull the handbrake up firmly. Rolling back 1 metre or more is IF." ],
  [ "Signalling the wrong way", "Signalled left, or skipped the mirrors? Cancel it, signal right, then check the centre and right mirrors before any throttle." ],
  [ "Releasing before the car pulls", "No pull against the handbrake yet? Keep it up and add a little more throttle until the nose lifts. Skipped the right blind spot? Check it before you release." ],
  [ "Rolling back on release", "Rolling back as the handbrake drops? Footbrake at once, handbrake up, a little more throttle, then release again. Under 1 m is 2 DP, 1 m or more is IF." ],
  [ "Leaving the signal on at crest", "Signal still on over the crest? Cancel it now. Still on the throttle? Lift off before the descent and glance at the centre mirror." ],
  [ "Overrunning the bottom line", "Gathering speed downhill? Brake progressively and never coast in N. Stop fully behind the line; failing to stop at the bottom stop line is IF." ] ], "3.07": [
  [ "Stopping in the wrong position", "Stopped near the left side or short of the lot? Drive forward and stop again close to the centre line, tail about 3 m past the lot. You need that room for the swing." ],
  [ "Rear wheels not in the mirrors", "Rear wheels not in view? Tilt each mirror further down now, while stopped. Both mirrors, not just the left." ],
  [ "Missing the right blind spot", "Checked before tilting the mirrors? Do the full GSM again. Car passing on the right? Wait with the footbrake on. Failing to confirm safety is 4 DP." ],
  [ "Drifting while reversing straight", "Car drifting off straight? Correct with a touch of lock while creeping, then centre the wheel. Too fast? Ease off; idle creep is enough." ],
  [ "Rolling past the concrete edge", "Left rear wheel past the concrete line? Stop, footbrake, select D and creep forward until the wheel is back on the line, then R and redo the checks. Never turn from past it." ],
  [ "Dry steering at the stop", "Turning the wheel while standing still is dry steering (2 DP). Release the footbrake a touch first so the car creeps, then wind steadily to full lock left." ],
  [ "Turned too early", "Left rear wheel closing on the left kerb? Caught early, straighten and keep reversing about as far as you turned early (usually about 1 m), then check the right blind spot and go full lock left again. Already well round? Use the forward fix instead." ],
  [ "Turned too late", "Right rear wheel closing on the right kerb? Stop, select D, straighten while moving forward, then about 1 m more (about 2 m in all). Check the rear, select R, check the right blind spot and reverse on full lock left." ],
  [ "Stopping short or too deep", "Side mirror not yet over the kerb? Keep reversing straight. Rear close to the back of the lot? Stop now; striking the kerb is 10 DP." ],
  [ "Parked crooked or running late", "Not straight in the lot? Correct now with small D or R moves, no dry steering. Watch the clock: exceeding 3 minutes, including moving out, is IF." ],
  [ "Moving off unprepared", "Mirrors still down or handbrake still up? Footbrake on, reset the mirrors, release the handbrake. Traffic coming? Wait, then check both sides again." ],
  [ "Turning out too early", "Left rear wheel closing on the lot corner? Stop before it touches, select R, check all round, reverse a little straight, then turn when the kerb reaches the tester's shoulder." ],
  [ "Leaving the signal on", "Signal still on after the turn? Cancel it now and check the centre mirror before you speed up." ] ], "3.08": [
  [ "Approaching at an angle", "Car not square to the ramp? Stop before it, check all round, reverse straight a little and line up again with the wheels dead straight. Running off the ramp is IF." ],
  [ "Stopping short of the lip", "Creep stopped before the tyres reached the lip? Creep on until the ramp sits under the side mirrors. Car not straight? Correct it while rolling, not while stopped." ],
  [ "Surging towards the pole", "Car surging forward? Lift off and brake firmly the moment the front tyres are up. Striking the pole is IF. Did not climb? Brake, then try again with firmer throttle." ],
  [ "Too little throttle for rear", "Rear tyres would not climb? Hold the footbrake, then try again with a more decisive press. Each failed try is 2 DP and the 4th is IF." ],
  [ "Not braking firmly on top", "Car still rolling on the platform? Brake firmly now, well before the pole, and keep the wheels straight so you do not run off the side." ],
  [ "Dropping off the ramp hard", "Front wheels dropped with a thud? Inch down at the door lever mark and brake as the tyres leave the lip. Do the rear the same way at the end of the front door." ],
  [ "Rolling on after landing", "Car rolling on after the rear wheels land? Brake firmly and stop straight. Check the centre mirror before you move off." ] ], "3.09": [
  [ "Loose grip on the wheel", "One hand off the wheel? Put both hands firmly at 9 and 3 and hold a steady speed. Swerving during the stop is incorrect technique (2 DP)." ],
  [ "Checking mirrors before braking", "Reaching for the signal or the mirror? Do not. Brake hard at once; no signal or safety check is needed for this stop." ],
  [ "Soft or staged braking", "Braked softly in stages, or swerved? Press the footbrake firmly in one go and keep the wheel straight. Unable to stop within the stipulated distance is IF." ],
  [ "Moving off without the mirror", "About to drive straight off? Stay stopped with the footbrake on. Check the centre mirror first, then signal right, right mirror and right blind spot." ],
  [ "Forgetting the right signal", "No signal? Signal right before you move. Car in the right mirror? Wait with the footbrake on until it has passed. Forgetting the right signal is 2 DP." ],
  [ "Skipping the right blind spot", "Skipped the blind spot? Stay stopped and look over your right shoulder for about a second before moving. Forgetting the blind spot is 4 DP." ],
  [ "Leaving the signal on", "Signal still on after moving off? Cancel it now. Build speed smoothly and check the centre mirror." ] ]
};
  [].concat(D.stage31Spots || [], D.courses || []).forEach((s) => {
    const list = FIX[s.id];
    if (!list || !s.steps) return;
    s.steps.forEach((st, i) => {
      if (!st || !list[i] || st.fix) return;
      st.mistake = list[i][0];
      st.fix = list[i][1];
    });
  });
})();
