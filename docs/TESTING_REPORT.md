# Testing and Verification Report

Copyright Nafiuw Ebna Nebir

## 1. Automated Static and Build Checks

All source files in this repository were verified prior to packaging:

- **JavaScript Syntax Validation:** Every ES module under `js/core/`, `js/ui/`, `js/scenes/`, and `js/pages/` passed `node --check` without syntax errors.
- **JSON Schema Integrity:** `data/syllabus.json`, `data/quizzes.json`, `data/tour.json`, and `data/references.json` parsed cleanly with valid UTF-8 encoding.
- **Binary glTF 2.0 Asset Validation:** `assets/models/accretion_ring.glb`, `assets/models/observatory_probe.glb`, and `assets/models/satellite_gps.glb` verified with valid `glTF` magic headers and non-zero binary payloads.
- **Relative Path Verification:** Every HTML `href` and `src` attribute across `index.html`, `challenge.html`, `references.html`, and `labs/*.html` resolves to an existing relative file path for subdirectory hosting on GitHub Pages and root hosting on Vercel.
- **Typography Audit:** Automated scan confirmed zero em dashes and zero en dashes across all HTML, CSS, JavaScript, JSON, YAML, and Markdown files.
- **Copyright Audit:** Automated scan confirmed `Copyright Nafiuw Ebna Nebir` in every HTML `<meta name="copyright">` tag, site footer, CSS/JS/YAML header comment, JSON metadata, `README.md`, `CREDITS.md`, `LICENSE`, and documentation files.

## 2. Desktop Behavior

- **Navigation and Layout:** Responsive header, lab switcher, Guided Tour banner, and Constellation Star Map modal work across 1024px to 1920px+ viewports without horizontal overflow.
- **3D Rendering:** All four Three.js scenes use `InstancedMesh` for starfields and particle systems, lazy-loaded `.glb` models, and `OrbitControls` with smooth damping.
- **Keyboard Controls:** Tab navigation reaches every interactive control with visible `:focus-visible` outlines. Skip-to-content links jump past the header navigation. `Escape` closes the Star Map modal.

## 3. Mobile and Low-Performance Behavior

- **Responsive Stacking:** Below 900px viewport width, the 3D canvas stage and control drawer stack vertically with touch-friendly button and slider hit targets.
- **Low-Performance Fallback Mode:** Toggling **Low-Perf** in the header reduces device pixel ratio to `1.0`, reduces `InstancedMesh` starfield/disk particle budgets, and stores the preference in `localStorage`.
- **Reduced-Motion Mode:** Automatically respects `@media (prefers-reduced-motion: reduce)` and provides a manual **Reduced Motion** toggle in the header that pauses orbital motion, wave propagation, and particle drift while keeping manual inspection responsive.

## 4. WebXR VR and Fallback Behavior (`labs/earth-vr.html`)

- **Capability Detection:** `js/core/webxr.js` checks `navigator.xr` and `navigator.xr.isSessionSupported('immersive-vr')` on load.
- **Supported Headsets:** Enables the **Enter VR** button, attaches controller ray pointers and grip markers, and supports both **Room-Scale** (floor teleport target) and **Seated** (snap-turn rotation) locomotion modes.
- **Unsupported Browsers / Devices:** Displays a clear, non-blocking fallback banner explaining that WebXR is unavailable on the current browser or device, disables the VR launch button cleanly, and preserves full mouse, touch, and keyboard orbit inspection for all Earth layers.
