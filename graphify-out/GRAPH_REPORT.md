# Graph Report - rc-flight-sim  (2026-12-27)

## Corpus Check
- 325 files · ~385,213 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: .glb 7, (none) 2, .webmanifest 1)

## Summary
- 3019 nodes · 7959 edges · 117 communities (108 shown, 9 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 313 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0acda7ea`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- survey/main.js
- bake_location.py
- world.js
- steps
- package.json
- src/main.js
- Editor
- fluffy.js
- species.js
- tuning.js
- relay.js
- sim/aircraft.js
- props.js
- terrain.js
- .#trees
- Multiplayer
- Panel
- World
- frame
- fileModel.js
- geom.js
- heightAt
- 1. Confirmed bugs
- location.js
- Obstacles
- frame
- addCloudShadows
- OSD
- RC Flight Sim
- peers.js
- defs.js
- Input
- Aircraft
- three
- AiPilot
- Room
- boot.js
- wind.js
- ground.js
- flight.test.js
- meadow.js
- debris.js
- mist.js
- sim/buildings.js
- lod.js
- reiteralm.test.js
- sun.js
- splash
- bare-trees.test.js
- Chat
- AircraftPreview
- challenges.js
- challengeGuides.js
- twigs.js
- world/buildings.js
- replaceModel
- train.js
- Perf
- courses.js
- snowTracks.js
- bake_england.py
- tasks.js
- aiPilot.js
- fly-challenge.js
- ai-flyers.test.js
- videoLink.js
- river.js
- numpy
- fly-day.js
- edfModel.js
- Pylons
- Challenges
- netTow.js
- ai-challenges.test.js
- splash.js
- net.js
- HttpFile
- wingResponse.test.js
- NetCloth
- snow.js
- ref_node_fs
- challenges.test.js
- Streamers
- flight-bench.js
- engine.js
- issues.test.js
- bake_reiteralm.py
- superCubModel
- fly
- game/geom.js
- SwitchReader
- hydro.js
- FlightEnv
- glocknerhof.test.js
- GoogleTiles
- wake.js
- eval.js
- albatrosModel
- panel.js
- Ribbon
- Neural-network pilots
- sim/water.js
- netView.js
- FramePacer
- envelope.js
- ml/AGENTS.md
- os
- bake_scans.py
- SpotLanding
- sim/ski.js
- FigureEightChallenge
- damage.test.js
- march
- edfModel
- Training notes: what has been learnt
- Flying fields
- bench-days.sh

## God Nodes (most connected - your core abstractions)
1. `three` - 150 edges
2. `Aircraft` - 103 edges
3. `heightAt()` - 99 edges
4. `vitest` - 82 edges
5. `getAircraft()` - 54 edges
6. `AiPilot` - 46 edges
7. `addCloudShadows()` - 44 edges
8. `World` - 44 edges
9. `addSnowCover()` - 40 edges
10. `Editor` - 35 edges

## Surprising Connections (you probably didn't know these)
- `B6. "In the air" start gives zero throttle on touch screens — Medium` --references--> `resetAircraft()`  [INFERRED]
  BUG_REPORT.md → src/main.js
- `Tasks and rewards` --references--> `RateController`  [INFERRED]
  ml/README.md → src/ml/rates.js
- `Adding an aircraft` --references--> `loadModelFiles()`  [INFERRED]
  README.md → src/aircraft/index.js
- `B3. Pressing P while the menu is open unpauses the sim behind the menu — High` --references--> `setMenu()`  [INFERRED]
  BUG_REPORT.md → src/main.js
- `B4. Menu controls keep keyboard focus, so Esc stops closing the menu — High` --references--> `setMenu()`  [INFERRED]
  BUG_REPORT.md → src/main.js

## Import Cycles
- 2-file cycle: `src/world/ground.js -> src/world/river.js -> src/world/ground.js`
- 3-file cycle: `src/world/ground.js -> src/world/river.js -> src/world/water.js -> src/world/ground.js`

## Communities (117 total, 9 thin omitted)

### Community 0 - "survey/main.js"
Cohesion: 0.07
Nodes (67): loadSiteData(), photoFile(), place(), surveyJson(), surveyZip(), AIRY, averageFixes(), distance() (+59 more)

### Community 1 - "bake_location.py"
Cohesion: 0.11
Nodes (18): area_class(), b64(), buildings_from(), _disc(), find_bushes(), find_trees(), accept(), load_osm() (+10 more)

### Community 2 - "world.js"
Cohesion: 0.05
Nodes (48): _f, _p, CLOUD_GLSL, CLOUD_TYPES, cloudUniforms, setLeafDetail(), setLeafSpecies(), setScanDetail() (+40 more)

### Community 3 - "steps"
Cohesion: 0.05
Nodes (40): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+32 more)

### Community 4 - "package.json"
Cohesion: 0.09
Nodes (24): dependencies, 3d-tiles-renderer@0.5.3, three@^0.170.0, description, devDependencies, vite@^5.4.11, vitest@^2.1.8, name (+16 more)

### Community 5 - "src/main.js"
Cohesion: 0.04
Nodes (64): onModelLoaded(), aiStrip(), applyAi(), applyTime(), ASSISTS, bodyUp, canvas, chat (+56 more)

### Community 6 - "Editor"
Cohesion: 0.17
Nodes (3): Editor, el(), editCount()

### Community 7 - "fluffy.js"
Cohesion: 0.05
Nodes (60): addDetail(), applyDetail(), barkShade(), bendGLSL, between(), boughGLSL, boughPicture(), boughRise() (+52 more)

### Community 8 - "species.js"
Cohesion: 0.10
Nodes (21): axis, centre, updateGrassWash(), WASH_GLSL, washUniforms, _a, _b, BARK (+13 more)

### Community 9 - "tuning.js"
Cohesion: 0.07
Nodes (35): B12. EasyStar tuning labels and rudder throw are wrong — Low, B8. Mini F-22 tuning shows the wrong CG position and a useless slider range — Medium, balance(), bladeFactor(), calibrate(), dihedralOf(), hasAilerons(), incidence() (+27 more)

### Community 10 - "relay.js"
Cohesion: 0.09
Nodes (23): wrangler, ws, dependencies, ws@^8.23.0, description, devDependencies, wrangler@^4.162.0, name (+15 more)

### Community 11 - "sim/aircraft.js"
Cohesion: 0.05
Nodes (48): AILERON_DRAG, AXES, branchAt(), _cp, _f, FlightLoads, _fw, _lift (+40 more)

### Community 12 - "props.js"
Cohesion: 0.19
Nodes (22): crownBranches(), box(), BUSH_SEEDS, bushes(), bushMatrix(), _bushO, bushTwigShapes(), canvasTex() (+14 more)

### Community 13 - "terrain.js"
Cohesion: 0.08
Nodes (33): bumpAt(), bumpNoise(), bumpyHeightAt(), CLUB_COS, CLUB_SIN, farTerrain(), fbm(), grid (+25 more)

### Community 14 - ".#trees"
Cohesion: 0.11
Nodes (34): cache, CROWN_SEEDS, crownClumps(), crownOf(), crownShape(), DEFAULT_BASE, hash3(), lumpScale() (+26 more)

### Community 16 - "Panel"
Cohesion: 0.23
Nodes (3): mapChannel(), el(), Panel

### Community 17 - "World"
Cohesion: 0.08
Nodes (3): CloudLayer, Snowfall, World

### Community 18 - "frame"
Cohesion: 0.10
Nodes (15): aiInSnow(), aircraft(), cycleView(), frame(), onPiste(), watchedPilot(), CAMERA_LABELS, CAMERA_MODES (+7 more)

### Community 19 - "fileModel.js"
Cohesion: 0.08
Nodes (24): addReflections(), axisIn(), _box, centreIn(), coated, CONTROLS, controlSign(), createFileModel() (+16 more)

### Community 20 - "geom.js"
Cohesion: 0.19
Nodes (16): _a, airfoilRing(), _b, _c, centroidOf(), centroidRing(), flipTris(), loft() (+8 more)

### Community 21 - "heightAt"
Cohesion: 0.13
Nodes (33): applyBuildingEdits(), applyBushEdits(), applyFenceEdits(), applyTreeEdits(), treeId(), JETTY, jettyAt(), jettyPosts() (+25 more)

### Community 22 - "1. Confirmed bugs"
Cohesion: 0.12
Nodes (20): 1. Confirmed bugs, B10. Clicking Disconnect shows "X left" for every pilot in the room — Low, B11. Start-screen preview stretches when only the window height changes — Low, B13. Minor notes, B1. Keyboard throttle stops working when touch sticks or a transmitter exist — High, B3. Pressing P while the menu is open unpauses the sim behind the menu — High, B4. Menu controls keep keyboard focus, so Esc stops closing the menu — High, B5. Hand-launch models never leave the hand at exactly the launch throttle — High (+12 more)

### Community 23 - "location.js"
Cohesion: 0.15
Nodes (17): findLocation(), GLOCKNERHOF, HOME, IMPINGTON, inField(), inMown(), inPolygon(), listedLocations() (+9 more)

### Community 24 - "Obstacles"
Cohesion: 0.12
Nodes (20): CONIFER_KINDS, GROUP, isIn(), round3(), segDist(), TREE_KINDS, blocked(), clearRadius() (+12 more)

### Community 25 - "frame"
Cohesion: 0.15
Nodes (15): B2. On a touch screen, any menu change drops the throttle to idle — High, clamp(), isTouchDevice(), Stick, TouchControls, applySettings(), canFullscreen(), enterFullscreen() (+7 more)

### Community 26 - "addCloudShadows"
Cohesion: 0.06
Nodes (72): landmarkShapes(), MILL, STAGES, TANK, TOWER, towerAt(), towerBraces(), carrierAt() (+64 more)

### Community 27 - "OSD"
Cohesion: 0.09
Nodes (16): 2. Gameplay gaps and improvements, 3. Areas checked and found correct, 4. Suggested order of work, RC Flight Sim — bug report, VIDEO_SYSTEMS, analogLetters(), batteryWarning(), controlFlowText() (+8 more)

### Community 28 - "RC Flight Sim"
Cohesion: 0.09
Nodes (23): 3D models (Blender), Adding an aircraft, Aerobatics, Aircraft files, Battery and landing, Challenges, Flight model, Float planes (+15 more)

### Community 29 - "peers.js"
Cohesion: 0.09
Nodes (21): _a, _b, buildShape(), _c, key(), _m, occupied(), _p (+13 more)

### Community 30 - "defs.js"
Cohesion: 0.10
Nodes (31): buildAeroScout(), layout(), buildBuschtrottel(), layout(), polyArea(), PROP_8x6, smooth(), tailOutlines() (+23 more)

### Community 31 - "Input"
Cohesion: 0.14
Nodes (7): applyExpo(), CHANNELS, clamp(), deepMerge(), DEFAULT_CONFIG, Input, fromOldButtons()

### Community 32 - "Aircraft"
Cohesion: 0.11
Nodes (11): glideTrim(), cache, flat, rateLimits(), Aircraft, flexWings(), sweep(), measure() (+3 more)

### Community 33 - "three"
Cohesion: 0.09
Nodes (33): three, vitest, AIRCRAFT, DEFAULT_AIRCRAFT_ID, files, getAircraft(), loadModelFile(), loadModelFiles() (+25 more)

### Community 34 - "AiPilot"
Cohesion: 0.08
Nodes (8): aeroHeight(), AiPilot, AUTOPILOT, clamp(), GENTLE, PathAutopilot, wrap(), RateController

### Community 35 - "Room"
Cohesion: 0.24
Nodes (5): allowedOrigin(), clean(), cleanText(), fetch(), Room

### Community 36 - "boot.js"
Cohesion: 0.14
Nodes (15): asked, load(), models, progress, settings, show(), start, LOCATIONS (+7 more)

### Community 37 - "wind.js"
Cohesion: 0.09
Nodes (20): fade(), slopeLift(), sources, thermalLift(), _fx, gauss(), Wind, amber (+12 more)

### Community 38 - "ground.js"
Cohesion: 0.12
Nodes (24): lakeExtent(), alpineGround(), floorUniforms, METRES, CONTACT_GLSL, contactMap, contactUniforms, addGroundDetail() (+16 more)

### Community 39 - "flight.test.js"
Cohesion: 0.39
Nodes (8): airborne(), bankedRelease(), flyAt(), noseOvers(), pitchMomentAt(), pullFromCruise(), stallSpeed(), stallTest()

### Community 40 - "meadow.js"
Cohesion: 0.07
Nodes (40): worldToClub(), roadAt(), bareSurfaceAt(), normalAt(), RUNWAY, SURFACES, rng(), AlpineScatter (+32 more)

### Community 41 - "debris.js"
Cohesion: 0.15
Nodes (8): _axis, _box, Debris, _inv, _m, _p, _q, _size

### Community 42 - "mist.js"
Cohesion: 0.23
Nodes (6): fract(), hash(), LowCloud, smooth(), vnoise(), weatherFor()

### Community 43 - "sim/buildings.js"
Cohesion: 0.21
Nodes (10): besideBuildings(), insideFootprint(), nearestWall(), prepareBuilding(), caught(), SPARSE(), BuildingDetails, buildingTrim() (+2 more)

### Community 44 - "lod.js"
Cohesion: 0.06
Nodes (32): LEAF_ROWS, wing(), gable(), byDistance(), SOLID, ANYWHERE, _c, ChangingPictures (+24 more)

### Community 45 - "reiteralm.test.js"
Cohesion: 0.15
Nodes (16): clearHeading(), handHold(), resetAircraft(), runwayStrip(), clubAngle(), clubToWorld(), clubShapeToWorld(), skiStart() (+8 more)

### Community 46 - "sun.js"
Cohesion: 0.24
Nodes (11): clockHours(), dayOfYear(), formatHours(), isBST(), lastSunday(), moonPosition(), solarHours(), sunPosition() (+3 more)

### Community 47 - "splash"
Cohesion: 0.31
Nodes (10): changeField(), headingOf(), reloadKeepingRoom(), savePosition(), selectAircraft(), setAssist(), splash, syncUrl() (+2 more)

### Community 48 - "bare-trees.test.js"
Cohesion: 0.67
Nodes (3): setLeafiness(), outerPoint(), toWorld()

### Community 50 - "AircraftPreview"
Cohesion: 0.25
Nodes (5): challenges, entry(), updateSplash(), AircraftPreview, restAircraft()

### Community 51 - "challenges.js"
Cohesion: 0.09
Nodes (17): _c, MINUTES, saveBest(), sfx(), _v, _w, COURSES, blurShader (+9 more)

### Community 52 - "challengeGuides.js"
Cohesion: 0.07
Nodes (17): aiCanFly(), arcOnto(), BalloonsGuide, ChaseGuide, CUT_AT, FLOATS, frame(), Guide (+9 more)

### Community 53 - "twigs.js"
Cohesion: 0.11
Nodes (18): pickAsBall(), bareShadowMaterial(), CENTRE, crownDepthMaterial(), DITHER, groundPoints(), shadowFit(), Shadows (+10 more)

### Community 54 - "world/buildings.js"
Cohesion: 0.09
Nodes (30): addBark(), buildingsMesh(), ROOFS, WALLS, drawChalet(), RENDER, ROOF, TIMBER (+22 more)

### Community 55 - "replaceModel"
Cohesion: 0.18
Nodes (11): loadAircraft(), replaceModel(), retune(), loadTuning(), addNavLights(), extremes(), glow(), led() (+3 more)

### Community 56 - "train.js"
Cohesion: 0.10
Nodes (15): makeRng(), runEpisode(), TASKS, centredRanks(), ES, Evaluator, Pool, DEFAULTS (+7 more)

### Community 57 - "Perf"
Cohesion: 0.12
Nodes (13): count(), glsl(), heldBackBy(), KINDS, LOD_COLOURS, ms(), partOf(), Perf (+5 more)

### Community 58 - "courses.js"
Cohesion: 0.09
Nodes (19): _a, _b, BALLOON_COLOURS, Balloons, _bd, _bw, _c, clearOf() (+11 more)

### Community 59 - "snowTracks.js"
Cohesion: 0.12
Nodes (12): bank(), _f, _inv, _m, markSurface(), modelPoints(), _p, _q (+4 more)

### Community 60 - "bake_england.py"
Cohesion: 0.11
Nodes (9): Osm, rejoin(), classify(), fetch(), join(), main(), smooth(), ways() (+1 more)

### Community 61 - "tasks.js"
Cohesion: 0.08
Nodes (19): aero, land, randomStrip(), takeoff, TASK_THROTTLE_BIAS, TASK_WIND, taxi, Tools (+11 more)

### Community 62 - "aiPilot.js"
Cohesion: 0.13
Nodes (23): flatGround(), BASE_POINT, cruiseCache, cruiseSpeed(), DOWNWIND_END, flatGround, Skill, _yAxis (+15 more)

### Community 63 - "fly-challenge.js"
Cohesion: 0.07
Nodes (23): arena, argv, Course, [cx, cz], DIR, droneTypes, entrants, env (+15 more)

### Community 64 - "ai-flyers.test.js"
Cohesion: 0.10
Nodes (16): ai, AI_AIRCRAFT, AiFlyers, cache, loaders, loadPolicy(), loadSkills(), NETWORK_SKILLS (+8 more)

### Community 65 - "videoLink.js"
Cohesion: 0.15
Nodes (17): roofAt(), getLeafiness(), antennaGain(), chord(), clamp01(), db(), dBm(), edgeLoss() (+9 more)

### Community 66 - "river.js"
Cohesion: 0.14
Nodes (21): BANK, carved(), found, inRiver(), Near, RANK, RIVER, RIVER_REACH (+13 more)

### Community 67 - "numpy"
Cohesion: 0.10
Nodes (12): b64(), brightness(), classify(), far_heights(), get(), main(), pitch_lines(), r1() (+4 more)

### Community 68 - "fly-day.js"
Cohesion: 0.09
Nodes (22): airT, argv, crashes, [cx, cz], DIR, farT, farthest, field (+14 more)

### Community 69 - "edfModel.js"
Cohesion: 0.17
Nodes (19): arrowsPlan(), arrowsSide(), roundel(), star(), arrowsShapes, FUTURA, HABU, artwork() (+11 more)

### Community 70 - "Pylons"
Cohesion: 0.12
Nodes (8): arenaToWorld(), at(), fmt(), Hoops, lv(), Pylons, crossSegment2D(), raceLaps()

### Community 72 - "netTow.js"
Cohesion: 0.12
Nodes (6): formatTime, NetTowCourse, COURSE, NetTow, NetView, flying()

### Community 73 - "ai-challenges.test.js"
Cohesion: 0.15
Nodes (20): baseLegClear(), beyondFence(), chooseStrip(), circuitSide(), crosses(), EVERY_WAY, fail(), fatHit() (+12 more)

### Community 74 - "splash.js"
Cohesion: 0.14
Nodes (9): MODES, LEVELS, ASSIST, el(), FIELD_INFO, kindOf(), pickItem(), spanText() (+1 more)

### Community 75 - "net.js"
Cohesion: 0.12
Nodes (21): KEY(), saveEdits(), _a, _d, DEFAULT_CORD, defaultNetSize(), DIFFICULTIES, _f (+13 more)

### Community 76 - "HttpFile"
Cohesion: 0.12
Nodes (4): lidar(), BevRaster, grid(), HttpFile

### Community 77 - "wingResponse.test.js"
Cohesion: 0.18
Nodes (14): attachedLift(), coefficients(), stallBlend(), wrap(), buffet(), wingFlow(), l39, remaining() (+6 more)

### Community 78 - "NetCloth"
Cohesion: 0.17
Nodes (7): _c, _e2, _n, NetCloth, _t, shape(), still

### Community 79 - "snow.js"
Cohesion: 0.19
Nodes (11): blanket(), grid(), iceMaterial(), icicle(), iciclesOn(), inset(), RoofSnow, V (+3 more)

### Community 80 - "ref_node_fs"
Cohesion: 0.13
Nodes (10): aircraftIds(), allAircraft(), DIR, getEntry(), dir, [file, idArg], j, out (+2 more)

### Community 81 - "challenges.test.js"
Cohesion: 0.13
Nodes (17): BALLOON, LIMBO_HEIGHTS, _s, _s2, SEG, _t, UP, _v (+9 more)

### Community 82 - "Streamers"
Cohesion: 0.16
Nodes (4): Drone, fromBody(), Streamers, RibbonMesh

### Community 83 - "flight-bench.js"
Cohesion: 0.14
Nodes (14): buildEntry(), fromJson(), buildAircraft(), createProp(), propBlur(), propDiscTexture(), propGeometry(), propModel() (+6 more)

### Community 84 - "engine.js"
Cohesion: 0.19
Nodes (9): airframeLevels(), airframeSound(), EngineSound, burst(), playImpact(), rand(), tone(), ORDERS (+1 more)

### Community 85 - "issues.test.js"
Cohesion: 0.12
Nodes (3): tunablesFor(), tunable(), value()

### Community 86 - "bake_reiteralm.py"
Cohesion: 0.18
Nodes (5): at(), b64jpg(), oblong(), terrarium(), tile()

### Community 87 - "superCubModel"
Cohesion: 0.28
Nodes (14): naca(), superCubModel(), add(), flapPanel(), floats(), group(), lay(), plate() (+6 more)

### Community 88 - "fly"
Cohesion: 0.25
Nodes (6): activity(), AiEntrants, LIMBO_FLOOR, bodyShape(), makeGuide(), fly()

### Community 89 - "game/geom.js"
Cohesion: 0.16
Nodes (6): Limbo, _a, _b, crossPlane(), _qi, throughHoop()

### Community 90 - "SwitchReader"
Cohesion: 0.25
Nodes (7): levelAt(), movedInput(), rawInput(), readAll(), SWITCHES, SwitchReader, rig()

### Community 91 - "hydro.js"
Cohesion: 0.18
Nodes (14): _b, clamp01(), dryOff(), _f, _n, _r, _s, smooth() (+6 more)

### Community 93 - "glocknerhof.test.js"
Cohesion: 0.23
Nodes (8): assemblyArea(), batch(), box(), mesh(), quad(), tri(), fieldCabin(), fieldMarquee()

### Community 94 - "GoogleTiles"
Cohesion: 0.23
Nodes (4): countGoogleSession(), ERROR_TARGET, googleSessions(), GoogleTiles

### Community 95 - "wake.js"
Cohesion: 0.24
Nodes (6): patches(), patchMaterial(), _r, _v, _w, Wake

### Community 96 - "eval.js"
Cohesion: 0.17
Nodes (7): aircraft, argv, meta, o, rows, PHASE_TASKS, TASK_SECONDS

### Community 97 - "albatrosModel"
Cohesion: 0.33
Nodes (9): albatrosModel(), panel(), surface(), tube(), label(), planPaint(), sidePaint(), star() (+1 more)

### Community 98 - "panel.js"
Cohesion: 0.23
Nodes (7): bestKey(), VIDEO_POWERS, CH_LABEL, FPS_LIMITS, limitStep(), DISTANCES, GRASS_RANGES

### Community 100 - "Neural-network pilots"
Cohesion: 0.18
Nodes (11): Actions, AI flyers at the challenges, Evaluating, How it fits together, Neural-network pilots, Observations (all in the aircraft's frame: x forward, y up, z right), Tasks and rewards, Training options (+3 more)

### Community 101 - "sim/water.js"
Cohesion: 0.35
Nodes (8): debris, nearestLake(), clearRun(), floats(), riverSpeed(), water, waterAt(), waterBase()

### Community 102 - "netView.js"
Cohesion: 0.18
Nodes (9): _a, _e1, _e2, meshTexture(), _p, _q, _t, _up (+1 more)

### Community 104 - "envelope.js"
Cohesion: 0.22
Nodes (9): measure(), fly(), hold(), reset(), models, results, rotation, start (+1 more)

### Community 105 - "ml/AGENTS.md"
Cohesion: 0.20
Nodes (5): Agents, Steps, The bar, Training the AI flyers' neural networks, Where things are

### Community 106 - "os"
Cohesion: 0.29
Nodes (6): download(), fetch(), fetch_mosaic(), photo(), ortho_map(), remove_stamps()

### Community 107 - "bake_scans.py"
Cohesion: 0.31
Nodes (3): bake(), fetch(), get()

### Community 109 - "sim/ski.js"
Cohesion: 0.36
Nodes (6): cablePoint(), LIFT_KINDS, liftLines(), loopPoint(), spread(), timing()

### Community 111 - "damage.test.js"
Cohesion: 0.43
Nodes (6): damageLines(), afterCrash(), ground, model(), roll(), strike()

### Community 112 - "march"
Cohesion: 0.29
Nodes (3): Heights, march(), river()

### Community 113 - "edfModel"
Cohesion: 0.53
Nodes (6): edfModel(), group(), hinge(), panel(), skin(), tube()

### Community 114 - "Training notes: what has been learnt"
Cohesion: 0.50
Nodes (4): Rewards the networks exploited, Smoothed sticks (--hand), Training notes: what has been learnt, What's been tried

### Community 115 - "Flying fields"
Cohesion: 0.50
Nodes (4): Flying fields, Real surfaces, Scenery editor, Surveying a field with a phone

## Knowledge Gaps
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `three` to `world.js`, `package.json`, `src/main.js`, `fluffy.js`, `species.js`, `tuning.js`, `sim/aircraft.js`, `props.js`, `terrain.js`, `.#trees`, `frame`, `fileModel.js`, `geom.js`, `heightAt`, `Obstacles`, `addCloudShadows`, `OSD`, `peers.js`, `Aircraft`, `wind.js`, `ground.js`, `flight.test.js`, `meadow.js`, `debris.js`, `mist.js`, `sim/buildings.js`, `lod.js`, `reiteralm.test.js`, `AircraftPreview`, `challenges.js`, `twigs.js`, `world/buildings.js`, `replaceModel`, `Perf`, `courses.js`, `snowTracks.js`, `tasks.js`, `aiPilot.js`, `river.js`, `edfModel.js`, `netTow.js`, `ai-challenges.test.js`, `net.js`, `wingResponse.test.js`, `NetCloth`, `snow.js`, `challenges.test.js`, `flight-bench.js`, `issues.test.js`, `fly`, `game/geom.js`, `hydro.js`, `glocknerhof.test.js`, `GoogleTiles`, `wake.js`, `albatrosModel`, `netView.js`, `envelope.js`, `sim/ski.js`, `damage.test.js`?**
  _High betweenness centrality (0.209) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `heightAt()` (e.g. with `terrain.js` and `.#terrain()`) actually correct?**
  _`heightAt()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `survey/main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0695970695970696 - nodes in this community are weakly interconnected._
- **Why does `Aircraft` connect `Aircraft` to `src/main.js`, `tuning.js`, `sim/aircraft.js`, `fileModel.js`, `peers.js`, `three`, `AiPilot`, `flight.test.js`, `reiteralm.test.js`, `AircraftPreview`, `replaceModel`, `aiPilot.js`, `netTow.js`, `wingResponse.test.js`, `challenges.test.js`, `flight-bench.js`, `issues.test.js`, `sim/water.js`, `envelope.js`, `damage.test.js`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `bake_location.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10695187165775401 - nodes in this community are weakly interconnected._
- **Why does `World` connect `World` to `world.js`, `src/main.js`, `fluffy.js`, `species.js`, `props.js`, `.#trees`, `addCloudShadows`, `meadow.js`, `mist.js`, `lod.js`, `sun.js`, `twigs.js`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `world.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05028248587570622 - nodes in this community are weakly interconnected._