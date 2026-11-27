# BSO Season 4 Interactive 3D Astronomy Learning Site

Copyright Nafiuw Ebna Nebir

An interactive, static 3D astronomy and WebXR learning platform built with Three.js for students preparing for the Bangladesh Space Olympiad (BSO) Season 4 Secondary Category Final Round (Units 5 through 8). The site requires no backend server and deploys directly to GitHub Pages or Vercel using relative paths.

## Project Overview

This repository provides a complete multi-file web application designed as an educational companion to the official BSO Season 4 Secondary Category Final Round syllabus. Every simulation distinguishes scientifically constrained physics from visual aids, supports desktop, mobile, keyboard navigation, reduced-motion, and low-performance fallback modes, and integrates WebXR VR support.

### Key Features

- **Electromagnetic Spectrum Explorer (`labs/spectrum.html`):** Interactive 3D journey from radio waves to gamma rays with wave and photon particle behavior, Relativistic Doppler Effect velocity slider for a moving galaxy, and a Unit 8 Four-Messenger overlay.
- **Stellar Spectroscopy Lab (`labs/spectroscopy.html`):** Real-time 3D star and 2D optical spectroscope (380 nm to 720 nm) with adjustable surface temperature, chemical composition (Hydrogen, Helium, Sodium, Calcium), absorption/emission mode toggle, labeled reference lines, and Unit 5 Lorentz factor telemetry.
- **Solar System Formation and Black Hole Gravity Lab (`labs/disk-gravity.html`):** `InstancedMesh` protoplanetary disk accretion simulation with a time scrubber, plus a toggleable Units 6 to 7 Black Hole Horizon and Spacetime Curvature mode showing Schwarzschild radius (`Rs`), photon sphere (`1.5 Rs`), and tidal acceleration scaling (`Delta a_h ~ 1/M^2`).
- **Earth as a Planet in VR (`labs/earth-vr.html`):** WebXR-ready Earth inspection scene with an Enter VR button, controller rays and grip markers, Room-Scale teleport and Seated snap-turn locomotion modes, clear fallback messaging when WebXR is unavailable, and toggleable Crust, Atmosphere/Ozone, Climate Thermal Map, GPS Relativistic Orbit (`+45.7 us/day` GR, `-7.2 us/day` SR, net `+38 us/day`), and 15 km Cosmic-Ray Muon Air Shower layers.
- **Challenge Mode (`challenge.html` and inline lab quizzes):** Practice quizzes patterned after BSO Season 4 Secondary Category exam formats (MCQs, 2-sentence Short Questions, and 5-mark Research Problems) with immediate feedback, explanations, local browser progress tracking, and 5 achievement badges.
- **Guided Tour, Star Map, and Accessibility:** Built-in 5-stop Guided Tour, Constellation Star Map quick navigation modal, visible focus states, ARIA live announcements, high-contrast dark theme, Reduced Motion mode, and Low-Performance fallback mode.

## Authoritative Syllabus Mapping (Units 5 to 8)

All topics and constants are aligned with the BSO Season 4 Secondary Category Final Round slides (`CH-05` through `CH-08`), the Secondary Category Final Round Lecture Note and Question Guideline, and the BSO 4 Secondary Category Book.

| Unit | Syllabus Topic | Key Concepts Covered | Site Location |
| --- | --- | --- | --- |
| Unit 5 | Special Relativity | Constancy of `c`, Lorentz factor (`gamma`), time dilation, parallel length contraction, relativistic momentum/energy, `E0 = m0 c^2`, cosmic-ray muon survival (~15 km altitude) | `labs/spectroscopy.html`, `labs/earth-vr.html`, `challenge.html` |
| Unit 6 | General Relativity | 4D Minkowski spacetime curvature, geodesics, gravitational lensing (Einstein ring, Einstein Cross, microlensing, 1919 eclipse, Bullet Cluster), gravitational time dilation, GPS `+38 us/day` net offset, LIGO gravitational waves | `labs/disk-gravity.html`, `labs/earth-vr.html`, `challenge.html` |
| Unit 7 | Black Holes and the Event Horizon | Singularity, Event Horizon (`Rs = 2GM/c^2`), Photon Sphere (`1.5 Rs`), Accretion Disk and EHT shadows (`M87*`, `Sgr A*`), horizon tidal acceleration (`Delta a_h ~ 1/M^2`), Hawking radiation | `labs/disk-gravity.html`, `challenge.html` |
| Unit 8 | Multi-Messenger Astronomy | Four cosmic messengers (EM radiation, gravitational waves, neutrinos, cosmic rays), IceCube, Long vs Short GRBs, GW170817 / GRB 170817A (~1.7 s delay), UHECRs, Extensive Air Showers, Pierre Auger Observatory | `labs/spectrum.html`, `labs/earth-vr.html`, `challenge.html` |

## Folder Structure

```text
bso-3d-astronomy-site/
├── .github/workflows/deploy.yml   # GitHub Actions workflow for GitHub Pages
├── assets/
│   ├── models/                    # Optimized binary glTF 2.0 (.glb) assets
│   └── textures/                  # Compressed procedural planet & star textures
├── css/
│   ├── variables.css              # Design tokens, contrast palette, reduced motion
│   ├── base.css                   # Typography, accessibility skip links, focus styles
│   ├── layout.css                 # Responsive shell, lab stage, header, footer
│   └── components.css             # Cards, sliders, quiz UI, tour & star map modals
├── data/
│   ├── syllabus.json              # Units 5-8 metadata and constants
│   ├── quizzes.json               # BSO-aligned quiz bank and badge definitions
│   ├── tour.json                  # 5-stop Guided Tour script
│   └── references.json            # Verified NASA, ESA, IAU, LIGO, EHT, OpenStax links
├── docs/
│   ├── TESTING_REPORT.md          # Desktop, mobile, accessibility, and VR fallback report
│   └── REFERENCES_AND_ACCURACY.md # Full references and scientific accuracy review
├── js/
│   ├── core/                      # storage.js, assets.js, engine.js, webxr.js
│   ├── ui/                        # chrome.js (header/footer/tour/starmap), quizWidget.js
│   ├── scenes/                    # spectrumScene.js, spectroscopyScene.js, diskGravityScene.js, earthVrScene.js
│   └── pages/                     # home.js, challengePage.js, referencesPage.js
├── labs/
│   ├── spectrum.html              # Electromagnetic Spectrum Explorer
│   ├── spectroscopy.html          # Stellar Spectroscopy Lab
│   ├── disk-gravity.html          # Solar System Formation & Black Hole Gravity Lab
│   └── earth-vr.html              # Earth as a Planet in VR
├── index.html                     # Landing page and progress overview
├── challenge.html                 # Full BSO Challenge Mode and badges
├── references.html                # Scientific references and accuracy guide
├── vercel.json                    # Static Vercel deployment configuration
├── CREDITS.md                     # Asset sources and open-source licenses
├── LICENSE                        # Copyright notice and usage terms
└── README.md                      # Project documentation
```

## Local Development

Because the site uses ES modules (`type="module"`) and `fetch()` for local JSON and GLB assets, serve it from a local static HTTP server rather than opening `index.html` directly via `file://`.

```bash
# Option 1: Python 3 built-in HTTP server
python3 -m http.server 8080

# Option 2: Node.js static server
npx serve .
```

Then open `http://localhost:8080/` in your browser.

## Deployment

This site is 100% static and requires no backend server or database. All student quiz progress and badges are stored locally in `localStorage`.

### Option A: Deploy to GitHub Pages

1. Create a new GitHub repository and push all files in this folder to the `main` branch.
2. Open your repository **Settings** > **Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. The included `.github/workflows/deploy.yml` workflow will automatically publish the repository on every push to `main`.
5. All links, scripts, JSON files, textures, and `.glb` models use relative paths (`./` and `../`), so the site works cleanly at `https://<username>.github.io/<repo-name>/`.

### Option B: Deploy to Vercel

1. Import the GitHub repository in the Vercel dashboard (or run `vercel --prod` with the Vercel CLI).
2. Keep the **Framework Preset** as **Other** (static site) with no build command and output directory set to `.`.
3. The included `vercel.json` sets static security headers and caching rules for `.glb` and image assets.

## Browser Support and WebXR Notes

- **Desktop:** Chrome, Edge, Firefox, and Safari (WebGL 2 or WebGL 1).
- **Mobile:** Modern iOS Safari and Android Chrome with touch orbit controls and responsive drawers.
- **WebXR VR:** Supported on Meta Quest Browser, Chrome/Edge with OpenXR headsets, and WebXR-enabled mobile browsers over HTTPS. On devices without WebXR, the site displays a clear fallback notice and retains full mouse, touch, and keyboard interaction.
- **Performance Modes:** Use the header **Low-Perf** toggle on older laptops or mobile devices to lower pixel ratio and starfield instance counts, and the **Reduced Motion** toggle (or OS `prefers-reduced-motion` setting) to pause orbital motion and wave animations.

## Scientific References

- [NASA Science: Introduction to the Electromagnetic Spectrum](https://science.nasa.gov/ems/)
- [NASA James Webb Space Telescope: Spectroscopy 101 - Light and Matter](https://science.nasa.gov/mission/webb/science-overview/science-explainers/spectroscopy-101-light-and-matter/)
- [NASA Science: Black Hole Anatomy](https://science.nasa.gov/universe/black-holes/anatomy/)
- [Event Horizon Telescope: Astronomers Reveal First Image of the Black Hole at the Heart of Our Galaxy](https://eventhorizontelescope.org/blog/astronomers-reveal-first-image-black-hole-heart-our-galaxy)
- [LIGO Scientific Collaboration: GW170817 Multi-Messenger Astronomy](https://ligo.org/science-summaries/gw170817mma/)
- [IceCube Neutrino Observatory: GW170817 Multi-Messenger Observation](https://icecube.wisc.edu/news/research/2017/10/no-neutrino-emission-from-binary-neutron-star-merger/)
- [Pierre Auger Observatory: Hybrid Detector Overview](https://www.auger.org/observatory/hybrid-detector)
- [ESA Gaia Mission Factsheet](https://www.esa.int/articles/about-us/directorates/science/gaia/gaia-factsheet)
- [IAU Commission F2: Exoplanets and the Solar System Documents](https://www.iau.org/CommissionF2/CommissionF2/Documents.aspx)
- [OpenStax Astronomy 2e](https://openstax.org/details/books/astronomy-2e)

See `docs/REFERENCES_AND_ACCURACY.md` for full syllabus alignment notes and scientific scope boundaries, and `docs/TESTING_REPORT.md` for desktop, mobile, accessibility, and WebXR verification results.

## Copyright

Copyright Nafiuw Ebna Nebir. All rights reserved.
