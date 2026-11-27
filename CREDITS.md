# Credits, Assets, and Licenses

Copyright Nafiuw Ebna Nebir

This file documents all 3D models, textures, third-party libraries, and educational source materials used in the BSO Season 4 Interactive 3D Astronomy Learning Site.

## 1. Original 3D Models (glTF 2.0 / GLB)

All 3D `.glb` assets in `assets/models/` were procedurally generated for this project as lightweight binary glTF 2.0 meshes and are owned by Nafiuw Ebna Nebir.

| Asset File | Description | License / Owner |
| --- | --- | --- |
| `assets/models/accretion_ring.glb` | Low-poly torus ring mesh used in protoplanetary disk and black hole accretion visualizations | Copyright Nafiuw Ebna Nebir |
| `assets/models/observatory_probe.glb` | Space observatory probe model used in the Electromagnetic Spectrum Explorer | Copyright Nafiuw Ebna Nebir |
| `assets/models/satellite_gps.glb` | Orbital GPS satellite model with solar panels used in the Earth VR relativistic orbit layer | Copyright Nafiuw Ebna Nebir |

Note: `js/core/assets.js` configures `GLTFLoader` with `DRACOLoader` support so any future Draco-compressed `.glb` assets dropped into `assets/models/` load automatically with lazy caching.

## 2. Procedural Textures

All textures in `assets/textures/` were procedurally synthesized in compressed JPEG and PNG formats for fast static loading on GitHub Pages and Vercel.

| Texture File | Usage | License / Owner |
| --- | --- | --- |
| `assets/textures/earth_surface.jpg` | Stylized crust and ocean layer for the Earth VR globe | Copyright Nafiuw Ebna Nebir |
| `assets/textures/earth_climate.jpg` | Latitudinal thermal visualization map for the Earth climate layer | Copyright Nafiuw Ebna Nebir |
| `assets/textures/earth_clouds.png` | Semi-transparent atmospheric cloud deck layer | Copyright Nafiuw Ebna Nebir |
| `assets/textures/star_corona.png` | Radial glow sprite texture for stellar corona and particle bursts | Copyright Nafiuw Ebna Nebir |

## 3. Open-Source Libraries

- **Three.js (r164 via ESM CDN import map):** 3D WebGL rendering, `InstancedMesh`, `OrbitControls`, `GLTFLoader`, `DRACOLoader`, and WebXR integration. Licensed under the MIT License.

## 4. Authoritative Curriculum and Reference Sources

- Bangladesh Space Olympiad (BSO) Season 4 Secondary Category Final Round Slides (Chapters 5, 6, 7, and 8), Secondary Category Final Round Lecture Note and Question Guideline, and BSO 4 Secondary Category Book.
- Public astronomy educational references from [NASA Science](https://science.nasa.gov/ems/), [Event Horizon Telescope](https://eventhorizontelescope.org/blog/astronomers-reveal-first-image-black-hole-heart-our-galaxy), [LIGO Scientific Collaboration](https://ligo.org/science-summaries/gw170817mma/), [IceCube Neutrino Observatory](https://icecube.wisc.edu/news/research/2017/10/no-neutrino-emission-from-binary-neutron-star-merger/), [Pierre Auger Observatory](https://www.auger.org/observatory/hybrid-detector), [ESA Gaia](https://www.esa.int/articles/about-us/directorates/science/gaia/gaia-factsheet), [IAU Commission F2](https://www.iau.org/CommissionF2/CommissionF2/Documents.aspx), and [OpenStax Astronomy 2e](https://openstax.org/details/books/astronomy-2e).
