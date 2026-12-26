/**
 * Safe Declarative A-Frame Markup Parser & Validator
 * Parses and validates A-Frame HTML snippets for Station 2 (Planets) and
 * Station 4 (Workplane Objects) using DOMParser XML parsing without executing JS.
 */

const FORBIDDEN_PATTERN = /<\s*script\b|javascript:|on[a-z]+\s*=/i;

export function parseVec3(str, fallback = null) {
  if (typeof str !== 'string') return fallback;
  const parts = str.trim().split(/\s+/);
  if (parts.length !== 3) return null;
  const nums = parts.map(Number);
  if (nums.some((n) => !Number.isFinite(n))) return null;
  return { x: nums[0], y: nums[1], z: nums[2] };
}

export function formatVec3(v) {
  const fmt = (n) => Number(n.toFixed(2)).toString();
  return `${fmt(v.x)} ${fmt(v.y)} ${fmt(v.z)}`;
}

export function normalizeEasing(val) {
  if (!val) return 'linear';
  const map = {
    linear: 'linear',
    'ease-in': 'easeInQuad',
    easein: 'easeInQuad',
    easeinquad: 'easeInQuad',
    'ease-out': 'easeOutQuad',
    easeout: 'easeOutQuad',
    easeoutquad: 'easeOutQuad',
    'ease-in-out': 'easeInOutQuad',
    easeinout: 'easeInOutQuad',
    easeinoutquad: 'easeInOutQuad'
  };
  return map[val.trim().toLowerCase()] || null;
}

export function parseStylePairs(str) {
  const out = {};
  if (!str) return out;
  str.split(';').forEach((chunk) => {
    const idx = chunk.indexOf(':');
    if (idx === -1) return;
    const key = chunk.slice(0, idx).trim();
    const val = chunk.slice(idx + 1).trim();
    if (key) out[key] = val;
  });
  return out;
}

export function isValidColor(col) {
  if (typeof col !== 'string' || !col.trim()) return false;
  const s = new Option().style;
  s.color = '';
  s.color = col.trim();
  return s.color !== '';
}

export function parseAnimationAttr(attrStr) {
  if (!attrStr || !attrStr.trim()) return null;
  const pairs = parseStylePairs(attrStr);
  const supportedKeys = new Set([
    'property',
    'from',
    'to',
    'dur',
    'easing',
    'loop',
    'dir',
    'enabled',
    'autoplay',
    'pauseEvents',
    'resumeEvents',
    'startEvents'
  ]);
  for (const k of Object.keys(pairs)) {
    if (!supportedKeys.has(k)) {
      throw new Error(`Unsupported animation property "${k}".`);
    }
  }
  const property = (pairs.property || 'rotation').trim();
  if (!['position', 'rotation', 'scale'].includes(property)) {
    throw new Error(`Unsupported animation target property "${property}". Use position, rotation, or scale.`);
  }
  const fromVec = pairs.from ? parseVec3(pairs.from) : null;
  const toVec = pairs.to ? parseVec3(pairs.to) : null;
  if (pairs.from && !fromVec) throw new Error(`Invalid animation "from" vector "${pairs.from}". Expected "x y z".`);
  if (pairs.to && !toVec) throw new Error(`Invalid animation "to" vector "${pairs.to}". Expected "x y z".`);

  const dur = pairs.dur !== undefined ? Number(pairs.dur) : 2000;
  if (!Number.isFinite(dur) || dur <= 0 || dur > 60000) {
    throw new Error(`Invalid animation duration "${pairs.dur}". Use 1 to 60000 ms.`);
  }

  const easing = normalizeEasing(pairs.easing || 'linear');
  if (!easing) {
    throw new Error(`Unsupported easing "${pairs.easing}". Use linear, ease-in, ease-out, or ease-in-out.`);
  }

  const dir = (pairs.dir || 'normal').trim();
  if (!['normal', 'reverse', 'alternate'].includes(dir)) {
    throw new Error(`Unsupported animation dir "${dir}". Use normal, reverse, or alternate.`);
  }

  let loop = true;
  if (pairs.loop !== undefined) {
    const lv = pairs.loop.trim().toLowerCase();
    if (lv === 'true') loop = true;
    else if (lv === 'false') loop = false;
    else if (/^\d+$/.test(lv) && Number(lv) >= 0) loop = Number(lv);
    else throw new Error(`Invalid animation loop value "${pairs.loop}". Use true or false.`);
  }

  return {
    property,
    from: fromVec ? formatVec3(fromVec) : '0 0 0',
    to: toVec ? formatVec3(toVec) : property === 'scale' ? '1.3 1.3 1.3' : '0 360 0',
    dur,
    easing,
    loop,
    dir,
    playing: pairs.enabled !== 'false'
  };
}

function parseXMLRoot(markup) {
  if (!markup || !markup.trim()) {
    throw new Error('Code editor cannot be empty.');
  }
  if (FORBIDDEN_PATTERN.test(markup)) {
    throw new Error('Executable scripts and on* event attributes are not allowed. Use declarative A-Frame markup only.');
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(`<root>${markup.trim()}</root>`, 'text/xml');
  const errNode = doc.querySelector('parsererror');
  if (errNode) {
    throw new Error('Invalid A-Frame markup syntax. Check closing tags and quotes.');
  }
  return doc.documentElement;
}

/**
 * Validates and extracts Station 4 Workplane object properties from A-Frame markup.
 */
export function parseSafeWorkplaneMarkup(markup) {
  const root = parseXMLRoot(markup);
  if (root.children.length !== 1) {
    throw new Error('Markup must contain exactly one top-level shape element (e.g. <a-box>...</a-box>).');
  }
  const el = root.children[0];
  const tag = el.tagName.toLowerCase();
  const primitiveMap = {
    'a-box': 'box',
    'a-sphere': 'sphere',
    'a-cylinder': 'cylinder',
    'a-cone': 'cone',
    'a-torus': 'torus'
  };
  const primitive = primitiveMap[tag];
  if (!primitive) {
    throw new Error(`Unsupported element <${tag}>. Allowed shapes: a-box, a-sphere, a-cylinder, a-cone, a-torus.`);
  }

  const allowedAttrs = new Set([
    'id',
    'class',
    'position',
    'rotation',
    'scale',
    'color',
    'material',
    'width',
    'height',
    'depth',
    'radius',
    'radius-tubular',
    'segments-radial',
    'animation',
    'data-event',
    'data-action',
    'interactive-lab-object'
  ]);

  for (const attr of Array.from(el.attributes)) {
    if (!allowedAttrs.has(attr.name)) {
      throw new Error(`Unsupported attribute "${attr.name}" on <${tag}>.`);
    }
  }

  const pos = el.hasAttribute('position') ? parseVec3(el.getAttribute('position')) : { x: 0, y: 0.5, z: -1.5 };
  if (!pos) throw new Error('Invalid position attribute. Expected "x y z".');

  const rot = el.hasAttribute('rotation') ? parseVec3(el.getAttribute('rotation')) : { x: 0, y: 0, z: 0 };
  if (!rot) throw new Error('Invalid rotation attribute. Expected "x y z".');

  const scale = el.hasAttribute('scale') ? parseVec3(el.getAttribute('scale')) : { x: 1, y: 1, z: 1 };
  if (!scale || scale.x <= 0 || scale.y <= 0 || scale.z <= 0) {
    throw new Error('Invalid scale attribute. Expected three positive numbers "x y z".');
  }

  let color = '#06b6d4';
  if (el.hasAttribute('color')) {
    color = el.getAttribute('color').trim();
  } else if (el.hasAttribute('material')) {
    const mat = parseStylePairs(el.getAttribute('material'));
    if (mat.color) color = mat.color;
  }
  if (!isValidColor(color)) {
    throw new Error(`Invalid colour "${color}". Use a hex code like #06b6d4 or valid colour name.`);
  }

  let animation = null;
  if (el.hasAttribute('animation')) {
    animation = parseAnimationAttr(el.getAttribute('animation'));
  }

  let eventType = el.getAttribute('data-event') || 'none';
  let action = el.getAttribute('data-action') || 'cycle-color';
  if (el.hasAttribute('interactive-lab-object')) {
    const pairs = parseStylePairs(el.getAttribute('interactive-lab-object'));
    if (pairs.eventType) eventType = pairs.eventType;
    if (pairs.action) action = pairs.action;
  }
  if (!['none', 'click', 'mouseenter', 'gaze'].includes(eventType)) {
    throw new Error(`Unsupported event "${eventType}". Use none, click, mouseenter, or gaze.`);
  }
  if (!['cycle-color', 'grow', 'shrink', 'toggle-animation', 'pulse-jump'].includes(action)) {
    throw new Error(`Unsupported action "${action}".`);
  }

  // Optional child <a-text> label
  let labelText = '';
  for (const child of Array.from(el.children)) {
    const ctag = child.tagName.toLowerCase();
    if (ctag !== 'a-text') {
      throw new Error(`Unsupported child element <${ctag}>. Only <a-text> labels are supported inside shapes.`);
    }
    const allowedTextAttrs = new Set(['value', 'position', 'align', 'color', 'width', 'face-camera']);
    for (const a of Array.from(child.attributes)) {
      if (!allowedTextAttrs.has(a.name)) {
        throw new Error(`Unsupported attribute "${a.name}" on <a-text>.`);
      }
    }
    labelText = child.getAttribute('value') || '';
  }

  return {
    primitive,
    position: pos,
    rotation: rot,
    scale,
    color,
    labelText,
    animation,
    eventType,
    action
  };
}

/**
 * Validates and extracts Station 2 Planet properties from A-Frame markup.
 */
export function parseSafePlanetMarkup(markup, expectedPlanet) {
  const root = parseXMLRoot(markup);
  if (root.children.length !== 1) {
    throw new Error('Markup must contain one root <a-entity> (orbit pivot) or <a-sphere> element.');
  }

  const first = root.children[0];
  const firstTag = first.tagName.toLowerCase();
  let orbitEl = null;
  let sphereEl = null;

  if (firstTag === 'a-entity') {
    orbitEl = first;
    const allowedOrbitAttrs = new Set(['id', 'orbit-motion', 'rotation']);
    for (const a of Array.from(orbitEl.attributes)) {
      if (!allowedOrbitAttrs.has(a.name)) {
        throw new Error(`Unsupported attribute "${a.name}" on <a-entity>.`);
      }
    }
    for (const child of Array.from(orbitEl.children)) {
      const ctag = child.tagName.toLowerCase();
      if (ctag === 'a-sphere') {
        if (sphereEl) throw new Error('Only one <a-sphere> planet is allowed inside the orbit entity.');
        sphereEl = child;
      } else {
        throw new Error(`Unsupported child <${ctag}> inside orbit <a-entity>. Expected <a-sphere>.`);
      }
    }
    if (!sphereEl) throw new Error('Missing <a-sphere> inside <a-entity>.');
  } else if (firstTag === 'a-sphere') {
    sphereEl = first;
  } else {
    throw new Error(`Unsupported root element <${firstTag}>. Use <a-entity> or <a-sphere>.`);
  }

  const allowedSphereAttrs = new Set([
    'id',
    'class',
    'position',
    'radius',
    'scale',
    'rotation',
    'color',
    'material',
    'axial-spin',
    'animation'
  ]);
  for (const a of Array.from(sphereEl.attributes)) {
    if (!allowedSphereAttrs.has(a.name)) {
      throw new Error(`Unsupported attribute "${a.name}" on <a-sphere>.`);
    }
  }

  // Optional children inside sphere (e.g. Saturn <a-ring>)
  let ringSpec = null;
  for (const child of Array.from(sphereEl.children)) {
    const ctag = child.tagName.toLowerCase();
    if (ctag !== 'a-ring') {
      throw new Error(`Unsupported child <${ctag}> inside <a-sphere>. Only <a-ring> is allowed.`);
    }
    const allowedRingAttrs = new Set(['radius-inner', 'radius-outer', 'rotation', 'material', 'color']);
    for (const a of Array.from(child.attributes)) {
      if (!allowedRingAttrs.has(a.name)) {
        throw new Error(`Unsupported attribute "${a.name}" on <a-ring>.`);
      }
    }
    ringSpec = {
      radiusInner: child.hasAttribute('radius-inner') ? Number(child.getAttribute('radius-inner')) : null,
      radiusOuter: child.hasAttribute('radius-outer') ? Number(child.getAttribute('radius-outer')) : null,
      rotation: child.hasAttribute('rotation') ? parseVec3(child.getAttribute('rotation')) : null
    };
    if ((ringSpec.radiusInner !== null && (!Number.isFinite(ringSpec.radiusInner) || ringSpec.radiusInner <= 0)) ||
        (ringSpec.radiusOuter !== null && (!Number.isFinite(ringSpec.radiusOuter) || ringSpec.radiusOuter <= 0))) {
      throw new Error('Invalid <a-ring> radius values.');
    }
  }

  // Extract position (X = orbital distance; Y and Z also preserved)
  const pos = sphereEl.hasAttribute('position')
    ? parseVec3(sphereEl.getAttribute('position'))
    : { x: expectedPlanet.distance, y: 0, z: 0 };
  if (!pos) throw new Error('Invalid position attribute on <a-sphere>. Expected "x y z".');
  if (pos.x < 2.2 || pos.x > 34) {
    throw new Error('Orbital distance (position X) must be between 2.2 and 34 meters.');
  }

  // Extract radius
  const radius = sphereEl.hasAttribute('radius') ? Number(sphereEl.getAttribute('radius')) : expectedPlanet.radius;
  if (!Number.isFinite(radius) || radius < 0.05 || radius > 4.0) {
    throw new Error('Planet radius must be a number between 0.05 and 4.0.');
  }

  // Extract scale (allow single number or "x y z")
  let scaleVec = { x: 1, y: 1, z: 1 };
  if (sphereEl.hasAttribute('scale')) {
    const rawScale = sphereEl.getAttribute('scale').trim();
    if (/^-?\d+(\.\d+)?$/.test(rawScale)) {
      const s = Number(rawScale);
      scaleVec = { x: s, y: s, z: s };
    } else {
      scaleVec = parseVec3(rawScale);
    }
    if (!scaleVec || scaleVec.x <= 0 || scaleVec.y <= 0 || scaleVec.z <= 0 || scaleVec.x > 6 || scaleVec.y > 6 || scaleVec.z > 6) {
      throw new Error('Planet scale must be positive numbers between 0.05 and 6.0.');
    }
  }

  // Extract rotation
  const rotation = sphereEl.hasAttribute('rotation') ? parseVec3(sphereEl.getAttribute('rotation')) : { x: 0, y: 0, z: 0 };
  if (!rotation) throw new Error('Invalid rotation attribute on <a-sphere>. Expected "x y z".');

  // Extract colour
  let color = expectedPlanet.color;
  if (sphereEl.hasAttribute('color')) {
    color = sphereEl.getAttribute('color').trim();
  } else if (sphereEl.hasAttribute('material')) {
    const mat = parseStylePairs(sphereEl.getAttribute('material'));
    if (mat.color) color = mat.color;
  }
  if (!isValidColor(color)) {
    throw new Error(`Invalid planet colour "${color}".`);
  }

  // Extract orbit-motion & axial-spin
  let orbitSpeed = expectedPlanet.orbitSpeed;
  let orbitActive = true;
  if (orbitEl && orbitEl.hasAttribute('orbit-motion')) {
    const om = parseStylePairs(orbitEl.getAttribute('orbit-motion'));
    if (om.speed !== undefined) {
      orbitSpeed = Number(om.speed);
      if (!Number.isFinite(orbitSpeed) || orbitSpeed < 0 || orbitSpeed > 180) {
        throw new Error('orbit-motion speed must be between 0 and 180.');
      }
    }
    if (om.active !== undefined) {
      orbitActive = om.active.toLowerCase() !== 'false';
    }
  }

  let spinSpeed = expectedPlanet.spinSpeed;
  let spinActive = true;
  if (sphereEl.hasAttribute('axial-spin')) {
    const as = parseStylePairs(sphereEl.getAttribute('axial-spin'));
    if (as.speed !== undefined) {
      spinSpeed = Number(as.speed);
      if (!Number.isFinite(spinSpeed) || spinSpeed < -360 || spinSpeed > 360) {
        throw new Error('axial-spin speed must be between -360 and 360.');
      }
    }
    if (as.active !== undefined) {
      spinActive = as.active.toLowerCase() !== 'false';
    }
  }

  let animation = null;
  if (sphereEl.hasAttribute('animation')) {
    animation = parseAnimationAttr(sphereEl.getAttribute('animation'));
  }

  return {
    distance: pos.x,
    posY: pos.y,
    posZ: pos.z,
    radius,
    scale: scaleVec,
    rotation,
    color,
    orbitSpeed,
    orbitActive,
    spinSpeed,
    spinActive,
    animation,
    ringSpec
  };
}
