/* TK Team Sport 3D Website
   Tech: HTML + CSS + JavaScript + Three.js
*/

const FACEBOOK_URL = "https://www.facebook.com/tkteamthachandkhoa";
const state = {
  scene: null,
  camera: null,
  renderer: null,
  particles: null,
  floatingGroup: null,
  ringsGroup: null,
  grid: null,
  clock: null,
  mouse: { x: 0, y: 0, targetX: 0, targetY: 0 },
  scroll: { current: 0, target: 0, max: 1 },
  prefersReducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  isMobile: window.matchMedia("(max-width: 780px)").matches,
  isTablet: window.matchMedia("(max-width: 1024px)").matches
};

function getParticleCount() {
  if (state.isMobile) return 260;
  if (state.isTablet) return 520;
  return 820;
}

function getFloatingObjectCount() {
  if (state.isMobile) return 6;
  if (state.isTablet) return 9;
  return 14;
}

function initThreeScene() {
  const canvas = document.getElementById("webgl-canvas");
  if (!canvas || !window.THREE || state.prefersReducedMotion) return;

  state.scene = new THREE.Scene();
  state.scene.fog = new THREE.FogExp2(0x020402, 0.045);

  state.camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 120);
  state.camera.position.set(0, 1.4, 9.5);

  state.renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance"
  });
  state.renderer.setSize(window.innerWidth, window.innerHeight);
  state.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const ambientLight = new THREE.AmbientLight(0x9cff5a, 0.55);
  const pointLight = new THREE.PointLight(0x58ff00, 2.2, 38);
  pointLight.position.set(3.8, 3.5, 4.8);
  const backLight = new THREE.DirectionalLight(0xffffff, 0.32);
  backLight.position.set(-5, 3, -3);
  state.scene.add(ambientLight, pointLight, backLight);

  state.clock = new THREE.Clock();
  state.particles = createParticles();
  state.floatingGroup = createFloatingObjects();
  state.ringsGroup = createNeonRings();
  state.grid = createGrid();

  state.scene.add(state.particles, state.floatingGroup, state.ringsGroup, state.grid);
  window.addEventListener("resize", handleResize, { passive: true });
  animate();
}

function createParticles() {
  const count = getParticleCount();
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const palette = [
    new THREE.Color(0x58ff00),
    new THREE.Color(0x9cff5a),
    new THREE.Color(0xffffff)
  ];

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 26;
    positions[i3 + 1] = (Math.random() - 0.2) * 16;
    positions[i3 + 2] = (Math.random() - 0.5) * 28;

    const color = palette[Math.floor(Math.random() * palette.length)];
    colors[i3] = color.r;
    colors[i3 + 1] = color.g;
    colors[i3 + 2] = color.b;
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: state.isMobile ? 0.035 : 0.045,
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });

  const points = new THREE.Points(geometry, material);
  points.position.z = -2;
  return points;
}

function createFloatingObjects() {
  const group = new THREE.Group();
  const count = getFloatingObjectCount();
  const geometries = [
    new THREE.BoxGeometry(0.52, 0.52, 0.52),
    new THREE.OctahedronGeometry(0.42),
    new THREE.TorusGeometry(0.36, 0.035, 8, 42),
    new THREE.PlaneGeometry(0.72, 0.42)
  ];

  for (let i = 0; i < count; i += 1) {
    const material = new THREE.MeshStandardMaterial({
      color: i % 3 === 0 ? 0xffffff : 0x58ff00,
      emissive: 0x58ff00,
      emissiveIntensity: 0.28,
      wireframe: i % 4 !== 3,
      transparent: true,
      opacity: i % 4 === 3 ? 0.18 : 0.42,
      roughness: 0.3,
      metalness: 0.25
    });

    const geometry = geometries[i % geometries.length];
    const mesh = new THREE.Mesh(geometry, material);
    const side = i % 2 === 0 ? -1 : 1;
    mesh.position.set(
      side * (2.7 + Math.random() * 5.6),
      -2.1 + Math.random() * 6.2,
      -7 + Math.random() * 7
    );
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    mesh.userData = {
      rotX: 0.0015 + Math.random() * 0.004,
      rotY: 0.0018 + Math.random() * 0.005,
      floatOffset: Math.random() * Math.PI * 2,
      baseY: mesh.position.y
    };
    group.add(mesh);
  }

  return group;
}

function createNeonRings() {
  const group = new THREE.Group();
  const configs = [
    { radius: 1.55, tube: 0.018, x: 1.1, y: 0.2, z: -1.8, rx: 1.05, ry: 0.1 },
    { radius: 2.05, tube: 0.015, x: 1.15, y: 0.1, z: -2.05, rx: 0.2, ry: 1.2 },
    { radius: 2.55, tube: 0.012, x: 1.05, y: 0.12, z: -2.25, rx: 1.25, ry: 0.8 }
  ];

  configs.forEach((config, index) => {
    const geometry = new THREE.TorusGeometry(config.radius, config.tube, 12, 140);
    const material = new THREE.MeshBasicMaterial({
      color: index === 1 ? 0xb7ff7a : 0x58ff00,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const ring = new THREE.Mesh(geometry, material);
    ring.position.set(config.x, config.y, config.z);
    ring.rotation.set(config.rx, config.ry, index * 0.7);
    ring.userData = { speed: 0.002 + index * 0.0015, axis: index };
    group.add(ring);
  });

  return group;
}

function createGrid() {
  const grid = new THREE.GridHelper(34, 38, 0x58ff00, 0x58ff00);
  grid.position.set(0, -3.05, -3);
  grid.material.transparent = true;
  grid.material.opacity = 0.18;
  grid.rotation.x = 0;
  return grid;
}

function handleMouseMove(event) {
  const x = event.clientX / window.innerWidth;
  const y = event.clientY / window.innerHeight;
  state.mouse.targetX = (x - 0.5) * 2;
  state.mouse.targetY = (y - 0.5) * 2;

  const aura = document.getElementById("mouseAura");
  if (aura) {
    aura.style.left = `${event.clientX}px`;
    aura.style.top = `${event.clientY}px`;
  }
}

function handleScroll() {
  state.scroll.max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  state.scroll.target = window.scrollY / state.scroll.max;

  const header = document.getElementById("siteHeader");
  if (header) header.classList.toggle("is-scrolled", window.scrollY > 18);
}

function animate() {
  if (!state.renderer || !state.scene || !state.camera || !state.clock) return;

  const elapsed = state.clock.getElapsedTime();
  state.mouse.x += (state.mouse.targetX - state.mouse.x) * 0.045;
  state.mouse.y += (state.mouse.targetY - state.mouse.y) * 0.045;
  state.scroll.current += (state.scroll.target - state.scroll.current) * 0.045;

  const scrollDepth = state.scroll.current;
  state.camera.position.x = state.mouse.x * 0.42;
  state.camera.position.y = 1.4 - scrollDepth * 1.15 - state.mouse.y * 0.24;
  state.camera.position.z = 9.5 - scrollDepth * 2.1;
  state.camera.lookAt(state.mouse.x * 0.18, -scrollDepth * 1.2, -2.4);

  if (state.particles) {
    state.particles.rotation.y = elapsed * 0.025 + state.mouse.x * 0.04;
    state.particles.rotation.x = Math.sin(elapsed * 0.18) * 0.035;
    const positions = state.particles.geometry.attributes.position.array;
    for (let i = 1; i < positions.length; i += 3) {
      positions[i] += Math.sin(elapsed * 0.35 + i) * 0.0009;
    }
    state.particles.geometry.attributes.position.needsUpdate = true;
  }

  if (state.floatingGroup) {
    state.floatingGroup.rotation.y = state.mouse.x * 0.06 + scrollDepth * 0.42;
    state.floatingGroup.children.forEach((object) => {
      object.rotation.x += object.userData.rotX;
      object.rotation.y += object.userData.rotY;
      object.position.y = object.userData.baseY + Math.sin(elapsed * 0.7 + object.userData.floatOffset) * 0.22;
    });
  }

  if (state.ringsGroup) {
    state.ringsGroup.position.y = Math.sin(elapsed * 0.65) * 0.08;
    state.ringsGroup.children.forEach((ring) => {
      if (ring.userData.axis === 0) ring.rotation.z += ring.userData.speed;
      if (ring.userData.axis === 1) ring.rotation.x += ring.userData.speed;
      if (ring.userData.axis === 2) ring.rotation.y += ring.userData.speed;
    });
  }

  if (state.grid) {
    state.grid.position.z = -3 + ((elapsed * 0.22) % 1.4);
    state.grid.material.opacity = 0.13 + Math.sin(elapsed * 0.8) * 0.035;
  }

  state.renderer.render(state.scene, state.camera);
  requestAnimationFrame(animate);
}

function handleResize() {
  state.isMobile = window.matchMedia("(max-width: 780px)").matches;
  state.isTablet = window.matchMedia("(max-width: 1024px)").matches;

  if (!state.camera || !state.renderer) return;
  state.camera.aspect = window.innerWidth / window.innerHeight;
  state.camera.updateProjectionMatrix();
  state.renderer.setSize(window.innerWidth, window.innerHeight);
  state.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
}

function initPreloader() {
  const preloader = document.getElementById("preloader");
  if (!preloader) {
    document.body.classList.add("loaded");
    return;
  }

  let hidden = false;
  const hide = () => {
    if (hidden) return;
    hidden = true;
    preloader.classList.add("is-hidden");
    document.body.classList.add("loaded");
    setTimeout(() => preloader.remove(), 900);
  };

  window.addEventListener("load", () => setTimeout(hide, 900), { once: true });
  setTimeout(hide, 2600);
}

function initCustomCursor() {
  const cursor = document.getElementById("cursor");
  if (!cursor || state.isMobile || state.prefersReducedMotion) return;

  let currentX = window.innerWidth / 2;
  let currentY = window.innerHeight / 2;
  let targetX = currentX;
  let targetY = currentY;

  window.addEventListener("mousemove", (event) => {
    targetX = event.clientX;
    targetY = event.clientY;
  }, { passive: true });

  const render = () => {
    currentX += (targetX - currentX) * 0.18;
    currentY += (targetY - currentY) * 0.18;
    cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
    requestAnimationFrame(render);
  };
  render();

  document.querySelectorAll("a, button, [data-tilt]").forEach((element) => {
    element.addEventListener("mouseenter", () => cursor.classList.add("is-hovering"));
    element.addEventListener("mouseleave", () => cursor.classList.remove("is-hovering"));
  });
}

function initScrollReveal() {
  const elements = document.querySelectorAll(".reveal");
  if (!elements.length) return;

  elements.forEach((element) => {
    const delay = element.getAttribute("data-delay");
    if (delay) element.style.setProperty("--delay", `${delay}ms`);
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });

  elements.forEach((element) => observer.observe(element));
}

function initCardTilt() {
  if (state.isMobile || state.prefersReducedMotion) return;

  const cards = document.querySelectorAll("[data-tilt]");
  cards.forEach((card) => {
    const max = card.classList.contains("logo-stage") ? 8 : 7;

    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const px = x / rect.width;
      const py = y / rect.height;
      const rotateY = (px - 0.5) * max * 2;
      const rotateX = (0.5 - py) * max * 2;
      card.style.setProperty("--mx", `${px * 100}%`);
      card.style.setProperty("--my", `${py * 100}%`);
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate3d(0, -4px, 34px)`;
    }, { passive: true });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)";
    });
  });
}

function initButtons() {
  document.querySelectorAll("a[href]").forEach((link) => {
    if (link.href.includes("facebook.com/tkteamthachandkhoa")) {
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
    }
  });

  document.querySelectorAll(".magnetic-link").forEach((button) => {
    if (state.isMobile || state.prefersReducedMotion) return;

    button.addEventListener("mousemove", (event) => {
      const rect = button.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      button.style.transform = `translate(${x * 0.09}px, ${y * 0.14}px)`;
    }, { passive: true });

    button.addEventListener("mouseleave", () => {
      button.style.transform = "translate(0, 0)";
    });
  });
}

function boot() {
  initPreloader();
  initThreeScene();
  initCustomCursor();
  initScrollReveal();
  initCardTilt();
  initButtons();
  handleScroll();

  window.addEventListener("mousemove", handleMouseMove, { passive: true });
  window.addEventListener("scroll", handleScroll, { passive: true });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}
