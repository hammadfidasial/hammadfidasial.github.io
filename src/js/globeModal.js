import gsap from 'gsap';

const rad = Math.PI / 180;
const pi = Math.PI;
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const distance = 2;
const focalRatio = Math.sqrt(distance ** 2 - 1);

// NASA Earth Observatory, Blue Marble Next Generation with topography, August 2004.
// https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography/
// The regional crop spans 25–115° E and 3° S–60° N in the same equirectangular projection.
const region = [(180 + 25) / 360, (90 - 3) / 180, 90 / 360, 63 / 180];

async function loadMap(file) {
  const image = new Image();
  image.src = new URL('./images/' + file, document.baseURI).href;
  await image.decode();
  return image;
}

async function makeRenderer(canvas, map) {
  const THREE = await import('three');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, .05, 10);
  camera.position.z = distance;
  function texture(image) {
    const tex = new THREE.Texture(image);
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    tex.needsUpdate = true;
    return tex;
  }
  const base = texture(map);
  base.wrapS = THREE.RepeatWrapping;
  const material = new THREE.ShaderMaterial({
    uniforms: {
      world: {value: base}, detail: {value: base}, ready: {value: 0},
      bounds: {value: new THREE.Vector4(...region)}
    },
    vertexShader: `
      varying vec2 coords;
      varying vec3 surface;
      varying vec3 toEye;
      void main() {
        coords = uv;
        surface = normalMatrix * normal;
        vec4 p = modelViewMatrix * vec4(position, 1.);
        toEye = -p.xyz;
        gl_Position = projectionMatrix * p;
      }
    `,
    // Both samplers contain display RGB. Feather edges without a second sphere.
    fragmentShader: `
      uniform sampler2D world, detail;
      uniform vec4 bounds;
      uniform float ready;
      varying vec2 coords;
      varying vec3 surface;
      varying vec3 toEye;
      void main() {
        vec2 st = (coords - bounds.xy) / bounds.zw;
        vec2 edge = min(st, 1. - st);
        float weight = ready * smoothstep(0., .045, min(edge.x, edge.y));
        vec3 c = mix(texture2D(world, coords).rgb, texture2D(detail, st).rgb, weight);
        vec3 n = normalize(surface);
        vec3 eye = normalize(toEye);
        float sun = max(0., dot(n, normalize(vec3(-.38, .68, .85))));
        float limb = pow(1. - clamp(dot(eye, n), 0., 1.), 3.);
        float sea = 1. - smoothstep(.035, .15, max(c.r, c.g));
        c += sea * vec3(.007, .054, .133);
        c *= .78 + .45 * sun;
        c = mix(c, vec3(.27, .48, .73), limb * .55);
        gl_FragColor = vec4(c, 1.);
      }
    `
  });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 256, 160), material);
  scene.add(earth);
  return {
    setDetail(image) {
      material.uniforms.detail.value = texture(image);
      material.uniforms.ready.value = 1;
    },
    resize(w, h) {
      // Cap total pixels on high-DPI screens rather than undersampling every phone.
      const dpr = Math.min(2.5, window.devicePixelRatio || 1, Math.sqrt(9000000 / (w*h)));
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
    },
    paint(w, h, centerY, f, tilt, spin) {
      camera.fov = 2 * Math.atan(h / (2 * f)) / rad;
      camera.setViewOffset(w, h, 0, h / 2 - centerY, w, h);
      earth.rotation.set(tilt, spin, 0, 'XYZ');
      renderer.render(scene, camera);
    }
  };
}

// Software fallback for phones with WebGL disabled. Ray-cast only during motion.
function softwareRenderer(canvas, map) {
  const ctx = canvas.getContext('2d');
  function pixelsFor(map) {
    const buffer = document.createElement('canvas');
    const mw = buffer.width = map.width, mh = buffer.height = map.height;
    const source = buffer.getContext('2d');
    source.drawImage(map, 0, 0);
    const pixels = source.getImageData(0, 0, mw, mh).data;
    buffer.width = buffer.height = 0;
    return {pixels, mw, mh};
  }
  const base = pixelsFor(map);
  let detail, frame, refine;
  function draw(w, h, centerY, f, tilt, spin, scale) {
    const cw = Math.round(w * scale), ch = Math.round(h * scale);
    if (frame?.width !== cw || frame?.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
      frame = ctx.createImageData(cw, ch);
    }
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const {width, height, data} = frame;
    data.fill(0);
    for (let j = 0; j < height; j++) {
      const y = (centerY - j * h / height) / f;
      for (let i = 0; i < width; i++) {
        const x = (i * w / width - w / 2) / f;
        const t = x*x + y*y, delta = 1 - 3*t;
        if (delta < 0) continue;
        const k = (distance - Math.sqrt(delta)) / (1 + t);
        const X = k*x, Y = k*y, Z = distance - k;
        const v = Math.asin(clamp(Y*ca+Z*sa,-1,1));
        const u = Math.atan2(X, Z*ca-Y*sa) - spin - pi/2;
        let s = ((u/(2*pi)+.5)%1+1)%1, tMap = .5+v/pi;
        let layer = base;
        if (detail) {
          const a = (s-region[0])/region[2], b = (tMap-region[1])/region[3];
          if (a>=0 && a<1 && b>=0 && b<1) {
            layer=detail;
            s=a;
            tMap=b;
          }
        }
        const {mw, mh, pixels} = layer;
        const col = Math.floor(s*mw), row = clamp(Math.floor((1-tMap)*mh),0,mh-1);
        const src = 4*(row*mw+col), dst = 4*(width*j+i);
        const light = .78 + .45*Math.max(0, (-.38*X+.68*Y+.85*Z)/1.15);
        const sea = clamp((38-Math.max(pixels[src],pixels[src+1]))/30,0,1);
        data[dst]=(pixels[src]+2*sea)*light;
        data[dst+1]=(pixels[src+1]+14*sea)*light;
        data[dst+2]=(pixels[src+2]+34*sea)*light;
        data[dst+3]=255;
      }
    }
    ctx.putImageData(frame,0,0);
  }
  return {
    setDetail(image) { detail = pixelsFor(image); },
    resize() { clearTimeout(refine); },
    stop() { clearTimeout(refine); },
    paint(w, h, ...view) {
      clearTimeout(refine);
      const quick = Math.min(1, 800/w, 680/h);
      const finalScale = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(3200000/(w*h)));
      draw(w, h, ...view, quick);
      if (quick < finalScale) {
        refine = setTimeout(() => draw(w, h, ...view, finalScale), 110);
      }
    }
  };
}

export function initGlobeModal({lat=30.1575, lon=71.5249, lenis}={}) {
  const modal = document.getElementById('globe-modal');
  if (!modal) return;
  const stage = modal.querySelector('#globe-stage');
  let canvas = modal.querySelector('canvas');
  const pin = modal.querySelector('#globe-multan-pin');
  const halo = modal.querySelector('.earth-halo');
  const clock = modal.querySelector('time');
  const closeButton = modal.querySelector('#globe-close-btn');
  const resetButton = modal.querySelector('#globe-reset-btn');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const format = new Intl.DateTimeFormat('en-US', {
    timeZone: clock.dataset.zone, hour12: true, hour:'numeric', minute:'2-digit', second:'2-digit'
  });
  function tick() {
    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = format.format(now) + ' PKT';
  }

  const baseSpin = -pi/2 - lon*rad;
  const latitude = lat*rad;
  const view = {tilt:0, spin:baseSpin, zoom:1};
  let active=false, load, renderer, opener, timer, drag;
  let width, height, radius, horizon, homeTilt;

  async function setup() {
    const map = await loadMap('blue-marble-4k.webp').catch(() => loadMap('earth-day.webp'));
    try {
      renderer = await makeRenderer(canvas, map);
    } catch {
      const replacement = canvas.cloneNode(false);
      canvas.replaceWith(replacement);
      canvas = replacement;
      renderer = softwareRenderer(canvas, map);
    }
    // Keep the world interactive while the higher-resolution home region loads.
    loadMap('blue-marble-asia.webp').then(image => {
      renderer.setDetail(image);
      if (active && width && height) paint();
    }).catch(() => {
      // The global layer is complete even if the regional download fails.
    });
  }

  function paint() {
    if (!active || !renderer) return;
    const r = radius * view.zoom;
    const f = r * focalRatio;
    const centerY = horizon + r + (1 - view.zoom)*height*.16;
    halo.style.width = 2*r+'px';
    halo.style.top = centerY-r+'px';
    renderer.paint(width,height,centerY,f,view.tilt,view.spin);

    const angle = view.spin-baseSpin;
    const x = Math.cos(latitude)*Math.sin(angle);
    const y = Math.sin(latitude);
    const z = Math.cos(latitude)*Math.cos(angle);
    const up = y*Math.cos(view.tilt)-z*Math.sin(view.tilt);
    const front = y*Math.sin(view.tilt)+z*Math.cos(view.tilt);
    const scale = f/(distance-front);
    const px = width/2 + scale*x, py = centerY - scale*up;
    pin.style.transform = 'translate3d('+px+'px,'+py+'px,0)';
    const edge = Math.min(px,width-px,py,height-py);
    pin.style.opacity = clamp((distance*front-1)*5,0,1)*clamp((edge-20)/45,0,1);
  }

  function resize() {
    if (!renderer || !active) return;
    width = stage.clientWidth;
    height = stage.clientHeight;
    const portrait = width <= height;
    radius = portrait ? Math.max(.88*height, .94*width) : Math.max(1.1*height, .56*width);
    horizon = height * (portrait ? .315 : .26);
    // Solve the latitude tilt so the home marker lands just below the horizon.
    const q = (radius - (portrait ? .195 : .185)*height) / (radius*focalRatio);
    homeTilt = latitude - (Math.asin(distance*q/Math.hypot(1,q)) - Math.atan(q));
    renderer.resize(width,height);
    reset(false);
  }

  function reset(animate=true) {
    drag = null;
    gsap.killTweensOf(view);
    const delta = baseSpin-view.spin;
    const dest = {spin:view.spin+Math.atan2(Math.sin(delta),Math.cos(delta)), tilt:homeTilt,zoom:1};
    if (!animate || reduced.matches) {
      Object.assign(view,dest);
      paint();
    } else {
      gsap.to(view,{...dest,duration:1.05,ease:'power3.inOut',onUpdate:paint});
    }
  }

  async function open() {
    if (active) return;
    active = true;
    opener = document.activeElement;
    lenis?.stop();
    modal.classList.replace('hidden','flex');
    modal.setAttribute('aria-hidden','false');
    gsap.to(modal,{autoAlpha:1, duration:reduced.matches?0:.25,overwrite:true});
    closeButton.focus({preventScroll:true});
    tick();
    timer = setInterval(tick,1000);
    try {
      await (load ??= setup());
    } catch {
      load = null;
      stage.setAttribute('aria-label', 'Map unavailable');
      halo.style.display = 'none';
      pin.style.transform = 'translate3d(50vw,50dvh,0)';
      pin.style.opacity = '1';
      return;
    }
    if (!active) return;
    halo.style.display = '';
    resize();
    if (!reduced.matches) {
      view.zoom = .42;
      view.spin -= .55;
      view.tilt += .18;
      paint();
      reset();
    }
  }

  function close() {
    if (!active) return;
    active = false;
    drag = null;
    clearInterval(timer);
    renderer?.stop?.();
    gsap.killTweensOf(view);
    gsap.to(modal,{autoAlpha:0,duration:reduced.matches?0:.22,overwrite:true,onComplete(){
      modal.classList.replace('flex','hidden');
      opener?.focus({preventScroll:true});
      modal.setAttribute('aria-hidden','true');
      lenis?.start();
    }});
  }

  stage.addEventListener('pointerdown',e=>{
    if (!renderer || !e.isPrimary || e.button!==0) return;
    gsap.killTweensOf(view);
    drag = {x:e.clientX,y:e.clientY,vx:0,vy:0,last:e.timeStamp};
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove',e=>{
    if (!drag || !e.isPrimary) return;
    const speed = 1.35 / Math.min(width,radius);
    drag.vx = (e.clientX-drag.x)*speed;
    drag.vy = (e.clientY-drag.y)*speed;
    drag.x=e.clientX; drag.y=e.clientY; drag.last=e.timeStamp;
    view.spin += drag.vx;
    view.tilt = clamp(view.tilt+drag.vy,-1.55,1.55);
    paint();
  });
  stage.addEventListener('pointerup',e=>{
    if (!drag || !e.isPrimary) return;
    if (!reduced.matches && e.timeStamp-drag.last<80) {
      gsap.to(view,{spin:view.spin+clamp(drag.vx*6,-.45,.45), tilt:clamp(view.tilt+drag.vy*6,-1.55,1.55),
        zoom:1,duration:.6,ease:'power3.out',onUpdate:paint});
    }
    drag=null;
  });
  stage.addEventListener('pointercancel',()=>{drag=null;});
  resetButton.addEventListener('click',()=>{ if (renderer) reset(); });
  closeButton.addEventListener('click',close);
  window.addEventListener('resize',resize);
  document.addEventListener('click',e=>{
    if (e.target.closest('[data-open-globe]')) {e.preventDefault();open();}
  });
  document.addEventListener('keydown',e=>{
    if (!active) return;
    if (e.key==='Escape') close();
    if (e.key==='Tab') {
      e.preventDefault();
      (document.activeElement===closeButton ? resetButton : closeButton).focus();
    }
  });
  return {open,close};
}
