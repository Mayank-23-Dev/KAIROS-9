# KAIROS-9

> **Scroll-driven, single-continuous-shot 3D sci-fi experience in the browser.**

You pilot a salvage drone docking with a dead research station whose AI (`KAIROS`) has been alone with a discovery for six years. No hard cuts — the camera flies smoothly along a `CatmullRomCurve3` path through exterior structures, docking bays, corridors, systems bays, and the observation deck.

---

## Highlights

- **Single Continuous Camera Shot:** Scroll-mapped `CatmullRomCurve3` rig flying between scenes without cuts.
- **Modular 3D Scene Architecture:** Dedicated R3F scenes with procedural lighting, atmosphere, and state-managed station components.
- **Post-Processing & CRT UI:** Bloom, vignette, film grain, chromatic aberration, and sparing glitch effects paired with diegetic terminal overlays.
- **Procedural Ambient Audio:** Layered station ambience and one-shot SFX powered by Howler.js.

See [`Kairos9.md`](Kairos9.md) for the full creative and technical specification.

## Tech Stack

- **3D & Graphics:** React Three Fiber, `@react-three/drei`, `@react-three/postprocessing`, Three.js
- **UI, Motion & State:** React, Vite, Tailwind CSS, GSAP, Zustand
- **Audio:** Howler.js

## Local Development

```bash
git clone https://github.com/Mayank-23-Dev/KAIROS-9.git
cd KAIROS-9
npm install
npm run dev
```

## License

MIT — see [LICENSE](LICENSE).
