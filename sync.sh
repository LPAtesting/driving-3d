#!/bin/bash
# Copy the runnable app from "04 Driving 3D Learning App New" into this deploy repo.
# Leaves out the BBDC handbook PDF, the .zip copies and ground-truth/ (raw source data).
# WARNING (14 Dec 2026): this repo is AHEAD of the local app folder. A cloud session pushed correction drills and
# parallel-parking fixes straight here (stage3-corrections.js, stage3-correction-drills.js, stage3-parallel-parking.js,
# plus changes in app.js, index.html, stage3-engine.js, stage3-data.js, stage3-survey-drills.js, styles.css).
# Running this copy would overwrite those with older local files. Bring the local folder up to date first, then
# delete the "exit 1" line below.
echo "sync.sh is blocked: the live site is ahead of the local app folder. Read the note at the top of sync.sh."; exit 1
set -e
SRC="$(dirname "$0")/../04 Driving 3D Learning App New"
cd "$(dirname "$0")"
cp -p "$SRC"/{index.html,app.js,styles.css,routes-sim.html,routes-data.js,stage3-data.js,stage3-engine.js,stage3-diagrams.js,bbdc-circuit-builder.js,bbdc-survey-data.js,stage3-survey-drills.js,bbdc-road-ground-truth.js,honda-cockpit-rig.js,bbdc_honda_jazz_gk3.glb,bbdc_circuit_real_scale.glb,memorise.html,memorise.js,memorise.css,memorise-sw.js,memorise-data.js,stage3-sequences.js} .
rsync -a --delete "$SRC/vendor/" vendor/
rsync -a --delete "$SRC/memorise/" memorise/
git status --short
