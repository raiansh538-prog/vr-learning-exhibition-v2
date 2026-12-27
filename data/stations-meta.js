/**
 * Educational metadata, real implementation code references, presentation scripts,
 * and visitor FAQs for all four stations in the Interactive VR Learning Exhibition.
 */

export const STATIONS_META = {
  hall: {
    id: 'hall',
    number: 'HALL',
    name: 'Virtual Exhibition Hall',
    subtitle: 'Central Hub & Portals',
    accent: '#06b6d4',
    description:
      'A central 3D exhibition rotunda connecting all four interactive learning stations via walkable portals and a station-selection menu.',
    skills: ['WebXR Scene Setup', '3D Spatial Layout', 'Portal Navigation', 'Camera Rigging'],
    learningTitle: 'How Does the Exhibition Hall Connect Everything?',
    quickExplanation:
      'The Exhibition Hall is a shared 3D hub built with A-Frame entities. Each directional portal opens one of four independent station modules while keeping the player camera rig, cursor, and UI connected.',
    skillsDetail: [
      {
        id: 'hall-scene',
        label: 'A-Frame <a-scene> & Camera Rig',
        definition: 'The root container that creates a WebGL renderer, camera, lighting, and WebXR session.',
        why: 'Separating the camera inside a rig entity lets us teleport or move the visitor smoothly without breaking VR headset tracking.',
        whereUsed: 'The #player-rig entity at the center of the hall.',
        example: 'Walking with WASD moves #player-rig while mouse-look or VR head tracking rotates the child <a-camera>.',
        visitorSummary: 'The invisible rig acts like your feet in VR, while the camera inside it acts like your head.',
        codeLang: 'HTML / A-Frame',
        code: `<a-entity id="player-rig" position="0 0 6" exhibition-player="speed: 4.5">
  <a-camera wasd-controls="enabled: false" look-controls>
    <a-entity cursor="fuse: true; fuseTimeout: 1300" gaze-cursor-feedback></a-entity>
  </a-camera>
</a-entity>`
      },
      {
        id: 'hall-portals',
        label: 'Modular Station Portals',
        definition: 'Interactive 3D archways wired to lazy-load and activate each station module on demand.',
        why: 'Lazy-building each station keeps frame rates fast and avoids cluttering one giant scene.',
        whereUsed: 'The four glowing archways at North, East, South, and West.',
        example: 'Clicking or walking near Portal 2 builds and activates the Solar System Walk.',
        visitorSummary: 'Each archway is a doorway into a separate student-built 3D lab.',
        codeLang: 'JavaScript',
        code: `el.addEventListener('click', () => {
  this.app.enterStation(this.data.stationId);
});`
      }
    ],
    presentationSteps: [
      {
        phase: '1. Introduction',
        title: 'Welcome to the Exhibition Hall',
        highlightTarget: '#hall-kiosk',
        script:
          'Welcome to our Interactive VR Learning Exhibition! Everything you see runs directly inside a web browser using HTML5, JavaScript, and A-Frame WebXR.',
        quick: 'This 3D rotunda is the main hub connecting four live WebXR learning stations.'
      },
      {
        phase: '2. What Visitors Are Seeing',
        title: 'Four Distinct Station Portals',
        highlightTarget: '#portal-gallery',
        script:
          'Around the rotunda you can see four glowing portalsâ€”each showing a live 3D miniature preview of the station inside: the School Gallery, Solar System Walk, Tinkercad to VR, and the Interaction Zone.',
        quick: 'Each archway previews and launches one of our four interactive stations.'
      },
      {
        phase: '3. How It Works',
        title: 'Walk, Gaze, or Jump Directly',
        highlightTarget: '#portal-solar',
        script:
          'You can walk using WASD keys, drag with the mouse or touch controls on a tablet, or click/gaze at any portal. In VR headsets, WebXR maps your real head and controller movement.',
        quick: 'Supports desktop keyboard/mouse, mobile touch, and WebXR VR headsets.'
      },
      {
        phase: '4. Live Demonstration',
        title: 'Enter Any Station',
        highlightTarget: '#portal-interaction',
        script:
          'Let us step through one of the portalsâ€”or select a station from the top menu barâ€”to explore the interactive 3D demonstrations and see the live code behind them.',
        quick: 'Click any portal or top navigation pill to enter a station.'
      }
    ],
    faqs: [
      {
        q: 'Do I need a VR headset to use this exhibition?',
        a: 'No! Every station works on standard laptops, desktops, and mobile phones/tablets, and upgrades automatically to immersive WebXR when a VR headset is connected.'
      },
      {
        q: 'How are the four stations organized in code?',
        a: 'Each station lives in its own ES6 module inside /stations/ and shares reusable A-Frame components from /components/.'
      },
      {
        q: 'Why does each station have Explore, Learn, and Present modes?',
        a: 'Visitors can freely experiment in Explore mode, inspect real code and definitions in Learn mode, and student presenters can guide visitors step-by-step in Present mode.'
      },
      {
        q: 'Does this exhibition work offline during a school fair?',
        a: 'Yes. A-Frame, all 3D GLB models, textures, and artwork PNG files are stored locally inside the project folder.'
      },
      {
        q: 'How do I return to the central hall from a station?',
        a: 'Use the "Hall" button in the top bar or click the glowing "Return to Exhibition Hall" portal placed inside every station.'
      }
    ]
  },

  gallery: {
    id: 'gallery',
    number: '01',
    name: 'The Virtual School Gallery',
    subtitle: 'HTML, A-Frame Entities & 3D Positioning',
    accent: '#3b82f6',
    previewImage: './assets/images/art-cosmic-horizon.png',
    description:
      'Walk through an illuminated digital school art exhibition and experiment live with X, Y, Z coordinates, image assets, and A-Frame entity code.',
    skills: [
      'HTML Structure',
      'A-Frame Primitives',
      'Scene & Entity Hierarchy',
      '3D Positioning (X, Y, Z)',
      'Image Assets',
      'Text Components',
      'Visual Organisation'
    ],
    learningTitle: 'How Does This Gallery Work?',
    quickExplanation:
      'A-Frame lets us build 3D rooms using HTML-like tags such as <a-box>, <a-plane>, <a-image>, and <a-text>. Every object sits at an (x, y, z) coordinate inside a parent-child entity hierarchy.',
    skillsDetail: [
      {
        id: 'gal-html',
        label: '1. HTML Structure',
        definition: 'Semantic HTML5 tags organize the web page, HUD panels, and the <a-scene> 3D canvas.',
        why: 'Separating UI controls from the 3D scene keeps the interface responsive on desktop, mobile, and VR.',
        whereUsed: 'index.html wraps #scene-mount alongside the HUD sidebar.',
        example: '<a-scene> acts like a 3D container tag right inside standard HTML.',
        visitorSummary: 'The 3D art room lives inside a normal web page built with HTML5.',
        codeLang: 'HTML',
        code: `<a-scene embedded renderer="antialias: true">
  <a-assets id="exhibition-assets"></a-assets>
  <a-entity id="station-gallery"></a-entity>
</a-scene>`
      },
      {
        id: 'gal-primitives',
        label: '2. A-Frame Primitives',
        definition: 'Ready-made 3D building-block tags like <a-box>, <a-plane>, <a-cylinder>, and <a-image>.',
        why: 'Primitives let students build walls, floors, frames, and pedestals in minutes without raw WebGL math.',
        whereUsed: 'Gallery walls, marble reception desk, picture frames, and spotlights.',
        example: 'Each artwork frame is an <a-box> backing with an <a-image> mounted 0.04m in front.',
        visitorSummary: 'Rooms and frames are built from simple 3D shapes called primitives.',
        codeLang: 'HTML / A-Frame',
        code: `<a-box width="2.4" height="1.8" depth="0.06" color="#1e293b"></a-box>
<a-image src="#art-cosmic" width="2.1" height="1.5" position="0 0 0.04"></a-image>`
      },
      {
        id: 'gal-hierarchy',
        label: '3. Scene & Entity Hierarchy',
        definition: 'Nesting child <a-entity> tags inside a parent entity so they move and rotate together.',
        why: 'Grouping a frame, canvas image, spotlight, and plaque into one parent entity makes positioning effortless.',
        whereUsed: 'Every framed artwork and the interactive Demo Pedestal.',
        example: 'Moving the parent artwork entity automatically moves its frame, image, and label together.',
        visitorSummary: 'Putting items inside a group means moving the group moves everything inside it.',
        codeLang: 'HTML / A-Frame',
        code: `<a-entity id="artwork-1" position="-4.5 2.2 -6.8">
  <a-box class="frame" width="2.4" height="1.8" depth="0.06"></a-box>
  <a-image src="#art-cosmic" position="0 0 0.04"></a-image>
  <a-text value="Cosmic Horizon" position="0 -1.15 0.04" align="center"></a-text>
</a-entity>`
      },
      {
        id: 'gal-xyz',
        label: '4. 3D Positioning (X, Y, Z)',
        definition: 'A 3D coordinate system in meters: X = left/right, Y = up/down, Z = forward/backward.',
        why: 'Every object in VR needs exact 3D coordinates relative to its parent.',
        whereUsed: 'The Live 3D Position Lab pedestal in the center of the gallery.',
        example: 'Use the X, Y, Z sliders in the sidebar to slide the demo sculpture in real time.',
        visitorSummary: 'X moves sideways, Y lifts up/down, and Z moves closer or farther away.',
        codeLang: 'JavaScript',
        code: `// Updating the Demo Cube's 3D position from sidebar sliders
demoEntity.setAttribute('position', { x: posX, y: posY, z: posZ });`
      },
      {
        id: 'gal-assets',
        label: '5. Image Assets',
        definition: 'Preloading images inside <a-assets> and referencing them by #id on <a-image> elements.',
        why: 'Preloading ensures textures are ready in GPU memory before the visitor walks up to the wall.',
        whereUsed: 'All 6 student paintings and the Image Asset Switcher wall.',
        example: 'Switching the asset selector changes src="#art-aurora" to src="#art-blueprint" instantly.',
        visitorSummary: 'Images are preloaded into a digital library and swapped onto virtual canvases.',
        codeLang: 'HTML / JavaScript',
        code: `<img id="art-aurora" src="./assets/images/art-aurora.png" />
<!-- Applied to a 3D frame: -->
featureImage.setAttribute('src', '#art-aurora');`
      },
      {
        id: 'gal-text',
        label: '6. Text Components',
        definition: 'Rendering crisp 3D labels in space using <a-text> or the text component.',
        why: 'Wall plaques, artist names, and directional signs let visitors read inside VR without HTML overlays.',
        whereUsed: 'Gallery welcome banner, directional signs, and artwork plaques.',
        example: 'Clicking any framed painting reads its entity attributes and displays its plaque details.',
        visitorSummary: 'Signs and artist labels are 3D text entities attached right to the gallery walls.',
        codeLang: 'HTML / A-Frame',
        code: `<a-text value="THE VIRTUAL SCHOOL GALLERY"
        position="0 4.3 -7.6"
        align="center" width="9" color="#38bdf8"></a-text>`
      },
      {
        id: 'gal-styling',
        label: '7. Styling & Visual Organisation',
        definition: 'Combining lighting, floor textures, spacing, and colour contrast to create a realistic exhibition room.',
        why: 'Good spatial design and lighting turn floating boxes into an inviting museum space.',
        whereUsed: 'Checkered terrazzo floor, accent wall trims, reception desk, and ceiling spotlights.',
        example: 'Ambient light fills the room softly while directional spotlights highlight each painting.',
        visitorSummary: 'Thoughtful lighting, spacing, and framing make the virtual room feel like a real museum.',
        codeLang: 'JavaScript',
        code: `wall.setAttribute('material', 'color: #162033; roughness: 0.85; metalness: 0.1');
floor.setAttribute('material', 'src: #tex-museum-floor; repeat: 10 10; roughness: 0.6');`
      }
    ],
    presentationSteps: [
      {
        phase: '1. Introduction',
        title: 'Welcome to the Virtual School Gallery',
        highlightTarget: '#gal-welcome-sign',
        script:
          'Welcome to Station 1: The Virtual School Gallery! Here we demonstrate how standard web technologiesâ€”HTML and A-Frameâ€”can turn student artwork into a walkable 3D exhibition.',
        quick: 'Station 1 turns student art into a walkable 3D museum using HTML and A-Frame.'
      },
      {
        phase: '2. What Visitors Are Seeing',
        title: 'A Real Digital Exhibition Room',
        highlightTarget: '#gal-reception',
        script:
          'You are standing inside a full 3D gallery room with a reception desk, directional signs, museum flooring, warm exhibition lighting, and six framed artworks with artist plaques.',
        quick: 'A complete gallery room with reception desk, lighting, plaques, and 6 artworks.'
      },
      {
        phase: '3. How the Demonstration Works',
        title: 'Live X, Y, Z & Asset Controls',
        highlightTarget: '#gal-xyz-demo',
        script:
          'Watch this central pedestal. As I adjust the X, Y, and Z sliders in our control panel, the 3D object moves horizontally, vertically, and in depth in real timeâ€”showing exactly how 3D coordinates place objects.',
        quick: 'Sliders move the demo object along X (sideways), Y (height), and Z (depth).'
      },
      {
        phase: '4. Technologies Used',
        title: 'HTML5, A-Frame Primitives & Assets',
        highlightTarget: '#gal-feature-wall',
        script:
          'We built this room using A-Frame primitives like <a-box>, <a-plane>, <a-image>, and <a-text>. All artwork PNGs are preloaded in <a-assets> for instant texture swapping.',
        quick: 'Built with HTML5, A-Frame primitives, <a-assets> textures, and <a-text> labels.'
      },
      {
        phase: '5. Skills Demonstrated',
        title: '7 Core Web-VR Skills',
        highlightTarget: '#gal-art-0',
        script:
          'This station demonstrates seven key skills: HTML structure, primitives, scene-entity hierarchy, 3D X-Y-Z positioning, image assets, 3D text components, and spatial styling.',
        quick: 'Covers HTML, primitives, hierarchy, X/Y/Z math, image assets, 3D text, and styling.'
      },
      {
        phase: '6. Live Demonstration',
        title: 'Swap Artworks & Inspect Entities',
        highlightTarget: '#gal-feature-wall',
        script:
          'Let us switch the featured canvas image using the Asset Switcher and click any painting on the wall. Notice how the Entity Inspector immediately shows the exact A-Frame HTML code for the selected artwork!',
        quick: 'Click any painting to inspect its artist info and live A-Frame HTML snippet.'
      },
      {
        phase: '7. Technical Explanation',
        title: 'Parent-Child Entity Grouping',
        highlightTarget: '#gal-art-1',
        script:
          'Notice how the frame, painting, and plaque move together: they are child entities inside one parent <a-entity>. That hierarchy saves us from calculating separate coordinates for every piece.',
        quick: 'Grouping frame + image + label inside one parent entity keeps coordinates simple.'
      },
      {
        phase: '8. Common Visitor Questions',
        title: 'Answering Visitor Questions',
        highlightTarget: '#gal-xyz-demo',
        script:
          'Visitors often ask if these units are real metersâ€”yes, in A-Frame 1 unit equals 1 meter! They also ask how images stay sharp, which is handled by <a-assets> preloading and WebGL textures.',
        quick: '1 A-Frame unit = 1 meter; <a-assets> preloads textures for smooth rendering.'
      },
      {
        phase: '9. Conclusion',
        title: 'Explore the Gallery Yourself',
        highlightTarget: '#gal-welcome-sign',
        script:
          'Feel free to walk around the gallery, test the X/Y/Z sliders, and click any artwork to inspect its code. Next door, Station 2 applies these coordinates to orbiting planets!',
        quick: 'Try the sliders and artwork inspector yourself before visiting Station 2!'
      }
    ],
    faqs: [
      {
        q: 'What is A-Frame?',
        a: 'A-Frame is an open-source web framework built on Three.js that lets us create 3D and WebXR virtual reality scenes using familiar HTML-style tags.'
      },
      {
        q: 'What is an entity in A-Frame?',
        a: 'An <a-entity> is a general-purpose 3D object container. By attaching components like geometry, material, position, or text, an entity becomes anything from a picture frame to a spotlight.'
      },
      {
        q: 'What do the X, Y, and Z numbers mean?',
        a: 'X controls left/right position, Y controls height up/down (with Y=0 as the floor), and Z controls depth forward/backward (negative Z is in front of the starting camera).'
      },
      {
        q: 'How are student paintings displayed on the walls?',
        a: 'Each PNG artwork is registered inside <a-assets> with a unique ID and mapped onto an <a-image> entity mounted inside a 3D <a-box> frame.'
      },
      {
        q: 'Could real student paintings be added easily?',
        a: 'Yes! Dropping a new PNG or JPG into /assets/images/ and adding one entry to the gallery artwork array automatically hangs a new framed painting with its plaque.'
      }
    ]
  },

  solar: {
    id: 'solar',
    number: '02',
    name: 'Solar System Walk',
    subtitle: '3D Spheres, Orbits, Scale & Animation',
    accent: '#f59e0b',
    previewImage: './assets/images/art-harmonic-orbits.png',
    description:
      'Walk among the Sun and all eight planets while controlling orbital speed, planetary spin, custom scale sliders, and real-vs-exhibition scale comparisons.',
    skills: [
      'A-Frame Sphere Primitives',
      '3D Axial Rotation',
      'Orbital Animation',
      'Animation Attributes',
      '3D Scale',
      'Position & Distance',
      'Colour & Emissive Materials',
      'JavaScript Animation Control'
    ],
    learningTitle: 'How Do We Animate a Solar System?',
    quickExplanation:
      'Each planet is an <a-sphere> inside an orbital pivot <a-entity>. Rotating the pivot revolves the planet around the Sun, while rotating the sphere itself spins the planet on its axis.',
    skillsDetail: [
      {
        id: 'sol-sphere',
        label: '1. A-Frame Sphere Primitives',
        definition: 'Using <a-sphere> with radius and segments to represent celestial bodies.',
        why: 'Spheres let us model the Sun and all eight planets cleanly with customizable radius and smoothness.',
        whereUsed: 'Central glowing Sun and Mercury through Neptune.',
        example: 'Saturn combines an <a-sphere> body with a tilted <a-ring> primitive for its iconic rings.',
        visitorSummary: 'Each planet is a 3D sphere primitive sized and coloured to match the real planet.',
        codeLang: 'HTML / A-Frame',
        code: `<a-sphere id="planet-saturn" radius="0.95" color="#eab308"></a-sphere>
<a-ring radius-inner="1.25" radius-outer="2.1" rotation="-70 15 0"
        material="side: double; color: #fde68a; opacity: 0.78"></a-ring>`
      },
      {
        id: 'sol-rotation',
        label: '2. 3D Axial Rotation',
        definition: 'Spinning each planet mesh around its own Y-axis every animation frame.',
        why: 'Planets do not just orbitâ€”they rotate on their axes, creating day and night cycles.',
        whereUsed: 'Every planet runs our custom axial-spin A-Frame component.',
        example: 'Increasing the Rotation Speed multiplier in the sidebar visibly speeds up each planet spin.',
        visitorSummary: 'Each planet spins around its own center just like Earth rotating every 24 hours.',
        codeLang: 'JavaScript (A-Frame Component)',
        code: `tick(time, delta) {
  if (!this.data.active) return;
  const deg = (delta / 1000) * this.data.speed * window.SOLAR_STATE.speedMultiplier;
  this.el.object3D.rotation.y += THREE.MathUtils.degToRad(deg);
}`
      },
      {
        id: 'sol-orbit',
        label: '3. Orbital Animation',
        definition: 'Placing a planet at distance R on an orbital pivot at (0,0,0) and rotating the pivot.',
        why: 'Rotating a center pivot automatically moves the child planet in a perfect circle around the Sun.',
        whereUsed: 'Each planet has an orbit-pivot entity centered on the Sun.',
        example: 'Mercuryâ€™s pivot spins fast near the Sun, while Neptuneâ€™s outer pivot revolves slowly.',
        visitorSummary: 'An invisible arm from the Sun holds each planet and swings it around in a circle.',
        codeLang: 'HTML / JavaScript',
        code: `<a-entity id="orbit-earth" orbit-motion="speed: 14; active: true">
  <a-sphere id="planet-earth" position="10 0 0" radius="0.48" color="#3b82f6"></a-sphere>
</a-entity>`
      },
      {
        id: 'sol-anim-attr',
        label: '4. Animation Attributes',
        definition: 'Declarative properties like speed, direction, easing, and active state controlling motion.',
        why: 'Exposing attributes on components makes animations configurable without rewriting code.',
        whereUsed: 'Pause, Resume, Speed +/-, and Reset buttons plus the Starfield glow.',
        example: 'Changing the orbit-motion speed attribute immediately updates orbital velocity.',
        visitorSummary: 'Settings attached to each entity tell the computer how fast and smoothly to move.',
        codeLang: 'JavaScript',
        code: `el.setAttribute('orbit-motion', { speed: baseSpeed, active: !isPaused });`
      },
      {
        id: 'sol-scale',
        label: '5. Scale & Real vs Exhibition Mode',
        definition: 'Multiplying an entityâ€™s X, Y, Z dimensions to enlarge or shrink 3D objects.',
        why: 'In reality, the Sun is 109Ã— wider than Earth and Neptune is 30 AU awayâ€”too vast to see together!',
        whereUsed: 'Scale sliders and the "Real vs Simplified Scale" toggle.',
        example: 'Switching between Exhibition Scale and Compressed Astronomical Ratio shows why exhibitions compress distances.',
        visitorSummary: 'We compress huge space distances so visitors can see all 8 planets in one walk.',
        codeLang: 'JavaScript',
        code: `planetEl.setAttribute('scale', { x: scaleVal, y: scaleVal, z: scaleVal });`
      },
      {
        id: 'sol-distance',
        label: '6. Position & Orbital Distance',
        definition: 'Adjusting the X offset of a planet inside its orbital pivot and resizing its ring path.',
        why: 'Distance controls orbital radius and helps visitors compare inner rocky planets with outer gas giants.',
        whereUsed: 'Orbital Distance slider and glowing circular <a-ring> orbit tracks.',
        example: 'Moving the Orbital Distance slider pushes the selected planet outward and updates its orbit ring.',
        visitorSummary: 'Changing a planetâ€™s X distance from the Sun expands or shrinks its entire orbit.',
        codeLang: 'JavaScript',
        code: `planetGroup.setAttribute('position', { x: newRadius, y: 0, z: 0 });
orbitTrack.setAttribute('radius-inner', newRadius - 0.04);
orbitTrack.setAttribute('radius-outer', newRadius + 0.04);`
      },
      {
        id: 'sol-colour',
        label: '7. Colour & Emissive Properties',
        definition: 'Using base colour, roughness, and emissive glow to distinguish rocky, dusty, and icy worlds.',
        why: 'Visual contrast helps visitors immediately tell Mars, Earth, Jupiter, and Neptune apart.',
        whereUsed: 'Sun emissive corona (#f59e0b) and distinct planetary palettes.',
        example: 'The Sun uses emissive lighting plus a point light to illuminate nearby planets.',
        visitorSummary: 'Colour and glow materials make the Sun shine and each planet recognizable.',
        codeLang: 'HTML / A-Frame',
        code: `<a-sphere id="solar-sun" radius="2.3"
          material="color: #fbbf24; emissive: #f59e0b; emissiveIntensity: 0.9"></a-sphere>`
      },
      {
        id: 'sol-js',
        label: '8. JavaScript & Live Editable Planet Code',
        definition: 'Using JS event listeners and a safe declarative A-Frame parser to update planet attributes live.',
        why: 'Editing real markup lets students test radius, colour, orbital distance, and animations without reloading.',
        whereUsed: 'Pause/Resume, speed controls, sliders, and the Editable Live Planet Code panel.',
        example: 'Change color="#ef4444" or radius="0.8" in Earthâ€™s code and click Apply Code to watch Earth update live.',
        visitorSummary: 'JavaScript connects sliders and live A-Frame markup directly to the 3D planets.',
        codeLang: 'HTML / A-Frame',
        code: `<a-entity id="orbit-earth" orbit-motion="speed: 16.0; active: true">
  <a-sphere id="planet-earth" position="7.8 0 0" radius="0.42"
    scale="1 1 1" rotation="0 0 0" color="#3b82f6"
    axial-spin="speed: 38; active: true"></a-sphere>
</a-entity>`
      }
    ],
    presentationSteps: [
      {
        phase: '1. Introduction',
        title: 'Welcome to the Solar System Walk',
        highlightTarget: '#solar-sun',
        script:
          'Welcome to Station 2: Solar System Walk! Here we use A-Frame 3D spheres, materials, and JavaScript animation loops to bring the Sun and all eight planets to life.',
        quick: 'Station 2 models the Sun and all 8 planets using A-Frame spheres and orbit animations.'
      },
      {
        phase: '2. What Visitors Are Seeing',
        title: 'The Sun & Eight Orbiting Worlds',
        highlightTarget: '#planet-wrap-saturn',
        script:
          'In front of you is our glowing central Sun surrounded by Mercury, Venus, Earth, Mars, Jupiter, ringed Saturn, Uranus, and Neptuneâ€”all spinning on their axes and revolving along glowing orbital paths.',
        quick: 'All 8 planets with distinct colours, Saturnâ€™s rings, stars, and orbit paths.'
      },
      {
        phase: '3. How the Demonstration Works',
        title: 'Pivot-Based Orbital Math',
        highlightTarget: '#planet-wrap-earth',
        script:
          'Instead of calculating sines and cosines for every planet manually, each planet sits inside an invisible pivot entity at the Sunâ€™s center. Rotating the pivot sweeps the planet smoothly around its orbit.',
        quick: 'An invisible pivot entity at the Sun rotates each planet around a circular path.'
      },
      {
        phase: '4. Technologies Used',
        title: 'A-Frame Spheres & Tick Loop',
        highlightTarget: '#solar-sun',
        script:
          'We combine <a-sphere> and <a-ring> primitives with custom JavaScript A-Frame tick() components so we can pause, speed up, slow down, or reset the entire solar system on demand.',
        quick: 'Combines <a-sphere>, <a-ring>, and JavaScript tick() animation components.'
      },
      {
        phase: '5. Skills Demonstrated',
        title: '8 Core 3D Animation Skills',
        highlightTarget: '#planet-wrap-jupiter',
        script:
          'This station teaches sphere primitives, axial rotation, orbital revolution, animation attributes, scale, 3D distance, colour/emissive materials, and JavaScript state control.',
        quick: 'Demonstrates spheres, spin, orbits, animation attributes, scale, distance, colour, and JS.'
      },
      {
        phase: '6. Live Demonstration',
        title: 'Speed Controls, Scale Lab & Live Code',
        highlightTarget: '#planet-wrap-mars',
        script:
          'Watch what happens when I click Pause, increase speed, drag Earthâ€™s Scale slider, or edit Earthâ€™s colour and radius directly in the Editable Live Code box and press Apply Codeâ€”the 3D planet updates instantaneously without reloading!',
        quick: 'Test Pause/Resume, Scale sliders, and edit planet A-Frame markup live.'
      },
      {
        phase: '7. Technical Explanation',
        title: 'Real vs Exhibition Scale',
        highlightTarget: '#planet-wrap-neptune',
        script:
          'Why is Earth visible right next to the Sun? At true astronomical scale, if the Sun were 2 meters wide, Earth would be 215 meters away and only 1.8 cm across! Toggle the Scale Mode to compare.',
        quick: 'True space scale is too vast for one room, so we compare Exhibition vs Real Ratio.'
      },
      {
        phase: '8. Common Visitor Questions',
        title: 'Answering Visitor Questions',
        highlightTarget: '#planet-wrap-saturn',
        script:
          'Visitors often click planets to read their diameter and distance from the Sun, and ask how Saturnâ€™s rings stay tiltedâ€”we simply apply rotation="-70 15 0" to the <a-ring> child entity.',
        quick: 'Click any planet for astronomical facts; rings use a tilted <a-ring> child.'
      },
      {
        phase: '9. Conclusion',
        title: 'Explore Space & Head to Station 3',
        highlightTarget: '#solar-sun',
        script:
          'Try clicking different planets to inspect their facts and experiment with custom sizes. When ready, check out Station 3 to see how custom 3D models enter VR!',
        quick: 'Inspect any planet and try the scale comparison before moving to Station 3.'
      }
    ],
    faqs: [
      {
        q: 'How do planets orbit around the Sun in A-Frame?',
        a: 'Each planet is placed at a distance X inside a parent pivot entity located at (0,0,0). Rotating the pivot entity on its Y-axis revolves the planet in a circle around the Sun.'
      },
      {
        q: 'Why are the planet sizes and distances not to real-world scale?',
        a: 'At true scale, Jupiter is 11x wider than Earth, the Sun is 109x wider, and Neptune is 30 times farther than Earthâ€”making planets microscopic specks in a walkable room. Our toggle lets you compare both.'
      },
      {
        q: 'How are Saturnâ€™s rings created?',
        a: 'Saturnâ€™s rings use an A-Frame <a-ring> primitive with radius-inner, radius-outer, double-sided material, and a tilted rotation attached as a child of Saturn.'
      },
      {
        q: 'How do Pause and Speed +/- buttons control all 8 planets at once?',
        a: 'Our custom orbit-motion and axial-spin components read a shared simulation multiplier and paused flag on every frame inside A-Frameâ€™s tick() loop.'
      },
      {
        q: 'Can I modify just one planet without changing the others?',
        a: 'Yes! Select any planet in the 3D scene or dropdown, then adjust its Scale, Orbital Distance, Rotation Speed, or Orbital Speed independently.'
      }
    ]
  },

  tinkercad: {
    id: 'tinkercad',
    number: '03',
    name: 'From Tinkercad to VR',
    subtitle: '3D Modelling, GLB/GLTF Import & Optimisation',
    accent: '#10b981',
    previewImage: './assets/images/art-blueprint.png',
    description:
      'Inspect exported GLB models, build composite structures from basic shapes, upload real GLB/GLTF files into VR, and compare low-poly vs high-poly optimisation.',
    skills: [
      '3D Modelling Concepts',
      'Combining Primitive Shapes',
      '3D Transformations',
      'Exporting Models',
      'GLTF & GLB Formats',
      'Loading External 3D Assets',
      'Model Positioning & Scaling',
      'Polygon & Size Optimisation'
    ],
    learningTitle: 'How Does a Tinkercad Model Enter VR?',
    quickExplanation:
      'External CAD tools like Tinkercad combine basic shapes into custom objects and export them as .glb or .gltf files. A-Frame loads those files with gltf-model and positions, scales, and rotates them in 3D.',
    skillsDetail: [
      {
        id: 'tink-modelling',
        label: '1. 3D Modelling Workflow',
        definition: 'Designing 3D objects externally (e.g., Tinkercad/Blender), exporting, and loading them into WebXR.',
        why: 'Note: This app does not connect directly to Tinkercad serversâ€”it demonstrates the standard export-then-import workflow.',
        whereUsed: 'The 4 local GLB models in the Model Viewer (House, Spaceship, Monument, Pavilion).',
        example: 'Switch between the four prebuilt GLB models and rotate or zoom around them.',
        visitorSummary: 'You design in a 3D editor like Tinkercad, export a GLB file, and load it into VR.',
        codeLang: 'Workflow',
        code: `Design in Tinkercad (external CAD)
  â†’ Export as .GLB / .GLTF
  â†’ Load with A-Frame gltf-model
  â†’ Adjust position, rotation & scale
  â†’ Explore in VR`
      },
      {
        id: 'tink-combine',
        label: '2. Combining Primitive Shapes',
        definition: 'Constructive Solid Geometry: assembling cubes, spheres, cylinders, cones, and toruses into complex objects.',
        why: 'Almost every Tinkercad model starts as combined basic shapes.',
        whereUsed: 'The Built-In Shape Combination Studio workbench.',
        example: 'Load the House preset (cube walls + cone/pyramid roof + box door) or Spaceship preset, or add your own shapes.',
        visitorSummary: 'Complex models are built by stacking, rotating, and resizing simple blocks, cones, and spheres.',
        codeLang: 'JavaScript',
        code: `const shapeEl = document.createElement('a-entity');
shapeEl.setAttribute('geometry', { primitive: type }); // box, sphere, cylinder, cone, torus
shapeEl.setAttribute('position', { x, y, z });`
      },
      {
        id: 'tink-transform',
        label: '3. 3D Transformations',
        definition: 'Position (move), Rotation (turn in degrees), and Scale (resize X/Y/Z).',
        why: 'Transformations align every part accurately and place imported models on the ground.',
        whereUsed: 'Both the Shape Combination Studio and the Imported Model Transform sliders.',
        example: 'Select any shape in the workbench and adjust X/Y/Z position, rotation, and scale.',
        visitorSummary: 'Transformations let you move, spin, and resize any 3D part in space.',
        codeLang: 'HTML / A-Frame',
        code: `<a-entity gltf-model="./assets/models/spaceship.glb"
          position="0 0.8 0"
          rotation="0 45 0"
          scale="1.2 1.2 1.2"></a-entity>`
      },
      {
        id: 'tink-formats',
        label: '4. Exporting, GLTF & GLB Formats',
        definition: 'GLTF is the JSON-based "JPEG of 3D"; GLB packs geometry, materials, and textures into one compact binary file.',
        why: 'GLB loads faster over a network and avoids missing texture paths in school projects.',
        whereUsed: 'All models in /assets/models/ (.glb and embedded .gltf).',
        example: 'A single spaceship.glb file contains all meshes, materials, and colors inside 31 KB.',
        visitorSummary: 'GLB packs an entire 3D object and its colours into one tidy, fast-loading file.',
        codeLang: 'GLTF Structure',
        code: `// .GLB Binary File Layout:
// [12-byte Header: "glTF" v2]
// [Chunk 0: JSON scene graph & materials]
// [Chunk 1: BIN raw vertex positions, normals & indices]`
      },
      {
        id: 'tink-import',
        label: '5. Real GLB/GLTF File Importing',
        definition: 'Reading a local .glb or .gltf file with URL.createObjectURL(file) and mounting it into A-Frame.',
        why: 'Students can test their own exported Tinkercad/Blender models instantly in the exhibition.',
        whereUsed: 'The "Upload Your GLB / GLTF Model" panel.',
        example: 'Upload /assets/models/sample-robot.gltf or any .glb file to view, scale, and rotate it live.',
        visitorSummary: 'You can pick any .glb or .gltf file from your computer and see it appear in VR right away.',
        codeLang: 'JavaScript',
        code: `const blobUrl = URL.createObjectURL(file);
viewerEl.setAttribute('gltf-model', blobUrl);
viewerEl.addEventListener('model-loaded', () => {
  statusEl.textContent = 'Model loaded successfully!';
});`
      },
      {
        id: 'tink-optimise',
        label: '6. Model Optimisation',
        definition: 'Balancing polygon (triangle) count, texture size, and file size for smooth 60â€“90 FPS VR rendering.',
        why: 'Excessive polygons slow down mobile devices and cause motion discomfort in VR headsets.',
        whereUsed: 'The Low-Poly (4.9 KB) vs High-Poly (226 KB) side-by-side comparison pad.',
        example: 'Compare sphere-lowpoly.glb (~192 tris) with sphere-highpoly.glb (~12,288 tris) and inspect live stats.',
        visitorSummary: 'Fewer triangles mean smaller files, faster loading, and smoother VR motion.',
        codeLang: 'Metrics Comparison',
        code: `sphere-lowpoly.glb  -> ~192 triangles  |  4.9 KB | Instant load
sphere-highpoly.glb -> ~12,288 triangles | 226.0 KB | 45x heavier`
      }
    ],
    presentationSteps: [
      {
        phase: '1. Introduction',
        title: 'From Tinkercad to Virtual Reality',
        highlightTarget: '#tink-viewer-stage',
        script:
          'Welcome to Station 3: From Tinkercad to VR! Here we show the complete journey from designing a 3D object out of simple shapes to exporting it and exploring it in WebXR.',
        quick: 'Station 3 covers 3D modeling, GLB/GLTF exporting, live file upload, and optimization.'
      },
      {
        phase: '2. What Visitors Are Seeing',
        title: 'Three Dedicated 3D Zones',
        highlightTarget: '#tink-viewer-stage',
        script:
          'Notice our three workspaces: the GLB Model Viewer pedestal on the left, the Shape Combination Studio in the center, and the Polygon Optimisation Comparison pad on the right.',
        quick: 'Features a GLB viewer, an interactive shape builder, and a polygon optimization display.'
      },
      {
        phase: '3. How the Demonstration Works',
        title: 'External Export vs In-App Modeling',
        highlightTarget: '#tink-workbench',
        script:
          'To be completely transparent: our app does not connect live to Tinkercadâ€™s servers. Instead, students design in Tinkercad, export a .GLB or .GLTF file, and upload it right hereâ€”or practice combining shapes in our built-in studio.',
        quick: 'Shows both external GLB/GLTF import and our built-in shape-combination editor.'
      },
      {
        phase: '4. Technologies Used',
        title: 'glTF 2.0 & A-Frame Model Loader',
        highlightTarget: '#tink-viewer-stage',
        script:
          'We use A-Frameâ€™s gltf-model component powered by Three.js GLTFLoader, along with browser File APIs (URL.createObjectURL) to load local .glb and .gltf files with validation and error handling.',
        quick: 'Uses A-Frame gltf-model, Three.js GLTFLoader, and browser File APIs.'
      },
      {
        phase: '5. Skills Demonstrated',
        title: '8 Core 3D Pipeline Skills',
        highlightTarget: '#tink-opt-stage',
        script:
          'This station covers 3D modelling, combining primitives, 3D transformations, exporting, GLTF vs GLB formats, external asset loading, scaling/positioning, and performance optimisation.',
        quick: 'Covers modelling, primitive combining, transforms, GLTF/GLB, uploading, and optimisation.'
      },
      {
        phase: '6. Live Demonstration',
        title: 'Inspect Models, Build Shapes & Upload',
        highlightTarget: '#tink-workbench',
        script:
          'Let us switch between the Modern House, Spaceship, Monument, and Pavilion, load a preset in the Shape Studio, or upload a real .gltf/.glb file and resize it live.',
        quick: 'Switch example GLBs, add primitives in the studio, or upload a real .glb/.gltf file.'
      },
      {
        phase: '7. Technical Explanation',
        title: 'Why Optimisation Matters in VR',
        highlightTarget: '#tink-opt-stage',
        script:
          'Look at these two spheres on the optimisation pad. Both look round from a meter away, yet the purple one has over 12,000 triangles and is 45Ã— larger in file size than the cyan one!',
        quick: 'Comparing our 4.9 KB low-poly sphere vs 226 KB high-poly sphere shows why triangle count matters.'
      },
      {
        phase: '8. Common Visitor Questions',
        title: 'Answering Visitor Questions',
        highlightTarget: '#tink-viewer-stage',
        script:
          'Visitors always ask why GLB is preferred over OBJ or STL. STL has no colour or materials, and OBJ splits textures into multiple filesâ€”whereas GLB puts geometry, colours, and textures into one file.',
        quick: 'GLB bundles geometry, materials, and colours into a single fast binary file.'
      },
      {
        phase: '9. Conclusion',
        title: 'Try Building & Uploading Your Own Model',
        highlightTarget: '#tink-workbench',
        script:
          'Feel free to add cones, cubes, and cylinders in the Shape Studio or test uploading our sample-robot.gltf file. Next up is Station 4 where JavaScript makes 3D objects interactive!',
        quick: 'Experiment with the shape studio and importer, then explore Station 4.'
      }
    ],
    faqs: [
      {
        q: 'Why do we use GLB and GLTF files for WebXR?',
        a: 'glTF/GLB is the web standard for 3D models. It loads directly into GPU buffers, preserves PBR materials and colours, and GLB packs everything into a single binary file.'
      },
      {
        q: 'Is this app connected directly to my Tinkercad account?',
        a: 'No. You export your finished design from Tinkercad as a .glb or .gltf file onto your device, and then upload that file into Station 3â€™s Model Importer. The built-in Shape Studio lets you practice combining primitives directly inside the app.'
      },
      {
        q: 'What happens if someone uploads an invalid or non-3D file?',
        a: 'Our importer validates the file extension (.glb or .gltf), checks basic file structure, displays a loading indicator, and catches loader errors cleanly with a helpful message.'
      },
      {
        q: 'What is polygon count and why does it matter?',
        a: 'Every 3D surface is made of triangles (polygons). More triangles make curves smoother, but too many force the graphics chip to work harder, lowering frame rate in VR.'
      },
      {
        q: 'How can students optimise a heavy Tinkercad model?',
        a: 'Keep curve segment counts reasonable, remove hidden internal shapes, merge static parts, keep texture dimensions compact (e.g. 512Ã—512), and export as binary .glb.'
      }
    ]
  },

  interaction: {
    id: 'interaction',
    number: '04',
    name: 'Interactive 3D Interaction Zone',
    subtitle: '3D Grid Placement, Animation Builder & Live A-Frame Code',
    accent: '#8b5cf6',
    previewImage: './assets/images/art-cyber-wave.png',
    description:
      'Place shapes onto an X/Y/Z interaction zone, customize transforms, colours, and <a-text> labels, build custom animations, assign click/hover/gaze events, and edit live A-Frame markup.',
    skills: [
      '3D Interaction Zone & Axes',
      'Shape Placement',
      'Transform Controls (X,Y,Z)',
      'A-Frame Animation Builder',
      '<a-text> Labels',
      'Event Listeners',
      'Gaze & VR Input',
      'Live A-Frame Markup Editing'
    ],
    learningTitle: 'How Does the 3D Interaction Zone & Animation System Work?',
    quickExplanation:
      'Clicking or tapping the 3D grid uses a raycaster intersection point to place A-Frame primitives at (X, Y, Z). Our Interaction Zone updates each entityâ€™s transform, animation component, event rule, and live A-Frame HTML in sync.',
    skillsDetail: [
      {
        id: 'int-component',
        label: '1. 3D Grid Placement & Interaction Zone Axes',
        definition: 'Raycasting pointer or gaze clicks onto a 10mÃ—10m 3D grid marked with X (red), Y (green), and Z (blue) axes.',
        why: 'Clicking or previewing on a visible grid lets students position 3D objects naturally on desktop, touch, or VR.',
        whereUsed: 'The #wp-grid-plane floor and Confirm Placement tools in Station 4.',
        example: 'Pick a Sphere, tap anywhere on the grid (or use Preview & Confirm), and adjust its Placement Height.',
        visitorSummary: 'Tap the 3D grid to drop cubes, spheres, cylinders, cones, or toruses at real X/Y/Z coordinates.',
        codeLang: 'JavaScript',
        code: `gridPlane.addEventListener('click', (evt) => {
  const pt = evt.detail.intersection.point;
  placeShapeAt(Math.round(pt.x * 2) / 2, placementHeight, Math.round(pt.z * 2) / 2);
});`
      },
      {
        id: 'int-color-scale',
        label: '2. Transforms, Colour Picker & <a-text> Labels',
        definition: 'Editing position, rotation, scale, material colour, and a child <a-text> floating label on any selected entity.',
        why: 'Every 3D object in A-Frame is defined by these core transform and visual attributes.',
        whereUsed: 'Tab 1 (Interaction Zone & Props) whenever an object is selected.',
        example: 'Select any shape, pick a new colour, resize Scale X/Y/Z, and type a label like "Sensor Node".',
        visitorSummary: 'Move, rotate, resize, recolour, and label any shape in the interaction zone in real time.',
        codeLang: 'HTML / A-Frame',
        code: `<a-box id="wp-obj-1" position="0 0.5 -1.5" rotation="0 45 0" scale="1 1 1" color="#06b6d4">
  <a-text value="Sensor Node" position="0 1.05 0" align="center" color="#f8fafc"></a-text>
</a-box>`
      },
      {
        id: 'int-builder',
        label: '3. Declarative A-Frame Animation Builder',
        definition: 'Configuring A-Frameâ€™s animation component: property, from, to, dur (ms), easing, loop, and dir.',
        why: 'Declarative animations let students create spins, bounces, and pulses without writing frame-by-frame math.',
        whereUsed: 'Tab 2 (Animation & Events) with Play, Pause, Restart, Remove, and Presets.',
        example: 'Spin a box 360Â° in 4000ms, then switch dir to "alternate" or toggle loop off.',
        visitorSummary: 'Build custom animations from scratch or load presets like Spinning Box, Bouncing Sphere, and Pulse.',
        codeLang: 'HTML / A-Frame',
        code: `<a-box id="wp-obj-2"
  animation="property: rotation; from: 0 0 0; to: 0 360 0; dur: 4000; easing: linear; loop: true; dir: normal">
</a-box>`
      },
      {
        id: 'int-events',
        label: '4. Event Listeners (Click, Hover, Gaze)',
        definition: 'Attaching click, mouseenter, or 1.3s gaze triggers that run actions like colour change, resize, or animation toggle.',
        why: 'Events turn static 3D shapes into interactive VR controls.',
        whereUsed: 'Tab 2 (Input Events) and the floating #int-event-box monitor.',
        example: 'Assign Click -> Start / Toggle Animation so tapping the shape starts or pauses its motion.',
        visitorSummary: 'Choose what happens when someone clicks, hovers, or looks at your shape.',
        codeLang: 'JavaScript',
        code: `el.setAttribute('interactive-lab-object', {
  eventType: 'click',        // click | mouseenter | gaze
  action: 'toggle-animation' // cycle-color | grow | shrink | toggle-animation
});`
      },
      {
        id: 'int-cursor-gaze',
        label: '5. Live A-Frame Code Editor & Gaze VR Support',
        definition: 'Two-way sync between UI controls and declarative A-Frame HTML validated safely with DOMParser.',
        why: 'Students see exact A-Frame markup update as they build, and can edit markup directly without risking broken scenes.',
        whereUsed: 'Tab 3 (Live Code Editor) and the Gaze Simulation / VR controller system.',
        example: 'Edit color="#10b981" or dur: 1500 in the editor and click Apply Code; invalid tags are safely rejected.',
        visitorSummary: 'Every change writes real A-Frame code you can edit, copy, and apply safely.',
        codeLang: 'HTML / Validation',
        code: `// Safe XML validation keeps the last working 3D object if invalid syntax is entered
const parsed = parseSafeWorkplaneMarkup(editorEl.value);
syncObjectEntity(selectedObj);`
      }
    ],
    presentationSteps: [
      {
        phase: '1. Introduction',
        title: 'Welcome to the Interactive 3D Interaction Zone',
        highlightTarget: '#wp-workplane',
        script:
          'Welcome to Station 4: Our Interactive 3D Interaction Zone! Instead of a fixed demo, this station is a live A-Frame playground where anyone can place shapes, animate them, and edit their actual code.',
        quick: 'Station 4 is a live 3D A-Frame playground for placing, animating, and coding shapes.'
      },
      {
        phase: '2. What Visitors Are Seeing',
        title: '3D Grid, Axes & Selection Highlight',
        highlightTarget: '#wp-axis-y',
        script:
          'In front of you is a 10-by-10 meter 3D interaction zone with colour-coded X (red), Y (green), and Z (blue) axes, a floating Event Monitor, and a 3D Confirm button for touch and VR users.',
        quick: 'A 3D coordinate grid with X/Y/Z axes, selection ring, and touch/VR placement button.'
      },
      {
        phase: '3. How the Demonstration Works',
        title: 'Tap to Place, Select & Transform',
        highlightTarget: '#wp-confirm-3d-btn',
        script:
          'We pick a shape from the paletteâ€”box, sphere, cylinder, cone, or torusâ€”tap the grid to place it, and then adjust its position, rotation, scale, colour, and <a-text> label without writing boilerplate.',
        quick: 'Pick a shape, tap the grid to place, and adjust transforms, colour, and labels.'
      },
      {
        phase: '4. Technologies Used',
        title: 'A-Frame Animation & Safe Markup Parsing',
        highlightTarget: '#int-event-box',
        script:
          'Under the hood we use A-Frame raycasting for grid placement, the declarative animation component for smooth motion, and a safe DOMParser validator so editing code live never breaks the scene.',
        quick: 'Powered by A-Frame raycasting, animation attributes, and safe XML markup validation.'
      },
      {
        phase: '5. Skills Demonstrated',
        title: 'Interaction Zone, Animation & Event Skills',
        highlightTarget: '#wp-objects-mount',
        script:
          'This station demonstrates 3D coordinates, primitive shapes, <a-text> labels, animation timing and easing, click/hover/gaze event handling, and live A-Frame markup editing.',
        quick: 'Teaches 3D placement, transforms, animation curves, VR events, and live A-Frame code.'
      },
      {
        phase: '6. Live Demonstration',
        title: 'Place Two Shapes & Spin a Box',
        highlightTarget: '#wp-objects-mount',
        script:
          'Let us place a Cone and a Sphere on the grid, label one, open Animation & Events to apply the Spinning Box preset (360 degrees in 4000ms), and switch it to alternate or stop looping!',
        quick: 'Place shapes, run a 4-second 360Â° spin animation, and toggle alternate/loop.'
      },
      {
        phase: '7. Technical Explanation',
        title: 'Two-Way Control & Code Sync',
        highlightTarget: '#int-event-box',
        script:
          'Notice how moving any slider or adding an animation immediately updates Tab 3â€™s Live Code Editorâ€”and editing that A-Frame HTML and pressing Apply Code updates the 3D object right back!',
        quick: 'Controls and Live Code Editor stay synchronized both ways with safe error checking.'
      },
      {
        phase: '8. Common Visitor Questions',
        title: 'Desktop, Touch & VR Support',
        highlightTarget: '#wp-confirm-3d-btn',
        script:
          'Visitors ask if a keyboard is requiredâ€”no! Everything works with mouse or touch taps, sliders, and the 3D Confirm Place button, plus gaze-fuse selection and VR controller lasers.',
        quick: 'Works without a keyboard via touch, sliders, gaze-fuse ring, and VR controllers.'
      },
      {
        phase: '9. Conclusion',
        title: 'Try Building Your Own Animated Scene',
        highlightTarget: '#wp-workplane',
        script:
          'Feel free to place your own shapes, test Bouncing Sphere or Pulsing presets, and edit the live A-Frame markup yourself. Thank you for exploring our exhibition!',
        quick: 'Place shapes, try animation presets, and edit the A-Frame code yourself!'
      }
    ],
    faqs: [
      {
        q: 'How do I place a shape on the 3D grid without a keyboard?',
        a: 'Choose a shape from the palette and click or tap anywhere on the gridâ€”or switch to Preview & Confirm mode, adjust Height (Y), and click the Confirm Placement button (or the green 3D CONFIRM PLACE button).'
      },
      {
        q: 'How does the Animation Builder work in A-Frame?',
        a: 'It configures A-Frameâ€™s built-in animation component with property (position, rotation, or scale), from/to X Y Z values, duration in ms, easing curve, loop toggle, and direction (normal, reverse, alternate).'
      },
      {
        q: 'What happens if I type invalid code in the Live Code Editor?',
        a: 'Our safe XML/A-Frame validator catches syntax errors, unsupported tags/attributes, and scripts, displays a clear error message, and preserves the last working 3D object untouched.'
      },
      {
        q: 'How do gaze-based and VR controller interactions work on placed shapes?',
        a: 'Every placed shape has the .interactive class. In Gaze mode (or VR headset), holding the center reticle on a shape for 1.3 seconds fires a click; VR controllers use tracked laser-controls.'
      },
      {
        q: 'Can each placed object have its own independent colour, label, animation, and event?',
        a: 'Yes! Clicking any object on the grid or choosing it from the Object Manager selects it with a golden ring so you can edit, duplicate, animate, or delete it independently.'
      }
    ]
  }
};

export const STATION_ORDER = ['hall', 'gallery', 'solar', 'tinkercad', 'interaction'];
