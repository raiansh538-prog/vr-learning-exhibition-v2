/**
 * STATION 4: INTERACTIVE 3D INTERACTION ZONE (Upgraded Interaction Zone)
 * Hands-on A-Frame playground where students place shapes on a 3D X/Y/Z grid,
 * edit transforms, colours, and <a-text> labels, build animations, assign
 * click/hover/gaze events, and edit live A-Frame markup directly.
 */

import { setGazeMode } from '../components/interaction.js';
import {
  formatVec3,
  normalizeEasing,
  parseSafeWorkplaneMarkup,
  parseVec3
} from '../components/aframe-markup.js';
import { createReturnPortal } from './exhibition-hall.js';

const SHAPES = ['box', 'sphere', 'cylinder', 'cone', 'torus'];
const SWATCHES = ['#3b82f6', '#06b6d4', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];
const GRID_CENTER_Z = -1.5;

function defaultYFor(primitive) {
  return primitive === 'torus' ? 0.65 : 0.5;
}

function makeDefaultObject(idNum, primitive = 'box', pos = { x: 0, y: 0.5, z: GRID_CENTER_Z }, color = '#06b6d4') {
  const cap = primitive.charAt(0).toUpperCase() + primitive.slice(1);
  return {
    id: `wp-obj-${idNum}`,
    name: `${cap} #${idNum}`,
    primitive,
    position: { ...pos },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    color,
    labelText: '',
    animation: null, // { property, from, to, dur, easing, loop, dir, playing }
    eventType: 'click',
    action: 'cycle-color'
  };
}

function formatEasingDisplay(easing) {
  if (easing === 'easeInQuad') return 'ease-in';
  if (easing === 'easeOutQuad') return 'ease-out';
  if (easing === 'easeInOutQuad') return 'ease-in-out';
  return easing || 'linear';
}

const ZONE_LIMITS = { halfSize: 4.5, minY: 0.45, maxY: 4.5 };
function clampInteractionPosition(pos, centerZ = -1.5) {
  const minX = -ZONE_LIMITS.halfSize;
  const maxX = ZONE_LIMITS.halfSize;
  const minZ = centerZ - ZONE_LIMITS.halfSize;
  const maxZ = centerZ + ZONE_LIMITS.halfSize;
  return {
    x: Math.min(maxX, Math.max(minX, Number(pos && pos.x !== undefined ? pos.x : 0))),
    y: Math.min(ZONE_LIMITS.maxY, Math.max(ZONE_LIMITS.minY, Number(pos && pos.y !== undefined ? pos.y : ZONE_LIMITS.minY))),
    z: Math.min(maxZ, Math.max(minZ, Number(pos && pos.z !== undefined ? pos.z : centerZ)))
  };
}
function createTinkercadGridCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f4f9fc'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#dceef8'; ctx.lineWidth = 1;
  for (let i = 0; i <= canvas.width; i += 16) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke();
  }
  ctx.strokeStyle = '#7ec8e8'; ctx.lineWidth = 2;
  for (let i = 0; i <= canvas.width; i += 128) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke();
  }
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 16;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
  ctx.fillStyle = '#5ba4cf'; ctx.font = 'bold 54px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('Interaction Zone', 36, canvas.height - 36);
  ctx.font = '600 34px sans-serif'; ctx.textAlign = 'right';
  ctx.fillText('Millimeters', canvas.width - 36, canvas.height - 36);
  return canvas;
}
function applyTinkercadGridTexture(planeEl) {
  const applyTex = () => {
    const mesh = planeEl.getObject3D('mesh');
    if (!mesh || !window.THREE) return;
    const tex = new THREE.CanvasTexture(createTinkercadGridCanvas());
    tex.colorSpace = THREE.SRGBColorSpace || tex.colorSpace;
    tex.anisotropy = 4; tex.needsUpdate = true;
    mesh.material.map = tex; mesh.material.needsUpdate = true;
  };
  if (planeEl.hasLoaded) applyTex(); else planeEl.addEventListener('loaded', applyTex, { once: true });
}
export function buildWorkplaneMarkup(obj) {
  const tag = `a-${obj.primitive}`;
  const lines = [
    `<${tag} id="${obj.id}"`,
    `  position="${formatVec3(obj.position)}"`,
    `  rotation="${formatVec3(obj.rotation)}"`,
    `  scale="${formatVec3(obj.scale)}"`,
    `  color="${obj.color}"`
  ];
  if (obj.eventType && obj.eventType !== 'none') {
    lines.push(`  data-event="${obj.eventType}"`);
    lines.push(`  data-action="${obj.action}"`);
  }
  if (obj.animation) {
    const a = obj.animation;
    const animParts = [
      `property: ${a.property}`,
      `from: ${a.from}`,
      `to: ${a.to}`,
      `dur: ${a.dur}`,
      `easing: ${formatEasingDisplay(a.easing)}`,
      `loop: ${a.loop}`,
      `dir: ${a.dir}`
    ];
    if (!a.playing) animParts.push('enabled: false');
    lines.push(`  animation="${animParts.join('; ')}"`);
  }
  if (obj.labelText && obj.labelText.trim()) {
    lines[lines.length - 1] += '>';
    const safeLabel = obj.labelText.replace(/"/g, '&quot;');
    lines.push(`  <a-text value="${safeLabel}" position="0 1.05 0" align="center" color="#f8fafc"></a-text>`);
    lines.push(`</${tag}>`);
  } else {
    lines[lines.length - 1] += `></${tag}>`;
  }
  return lines.join('\n');
}

export function createInteractionStation(rootEl, { onSkillExplored, onPanelUpdate }) {
  const initialObjects = () => [
    {
      ...makeDefaultObject(1, 'box', { x: -1.6, y: 0.5, z: -1.8 }, '#3b82f6'),
      labelText: 'Starter Box'
    }
  ];

  const state = {
    activeTab: 'tools', // 'tools' | 'anim' | 'code'
    activePrimitive: 'box',
    placementMode: 'instant', // 'instant' | 'preview'
    placementHeight: 0.5,
    pendingSpot: { x: 0, z: GRID_CENTER_Z },
    nextId: 2,
    objects: initialObjects(),
    selectedId: 'wp-obj-1',
    gazeSimEnabled: false,
    codeError: '',
    eventLogs: ['Interaction Zone ready — tap grid or palette to place shapes!']
  };

  let objectsMountEl = null;
  let selectionRingEl = null;
  let ghostEl = null;
  let eventDisplayEl = null;
  let selectedBannerEl = null;
  let logListContainer = null;
  let activeSidebarContainer = null;
  const entityMap = new Map(); // id -> DOM element

  function getSelected() {
    return state.objects.find((o) => o.id === state.selectedId) || state.objects[0] || null;
  }

  function pushEventLog(eventName, targetId, detail) {
    const line = `[${eventName}] #${targetId} → ${detail}`;
    state.eventLogs.unshift(line);
    if (state.eventLogs.length > 8) state.eventLogs.pop();

    if (eventDisplayEl) {
      eventDisplayEl.setAttribute('value', `EVENT MONITOR\n${eventName.toUpperCase()} on #${targetId}\n${detail}`);
    }
    if (logListContainer) {
      logListContainer.innerHTML = state.eventLogs
        .map((item) => `<div style="padding:3px 0; border-bottom:1px solid rgba(148,163,184,0.12);">${item}</div>`)
        .join('');
    }
    if (eventName === 'click') onSkillExplored('int-events');
    if (eventName === 'gazeenter' || eventName === 'gazeleave') onSkillExplored('int-cursor-gaze');
  }

  function syncCodeEditorIfMounted() {
    const editor = document.getElementById('wp-code-editor');
    const sel = getSelected();
    if (editor && sel && document.activeElement !== editor) {
      editor.value = buildWorkplaneMarkup(sel);
    }
  }

  function updateSelectionRing() {
    const sel = getSelected();
    if (selectedBannerEl) {
      selectedBannerEl.setAttribute(
        'value',
        sel ? `SELECTED: ${sel.name} (<a-${sel.primitive}>)\nPos: ${formatVec3(sel.position)}` : 'SELECTED: None (Place a shape!)'
      );
    }
    if (!selectionRingEl) return;
    if (!sel) {
      selectionRingEl.setAttribute('visible', 'false');
      return;
    }
    selectionRingEl.setAttribute('visible', 'true');
    selectionRingEl.setAttribute('position', `${sel.position.x} ${Math.max(0.04, sel.position.y - 0.44)} ${sel.position.z}`);
    const ringScale = Math.max(sel.scale.x, sel.scale.z, 0.75);
    selectionRingEl.setAttribute('scale', `${ringScale} ${ringScale} 1`);
  }

  function updateGhostPreview() {
    if (!ghostEl) return;
    const vis = state.placementMode === 'preview';
    ghostEl.setAttribute('visible', vis ? 'true' : 'false');
    ghostEl.setAttribute('position', `${state.pendingSpot.x} ${state.placementHeight} ${state.pendingSpot.z}`);
    ghostEl.setAttribute('geometry', { primitive: state.activePrimitive });
  }

  function applyAnimationToEntity(el, obj, restart = false) {
    if (!el) return;
    if (!obj.animation) {
      el.removeAttribute('animation');
      obj.position = clampInteractionPosition(obj.position, GRID_CENTER_Z);
    el.setAttribute('position', formatVec3(obj.position));
      el.setAttribute('rotation', formatVec3(obj.rotation));
      el.setAttribute('scale', formatVec3(obj.scale));
      return;
    }

    const a = obj.animation;
    if (restart) {
      el.removeAttribute('animation');
      obj.position = clampInteractionPosition(obj.position, GRID_CENTER_Z);
    el.setAttribute('position', formatVec3(obj.position));
      el.setAttribute('rotation', formatVec3(obj.rotation));
      el.setAttribute('scale', formatVec3(obj.scale));
    }

    el.setAttribute('animation', {
      property: a.property,
      from: a.from,
      to: a.to,
      dur: a.dur,
      easing: a.easing,
      loop: a.loop,
      dir: a.dir,
      enabled: a.playing
    });

    if (el.components && el.components.animation) {
      if (a.playing && typeof el.components.animation.resumeAnimation === 'function') {
        el.components.animation.resumeAnimation();
      } else if (!a.playing && typeof el.components.animation.pauseAnimation === 'function') {
        el.components.animation.pauseAnimation();
      }
    }
  }

  function syncObjectEntity(obj, restartAnim = false) {
    const el = entityMap.get(obj.id);
    if (!el) {
      renderAllWorkplaneObjects();
      return;
    }
    const geom = { primitive: obj.primitive };
    if (obj.primitive === 'torus') {
      geom.radius = 0.42;
      geom.radiusTubular = 0.14;
    } else if (obj.primitive === 'sphere') {
      geom.radius = 0.5;
    } else if (obj.primitive === 'cone') {
      geom.radiusBottom = 0.5;
      geom.radiusTop = 0;
      geom.height = 1;
    } else if (obj.primitive === 'cylinder') {
      geom.radius = 0.45;
      geom.height = 1;
    } else {
      geom.width = 0.9;
      geom.height = 0.9;
      geom.depth = 0.9;
    }
    el.setAttribute('geometry', geom);
    obj.position = clampInteractionPosition(obj.position, GRID_CENTER_Z);
    el.setAttribute('position', formatVec3(obj.position));
    el.setAttribute('rotation', formatVec3(obj.rotation));
    el.setAttribute('scale', formatVec3(obj.scale));
    el.setAttribute('material', `color: ${obj.color}; emissive: ${obj.color}; emissiveIntensity: 0.16; roughness: 0.42`);
    el.setAttribute('interactive-lab-object', {
      eventType: obj.eventType || 'none',
      action: obj.action || 'cycle-color',
      label: obj.name
    });

    // Update child <a-text> label
    let textEl = el.querySelector('a-text');
    if (obj.labelText && obj.labelText.trim()) {
      if (!textEl) {
        textEl = document.createElement('a-text');
        textEl.setAttribute('position', '0 1.05 0');
        textEl.setAttribute('align', 'center');
        textEl.setAttribute('width', '4.2');
        textEl.setAttribute('color', '#f8fafc');
        textEl.setAttribute('face-camera', '');
        el.appendChild(textEl);
      }
      textEl.setAttribute('value', obj.labelText);
    } else if (textEl) {
      textEl.parentNode.removeChild(textEl);
    }

    applyAnimationToEntity(el, obj, restartAnim);
    updateSelectionRing();
    syncCodeEditorIfMounted();
  }

  function renderAllWorkplaneObjects() {
    if (!objectsMountEl) return;
    objectsMountEl.innerHTML = '';
    entityMap.clear();

    state.objects.forEach((obj) => {
      const el = document.createElement('a-entity');
      el.id = obj.id;
      el.setAttribute('class', 'interactive');
      el.setAttribute('interactive-hover', 'scaleBoost: 1.05');

      // Select on click/gaze AND handle dynamic toggle-animation events
      el.addEventListener('click', () => {
        const changed = state.selectedId !== obj.id;
        state.selectedId = obj.id;
        updateSelectionRing();
        if (changed && activeSidebarContainer) {
          renderControls(activeSidebarContainer);
        }
      });

      el.addEventListener('lab-action-applied', (e) => {
        const act = e.detail?.action;
        if (act === 'cycle-color') {
          const mat = el.getAttribute('material');
          if (mat && mat.color) obj.color = mat.color;
        } else if (act === 'grow' || act === 'shrink') {
          const sc = el.getAttribute('scale');
          if (sc) obj.scale = { x: +sc.x.toFixed(2), y: +sc.y.toFixed(2), z: +sc.z.toFixed(2) };
        } else if (act === 'pulse-jump') {
          obj.position.y = +el.object3D.position.y.toFixed(2);
        }
        updateSelectionRing();
        syncCodeEditorIfMounted();
        if (state.selectedId === obj.id && activeSidebarContainer && state.activeTab === 'tools') {
          renderControls(activeSidebarContainer);
        }
      });

      el.addEventListener('wp-toggle-animation', () => {
        if (!obj.animation) {
          obj.animation = {
            property: 'rotation',
            from: '0 0 0',
            to: '0 360 0',
            dur: 4000,
            easing: 'linear',
            loop: true,
            dir: 'normal',
            playing: true
          };
          applyAnimationToEntity(el, obj, true);
        } else {
          obj.animation.playing = !obj.animation.playing;
          applyAnimationToEntity(el, obj, false);
        }
        syncCodeEditorIfMounted();
      });

      objectsMountEl.appendChild(el);
      entityMap.set(obj.id, el);
      syncObjectEntity(obj, true);
    });

    updateSelectionRing();
  }

  function placeShapeAt(x, y, z) {
    const idNum = state.nextId++;
    const color = SWATCHES[(idNum - 1) % SWATCHES.length];
    const obj = makeDefaultObject(
      idNum,
      state.activePrimitive,
      {
        x: Math.max(-4.5, Math.min(4.5, +x.toFixed(2))),
        y: Math.max(0.2, Math.min(4.5, +y.toFixed(2))),
        z: Math.max(GRID_CENTER_Z - 4.5, Math.min(GRID_CENTER_Z + 4.5, +z.toFixed(2)))
      },
      color
    );
    state.objects.push(obj);
    state.selectedId = obj.id;
    state.codeError = '';
    renderAllWorkplaneObjects();
    pushEventLog('place', obj.id, `Placed ${obj.name} at (${formatVec3(obj.position)})`);
    onSkillExplored('int-component');
    onSkillExplored('int-builder');
    if (activeSidebarContainer) renderControls(activeSidebarContainer);
  }

  function duplicateSelected() {
    const sel = getSelected();
    if (!sel) return;
    const idNum = state.nextId++;
    const copy = JSON.parse(JSON.stringify(sel));
    copy.id = `wp-obj-${idNum}`;
    copy.name = `${sel.primitive.charAt(0).toUpperCase() + sel.primitive.slice(1)} #${idNum}`;
    copy.position.x = Math.min(4.5, +(copy.position.x + 1.1).toFixed(2));
    state.objects.push(copy);
    state.selectedId = copy.id;
    renderAllWorkplaneObjects();
    pushEventLog('duplicate', copy.id, `Duplicated ${sel.name}`);
    if (activeSidebarContainer) renderControls(activeSidebarContainer);
  }

  function deleteSelected() {
    const sel = getSelected();
    if (!sel) return;
    state.objects = state.objects.filter((o) => o.id !== sel.id);
    state.selectedId = state.objects[0]?.id || null;
    renderAllWorkplaneObjects();
    pushEventLog('delete', sel.id, `Removed ${sel.name}`);
    if (activeSidebarContainer) renderControls(activeSidebarContainer);
  }

  function resetWorkplane() {
    state.nextId = 2;
    state.objects = initialObjects();
    state.selectedId = 'wp-obj-1';
    state.codeError = '';
    renderAllWorkplaneObjects();
    pushEventLog('reset', 'workplane', 'Reset Interaction Zone to Starter Box');
    if (activeSidebarContainer) renderControls(activeSidebarContainer);
  }

  function applyAnimationPreset(presetName) {
    const sel = getSelected();
    if (!sel) return;
    if (presetName === 'spin-box') {
      sel.animation = {
        property: 'rotation',
        from: '0 0 0',
        to: '0 360 0',
        dur: 4000,
        easing: 'linear',
        loop: true,
        dir: 'normal',
        playing: true
      };
    } else if (presetName === 'bounce-sphere') {
      const x = sel.position.x;
      const z = sel.position.z;
      sel.animation = {
        property: 'position',
        from: `${x} 0.5 ${z}`,
        to: `${x} 2.2 ${z}`,
        dur: 900,
        easing: 'easeOutQuad',
        loop: true,
        dir: 'alternate',
        playing: true
      };
    } else if (presetName === 'pulse') {
      sel.animation = {
        property: 'scale',
        from: '0.8 0.8 0.8',
        to: '1.35 1.35 1.35',
        dur: 850,
        easing: 'easeInOutQuad',
        loop: true,
        dir: 'alternate',
        playing: true
      };
    } else {
      sel.animation = {
        property: 'rotation',
        from: formatVec3(sel.rotation),
        to: '0 180 0',
        dur: 2000,
        easing: 'easeInOutQuad',
        loop: true,
        dir: 'alternate',
        playing: true
      };
    }
    syncObjectEntity(sel, true);
    onSkillExplored('int-color-scale');
    pushEventLog('anim', sel.id, `Applied preset "${presetName}"`);
  }

  function buildScene() {
    rootEl.innerHTML = '';

    // Lab Floor & Back Wall
    const floor = document.createElement('a-plane');
    floor.setAttribute('width', '24');
    floor.setAttribute('height', '20');
    floor.setAttribute('rotation', '-90 0 0');
    floor.setAttribute('material', 'color: #070d1a; roughness: 0.9');
    rootEl.appendChild(floor);

    const backWall = document.createElement('a-plane');
    backWall.setAttribute('width', '24');
    backWall.setAttribute('height', '8');
    backWall.setAttribute('position', '0 4 -8.2');
    backWall.setAttribute('material', 'color: #0b1324; roughness: 0.9');
    rootEl.appendChild(backWall);

    const banner = document.createElement('a-text');
    banner.setAttribute(
      'value',
      'STATION 4: INTERACTIVE 3D INTERACTION ZONE\nClick or Tap Grid to Place Shapes  |  Select, Transform, Animate & Edit Live A-Frame Code'
    );
    banner.setAttribute('position', '0 5.6 -8.0');
    banner.setAttribute('align', 'center');
    banner.setAttribute('width', '12.5');
    banner.setAttribute('color', '#c4b5fd');
    rootEl.appendChild(banner);

    // Floating 3D Status & Event Monitor Panels
    selectedBannerEl = document.createElement('a-text');
    selectedBannerEl.id = 'wp-selected-banner';
    selectedBannerEl.setAttribute('value', 'SELECTED: Starter Box');
    selectedBannerEl.setAttribute('position', '-3.2 4.1 -7.9');
    selectedBannerEl.setAttribute('align', 'center');
    selectedBannerEl.setAttribute('width', '5.8');
    selectedBannerEl.setAttribute('color', '#67e8f9');
    rootEl.appendChild(selectedBannerEl);

    const eventBg = document.createElement('a-plane');
    eventBg.id = 'int-event-box';
    eventBg.setAttribute('width', '4.4');
    eventBg.setAttribute('height', '1.35');
    eventBg.setAttribute('position', '3.2 4.1 -7.95');
    eventBg.setAttribute('material', 'color: #0f172a; opacity: 0.92; side: double');
    rootEl.appendChild(eventBg);

    eventDisplayEl = document.createElement('a-text');
    eventDisplayEl.setAttribute('value', 'EVENT MONITOR\nClick, Hover, or Gaze on any shape');
    eventDisplayEl.setAttribute('position', '3.2 4.1 -7.9');
    eventDisplayEl.setAttribute('align', 'center');
    eventDisplayEl.setAttribute('width', '4.2');
    eventDisplayEl.setAttribute('color', '#fde68a');
    rootEl.appendChild(eventDisplayEl);

    // 3D WORKPLANE GRID & AXES (10m x 10m centered at 0, 0.02, -1.5)
    const workplaneGroup = document.createElement('a-entity');
    workplaneGroup.id = 'wp-workplane';

    const gridPlane = document.createElement('a-plane');
    gridPlane.id = 'wp-grid-plane';
    gridPlane.setAttribute('width', '10');
    gridPlane.setAttribute('height', '10');
    gridPlane.setAttribute('position', `0 0.02 ${GRID_CENTER_Z}`);
    gridPlane.setAttribute('rotation', '-90 0 0');
    gridPlane.setAttribute('class', 'interactive');
    gridPlane.setAttribute('material', 'color: #ffffff; roughness: 0.65; opacity: 0.98');
    applyTinkercadGridTexture(gridPlane);
    gridPlane.addEventListener('click', (evt) => {
      const pt = evt.detail?.intersection?.point;
      const rawPt = pt ? { x: Math.round(pt.x * 2) / 2, y: state.placementHeight, z: Math.round(pt.z * 2) / 2 } : { x: 0, y: state.placementHeight, z: GRID_CENTER_Z };
      const clampedPt = clampInteractionPosition(rawPt, GRID_CENTER_Z);
      const gx = clampedPt.x;
      const gz = clampedPt.z;
      if (state.placementMode === 'preview') {
        state.pendingSpot = { x: gx, z: gz };
        updateGhostPreview();
        pushEventLog('aim', 'wp-grid', `Spot (${gx}, ${state.placementHeight}, ${gz}) ready — Confirm Placement!`);
        if (activeSidebarContainer) renderControls(activeSidebarContainer);
      } else {
        placeShapeAt(gx, state.placementHeight, gz);
      }
    });
    workplaneGroup.appendChild(gridPlane);

    // Border frame around grid
    const border = document.createElement('a-box');
    border.setAttribute('width', '10.2');
    border.setAttribute('height', '0.04');
    border.setAttribute('depth', '10.2');
    border.setAttribute('position', `0 0.005 ${GRID_CENTER_Z}`);
    border.setAttribute('material', 'color: #7dd3fc');
    workplaneGroup.appendChild(border);

    // Visible X, Y, Z Axes
    const axX = document.createElement('a-box');
    axX.id = 'wp-axis-x';
    axX.setAttribute('width', '10.4');
    axX.setAttribute('height', '0.045');
    axX.setAttribute('depth', '0.045');
    axX.setAttribute('position', `0 0.05 ${GRID_CENTER_Z}`);
    axX.setAttribute('material', 'color: #ef4444; shader: flat');
    workplaneGroup.appendChild(axX);

    const axY = document.createElement('a-box');
    axY.id = 'wp-axis-y';
    axY.setAttribute('width', '0.045');
    axY.setAttribute('height', '4.2');
    axY.setAttribute('depth', '0.045');
    axY.setAttribute('position', `0 2.1 ${GRID_CENTER_Z}`);
    axY.setAttribute('material', 'color: #10b981; shader: flat');
    workplaneGroup.appendChild(axY);

    const axZ = document.createElement('a-box');
    axZ.id = 'wp-axis-z';
    axZ.setAttribute('width', '0.045');
    axZ.setAttribute('height', '0.045');
    axZ.setAttribute('depth', '10.4');
    axZ.setAttribute('position', `0 0.05 ${GRID_CENTER_Z}`);
    axZ.setAttribute('material', 'color: #3b82f6; shader: flat');
    workplaneGroup.appendChild(axZ);

    [
      { text: '+X', pos: '5.35 0.35 -1.5', col: '#fca5a5' },
      { text: '-X', pos: '-5.35 0.35 -1.5', col: '#fca5a5' },
      { text: '+Y (Height)', pos: '0 4.45 -1.5', col: '#6ee7b7' },
      { text: '+Z', pos: '0 0.35 3.8', col: '#93c5fd' },
      { text: '-Z', pos: '0 0.35 -6.8', col: '#93c5fd' }
    ].forEach((lbl) => {
      const t = document.createElement('a-text');
      t.setAttribute('value', lbl.text);
      t.setAttribute('position', lbl.pos);
      t.setAttribute('align', 'center');
      t.setAttribute('width', '4.5');
      t.setAttribute('color', lbl.col);
      t.setAttribute('face-camera', '');
      workplaneGroup.appendChild(t);
    });

    // Floating 3D Confirm Placement Button (for Touch / VR Gaze without keyboard)
    const confirmBtn3D = document.createElement('a-box');
    confirmBtn3D.id = 'wp-confirm-3d-btn';
    confirmBtn3D.setAttribute('width', '1.8');
    confirmBtn3D.setAttribute('height', '0.45');
    confirmBtn3D.setAttribute('depth', '0.25');
    confirmBtn3D.setAttribute('position', '4.2 1.1 3.85');
    confirmBtn3D.setAttribute('class', 'interactive');
    confirmBtn3D.setAttribute('interactive-hover', 'scaleBoost: 1.07');
    confirmBtn3D.setAttribute('material', 'color: #10b981; emissive: #059669; emissiveIntensity: 0.4');
    confirmBtn3D.addEventListener('click', () => {
      placeShapeAt(state.pendingSpot.x, state.placementHeight, state.pendingSpot.z);
    });
    const confirmTxt = document.createElement('a-text');
    confirmTxt.setAttribute('value', 'CONFIRM PLACE');
    confirmTxt.setAttribute('position', '0 0 0.14');
    confirmTxt.setAttribute('align', 'center');
    confirmTxt.setAttribute('width', '3.5');
    confirmTxt.setAttribute('color', '#ffffff');
    confirmBtn3D.appendChild(confirmTxt);
    workplaneGroup.appendChild(confirmBtn3D);

    // Ghost placement marker
    ghostEl = document.createElement('a-entity');
    ghostEl.id = 'wp-placement-ghost';
    ghostEl.setAttribute('geometry', { primitive: state.activePrimitive });
    ghostEl.setAttribute('material', 'color: #06b6d4; opacity: 0.42; transparent: true; wireframe: true');
    ghostEl.setAttribute('visible', 'false');
    workplaneGroup.appendChild(ghostEl);

    // Selection Highlight Ring
    selectionRingEl = document.createElement('a-ring');
    selectionRingEl.id = 'wp-selection-ring';
    selectionRingEl.setAttribute('radius-inner', '0.68');
    selectionRingEl.setAttribute('radius-outer', '0.82');
    selectionRingEl.setAttribute('rotation', '-90 0 0');
    selectionRingEl.setAttribute('material', 'color: #f59e0b; emissive: #f59e0b; shader: flat; side: double');
    selectionRingEl.setAttribute('animation', 'property: scale; from: 0.94 0.94 1; to: 1.12 1.12 1; dir: alternate; loop: true; dur: 650');
    workplaneGroup.appendChild(selectionRingEl);

    // Placed objects container
    objectsMountEl = document.createElement('a-entity');
    objectsMountEl.id = 'wp-objects-mount';
    workplaneGroup.appendChild(objectsMountEl);

    rootEl.appendChild(workplaneGroup);
    renderAllWorkplaneObjects();
    updateGhostPreview();
    rootEl.appendChild(createReturnPortal('0 0 8.6', '0 180 0'));
  }

  function renderControls(container) {
    activeSidebarContainer = container;
    container.innerHTML = '';
    const sel = getSelected();

    // Top Sub-Tabs: Workplane Tools | Animation Builder | Live Code Editor
    const tabRow = document.createElement('div');
    tabRow.className = 'btn-row';
    [
      { id: 'tools', label: '1. Interaction Zone & Props' },
      { id: 'anim', label: '2. Animation & Events' },
      { id: 'code', label: '3. Live Code Editor' }
    ].forEach((t) => {
      const b = document.createElement('button');
      b.className = `btn btn-sm ${state.activeTab === t.id ? 'btn-primary' : 'btn-secondary'}`;
      b.textContent = t.label;
      b.addEventListener('click', () => {
        state.activeTab = t.id;
        renderControls(container);
      });
      tabRow.appendChild(b);
    });
    container.appendChild(tabRow);

    if (state.activeTab === 'tools') {
      // Shape Palette & Grid Placement
      const palCard = document.createElement('div');
      palCard.className = 'panel-section';
      palCard.innerHTML = `
        <h4>Shape Palette & Grid Placement</h4>
        <div class="palette-grid">
          ${SHAPES.map(
            (sh) => `<button class="btn btn-sm ${state.activePrimitive === sh ? 'btn-primary' : 'btn-secondary'}" data-shape="${sh}">${sh}</button>`
          ).join('')}
        </div>
        <div class="control-row">
          <div class="control-label"><span>Placement Height (Y)</span><strong id="wp-height-val">${state.placementHeight.toFixed(1)} m</strong></div>
          <input type="range" id="wp-height-sl" min="0.2" max="3.5" step="0.1" value="${state.placementHeight}" />
        </div>
        <div class="btn-row">
          <button class="btn btn-sm ${state.placementMode === 'instant' ? 'btn-accent' : 'btn-secondary'}" id="wp-mode-instant">Tap Grid = Place</button>
          <button class="btn btn-sm ${state.placementMode === 'preview' ? 'btn-accent' : 'btn-secondary'}" id="wp-mode-preview">Preview & Confirm</button>
        </div>
        <div class="btn-row">
          <button class="btn btn-sm btn-primary" id="wp-confirm-place-btn">Confirm Placement (${state.activePrimitive})</button>
        </div>
      `;
      container.appendChild(palCard);

      palCard.querySelectorAll('[data-shape]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.activePrimitive = btn.dataset.shape;
          state.placementHeight = defaultYFor(state.activePrimitive);
          updateGhostPreview();
          renderControls(container);
        });
      });
      palCard.querySelector('#wp-height-sl').addEventListener('input', (e) => {
        state.placementHeight = parseFloat(e.target.value);
        palCard.querySelector('#wp-height-val').textContent = `${state.placementHeight.toFixed(1)} m`;
        updateGhostPreview();
      });
      palCard.querySelector('#wp-mode-instant').addEventListener('click', () => {
        state.placementMode = 'instant';
        updateGhostPreview();
        renderControls(container);
      });
      palCard.querySelector('#wp-mode-preview').addEventListener('click', () => {
        state.placementMode = 'preview';
        updateGhostPreview();
        renderControls(container);
      });
      palCard.querySelector('#wp-confirm-place-btn').addEventListener('click', () => {
        placeShapeAt(state.pendingSpot.x, state.placementHeight, state.pendingSpot.z);
      });

      // Selection & Object Management
      const selCard = document.createElement('div');
      selCard.className = 'panel-section';
      selCard.innerHTML = `
        <h4>Object Manager ${sel ? `— ${sel.name}` : ''}</h4>
        <select class="ui-select" id="wp-object-select">
          ${
            state.objects.length
              ? state.objects.map((o) => `<option value="${o.id}" ${o.id === state.selectedId ? 'selected' : ''}>${o.name} (${o.primitive})</option>`).join('')
              : '<option value="">No objects in interaction zone</option>'
          }
        </select>
        <div class="btn-row">
          <button class="btn btn-sm btn-secondary" id="wp-dup-btn" ${!sel ? 'disabled' : ''}>Duplicate</button>
          <button class="btn btn-sm btn-secondary" id="wp-del-btn" ${!sel ? 'disabled' : ''}>Delete</button>
          <button class="btn btn-sm btn-accent" id="wp-reset-btn">Reset Interaction Zone</button>
        </div>
      `;
      container.appendChild(selCard);

      selCard.querySelector('#wp-object-select').addEventListener('change', (e) => {
        state.selectedId = e.target.value;
        updateSelectionRing();
        renderControls(container);
      });
      selCard.querySelector('#wp-dup-btn').addEventListener('click', duplicateSelected);
      selCard.querySelector('#wp-del-btn').addEventListener('click', deleteSelected);
      selCard.querySelector('#wp-reset-btn').addEventListener('click', resetWorkplane);

      // Selected Object Transform, Colour & Label
      if (sel) {
        const propCard = document.createElement('div');
        propCard.className = 'panel-section';
        propCard.innerHTML = `
          <h4>Transform, Colour & Label</h4>
          <div style="font-size:0.75rem; color:#94a3b8;">Position (m)</div>
          <div class="xyz-grid">
            <label class="xyz-cell"><span>X</span><input type="number" step="0.2" id="wp-pos-x" value="${sel.position.x}" /></label>
            <label class="xyz-cell"><span>Y</span><input type="number" step="0.2" id="wp-pos-y" value="${sel.position.y}" /></label>
            <label class="xyz-cell"><span>Z</span><input type="number" step="0.2" id="wp-pos-z" value="${sel.position.z}" /></label>
          </div>
          <div style="font-size:0.75rem; color:#94a3b8;">Rotation (deg)</div>
          <div class="xyz-grid">
            <label class="xyz-cell"><span>X</span><input type="number" step="15" id="wp-rot-x" value="${sel.rotation.x}" /></label>
            <label class="xyz-cell"><span>Y</span><input type="number" step="15" id="wp-rot-y" value="${sel.rotation.y}" /></label>
            <label class="xyz-cell"><span>Z</span><input type="number" step="15" id="wp-rot-z" value="${sel.rotation.z}" /></label>
          </div>
          <div style="font-size:0.75rem; color:#94a3b8;">Scale</div>
          <div class="xyz-grid">
            <label class="xyz-cell"><span>X</span><input type="number" step="0.1" min="0.1" id="wp-scl-x" value="${sel.scale.x}" /></label>
            <label class="xyz-cell"><span>Y</span><input type="number" step="0.1" min="0.1" id="wp-scl-y" value="${sel.scale.y}" /></label>
            <label class="xyz-cell"><span>Z</span><input type="number" step="0.1" min="0.1" id="wp-scl-z" value="${sel.scale.z}" /></label>
          </div>
          <div class="swatch-row">
            <input type="color" id="wp-color-picker" value="${sel.color.startsWith('#') ? sel.color : '#06b6d4'}" style="width:36px; height:28px; border:none; background:none; cursor:pointer;" />
            ${SWATCHES.map((c) => `<button class="swatch-btn" data-swatch="${c}" style="background:${c};" aria-label="Color ${c}"></button>`).join('')}
          </div>
          <div class="control-row">
            <label class="control-label"><span>3D Text Label (&lt;a-text&gt;)</span></label>
            <input class="ui-input" type="text" id="wp-label-input" placeholder="e.g. Sensor Node" value="${sel.labelText || ''}" />
          </div>
        `;
        container.appendChild(propCard);

        const bindVec = (prefix, targetObj, minVal = -Infinity) => {
          ['x', 'y', 'z'].forEach((ax) => {
            propCard.querySelector(`#${prefix}-${ax}`).addEventListener('input', (e) => {
              const v = parseFloat(e.target.value);
              if (!Number.isFinite(v) || v < minVal) return;
              targetObj[ax] = v;
              syncObjectEntity(sel);
              onSkillExplored('int-color-scale');
            });
          });
        };
        bindVec('wp-pos', sel.position);
        bindVec('wp-rot', sel.rotation);
        bindVec('wp-scl', sel.scale, 0.1);

        propCard.querySelector('#wp-color-picker').addEventListener('input', (e) => {
          sel.color = e.target.value;
          syncObjectEntity(sel);
          onSkillExplored('int-color-scale');
        });
        propCard.querySelectorAll('[data-swatch]').forEach((sw) => {
          sw.addEventListener('click', () => {
            sel.color = sw.dataset.swatch;
            propCard.querySelector('#wp-color-picker').value = sel.color;
            syncObjectEntity(sel);
            onSkillExplored('int-color-scale');
          });
        });
        propCard.querySelector('#wp-label-input').addEventListener('input', (e) => {
          sel.labelText = e.target.value;
          syncObjectEntity(sel);
        });
      }
    } else if (state.activeTab === 'anim') {
      // Animation Builder + Presets + Click/Hover/Gaze Event Assignment
      const anim = sel?.animation || {
        property: 'rotation',
        from: '0 0 0',
        to: '0 360 0',
        dur: 4000,
        easing: 'linear',
        loop: true,
        dir: 'normal',
        playing: false
      };

      const animCard = document.createElement('div');
      animCard.className = 'panel-section';
      animCard.innerHTML = `
        <h4>Animation Builder ${sel ? `(${sel.name})` : ''}</h4>
        <div class="btn-row">
          <button class="btn btn-sm btn-secondary" data-preset="spin-box" ${!sel ? 'disabled' : ''}>Spinning Box</button>
          <button class="btn btn-sm btn-secondary" data-preset="bounce-sphere" ${!sel ? 'disabled' : ''}>Bouncing Sphere</button>
          <button class="btn btn-sm btn-secondary" data-preset="pulse" ${!sel ? 'disabled' : ''}>Pulsing Object</button>
        </div>
        ${
          sel
            ? `
          <div class="metric-grid">
            <div class="control-row">
              <label class="control-label"><span>Property</span></label>
              <select class="ui-select" id="wp-anim-prop">
                <option value="rotation" ${anim.property === 'rotation' ? 'selected' : ''}>rotation</option>
                <option value="position" ${anim.property === 'position' ? 'selected' : ''}>position</option>
                <option value="scale" ${anim.property === 'scale' ? 'selected' : ''}>scale</option>
              </select>
            </div>
            <div class="control-row">
              <label class="control-label"><span>Duration (ms)</span></label>
              <input class="ui-input" type="number" id="wp-anim-dur" min="100" max="60000" step="100" value="${anim.dur}" />
            </div>
            <div class="control-row">
              <label class="control-label"><span>Easing</span></label>
              <select class="ui-select" id="wp-anim-easing">
                <option value="linear" ${anim.easing === 'linear' ? 'selected' : ''}>linear</option>
                <option value="easeInQuad" ${anim.easing === 'easeInQuad' ? 'selected' : ''}>ease-in</option>
                <option value="easeOutQuad" ${anim.easing === 'easeOutQuad' ? 'selected' : ''}>ease-out</option>
                <option value="easeInOutQuad" ${anim.easing === 'easeInOutQuad' ? 'selected' : ''}>ease-in-out</option>
              </select>
            </div>
            <div class="control-row">
              <label class="control-label"><span>Direction (dir)</span></label>
              <select class="ui-select" id="wp-anim-dir">
                <option value="normal" ${anim.dir === 'normal' ? 'selected' : ''}>normal</option>
                <option value="reverse" ${anim.dir === 'reverse' ? 'selected' : ''}>reverse</option>
                <option value="alternate" ${anim.dir === 'alternate' ? 'selected' : ''}>alternate</option>
              </select>
            </div>
          </div>
          <div class="control-row">
            <label class="control-label"><span>From (X Y Z)</span></label>
            <input class="ui-input" type="text" id="wp-anim-from" value="${anim.from}" />
          </div>
          <div class="control-row">
            <label class="control-label"><span>To (X Y Z)</span></label>
            <input class="ui-input" type="text" id="wp-anim-to" value="${anim.to}" />
          </div>
          <label class="checkbox-row">
            <input type="checkbox" id="wp-anim-loop" ${anim.loop ? 'checked' : ''} />
            <span id="wp-anim-loop-lbl">Loop repetition (loop: ${anim.loop ? 'true' : 'false'})</span>
          </label>
          <div class="btn-row">
            <button class="btn btn-sm btn-primary" id="wp-anim-play">Play</button>
            <button class="btn btn-sm btn-secondary" id="wp-anim-pause">Pause</button>
            <button class="btn btn-sm btn-secondary" id="wp-anim-restart">Restart</button>
            <button class="btn btn-sm btn-accent" id="wp-anim-remove">Remove</button>
          </div>
        `
            : '<p class="panel-note">Select or place a shape first.</p>'
        }
      `;
      container.appendChild(animCard);

      animCard.querySelectorAll('[data-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          applyAnimationPreset(btn.dataset.preset);
          renderControls(container);
        });
      });

      if (sel) {
        const commitAnimForm = (playingFlag, restart = false) => {
          const fromStr = animCard.querySelector('#wp-anim-from').value;
          const toStr = animCard.querySelector('#wp-anim-to').value;
          const fromVec = parseVec3(fromStr);
          const toVec = parseVec3(toStr);
          if (!fromVec || !toVec) {
            pushEventLog('error', sel.id, 'Invalid from/to X Y Z vector');
            return;
          }
          const durVal = Math.max(100, parseInt(animCard.querySelector('#wp-anim-dur').value, 10) || 2000);
          sel.animation = {
            property: animCard.querySelector('#wp-anim-prop').value,
            from: formatVec3(fromVec),
            to: formatVec3(toVec),
            dur: durVal,
            easing: normalizeEasing(animCard.querySelector('#wp-anim-easing').value) || 'linear',
            loop: animCard.querySelector('#wp-anim-loop').checked,
            dir: animCard.querySelector('#wp-anim-dir').value,
            playing: playingFlag
          };
          syncObjectEntity(sel, restart);
        };

        ['#wp-anim-prop', '#wp-anim-dur', '#wp-anim-easing', '#wp-anim-dir', '#wp-anim-from', '#wp-anim-to', '#wp-anim-loop'].forEach((id) => {
          animCard.querySelector(id).addEventListener('change', () => {
            const loopLbl = animCard.querySelector('#wp-anim-loop-lbl');
            if (loopLbl) loopLbl.textContent = `Loop repetition (loop: ${animCard.querySelector('#wp-anim-loop').checked ? 'true' : 'false'})`;
            commitAnimForm(sel.animation ? sel.animation.playing : true, true);
          });
        });

        animCard.querySelector('#wp-anim-play').addEventListener('click', () => {
          commitAnimForm(true, !sel.animation);
          renderControls(container);
        });
        animCard.querySelector('#wp-anim-pause').addEventListener('click', () => {
          if (sel.animation) {
            sel.animation.playing = false;
            syncObjectEntity(sel, false);
          }
        });
        animCard.querySelector('#wp-anim-restart').addEventListener('click', () => {
          commitAnimForm(true, true);
        });
        animCard.querySelector('#wp-anim-remove').addEventListener('click', () => {
          sel.animation = null;
          syncObjectEntity(sel, false);
          renderControls(container);
        });
      }

      // Click / Hover / Gaze Event Assignment + Gaze Simulation Mode
      const evtCard = document.createElement('div');
      evtCard.className = 'panel-section';
      evtCard.innerHTML = `
        <h4>Input Events & Gaze Mode</h4>
        <button class="btn btn-sm ${state.gazeSimEnabled ? 'btn-primary' : 'btn-secondary'}" id="int-gaze-toggle">
          ${state.gazeSimEnabled ? 'Gaze Mode: ON (1.3s Fuse Ring)' : 'Enable Gaze Simulation Mode'}
        </button>
        ${
          sel
            ? `
          <div class="metric-grid">
            <div class="control-row">
              <label class="control-label"><span>Trigger Event</span></label>
              <select class="ui-select" id="wp-evt-select">
                <option value="none" ${sel.eventType === 'none' ? 'selected' : ''}>None</option>
                <option value="click" ${sel.eventType === 'click' ? 'selected' : ''}>Click</option>
                <option value="mouseenter" ${sel.eventType === 'mouseenter' ? 'selected' : ''}>Hover (Mouse Enter)</option>
                <option value="gaze" ${sel.eventType === 'gaze' ? 'selected' : ''}>Gaze (1.3s Dwell)</option>
              </select>
            </div>
            <div class="control-row">
              <label class="control-label"><span>Action</span></label>
              <select class="ui-select" id="wp-act-select">
                <option value="cycle-color" ${sel.action === 'cycle-color' ? 'selected' : ''}>Change Colour</option>
                <option value="grow" ${sel.action === 'grow' ? 'selected' : ''}>Resize (+ Grow)</option>
                <option value="shrink" ${sel.action === 'shrink' ? 'selected' : ''}>Resize (- Shrink)</option>
                <option value="toggle-animation" ${sel.action === 'toggle-animation' ? 'selected' : ''}>Start / Toggle Animation</option>
                <option value="pulse-jump" ${sel.action === 'pulse-jump' ? 'selected' : ''}>Levitate / Drop</option>
              </select>
            </div>
          </div>
        `
            : ''
        }
        <div id="int-event-log-list" style="font-family:var(--font-mono); font-size:0.73rem; color:#cbd5e1; max-height:115px; overflow-y:auto;">
          ${state.eventLogs.map((item) => `<div style="padding:3px 0; border-bottom:1px solid rgba(148,163,184,0.12);">${item}</div>`).join('')}
        </div>
      `;
      logListContainer = evtCard.querySelector('#int-event-log-list');
      container.appendChild(evtCard);

      evtCard.querySelector('#int-gaze-toggle').addEventListener('click', () => {
        state.gazeSimEnabled = !state.gazeSimEnabled;
        setGazeMode(state.gazeSimEnabled);
        onSkillExplored('int-cursor-gaze');
        renderControls(container);
      });

      if (sel) {
        const updateEvt = () => {
          sel.eventType = evtCard.querySelector('#wp-evt-select').value;
          sel.action = evtCard.querySelector('#wp-act-select').value;
          if (sel.eventType === 'gaze' && !state.gazeSimEnabled) {
            state.gazeSimEnabled = true;
            setGazeMode(true);
          }
          syncObjectEntity(sel);
          onSkillExplored('int-events');
        };
        evtCard.querySelector('#wp-evt-select').addEventListener('change', updateEvt);
        evtCard.querySelector('#wp-act-select').addEventListener('change', updateEvt);
      }
    } else {
      // Live Editable A-Frame Markup Editor
      const codeCard = document.createElement('div');
      codeCard.className = 'panel-section';
      codeCard.innerHTML = `
        <h4>Live A-Frame Code Editor ${sel ? `— ${sel.name}` : ''}</h4>
        <p class="panel-note">Edit the selected shape's A-Frame markup and press <strong>Apply Code</strong> to update the 3D scene immediately.</p>
        <textarea id="wp-code-editor" class="code-editor" spellcheck="false" ${!sel ? 'disabled' : ''}></textarea>
        <div id="wp-code-error" class="code-error-box ${state.codeError ? '' : 'hidden'}"></div>
        <div class="btn-row">
          <button class="btn btn-sm btn-primary" id="wp-code-apply" ${!sel ? 'disabled' : ''}>Apply Code</button>
          <button class="btn btn-sm btn-secondary" id="wp-code-copy" ${!sel ? 'disabled' : ''}>Copy Code</button>
          <button class="btn btn-sm btn-accent" id="wp-code-reset" ${!sel ? 'disabled' : ''}>Reset Code</button>
        </div>
      `;
      container.appendChild(codeCard);

      const editorEl = codeCard.querySelector('#wp-code-editor');
      const errorEl = codeCard.querySelector('#wp-code-error');
      errorEl.textContent = state.codeError || '';
      if (sel) {
        editorEl.value = buildWorkplaneMarkup(sel);

        codeCard.querySelector('#wp-code-apply').addEventListener('click', () => {
          try {
            const parsed = parseSafeWorkplaneMarkup(editorEl.value);
            sel.primitive = parsed.primitive;
            sel.position = parsed.position;
            sel.rotation = parsed.rotation;
            sel.scale = parsed.scale;
            sel.color = parsed.color;
            sel.labelText = parsed.labelText;
            sel.animation = parsed.animation;
            sel.eventType = parsed.eventType;
            sel.action = parsed.action;
            state.codeError = '';
            errorEl.classList.add('hidden');
            syncObjectEntity(sel, true);
            onSkillExplored('int-builder');
            pushEventLog('code', sel.id, 'Applied edited A-Frame markup');
          } catch (err) {
            state.codeError = err.message || 'Invalid A-Frame markup.';
            errorEl.textContent = state.codeError;
            errorEl.classList.remove('hidden');
          }
        });

        codeCard.querySelector('#wp-code-copy').addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(editorEl.value);
            pushEventLog('copy', sel.id, 'Copied A-Frame markup');
          } catch {
            editorEl.select();
          }
        });

        codeCard.querySelector('#wp-code-reset').addEventListener('click', () => {
          state.codeError = '';
          errorEl.classList.add('hidden');
          editorEl.value = buildWorkplaneMarkup(sel);
        });
      }
    }
  }

  return {
    id: 'interaction',
    spawnPosition: '0 0 6.8',
    bounds: 10.5,
    build: buildScene,
    renderControls,
    onLabEvent: pushEventLog
  };
}
