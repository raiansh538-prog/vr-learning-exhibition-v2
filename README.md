# Interactive VR Learning Exhibition

**Subtitle:** *Explore. Create. Interact. Understand.*

A modular, offline-ready 3D WebXR educational exhibition built with **HTML5**, **CSS3**, **JavaScript ES6+**, and **A-Frame 1.7.0**. Designed for school exhibitions on desktop browsers, mobile devices/tablets, and WebXR-compatible VR headsets.

---

## Project Structure

```text
vr-learning-exhibition/
  assets/
    generate_assets.py     # Reproducible pure-Python PNG & glTF/GLB asset generator
    images/                # 6 exhibition student artwork PNGs
    models/                # Local glTF 2.0 (.glb / .gltf) 3D models
    textures/              # Museum floor & cyber-grid surface textures
  components/
    animation.js           # axial-spin, orbit-motion, float-bob, face-camera
    interaction.js         # gaze-cursor-feedback, interactive-hover, interactive-lab-object
    navigation.js          # exhibition-player (WASD/Touch/VR thumbstick), portal-gate
    presentation.js        # 9-step PresentationController, Quick Mode, Visitor View, Beacon, FAQ
  data/
    stations-meta.js       # Educational skills, code snippets, speaker scripts, FAQs
  stations/
    exhibition-hall.js     # Central 3D Exhibition Hall with 4 themed station portals
    gallery.js             # Station 1: The Virtual School Gallery
    solar-system.js        # Station 2: Solar System Walk
    tinkercad-vr.js        # Station 3: From Tinkercad to VR
    interaction-zone.js    # Station 4: Interaction Zone
  styles/
    main.css               # Core design system, landing screen, top navbar, modals
    stations.css           # Universal sidebar, learning panels, presentation HUD, mobile pad
  tests/
    e2e_verify.py          # Automated headless Chrome + local server verification suite
  vendor/
    aframe.min.js          # Local A-Frame 1.7.0 bundle (no CDN/internet required)
  index.html               # Application entry point
  app.js                   # ES6 module bootstrap, station lifecycle, Universal Learning UI
  server.py                # Zero-dependency Python local dev server with GLB/GLTF MIME types
  README.md
  TESTING.md
```

---

## Quick Start (Local Development Server)

Because ES6 modules and `gltf-model` loading require HTTP rather than `file://`, start the included Python development server:

```bash
cd vr-learning-exhibition
python server.py 8080
```

Then open **http://127.0.0.1:8080/** in Chrome, Edge, Firefox, or a WebXR headset browser.

> **Offline Exhibition Ready:** A-Frame 1.7.0, all PNG artworks, floor/grid textures, and all `.glb`/`.gltf` 3D models are stored locally inside the project. No internet connection is needed once running locally.

---

## Exhibition Stations & Features

1. **Central Virtual Exhibition Hall (`stations/exhibition-hall.js`)**
   - Central welcome kiosk and four themed 3D portals with live miniature previews.
   - Walk with `WASD`/Arrow keys, drag to look, tap on-screen mobile D-pad, or jump directly via the top menu or keys `0–4`.

2. **Station 1 — The Virtual School Gallery (`stations/gallery.js`)**
   - Walkable art gallery room with reception desk, directional signs, and 6 framed artworks.
   - Live **X / Y / Z Coordinate Demonstration** sliders moving a 3D demo sculpture in real time.
   - **Image Asset Switcher** swapping `<a-assets>` textures on the featured wall.
   - **Scene & Entity Inspector** showing live A-Frame HTML for clicked objects.

3. **Station 2 — Solar System Walk (`stations/solar-system.js`)**
   - Central glowing Sun and all 8 planets (Mercury through Neptune, including Saturn's rings), stars, and orbital rings.
   - Simulation **Pause / Resume / Faster / Slower / Reset** controls.
   - **Planet Inspector & Scale Lab** with live Scale, Orbital Distance, Axial Rotation, and Orbital Speed sliders.
   - **Real vs Simplified Exhibition Scale** comparison toggle.

4. **Station 3 — From Tinkercad to VR (`stations/tinkercad-vr.js`)**
   - **3D Model Viewer** for four local `.glb` models (`modern-house.glb`, `spaceship.glb`, `monument.glb`, `arch-pavilion.glb`) with yaw/pitch/zoom/part inspection.
   - **Built-In Shape Combination Studio** (clearly distinguished from external Tinkercad CAD) to add, remove, move, rotate, and resize Cubes, Spheres, Cylinders, Cones, and Toruses.
   - **Real `.glb` / `.gltf` File Importer** with binary/JSON validation, loading status, error handling, and transform sliders.
   - **Model Optimisation Lab** comparing `sphere-lowpoly.glb` (4.9 KB) vs `sphere-highpoly.glb` (226 KB).

5. **Station 4 — Interaction Zone (`stations/interaction-zone.js`)**
   - Click-to-change-colour cube, dynamic grow/shrink sphere controls, live event monitor (`click`, `mouseenter`, `mouseleave`, `gazeenter`, `gazeleave`), and **Gaze Simulation Mode** (1.3s circular fuse progress ring).
   - **Build Your Own Interaction** rule editor + live **JavaScript Code Explorer**.

6. **Universal Learning & Student Presentation Modes (`app.js`, `components/presentation.js`)**
   - **Explore**, **Learn** (skills progress tracker + real implementation code), and **Present** (9-step script, Quick Explanation mode, Visitor View toggle, 3D Highlight Beacon, Team Cheat Sheet, and 5+ FAQs per station).
