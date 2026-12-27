# RC Flight Sim — bug report

Audit date: 27 December 2026
Code: `jonsole/rc-flight-sim`, branch `claude-dev`, commit `8205aea`
Fork: https://github.com/ilyadusole/rc-flight-sim

The audit read the code and tested suspected bugs with small throwaway scripts.
No game files were changed. The existing test suite passes: 280 tests passed,
13 skipped (the wheel tests for the two hand-launch models).

Impact scale: **High** = breaks a common action, **Medium** = wrong or lost
behaviour for some players, **Low** = small or rare problem.

---

## 1. Confirmed bugs

### B1. Keyboard throttle stops working when touch sticks or a transmitter exist — High
- **File:** `src/input/input.js:170`
- **Symptom:** With touch sticks on screen, or with any gamepad plugged in, the
  W and S keys do not change the throttle. The HUD says `KEYS`, but the motor
  stays at the stick value. Roll, pitch and yaw keys still work in that case.
- **Cause:** `const kbUsed = ch === 'throttle' ? !sticks : Math.abs(this.kb[ch]) > 1e-3;`
  The throttle branch ignores the keyboard whenever any stick source exists.
- **Evidence:** A test script with W held for 1 s gave `kb.throttle = 0.60` but
  `output.throttle = 0.00`.
- **Fix:** Use the keyboard for throttle when W or S is held, the same way the
  other channels use the keyboard when their key is held.

### B2. On a touch screen, any menu change drops the throttle to idle — High
- **File:** `src/input/touch.js:130-133` and `:66-70`; called from `src/main.js:275`
- **Symptom:** On a phone, open the menu, change any setting or close the menu,
  and the left throttle stick jumps to idle. The motor cuts in flight.
- **Cause:** `applySettings()` calls `touch.setMode(...)` on every change.
  `setMode()` always calls `setHoldY()`, which sets the stick to idle when no
  finger is on it.
- **Evidence:** Stick at full throttle, finger lifted: readout 1.00. After
  `setMode(2)`: readout 0.00.
- **Fix:** Only reset the hold stick when the mode (1 or 2) really changed.

### B3. Pressing P while the menu is open unpauses the sim behind the menu — High
- **File:** `src/main.js:606-607` (key handler) and `:579-582` (`setMenu`)
- **Symptom:** Open the menu, press P, and the aeroplane starts flying behind
  the panel. Part of the game logic also keeps running while you read the menu.
- **Cause:** `setMenu()` and the P key both write the same `paused` flag.
- **Fix:** Keep a separate `pauseKey` flag. `paused = menuOpen || pauseKey`.
  Ignore P while the menu is open. Resume from the menu only if the sim was
  not paused with P.

### B4. Menu controls keep keyboard focus, so Esc stops closing the menu — High
- **File:** `src/input/input.js:52`; `src/ui/panel.js` `show()` (~line 37);
  `src/main.js:579` `setMenu()`
- **Symptom:** Drag a menu slider or pick a list option, then press Esc. Nothing
  happens and the menu stays open. Arrow keys move the slider instead of flying.
- **Cause:** The key handler returns early when the key event comes from an
  `INPUT`, `SELECT` or `TEXTAREA`. Nothing moves focus away from the control
  when the menu opens or closes.
- **Fix:** Always let Escape through to the game action handler. Clear focus
  (`document.activeElement.blur()`) when the menu opens or closes.

### B5. Hand-launch models never leave the hand at exactly the launch throttle — High
- **File:** `src/sim/aircraft.js:491`
- **Symptom:** With the stick set exactly at 60% (Mini F-22) or 70% (EasyStar)
  the model stays in the hand for ever. With more throttle it launches.
- **Cause:** `throttleActual` moves toward the stick value but never exactly
  reaches it. The check `throttleActual >= handLaunch.throttle` can then never
  be true.
- **Evidence:** Test script: at 0.6 (F-22) and 0.7 (EasyStar) the model was
  still held after 5 s; at 1.0 it launched.
- **Fix:** Add a small tolerance, for example
  `this.throttleActual >= def.handLaunch.throttle - 0.005`.

### B6. "In the air" start gives zero throttle on touch screens — Medium
- **File:** `src/main.js:375-376` (`resetAircraft`, air branch)
- **Symptom:** Choosing "In the air (30 m)" on a phone starts with the motor at
  idle, so the model sinks at once.
- **Cause:** The reset only sets `input.kb.throttle = 0.5`. The keyboard value
  is ignored when touch sticks are visible, and the touch throttle stick is at
  idle.
- **Fix:** Also set the touch throttle stick to 0.5. Other input sources keep
  their own stick position.

### B7. Re-detecting a channel keeps the old calibration — Medium
- **File:** `src/ui/panel.js` axis list `onchange` (~line 389-395) and
  `#detect()` (~line 486)
- **Symptom:** After mapping a channel to a different axis, or to an analog
  button, the channel reads the wrong value until you calibrate again.
- **Cause:** Only `kind` and `index` change. `min`, `max` and `center` still
  hold the values from the old axis.
- **Fix:** Reset `min = -1`, `max = 1`, `center = 0` when the axis changes and
  when Detect finds a new input.

### B8. Mini F-22 tuning shows the wrong CG position and a useless slider range — Medium
- **File:** `src/sim/tuning.js:42-49`, `:175-177`
- **Symptom:** The Tuning tab shows "CG behind the leading edge" as 13 mm
  (5% of the root chord). The real value is about 130 mm (35%). The slider
  range is −27 to +53 mm, so the true value cannot be entered.
- **Cause:** For the F-22, the panel position stored for each wing strip is its
  lift point, not the quarter-chord point. `rootLE()` assumes quarter-chord.
  The helper also picks the notched centre strip as the root.
- **Evidence:** Script output: default 13.0 mm, range −27…53 mm, note 5%.
- **Fix:** Work out the root chord from the real wing geometry, or store the
  quarter-chord reference in the model definition. Add a test for the F-22.

### B9. Motor sound keeps playing while the game is paused — Low
- **File:** `src/main.js:833`; `src/audio/engine.js:85`
- **Symptom:** Pause at full throttle (P or menu) and the motor still whines.
- **Cause:** `sound.update()` runs every frame and only looks at the frozen
  motor speed.
- **Fix:** Pass the pause state to `sound.update()` and set the master volume
  to zero while paused.

### B10. Clicking Disconnect shows "X left" for every pilot in the room — Low
- **File:** `src/net/multiplayer.js` `disconnect()`
- **Symptom:** When you leave a room yourself, you get a "left" message for
  each other pilot.
- **Cause:** `disconnect()` sends the `leave` events before it sets the status
  to off. `main.js` shows the message because `mp.connected` is still true.
- **Fix:** Set the status to off first, then send the `leave` events.

### B11. Start-screen preview stretches when only the window height changes — Low
- **File:** `src/ui/preview.js:90-94`
- **Symptom:** Resize the window so that only the height changes. The aircraft
  on the start screen looks stretched or squashed.
- **Cause:** The resize check compares only the canvas width, so the camera
  aspect ratio is not updated.
- **Fix:** Check the height too, or store the last width and height.

### B12. EasyStar tuning labels and rudder throw are wrong — Low
- **File:** `src/sim/tuning.js:14-24`; `src/aircraft/easystar.js`
- **Symptom:** The EasyStar has no ailerons, but the Tuning tab shows an
  "Aileron throw" slider. Setting "Rudder throw" to 0 leaves the roll stick
  moving the rudder.
- **Cause:** The fin has two controls (`yaw` and `roll`), both set to the same
  throw. `scaleThrow()` scales only the first control for each input.
- **Fix:** Treat roll and yaw as one rudder throw when a model has no
  independent ailerons, or hide the aileron slider for 3-channel models.

### B13. Minor notes
- **Mute has no feedback and is not saved.** `src/main.js` `KeyM`,
  `src/audio/engine.js`: no HUD message and no setting is stored.
- **Google scenery without a key does nothing.** `src/main.js`
  `applyScenery()`: if `scenery` is `google` and no key is set, the game
  silently uses the built scenery. Only the menu hint explains this.
- **Upper-wing crashes can break nothing visible.** `src/sim/aircraft.js:59`
  `partOf()` maps `upper-centre` and `wing-top` contacts to `canopy`. The
  S.E.5a, ShockCub and Highlander models have no `canopy` part.
- **`visualDihedralDeg` is ignored.** `src/aircraft/eflite-se5a-900.json` sets
  it, but `src/aircraft/se5a.js` hard-codes 2.5° dihedral.
- **F-22 dead-stick glide is very steep.** Hands-off with the motor off it
  settles at about −27° pitch and 7 m/s sink. It may be intended; worth a look.

---

## 2. Gameplay gaps and improvements

These are not bugs. They are things that make the game less clear or less fun
for a player.

| # | Gap | Where | Suggested small fix |
| --- | --- | --- | --- |
| G1 | Line-of-sight view has no flight timer (FPV does) | `src/ui/osd.js` `#los` | Add `TIME mm:ss` to the LOS HUD. The timer already exists in `OSD.update`. |
| G2 | No stall warning in any view | `src/ui/osd.js` | Blink `STALL` when `wingStall > 0.35`, `airspeed > 2` and not on the ground. |
| G3 | No feedback after a good landing, and the flight timer runs on after landing | `src/main.js` frame loop, `src/ui/osd.js:21-25` | When the model has been on the ground and slow for about 1.5 s, show a toast "Landed — flight time mm:ss" and reset the timer. |
| G4 | The start screen key list is incomplete | `index.html` | Add P (pause), H (HUD), M (mute), O (Google scenery), E (edit scenery). Also tell touch users that hand-launch models need more than 60–70% throttle to throw. |
| G5 | HUD shows the commanded throttle, not the real motor throttle | `src/ui/osd.js` | Show `throttleActual` so spool-up is visible. |

---

## 3. Areas checked and found correct

- Control signs and throws for all five aircraft builders.
- SAFE and AS3X assist behaviour for all seven models.
- Ground handling, takeoff and landing roll-out.
- Terrain height, wind gradient, tree wake and obstacle collisions.
- A 280-run random-control test on the ground and in hand launch: no NaN or
  blow-up.
- OSD heading, home arrow, speed, altitude and battery maths.
- Multiplayer snapshot interpolation and extrapolation, relay ID assignment
  and rate limits.
- Debris, shadow and nav-light drawing, and chat styling.

## 4. Suggested order of work

1. B1, B2, B3, B4, B5 — these break common actions.
2. B6, B7, B8 — wrong values or awkward starts.
3. B9 to B12 — small polish.
4. G1, G2, G3 — the most visible gameplay improvements for a small patch.
