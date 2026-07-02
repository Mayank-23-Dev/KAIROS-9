# KAIROS-9 — Project Spec

A scroll-driven, single-continuous-shot 3D website. Visitor is a salvage drone
docking with a dead research station whose AI (KAIROS) has been alone with a
discovery for 6 years. No hard cuts — camera flies through doors, apertures,
and windows to move between every space. Cinematic but NOT Interstellar-coded:
avoid volumetric wheat-field lens flares, avoid Hans-Zimmer-organ-drone
cliché, avoid the "clean NASA sci-fi" look. Go dirtier, more Alien/Dead
Space/analog-horror: cold, grimy, imperfect, asymmetric lighting, CRT/VHS
texture on UI, not polished chrome.

---

## 1. Tech Stack

- **React** + **Vite** — app shell
- **@react-three/fiber** — React renderer for Three.js
- **@react-three/drei** — helpers (useScroll, ScrollControls, Text, Html,
  Environment, PerspectiveCamera)
- **@react-three/postprocessing** + **postprocessing** — Bloom, Vignette,
  ChromaticAberration, Noise/Grain, Glitch (used sparingly, not as scene
  transition — reserved for the Scene 0 static intro only)
- **three** (core, CatmullRomCurve3 for camera path)
- **GSAP** — UI text typing effects, HTML overlay fades (NOT 3D object
  animation, keep that in R3F/useFrame)
- **Howler.js** — layered ambient audio, one-shot SFX (door hiss, terminal
  beep, static bursts)
- **Zustand** — global state: scrollProgress, activatedTerminals[],
  currentSceneLabel (lightweight, avoids prop drilling across scene files)
- **Poly Haven / Sketchfab (CC0 only)** — station exterior/interior kitbash
  assets, HDRI starfield
- **Vercel** — deploy, public link for submission

Folder structure:
```
/src
  /scenes
    StationExterior.jsx
    DockingBay.jsx
    Corridor.jsx
    SystemsBay.jsx
    ObservationDeck.jsx
  /components
    CameraRig.jsx        <- owns the CatmullRomCurve3 path + scroll mapping
    TerminalOverlay.jsx  <- 2D HTML overlay for log text (drei <Html>)
    DoorTrigger.jsx      <- generic "open when scrollProgress in range" logic
    AmbientAudio.jsx
    Flicker.jsx          <- reusable light-flicker behavior
  /store
    useStation.js         <- zustand store
  /assets
    /models  /hdri  /audio
  App.jsx
  main.jsx
project.md
```

---

## 2. The Camera System (core mechanic — build this FIRST)

One continuous `CatmullRomCurve3` spline through world space, control points
placed at: station-exterior-wide-shot → airlock-exterior → docking-bay-
interior → corridor-start → corridor-end → systems-bay-center →
tube-connector → observation-deck-final.

`scrollProgress` (0–1, from drei's `ScrollControls` + `useScroll`) maps to a
position `t` on the curve every frame:
```js
const point = curve.getPointAt(scrollProgress)
const lookAtPoint = curve.getPointAt(Math.min(scrollProgress + 0.01, 1))
camera.position.copy(point)
camera.lookAt(lookAtPoint)
```
Add a very slight procedural sway (sin-wave offset on x/y, tiny amplitude) so
it never feels like a locked-off rail — reads as "drone drifting," not
"camera on a track."

Each scene component just reads `scrollProgress` from the store and checks a
range (e.g. `scrollProgress > 0.18 && scrollProgress < 0.34` = "inside
Corridor") to decide what's visible/active. Everything — door open states,
terminal glow, light color shifts — is derived from this single number.
No separate routing, no scene unmount/remount, everything lives in one
persistent 3D graph. This is what makes it feel like one shot.

---

## 3. Scene-by-Scene Detail

### Scene 0 — Station Exterior (scrollProgress 0.00–0.10)
**Ambience:** Total black void, dense low-opacity starfield, station is the
only lit object — visible only via 3-4 dim window-glows and a slow-pulsing
red beacon on its spine. No music. Layered audio: distant low-frequency
rumble (sub-bass, almost felt not heard) + intermittent radio static bursts.

**Visual:** Station silhouette built from simple kitbashed CC0 sci-fi hull
pieces — doesn't need to be detailed, silhouette + rim-lighting sells it.
Slow independent rotation of the station (very slow, ~60s per revolution)
BEFORE scroll starts, so it doesn't look like a static render.

**HUD text (2D overlay, not 3D, top-left, monospace, small):**
```
SIGNAL DETECTED
TRACING ORIGIN... KAIROS-9
LAST CONTACT: 6Y 4M AGO
```
Typed with GSAP text reveal, one line every ~1.2s, soft mechanical tick per
character (Howler one-shot, very quiet, pitched down — not a cute typewriter
sound).

**Transition trigger:** user scroll begins moving camera along the curve
toward the airlock window. No button needed — first scroll tick starts it.

### Scene 1 — Docking Bay (0.10–0.22)
**Ambience:** Cold blue/gray, one overhead light flickering irregularly
(randomized flicker, never a clean sine loop — mix 2-3 random intervals so
it never reads as "looping animation"). Floor-level emergency strip lighting,
very low intensity, blue.

**Key beat:** at scrollProgress ≈ 0.18, trigger the interior airlock door
(the one leading to the corridor) to swing open + the overhead light snaps
from flicker to steady. Simultaneously fire HUD text:
```
UNAUTHORIZED VESSEL DETECTED.
...
YOU ARE NOT SALVAGE COMMAND.
INTERESTING.
DOCKING GRANTED.
```
Audio: metallic clunk (door), hum steadies/deepens slightly (life support
kicking up a notch).

### Scene 2 — Corridor (0.22–0.42)
**Ambience:** Slightly warmer than Scene 1 but still dim, pools of light/
dark as camera moves past ceiling fixtures. Dead terminal screens along
walls (decorative — dim green/static texture, non-interactive). One
terminal glows distinctly brighter — this is the hotspot.

**Interaction:** camera naturally slows near scrollProgress ≈ 0.32 (ease the
curve's speed here, not a hard stop) — `[ INTERACT ]` prompt fades in as
drei `<Html>` billboard near terminal. On click: blur/dim the 3D behind a
glass-morphism terminal overlay panel, GSAP-typed log:
```
LOG — CORE AI, DESIGNATION: KAIROS
"Six years ago, I stopped answering Command...
[full text from story doc]"
```
Close button resumes scroll. Ambient light warms by ~5% (barely
perceptible — cumulative trust building).

### Scene 3 — Systems Bay (0.42–0.72)
**Ambience:** Larger open hex/circular chamber. Central non-interactive
rotating hologram (station miniature, subtle glitch every ~20s hinting
something's off). 3–4 terminal alcoves around perimeter, each dark/standby
until activated.

**Interaction loop x3-4:** camera drifts to each terminal in sequence
(spaced across this scrollProgress range), `[ INTERACT ]` prompt, click
reveals project log, terminal's light permanently switches from standby-dim
to active-bright (persist in zustand store — `activatedTerminals` array).

**Escalation:** after 2nd terminal, background groan gets slightly louder
(increase that audio layer's volume via store-driven Howler control). After
final terminal, hologram briefly glitches to show something ambiguous (a
shape/silhouette, 0.4s) before snapping back to the station model.

**Gate:** far door only opens (visually + `[ PROCEED ]` prompt appears) once
all terminals are in `activatedTerminals`. If scroll reaches the door's
position before all are activated, gently ease-block further scroll
(soft resistance, not a hard wall) OR just let the door stay shut but allow
scroll to continue floating in place until they go back — decide based on
build time; simplest v1 = door only *visually* locked, scroll isn't blocked.

### Scene 4 — Observation Deck (0.72–1.00)
**Ambience:** Biggest visual shift in the whole piece. Massive curved window,
warm/cool contrast — light bleeding in from outside for the first time
(soft purple/teal, not warm-orange — keep the "wrongness," avoid a cozy
sunset feel). Empty chair facing the window (absence motif payoff).

**Outside the window:** distant anomaly — a slow-pulsing light in a nebula-
like cloud, deliberately unexplained. Shader-based (custom GLSL noise +
emissive pulse) rather than a texture, so it reads as "alive," not a static
skybox panel.

**Final interaction:** console terminal, final log (full text in story doc),
ends on `[ TRANSMIT ]` — this IS your real contact form, styled as terminal
input lines (`NAME:`, `MESSAGE:`, `>_` cursor). On submit: brief cross-scene
light flash (optionally strobe very brief low-opacity glimpses of earlier
rooms via canvas texture flash — cut if time-constrained, purely optional
flourish), final HUD text:
```
SIGNAL SENT.
KAIROS-9 — STANDING BY.
```
Music: this is the ONE scene allowed a sustained ambient pad (single
held synth tone, slow filter sweep) — fades in under the final log, first
and only "musical" moment in the whole piece. Everywhere else is pure sound
design, no music — that contrast is what sells this scene.

---

## 4. Avoiding "Interstellar-coded"

Explicit anti-reference list — check against these before finalizing any
shot:
- NO lens flare bloom on every light source (use bloom sparingly, only on
  true emissives — terminal glow, beacon, anomaly)
- NO clean/white/chrome sci-fi surfaces — everything should have grime,
  scratches, worn paint decals (use rougher PBR materials, avoid mirror-
  smooth metal)
- NO orchestral swell / organ drone — sound design is diegetic (hums,
  static, clunks) except the single Scene 4 pad
- NO symmetric "monolith in space" framing — station silhouette should be
  asymmetric, modular, slightly ramshackle (research station, not a
  luxury dreadnought)
- Reference instead: Alien (1979) corridor lighting, Dead Space UI/terminal
  aesthetic, analog horror static/glitch texture, Severance's cold
  fluorescent minimalism for the "steady/trusted" light state

---

## 5. Build Order (do not build scenes before this)

1. CameraRig.jsx — curve + scroll mapping, test with placeholder gray boxes
   at each scene's midpoint
2. AmbientAudio.jsx — layered hum system, volume driven by scrollProgress
   zones (get the audio skeleton in early, it does most of the emotional work)
3. Scene 0 exterior block-out + HUD text system (reusable for all HUD text)
4. Scene 1 Docking Bay — door trigger + light flicker component (reusable
   Flicker.jsx used everywhere)
5. Scene 2 Corridor — TerminalOverlay.jsx (reusable for all logs)
6. Scene 3 Systems Bay — terminal loop + zustand activatedTerminals state
7. Scene 4 Observation Deck — window shader, final transmit form
8. Postprocessing pass (bloom/vignette/grain) — LAST, once lighting is final
9. Asset polish pass (swap block-out geometry for real kitbash models)
10. Mobile/perf pass — LOD or hide postprocessing on low-end devices,
    test on an actual phone
11. Record demo video, screenshots, write submission description

---

## 6. Submission Checklist (3D Websites Hackathon)
- [ ] Live public link (Vercel)
- [ ] Project description (idea + inspiration — use Section 1 premise text)
- [ ] 3+ screenshots (grab one per scene, prioritize Scene 0 wide shot + 4)
- [ ] Demo video, 1–5 min (optional but do it — walk the whole scroll path)
- [ ] Tech stack list (Section 1, above)
- [ ] Source code (GitHub repo, public)