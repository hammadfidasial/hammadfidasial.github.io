import gsap from 'gsap';

const DEG2RAD = Math.PI / 180;
let THREE = null;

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
 * Uses Three.js with the local NASA Blue Marble texture (./images/earth-day.webp),
 * studio lighting, exact Euler XYZ alignment centering Multan on the front face,
 * drag inertia, responsive mobile camera framing, and Lenis scroll lock.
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
  // In Euler 'XYZ' (R_x * R_y * R_z), R_y aligns longitude to +Z first, then R_x tilts latitude to center.
  const targetRotY = -Math.atan2(multanCoords.x, multanCoords.z);
  const targetRotX = (lat - 3) * DEG2RAD;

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

    // Bright natural studio lighting for crisp NASA Blue Marble oceans & continents
    const ambient = new THREE.AmbientLight(0xffffff, 1.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.15);
    keyLight.position.set(3.5, 2.0, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.9);
    rimLight.position.set(-4.0, -1.0, -2.5);
    scene.add(rimLight);

    globeGroup = new THREE.Group();
    globeGroup.rotation.order = 'XYZ';
    globeGroup.rotation.set(rotX, rotY, 0);
    scene.add(globeGroup);

    const earthGeom = new THREE.SphereGeometry(RADIUS, 64, 48);
    const loader = new THREE.TextureLoader();
    const earthTex = loader.load('./images/earth-day.webp');
    earthTex.colorSpace = THREE.SRGBColorSpace;
    earthTex.anisotropy = 4;

    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTex,
      roughness: 0.72,
      metalness: 0.06,
    });
    globeGroup.add(new THREE.Mesh(earthGeom, earthMat));

    // Subtle atmospheric outer glow
    const atmoGeom = new THREE.SphereGeometry(RADIUS * 1.048, 48, 36);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.12,
      side: THREE.BackSide,
    });
    scene.add(new THREE.Mesh(atmoGeom, atmoMat));

    // 3D Multan surface marker + pulse ring
    const normal = multanVec.clone().normalize();
    const dotGeom = new THREE.SphereGeometry(0.022, 16, 16);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const dotMesh = new THREE.Mesh(dotGeom, dotMat);
    dotMesh.position.copy(multanVec).addScaledVector(normal, 0.01);
    globeGroup.add(dotMesh);

    const ringGeom = new THREE.RingGeometry(0.036, 0.052, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x059669,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
    });
    beaconRing = new THREE.Mesh(ringGeom, ringMat);
    beaconRing.position.copy(multanVec).addScaledVector(normal, 0.014);
    beaconRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
    globeGroup.add(beaconRing);

    handleResize();
  };

  const handleResize = () => {
    if (!renderer || !camera || !stage) return;
    const width = stage.clientWidth || window.innerWidth;
    const height = stage.clientHeight || window.innerHeight;
    const aspect = width / height || 1;
    camera.aspect = aspect;
    camera.position.z = aspect < 1 ? Math.max(3.85, 3.05 / aspect) : 3.2;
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

    pinEl.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -122%)`;

    if (facing > 0.14) {
      pinEl.style.opacity = String(Math.min(1, (facing - 0.14) * 3.5));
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

    if (beaconRing && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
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

    const twoPi = Math.PI * 2;
    const deltaY = ((((targetRotY - rotY) % twoPi) + Math.PI * 3) % twoPi) - Math.PI;
    const state = { x: rotX, y: rotY };

    resetTween = gsap.to(state, {
      x: targetRotX,
      y: rotY + deltaY,
      duration: 0.9,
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
    modal.classList.add('flex');
    modal.setAttribute('aria-hidden', 'false');

    gsap.fromTo(
      modal,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.38, ease: 'power2.out' }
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
      duration: 0.3,
      ease: 'power2.in',
      onComplete: () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        modal.setAttribute('aria-hidden', 'true');
        lenis?.start();
      },
    });
  };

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

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-globe]');
    if (trigger) {
      e.preventDefault();
      open();
    }
  });

  return { open, close };
}
