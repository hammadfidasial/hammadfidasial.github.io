import gsap from 'gsap';

const DEG2RAD = Math.PI / 180;
let THREE = null;

// Simplified geographical polygons [lon, lat] for crisp procedural dark Earth rendering
const CONTINENTS = [
  // North & Central America
  [
    [-168, 65], [-160, 71], [-135, 69], [-120, 74], [-95, 74], [-80, 68],
    [-64, 62], [-55, 52], [-66, 44], [-75, 36], [-81, 25], [-83, 30],
    [-90, 29], [-97, 26], [-96, 19], [-88, 21], [-83, 10], [-78, 8],
    [-85, 11], [-94, 15], [-105, 20], [-112, 28], [-117, 32], [-124, 41],
    [-125, 49], [-136, 58], [-152, 60], [-166, 60],
  ],
  // Greenland
  [
    [-52, 60], [-42, 60], [-22, 70], [-18, 81], [-50, 83], [-70, 77], [-55, 68],
  ],
  // South America
  [
    [-78, 9], [-72, 12], [-62, 10], [-50, 1], [-35, -6], [-39, -15],
    [-42, -23], [-52, -33], [-62, -41], [-67, -54], [-73, -53], [-75, -43],
    [-71, -30], [-70, -18], [-81, -5], [-79, 2],
  ],
  // Africa
  [
    [-6, 36], [10, 37], [12, 33], [25, 32], [32, 31], [35, 26], [43, 12],
    [51, 12], [45, 2], [40, -10], [35, -24], [28, -33], [18, -35], [14, -22],
    [12, -6], [9, 4], [2, 6], [-8, 5], [-17, 15], [-16, 24], [-9, 32],
  ],
  // Madagascar
  [[44, -25], [47, -25], [50, -13], [44, -17]],
  // Europe & Asia (including detailed Arabian Peninsula, Pakistan & India)
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [9, 58], [5, 61],
    [15, 68], [28, 71], [44, 67], [68, 71], [104, 77], [140, 73], [178, 66],
    [162, 55], [142, 53], [135, 44], [129, 35], [124, 38], [120, 34], [122, 29],
    [114, 22], [108, 20], [109, 12], [103, 2], [100, 13], [96, 16], [91, 22],
    [85, 19], [80, 13], [77, 8], [73, 18], [69, 22], [67, 25], [61, 25],
    [57, 26], [51, 26], [48, 29], [56, 22], [53, 16], [44, 13], [39, 21],
    [35, 29], [36, 36], [27, 37], [26, 41], [23, 38], [19, 40], [13, 45],
    [16, 40], [12, 42], [6, 43], [0, 39], [-5, 36],
  ],
  // UK & Ireland
  [[-6, 50], [1, 51], [-2, 58], [-6, 57]],
  // Sri Lanka
  [[80, 9], [82, 7], [80, 6]],
  // Japan
  [[130, 31], [136, 34], [141, 38], [145, 44], [140, 41], [135, 35]],
  // Borneo / Sumatra / Java / New Guinea
  [[95, 5], [105, -6], [114, -8], [105, -2]],
  [[109, 2], [118, 6], [118, -3], [111, -3]],
  [[131, -2], [141, -3], [150, -10], [139, -8]],
  // Australia
  [
    [114, -22], [129, -14], [136, -12], [142, -11], [153, -26], [150, -37],
    [140, -38], [131, -32], [115, -34], [114, -26],
  ],
  // New Zealand
  [[167, -46], [174, -41], [178, -37], [173, -35], [171, -43]],
];

function createEarthTexture(multanLat, multanLon) {
  const w = 2048;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Deep slate-obsidian ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, h);
  oceanGrad.addColorStop(0, '#0f1116');
  oceanGrad.addColorStop(0.5, '#14171f');
  oceanGrad.addColorStop(1, '#0f1116');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle 15-degree graticule grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
  ctx.lineWidth = 1;
  for (let lon = -180; lon <= 180; lon += 15) {
    const x = ((lon + 180) / 360) * w;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = ((90 - lat) / 180) * h;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Landmasses
  ctx.fillStyle = '#232834';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';

  CONTINENTS.forEach((poly) => {
    ctx.beginPath();
    poly.forEach(([lon, lat], idx) => {
      const x = ((lon + 180) / 360) * w;
      const y = ((90 - lat) / 180) * h;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // Highlight Multan surface halo on the map texture
  const mx = ((multanLon + 180) / 360) * w;
  const my = ((90 - multanLat) / 180) * h;
  const halo = ctx.createRadialGradient(mx, my, 2, mx, my, 48);
  halo.addColorStop(0, 'rgba(69, 92, 233, 0.95)');
  halo.addColorStop(0.35, 'rgba(69, 92, 233, 0.4)');
  halo.addColorStop(1, 'rgba(69, 92, 233, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(mx, my, 48, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function latLonToVector3(lat, lon, radius) {
  const phi = (lon + 180) * DEG2RAD;
  const theta = (90 - lat) * DEG2RAD;
  return {
    x: -radius * Math.cos(phi) * Math.sin(theta),
    y: radius * Math.cos(theta),
    z: radius * Math.sin(phi) * Math.sin(theta),
  };
}

/**
 * Interactive 3D Earth Globe Modal centered on Multan, Pakistan (30.1575° N, 71.5249° E).
 * Uses Three.js WebGL globe with drag inertia, 3D-to-2D projected floating Multan pin,
 * "Back to Multan" reset, and Escape / close button handling.
 * @param {Object} options
 * @param {number} [options.lat=30.1575]
 * @param {number} [options.lon=71.5249]
 * @param {import('lenis').default} [options.lenis]
 */
export function initGlobeModal({ lat = 30.1575, lon = 71.5249, lenis } = {}) {
  const modal = document.getElementById('globe-modal');
  const stage = document.getElementById('globe-stage');
  const canvas = document.getElementById('globe-canvas');
  const pinEl = document.getElementById('globe-multan-pin');
  const closeBtn = document.getElementById('globe-close-btn');
  const resetBtn = document.getElementById('globe-reset-btn');

  if (!modal || !stage || !canvas || !pinEl) return { open: () => {}, close: () => {} };

  const RADIUS = 1.08;
  const multanCoords = latLonToVector3(lat, lon, RADIUS);
  const targetRotY = -Math.atan2(multanCoords.x, multanCoords.z);
  const targetRotX = lat * DEG2RAD;

  let isOpen = false;
  let initialized = false;
  let renderer = null;
  let scene = null;
  let camera = null;
  let globeGroup = null;
  let multanVec = null;
  let beaconRing = null;
  let rafId = null;

  let rotX = targetRotX;
  let rotY = targetRotY;
  let velX = 0;
  let velY = 0;
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let resetTween = null;

  const setupThree = async () => {
    if (initialized) return;
    initialized = true;

    try {
      THREE = await import('three');
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    } catch {
      return;
    }

    multanVec = new THREE.Vector3(multanCoords.x, multanCoords.y, multanCoords.z);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(42, stage.clientWidth / stage.clientHeight || 1, 0.1, 100);
    camera.position.set(0, 0, 3.25);

    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
    keyLight.position.set(3.5, 2.2, 4.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x455ce9, 1.35);
    rimLight.position.set(-4, -1.5, -2.5);
    scene.add(rimLight);

    globeGroup = new THREE.Group();
    globeGroup.rotation.order = 'YXZ';
    globeGroup.rotation.set(rotX, rotY, 0);
    scene.add(globeGroup);

    // Main Earth sphere
    const earthGeom = new THREE.SphereGeometry(RADIUS, 64, 48);
    const earthTex = createEarthTexture(lat, lon);
    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTex,
      roughness: 0.78,
      metalness: 0.12,
    });
    globeGroup.add(new THREE.Mesh(earthGeom, earthMat));

    // Subtle atmospheric outer halo
    const atmoGeom = new THREE.SphereGeometry(RADIUS * 1.055, 48, 36);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: 0x455ce9,
      transparent: true,
      opacity: 0.08,
      side: THREE.BackSide,
    });
    scene.add(new THREE.Mesh(atmoGeom, atmoMat));

    // 3D Multan surface dot + ring oriented along surface normal
    const normal = multanVec.clone().normalize();
    const dotGeom = new THREE.SphereGeometry(0.022, 16, 16);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const dotMesh = new THREE.Mesh(dotGeom, dotMat);
    dotMesh.position.copy(multanVec).addScaledVector(normal, 0.008);
    globeGroup.add(dotMesh);

    const ringGeom = new THREE.RingGeometry(0.036, 0.05, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x455ce9,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    beaconRing = new THREE.Mesh(ringGeom, ringMat);
    beaconRing.position.copy(multanVec).addScaledVector(normal, 0.012);
    beaconRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
    globeGroup.add(beaconRing);

    handleResize();
  };

  const handleResize = () => {
    if (!renderer || !camera || !stage) return;
    const width = stage.clientWidth || window.innerWidth;
    const height = stage.clientHeight || window.innerHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };

  const updatePinProjection = () => {
    if (!globeGroup || !camera || !stage || !multanVec) return;
    globeGroup.updateMatrixWorld();

    const worldPos = multanVec.clone().applyMatrix4(globeGroup.matrixWorld);
    const worldNormal = worldPos.clone().normalize();
    const viewDir = camera.position.clone().sub(worldPos).normalize();
    const facing = worldNormal.dot(viewDir);

    const projected = worldPos.clone().project(camera);
    const rect = stage.getBoundingClientRect();
    const sx = (projected.x * 0.5 + 0.5) * rect.width;
    const sy = (-projected.y * 0.5 + 0.5) * rect.height;

    pinEl.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -120%)`;

    if (facing > 0.12) {
      pinEl.style.opacity = String(Math.min(1, (facing - 0.12) * 3.5));
      pinEl.style.pointerEvents = 'auto';
    } else {
      pinEl.style.opacity = '0';
      pinEl.style.pointerEvents = 'none';
    }
  };

  const renderLoop = (now) => {
    if (!isOpen) return;
    rafId = requestAnimationFrame(renderLoop);

    if (!isDragging && !resetTween) {
      rotY += velY;
      rotX = Math.max(-1.2, Math.min(1.2, rotX + velX));
      velX *= 0.92;
      velY *= 0.92;
    }

    if (globeGroup) {
      globeGroup.rotation.set(rotX, rotY, 0);
    }

    if (beaconRing && !document.documentElement.classList.contains('motion-paused')) {
      const pulse = 1 + 0.35 * ((Math.sin(now * 0.004) + 1) * 0.5);
      beaconRing.scale.set(pulse, pulse, 1);
    }

    if (renderer && scene && camera) {
      renderer.render(scene, camera);
      updatePinProjection();
    }
  };

  const resetToMultan = () => {
    velX = 0;
    velY = 0;
    resetTween?.kill();

    // Shortest modular longitude delta so globe takes nearest path back to Multan
    const twoPi = Math.PI * 2;
    const deltaY = ((((targetRotY - rotY) % twoPi) + Math.PI * 3) % twoPi) - Math.PI;
    const state = { x: rotX, y: rotY };

    resetTween = gsap.to(state, {
      x: targetRotX,
      y: rotY + deltaY,
      duration: 0.95,
      ease: 'power3.inOut',
      onUpdate: () => {
        rotX = state.x;
        rotY = state.y;
      },
      onComplete: () => {
        rotX = targetRotX;
        rotY = targetRotY;
        resetTween = null;
      },
    });
  };

  const open = async () => {
    if (isOpen) return;
    isOpen = true;

    rotX = targetRotX;
    rotY = targetRotY;
    velX = 0;
    velY = 0;

    lenis?.stop();
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');

    gsap.fromTo(
      modal,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.4, ease: 'power2.out' }
    );

    await setupThree();
    if (!isOpen) return;

    handleResize();
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(renderLoop);
  };

  const close = () => {
    if (!isOpen) return;
    isOpen = false;
    cancelAnimationFrame(rafId);
    resetTween?.kill();
    resetTween = null;

    gsap.to(modal, {
      autoAlpha: 0,
      duration: 0.32,
      ease: 'power2.in',
      onComplete: () => {
        modal.classList.add('hidden');
        modal.setAttribute('aria-hidden', 'true');
        lenis?.start();
      },
    });
  };

  // Pointer drag interaction
  stage.addEventListener('pointerdown', (e) => {
    resetTween?.kill();
    resetTween = null;
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    velX = 0;
    velY = 0;
    stage.setPointerCapture?.(e.pointerId);
  });

  stage.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    const sensitivity = 0.0055;
    velY = dx * sensitivity;
    velX = dy * sensitivity;
    rotY += velY;
    rotX = Math.max(-1.2, Math.min(1.2, rotX + velX));
  });

  const endDrag = () => {
    isDragging = false;
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);

  closeBtn?.addEventListener('click', close);
  resetBtn?.addEventListener('click', resetToMultan);
  window.addEventListener('resize', () => {
    if (isOpen) handleResize();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) close();
  });

  // Delegate open clicks from hero globe pill/icon button
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-globe]');
    if (trigger) {
      e.preventDefault();
      open();
    }
  });

  return { open, close };
}
