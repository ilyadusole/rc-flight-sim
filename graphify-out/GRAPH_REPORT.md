# Graph Report - rc-flight-sim  (2026-12-28)

## Corpus Check
- 356 files · ~423,510 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: .glb 7, (none) 2, .webmanifest 1)

## Summary
- 3282 nodes · 8924 edges · 133 communities (117 shown, 16 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 342 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2ef4d144`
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
- bake_bohinj.py
- Input
- World
- frame
- fileModel.js
- geom.js
- obstacles.js
- 1. Confirmed bugs
- location.js
- Panel
- frame
- Solids
- OSD
- RC Flight Sim
- peers.js
- defs.js
- river.js
- Aircraft
- aircraft/index.js
- AiPilot
- Room
- boot.js
- sim/bohinj.js
- ground.js
- getAircraft
- meadow.js
- debris.js
- mist.js
- building-details.test.js
- lod.js
- snow.js
- clouds.js
- splash
- lake.js
- Chat
- AircraftPreview
- challenges.js
- challengeGuides.js
- twigs.js
- scans.js
- SmokeTrail
- train.js
- Perf
- FreeView
- snowTracks.js
- bake_england.py
- tasks.js
- aiPilot.js
- fly-challenge.js
- ai-flyers.test.js
- export-policy.js
- Near
- numpy
- fly-day.js
- edfModel.js
- Pylons
- Challenges
- NetTowCourse
- ai-challenges.test.js
- splash.js
- net.js
- HttpFile
- wingResponse.test.js
- NetCloth
- snow.js
- alpine.js
- challenges.test.js
- Streamers
- GoogleTiles
- engine.js
- world/buildings.js
- bake_reiteralm.py
- superCubModel
- fly
- game/geom.js
- world/bohinj.js
- hydro.js
- FlightEnv
- solids.js
- glare.js
- three
- meadow.js
- albatrosModel
- panel.js
- Ribbon
- switches.js
- routes.js
- courses.js
- FramePacer
- envelope.js
- Training notes: what has been learnt
- bareSurfaceAt
- bake_scans.py
- SpotLanding
- sim/ski.js
- rates.js
- netView.js
- whereabouts.js
- edfModel
- windArrows.js
- fieldPits.js
- bench-days.sh
- drive.test.js
- addCloudShadows
- flight-bench.js
- net-cloth.test.js
- Strip
- numpy
- three
- FigureEightChallenge
- NetTow
- kestrelModel
- facades.js
- farSlopes.js
- FloatRipples
- KEY
- Wake
- RoofPlanes

## God Nodes (most connected - your core abstractions)
1. `three` - 168 edges
2. `heightAt()` - 113 edges
3. `Aircraft` - 106 edges
4. `vitest` - 95 edges
5. `getAircraft()` - 54 edges
6. `addCloudShadows()` - 52 edges
7. `addSnowCover()` - 46 edges
8. `AiPilot` - 46 edges
9. `World` - 45 edges
10. `Solids` - 39 edges

## Surprising Connections (you probably didn't know these)
- `Tasks and rewards` --references--> `RateController`  [INFERRED]
  ml/README.md → src/ml/rates.js
- `Tools` --references--> `easeTakeoff()`  [INFERRED]
  ml/TRAINING-NOTES.md → src/ml/guidance.js
- `B8. Mini F-22 tuning shows the wrong CG position and a useless slider range — Medium` --references--> `rootLE()`  [INFERRED]
  BUG_REPORT.md → src/sim/tuning.js
- `B2. On a touch screen, any menu change drops the throttle to idle — High` --references--> `applySettings()`  [INFERRED]
  BUG_REPORT.md → src/main.js
- `B6. "In the air" start gives zero throttle on touch screens — Medium` --references--> `resetAircraft()`  [INFERRED]
  BUG_REPORT.md → src/main.js

## Import Cycles
- 2-file cycle: `src/world/ground.js -> src/world/river.js -> src/world/ground.js`
- 3-file cycle: `src/world/ground.js -> src/world/river.js -> src/world/water.js -> src/world/ground.js`

## Communities (133 total, 16 thin omitted)

### Community 0 - "survey/main.js"
Cohesion: 0.07
Nodes (67): loadSiteData(), photoFile(), place(), surveyJson(), surveyZip(), AIRY, averageFixes(), distance() (+59 more)

### Community 1 - "bake_location.py"
Cohesion: 0.10
Nodes (20): area_class(), buildings_from(), _disc(), download(), fetch(), fetch_mosaic(), find_bushes(), find_trees() (+12 more)

### Community 2 - "world.js"
Cohesion: 0.04
Nodes (57): PILOT_PAD, TERRAIN_SEGMENTS, bakeContacts(), footprint(), furniture(), setLeafDetail(), setLeafSpecies(), SOLID (+49 more)

### Community 3 - "steps"
Cohesion: 0.06
Nodes (36): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+28 more)

### Community 4 - "package.json"
Cohesion: 0.07
Nodes (24): dependencies, 3d-tiles-renderer@0.5.3, three@^0.170.0, description, devDependencies, vite@^5.4.11, vitest@^2.1.8, name (+16 more)

### Community 5 - "src/main.js"
Cohesion: 0.04
Nodes (54): applyAi(), applyTime(), ASSISTS, bodyUp, canvas, chat, chatBtn, debris (+46 more)

### Community 6 - "Editor"
Cohesion: 0.12
Nodes (14): CONIFER_KINDS, Editor, el(), GROUP, isIn(), round3(), segDist(), TREE_KINDS (+6 more)

### Community 7 - "fluffy.js"
Cohesion: 0.06
Nodes (54): cache, CROWN_SEEDS, crownClumps(), crownShape(), DEFAULT_BASE, hash3(), rng(), addDetail() (+46 more)

### Community 8 - "species.js"
Cohesion: 0.09
Nodes (29): fluffyCrown(), axis, centre, updateGrassWash(), WASH_GLSL, washUniforms, mirrorTrees(), leafyBushShapes() (+21 more)

### Community 9 - "tuning.js"
Cohesion: 0.07
Nodes (39): B12. EasyStar tuning labels and rudder throw are wrong — Low, loadAircraft(), replaceModel(), retune(), balance(), bladeFactor(), calibrate(), dihedralOf() (+31 more)

### Community 10 - "relay.js"
Cohesion: 0.09
Nodes (23): wrangler, ws, dependencies, ws@^8.23.0, description, devDependencies, wrangler@^4.162.0, name (+15 more)

### Community 11 - "sim/aircraft.js"
Cohesion: 0.06
Nodes (42): AILERON_DRAG, AXES, branchAt(), _cp, _f, FlightLoads, _fw, _lift (+34 more)

### Community 12 - "props.js"
Cohesion: 0.23
Nodes (20): crownBranches(), box(), BUSH_SEEDS, _bushO, bushTwigShapes(), canvasTex(), car(), chainLink() (+12 more)

### Community 13 - "terrain.js"
Cohesion: 0.11
Nodes (27): withApproach(), alpineHeight(), bridge, ease(), halfSpan, towers, bumpAt(), bumpNoise() (+19 more)

### Community 14 - ".#trees"
Cohesion: 0.18
Nodes (20): lumpScale(), noise3(), impostorGeometry(), addCloseSwitch(), addLodFade(), bushes(), bushMatrix(), bushShapes() (+12 more)

### Community 15 - "bake_bohinj.py"
Cohesion: 0.11
Nodes (15): at(), from_grid(), get(), local_map(), main(), river(), oblong(), osm_ways() (+7 more)

### Community 16 - "Input"
Cohesion: 0.13
Nodes (7): applyExpo(), CHANNELS, clamp(), deepMerge(), DEFAULT_CONFIG, Input, SwitchReader

### Community 18 - "frame"
Cohesion: 0.11
Nodes (15): aiInSnow(), aircraft(), cycleView(), frame(), onPiste(), watchedPilot(), cloudSettingKey(), DEFAULT_SETTINGS (+7 more)

### Community 19 - "fileModel.js"
Cohesion: 0.10
Nodes (22): addReflections(), axisIn(), _box, centreIn(), coated, CONTROLS, controlSign(), createFileModel() (+14 more)

### Community 20 - "geom.js"
Cohesion: 0.26
Nodes (10): _a, airfoilRing(), _b, _c, centroidOf(), centroidRing(), flipTris(), loft() (+2 more)

### Community 21 - "obstacles.js"
Cohesion: 0.10
Nodes (37): besideBuildings(), insideFootprint(), nearestWall(), prepareBuilding(), alpineTrees(), bridgeShapes(), vaultContact(), applyBuildingEdits() (+29 more)

### Community 22 - "1. Confirmed bugs"
Cohesion: 0.09
Nodes (27): 1. Confirmed bugs, B10. Clicking Disconnect shows "X left" for every pilot in the room — Low, B11. Start-screen preview stretches when only the window height changes — Low, B13. Minor notes, B1. Keyboard throttle stops working when touch sticks or a transmitter exist — High, B2. On a touch screen, any menu change drops the throttle to idle — High, B3. Pressing P while the menu is open unpauses the sim behind the menu — High, B4. Menu controls keep keyboard focus, so Esc stops closing the menu — High (+19 more)

### Community 23 - "location.js"
Cohesion: 0.07
Nodes (33): vitest, clearRadius(), findArena(), HEIGHTS, near, flightLineMiddle(), BOHINJ, DOLOMITES (+25 more)

### Community 24 - "Panel"
Cohesion: 0.23
Nodes (3): mapChannel(), el(), Panel

### Community 25 - "frame"
Cohesion: 0.15
Nodes (14): clamp(), isTouchDevice(), Stick, TouchControls, applySettings(), canFullscreen(), enterFullscreen(), exitFullscreen() (+6 more)

### Community 26 - "Solids"
Cohesion: 0.14
Nodes (34): carrierAt(), onStrip(), ring(), tank(), windmill(), bubble(), cabin(), cabinFar() (+26 more)

### Community 27 - "OSD"
Cohesion: 0.06
Nodes (35): 2. Gameplay gaps and improvements, 3. Areas checked and found correct, 4. Suggested order of work, RC Flight Sim — bug report, roofAt(), getLeafiness(), antennaGain(), chord() (+27 more)

### Community 28 - "RC Flight Sim"
Cohesion: 0.04
Nodes (43): Agents, Steps, The bar, Training the AI flyers' neural networks, Where things are, Actions, AI flyers at the challenges, Evaluating (+35 more)

### Community 29 - "peers.js"
Cohesion: 0.06
Nodes (27): _a, _b, buildShape(), _c, key(), _m, occupied(), _p (+19 more)

### Community 30 - "defs.js"
Cohesion: 0.10
Nodes (31): buildAeroScout(), layout(), buildBuschtrottel(), layout(), polyArea(), PROP_8x6, smooth(), tailOutlines() (+23 more)

### Community 31 - "river.js"
Cohesion: 0.08
Nodes (45): lakeExtent(), FACES, riverRocks(), rockContact(), rockRadius(), turned(), RIVER, RIVER_REACH (+37 more)

### Community 32 - "Aircraft"
Cohesion: 0.12
Nodes (7): glideTrim(), cache, flat, rateLimits(), Aircraft, flexWings(), sweep()

### Community 33 - "aircraft/index.js"
Cohesion: 0.06
Nodes (29): Adding an aircraft, buildEntry(), fromJson(), AIRCRAFT, buildAircraft(), DEFAULT_AIRCRAFT_ID, files, loadModelFile() (+21 more)

### Community 34 - "AiPilot"
Cohesion: 0.12
Nodes (3): aeroHeight(), AiPilot, restOnWater()

### Community 35 - "Room"
Cohesion: 0.24
Nodes (5): allowedOrigin(), clean(), cleanText(), fetch(), Room

### Community 36 - "boot.js"
Cohesion: 0.17
Nodes (13): asked, load(), models, progress, settings, show(), start, selectedLaunch() (+5 more)

### Community 37 - "sim/bohinj.js"
Cohesion: 0.14
Nodes (19): AXIS, churchAt(), churchShapes(), deckShape(), deckShapes(), ease(), makeShoreMap(), onApproach() (+11 more)

### Community 38 - "ground.js"
Cohesion: 0.13
Nodes (19): alpineGround(), floorUniforms, CONTACT_GLSL, contactMap, contactUniforms, addGroundDetail(), addStripGrass(), FIELD (+11 more)

### Community 39 - "getAircraft"
Cohesion: 0.13
Nodes (19): getAircraft(), airframeLevels(), airframeSound(), gridHeight(), level(), afterCrash(), ground, model() (+11 more)

### Community 40 - "meadow.js"
Cohesion: 0.13
Nodes (12): RUNWAY, SURFACES, Canopy, canopy, METRES, CAR_PARK, TRACK, batch() (+4 more)

### Community 41 - "debris.js"
Cohesion: 0.15
Nodes (8): _axis, _box, Debris, _inv, _m, _p, _q, _size

### Community 42 - "mist.js"
Cohesion: 0.23
Nodes (6): fract(), hash(), LowCloud, smooth(), vnoise(), weatherFor()

### Community 43 - "building-details.test.js"
Cohesion: 0.47
Nodes (3): BuildingDetails, site(), street

### Community 44 - "lod.js"
Cohesion: 0.07
Nodes (26): LEAF_ROWS, wing(), gable(), byDistance(), ANYWHERE, _c, ChangingPictures, closeUniforms (+18 more)

### Community 45 - "snow.js"
Cohesion: 0.17
Nodes (14): pisteField(), slopeSurface(), ROOF_SNOW, ROOF_SNOW_GLSL, FIELD_SNOW, fract(), smooth(), snowAtHeight() (+6 more)

### Community 46 - "clouds.js"
Cohesion: 0.26
Nodes (7): CLOUD_GLSL, CLOUD_TYPES, cloudUniforms, detailTexture(), VolumetricClouds, FIELD_GLSL, fog4

### Community 47 - "splash"
Cohesion: 0.18
Nodes (17): B6. "In the air" start gives zero throttle on touch screens — Medium, changeField(), changeLaunch(), clearHeading(), handHold(), headingOf(), positionBox, reloadKeepingRoom() (+9 more)

### Community 48 - "lake.js"
Cohesion: 0.19
Nodes (20): shelf(), shoreDistance(), shoreQ(), withLake(), JETTY, jettyAt(), jettyPosts(), COS (+12 more)

### Community 50 - "AircraftPreview"
Cohesion: 0.21
Nodes (7): challenges, entry(), updateLaunchPicker(), updateSplash(), launchOptions(), AircraftPreview, restAircraft()

### Community 51 - "challenges.js"
Cohesion: 0.08
Nodes (17): bestKey(), _c, MINUTES, saveBest(), sfx(), _v, _w, COURSES (+9 more)

### Community 52 - "challengeGuides.js"
Cohesion: 0.07
Nodes (16): arcOnto(), BalloonsGuide, ChaseGuide, CUT_AT, FLOATS, frame(), Guide, GUIDES (+8 more)

### Community 53 - "twigs.js"
Cohesion: 0.06
Nodes (42): bendGLSL, boughGLSL, boughSnowGLSL, LEAF_BRIGHT, LEAF_EXPOSURE, makeFluffy(), pickAsBall(), AZ (+34 more)

### Community 54 - "scans.js"
Cohesion: 0.21
Nodes (13): addBark(), FILES, joinScan(), loadArray(), names, SCAN, SCAN_GLSL, scanUniform() (+5 more)

### Community 55 - "SmokeTrail"
Cohesion: 0.39
Nodes (3): puffShare(), puffSize(), SmokeTrail

### Community 56 - "train.js"
Cohesion: 0.09
Nodes (17): aircraftIds(), allAircraft(), DIR, getEntry(), TASKS, ES, Evaluator, Pool (+9 more)

### Community 57 - "Perf"
Cohesion: 0.12
Nodes (13): count(), glsl(), heldBackBy(), KINDS, LOD_COLOURS, ms(), partOf(), Perf (+5 more)

### Community 58 - "FreeView"
Cohesion: 0.18
Nodes (8): _d, _e, FreeView, KEYS, _r, WAY, run(), start()

### Community 59 - "snowTracks.js"
Cohesion: 0.10
Nodes (16): setSnowCover(), bank(), _bed, bedAt(), BEDS, _f, _inv, _m (+8 more)

### Community 60 - "bake_england.py"
Cohesion: 0.12
Nodes (10): classify(), fetch(), Heights, join(), main(), march(), river(), smooth() (+2 more)

### Community 61 - "tasks.js"
Cohesion: 0.08
Nodes (28): aero, land, takeoff, TASK_THROTTLE_BIAS, TASK_WIND, taxi, cruiseCache, cruiseSpeed() (+20 more)

### Community 62 - "aiPilot.js"
Cohesion: 0.10
Nodes (25): flatGround(), makeRng(), runEpisode(), centredRanks(), aircraft, argv, meta, o (+17 more)

### Community 63 - "fly-challenge.js"
Cohesion: 0.07
Nodes (23): arena, argv, Course, [cx, cz], DIR, droneTypes, entrants, env (+15 more)

### Community 64 - "ai-flyers.test.js"
Cohesion: 0.07
Nodes (30): ai, AI_AIRCRAFT, AiFlyers, cache, loaders, loadPolicy(), loadSkills(), NETWORK_SKILLS (+22 more)

### Community 65 - "export-policy.js"
Cohesion: 0.33
Nodes (5): dir, [file, idArg], j, out, SKILLS

### Community 67 - "numpy"
Cohesion: 0.10
Nodes (13): jpg(), b64(), brightness(), far_heights(), get(), main(), Osm, pitch_lines() (+5 more)

### Community 68 - "fly-day.js"
Cohesion: 0.09
Nodes (22): airT, argv, crashes, [cx, cz], DIR, farT, farthest, field (+14 more)

### Community 69 - "edfModel.js"
Cohesion: 0.23
Nodes (14): arrowsPlan(), arrowsSide(), roundel(), star(), arrowsShapes, FUTURA, HABU, artwork() (+6 more)

### Community 70 - "Pylons"
Cohesion: 0.12
Nodes (8): arenaToWorld(), blocked(), at(), clearOf(), fmt(), Hoops, lv(), Pylons

### Community 72 - "NetTowCourse"
Cohesion: 0.19
Nodes (3): formatTime, NetTowCourse, NetView

### Community 73 - "ai-challenges.test.js"
Cohesion: 0.17
Nodes (20): aiStrip(), BASE_POINT, DOWNWIND_END, beyondFence(), chooseStrip(), circuitSide(), crosses(), EVERY_WAY (+12 more)

### Community 74 - "splash.js"
Cohesion: 0.13
Nodes (9): MODES, LEVELS, ASSIST, el(), FIELD_INFO, kindOf(), pickItem(), spanText() (+1 more)

### Community 75 - "net.js"
Cohesion: 0.15
Nodes (18): _a, COURSE, _d, DEFAULT_CORD, defaultNetSize(), DIFFICULTIES, _f, loadAll() (+10 more)

### Community 76 - "HttpFile"
Cohesion: 0.12
Nodes (4): lidar(), BevRaster, grid(), HttpFile

### Community 77 - "wingResponse.test.js"
Cohesion: 0.15
Nodes (17): attachedLift(), coefficients(), stallBlend(), wrap(), buffet(), wingFlow(), shapeWing(), wingFlex() (+9 more)

### Community 79 - "snow.js"
Cohesion: 0.23
Nodes (8): grid(), iceMaterial(), icicle(), iciclesOn(), inset(), RoofSnow, V, site()

### Community 80 - "alpine.js"
Cohesion: 0.20
Nodes (8): normalAt(), ALPINE_GLSL, AlpineScatter, boulder(), onPiste(), rose(), snowUniforms, groundPlane()

### Community 81 - "challenges.test.js"
Cohesion: 0.14
Nodes (18): BALLOON, LIMBO_HEIGHTS, bodyShape(), _s, _s2, SEG, _t, UP (+10 more)

### Community 82 - "Streamers"
Cohesion: 0.16
Nodes (4): Drone, fromBody(), Streamers, RibbonMesh

### Community 83 - "GoogleTiles"
Cohesion: 0.23
Nodes (4): countGoogleSession(), ERROR_TARGET, googleSessions(), GoogleTiles

### Community 84 - "engine.js"
Cohesion: 0.24
Nodes (7): EngineSound, burst(), playImpact(), rand(), tone(), ORDERS, propOrders()

### Community 85 - "world/buildings.js"
Cohesion: 0.18
Nodes (15): buildingTrim(), buildingsMesh(), ROOFS, WALLS, drawBarn(), drawChalet(), drawHayrack(), RENDER (+7 more)

### Community 86 - "bake_reiteralm.py"
Cohesion: 0.16
Nodes (6): oblong(), photo(), terrarium(), tile(), ortho_map(), remove_stamps()

### Community 87 - "superCubModel"
Cohesion: 0.22
Nodes (17): naca(), ART, FIN, finArt(), mm(), sideArt(), superCubModel(), add() (+9 more)

### Community 88 - "fly"
Cohesion: 0.22
Nodes (5): activity(), AiEntrants, LIMBO_FLOOR, aiCanFly(), makeGuide()

### Community 90 - "world/bohinj.js"
Cohesion: 0.18
Nodes (15): church, churchTurn, wings, yard, _at, bricks, bridge(), chance() (+7 more)

### Community 91 - "hydro.js"
Cohesion: 0.15
Nodes (18): _b, clamp01(), dryOff(), _f, findWater(), floatBeam(), _n, prepareHydro() (+10 more)

### Community 93 - "solids.js"
Cohesion: 0.16
Nodes (15): landmarkShapes(), MILL, STAGES, TANK, TOWER, towerAt(), towerBraces(), waterTower() (+7 more)

### Community 94 - "glare.js"
Cohesion: 0.10
Nodes (19): TERRAIN_SIZE, _f, glareMaterial(), _m, _p, REACH, smooth(), SunGlare (+11 more)

### Community 95 - "three"
Cohesion: 0.25
Nodes (5): patches(), patchMaterial(), _r, _v, _w

### Community 96 - "meadow.js"
Cohesion: 0.36
Nodes (5): batch(), Meadow, patch(), plantFade(), grassRange()

### Community 97 - "albatrosModel"
Cohesion: 0.33
Nodes (9): albatrosModel(), panel(), surface(), tube(), label(), planPaint(), sidePaint(), star() (+1 more)

### Community 98 - "panel.js"
Cohesion: 0.23
Nodes (10): CH_LABEL, DISTANCES, GRASS_RANGES, QUALITY, qualityPreset(), viewDistance(), formatDay(), MONTHS (+2 more)

### Community 100 - "switches.js"
Cohesion: 0.32
Nodes (7): fromOldButtons(), levelAt(), movedInput(), rawInput(), readAll(), SWITCHES, rig()

### Community 101 - "routes.js"
Cohesion: 0.08
Nodes (44): _at, ease(), frozen(), iceAt(), iceMap(), iceTop(), lakeWidth(), noise() (+36 more)

### Community 102 - "courses.js"
Cohesion: 0.08
Nodes (24): _a, _b, BALLOON_COLOURS, Balloons, _bd, _bw, _c, rng() (+16 more)

### Community 103 - "FramePacer"
Cohesion: 0.23
Nodes (4): FPS_LIMITS, FramePacer, limitStep(), run()

### Community 104 - "envelope.js"
Cohesion: 0.22
Nodes (9): measure(), fly(), hold(), reset(), models, results, rotation, start (+1 more)

### Community 105 - "Training notes: what has been learnt"
Cohesion: 0.40
Nodes (5): Rewards the networks exploited, Smoothed sticks (--hand), Tools, Training notes: what has been learnt, What's been tried

### Community 106 - "bareSurfaceAt"
Cohesion: 0.21
Nodes (7): roadAt(), bareSurfaceAt(), inRect(), canGrow(), onTrack(), frame(), roots()

### Community 107 - "bake_scans.py"
Cohesion: 0.33
Nodes (3): bake(), fetch(), get()

### Community 109 - "sim/ski.js"
Cohesion: 0.21
Nodes (12): fieldStart(), fieldStrips(), launches, cablePoint(), LIFT_KINDS, liftLines(), loopPoint(), spread() (+4 more)

### Community 110 - "rates.js"
Cohesion: 0.31
Nodes (5): AUTOPILOT, clamp(), GENTLE, PathAutopilot, wrap()

### Community 111 - "netView.js"
Cohesion: 0.18
Nodes (9): _a, _e1, _e2, meshTexture(), _p, _q, _t, _up (+1 more)

### Community 112 - "whereabouts.js"
Cohesion: 0.31
Nodes (7): at(), compass(), _d, lookedAt(), m(), PositionBox, whereabouts()

### Community 113 - "edfModel"
Cohesion: 0.53
Nodes (6): edfModel(), group(), hinge(), panel(), skin(), tube()

### Community 114 - "windArrows.js"
Cohesion: 0.16
Nodes (10): amber, blue, cyan, red, up, WindArrows, wrap(), camera (+2 more)

### Community 115 - "fieldPits.js"
Cohesion: 0.31
Nodes (9): addFacades(), assemblyArea(), batch(), box(), mesh(), quad(), tri(), fieldCabin() (+1 more)

### Community 117 - "drive.test.js"
Cohesion: 0.24
Nodes (9): batteryDrive(), driveStep(), updateHeat(), ground, pack, form(), jet, run() (+1 more)

### Community 118 - "addCloudShadows"
Cohesion: 0.13
Nodes (25): decks(), gridCoordinate(), gridIndex(), material(), addCloudShadows(), addLandingShadows(), centre, point (+17 more)

### Community 119 - "flight-bench.js"
Cohesion: 0.22
Nodes (8): axis, measure(), force(), level(), trim(), models, results, start

### Community 120 - "net-cloth.test.js"
Cohesion: 0.20
Nodes (6): _c, _e2, _n, _t, shape(), still

### Community 122 - "numpy"
Cohesion: 0.32
Nodes (5): heights(), b64(), at(), heights(), smooth_path()

### Community 123 - "three"
Cohesion: 0.50
Nodes (5): three, GRASS_WIND_GLSL, grassWindUniforms, updateGrassWind(), breeze

### Community 126 - "kestrelModel"
Cohesion: 0.60
Nodes (6): kestrelModel(), group(), mesh(), oval(), panel(), rod()

### Community 127 - "facades.js"
Cohesion: 0.38
Nodes (6): facadeTiles(), names, paint(), SCANS_ON, scanTable, weatherTile()

### Community 128 - "farSlopes.js"
Cohesion: 0.60
Nodes (5): farHeights(), farSlopes(), finer(), slopesFromHeights(), turned()

### Community 130 - "KEY"
Cohesion: 0.50
Nodes (5): KEY(), saveEdits(), loadAll(), saveTuning(), loadSettings()

## Knowledge Gaps
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `three` to `world.js`, `package.json`, `src/main.js`, `Editor`, `fluffy.js`, `species.js`, `tuning.js`, `sim/aircraft.js`, `props.js`, `terrain.js`, `.#trees`, `frame`, `fileModel.js`, `geom.js`, `obstacles.js`, `location.js`, `Solids`, `OSD`, `peers.js`, `river.js`, `Aircraft`, `aircraft/index.js`, `sim/bohinj.js`, `ground.js`, `getAircraft`, `meadow.js`, `debris.js`, `mist.js`, `building-details.test.js`, `lod.js`, `snow.js`, `clouds.js`, `lake.js`, `AircraftPreview`, `challenges.js`, `twigs.js`, `scans.js`, `SmokeTrail`, `Perf`, `FreeView`, `snowTracks.js`, `tasks.js`, `aiPilot.js`, `ai-flyers.test.js`, `edfModel.js`, `NetTowCourse`, `net.js`, `wingResponse.test.js`, `snow.js`, `alpine.js`, `challenges.test.js`, `GoogleTiles`, `world/buildings.js`, `superCubModel`, `fly`, `world/bohinj.js`, `hydro.js`, `solids.js`, `glare.js`, `three`, `meadow.js`, `albatrosModel`, `routes.js`, `courses.js`, `envelope.js`, `netView.js`, `whereabouts.js`, `windArrows.js`, `fieldPits.js`, `drive.test.js`, `addCloudShadows`, `flight-bench.js`, `net-cloth.test.js`, `facades.js`, `farSlopes.js`?**
  _High betweenness centrality (0.212) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `heightAt()` (e.g. with `.constructor()` and `terrain.js`) actually correct?**
  _`heightAt()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `survey/main.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0695970695970696 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `location.js` to `survey/main.js`, `world.js`, `package.json`, `fluffy.js`, `species.js`, `tuning.js`, `sim/aircraft.js`, `terrain.js`, `frame`, `fileModel.js`, `obstacles.js`, `OSD`, `peers.js`, `river.js`, `aircraft/index.js`, `ground.js`, `getAircraft`, `meadow.js`, `mist.js`, `building-details.test.js`, `lod.js`, `snow.js`, `clouds.js`, `lake.js`, `twigs.js`, `scans.js`, `Perf`, `FreeView`, `snowTracks.js`, `aiPilot.js`, `ai-flyers.test.js`, `net.js`, `wingResponse.test.js`, `snow.js`, `alpine.js`, `challenges.test.js`, `engine.js`, `world/buildings.js`, `panel.js`, `switches.js`, `routes.js`, `FramePacer`, `whereabouts.js`, `windArrows.js`, `drive.test.js`, `addCloudShadows`, `net-cloth.test.js`, `three`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `bake_location.py` be split into smaller, more focused modules?**
  _Cohesion score 0.0990990990990991 - nodes in this community are weakly interconnected._
- **Why does `loadModelFiles()` connect `aircraft/index.js` to `src/main.js`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `world.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0406885758998435 - nodes in this community are weakly interconnected._