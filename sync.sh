#!/bin/bash
# Copy the runnable app from "04 Driving 3D Learning App New" into this deploy repo.
# Leaves out the BBDC handbook PDF, the .zip copies and ground-truth/ (raw source data).
set -e
SRC="$(dirname "$0")/../04 Driving 3D Learning App New"
cd "$(dirname "$0")"
cp -p "$SRC"/{index.html,app.js,styles.css,routes-sim.html,routes-data.js,stage3-data.js,stage3-engine.js,stage3-diagrams.js,bbdc-circuit-builder.js,bbdc-survey-data.js,stage3-survey-drills.js,bbdc-road-ground-truth.js,honda-cockpit-rig.js,bbdc_honda_jazz_gk3.glb,bbdc_circuit_real_scale.glb,memorise.html,memorise.js,memorise.css,memorise-sw.js,memorise-data.js} .
rsync -a --delete "$SRC/vendor/" vendor/
rsync -a --delete "$SRC/memorise/" memorise/
git status --short
