/* COSMIC VOYAGER - ULTIMATE 3D EXPERIENCE */

let scene, camera, renderer, planet, stars, nebula, satellite, planetGlow;
let rocketScene, rocketCamera, rocketRenderer, rocket;
let mouseX = 0, mouseY = 0;
let isDragging = false, previousMousePosition = { x: 0, y: 0 };
let targetRotationX = 0, targetRotationY = 0;

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initTabs();
  initScrollReveal();
  initThreeJS();
  initRocketScene();
  initTypingEffect();
  initScrollAnimation();
  initAmbientSound();
});

/* =========================================
   MAIN THREE.JS SCENE
   ========================================= */
function initThreeJS() {
  const container = document.getElementById('three-container');
  if (!container) return;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 5;

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
  scene.add(ambientLight);
  const pointLight = new THREE.PointLight(0xffffff, 1);
  pointLight.position.set(5, 3, 5);
  scene.add(pointLight);

  createStars();
  createNebula();
  createPlanet();
  createSatellite();
  initDragControls();

  document.addEventListener('mousemove', onMouseMove);
  window.addEventListener('resize', onWindowResize);

  animateMain();
}

/* STARS */
function createStars() {
  const geometry = new THREE.BufferGeometry();
  const starCount = 3000;
  const positions = new Float32Array(starCount * 3);
  const colors = new Float32Array(starCount * 3);
  
  for (let i = 0; i < starCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 150;
    positions[i + 1] = (Math.random() - 0.5) * 150;
    positions[i + 2] = (Math.random() - 0.5) * 150;
    // Random star colors (white, blue, yellow)
    const starColors = [[1,1,1], [0.7,0.8,1], [1,0.95,0.8]];
    const color = starColors[Math.floor(Math.random() * 3)];
    colors[i] = color[0]; colors[i+1] = color[1]; colors[i+2] = color[2];
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  
  const material = new THREE.PointsMaterial({ size: 0.15, vertexColors: true, transparent: true });
  stars = new THREE.Points(geometry, material);
  scene.add(stars);
}

/* NEBULA PARTICLE SYSTEM */
function createNebula() {
  const nebulaGroup = new THREE.Group();
  const nebulaColors = [0x00D4FF, 0xD0AEFF, 0xff6b9d, 0x4ecdc4];
  
  nebulaColors.forEach((color, idx) => {
    const geometry = new THREE.BufferGeometry();
    const count = 500;
    const positions = new Float32Array(count * 3);
    
    for (let i = 0; i < count * 3; i += 3) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 20 + Math.random() * 30;
      positions[i] = Math.cos(angle) * radius + (Math.random() - 0.5) * 10;
      positions[i + 1] = (Math.random() - 0.5) * 20;
      positions[i + 2] = Math.sin(angle) * radius + (Math.random() - 0.5) * 10 - 30;
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    const material = new THREE.PointsMaterial({
      color: color,
      size: 0.3 + Math.random() * 0.3,
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending
    });
    
    const cloud = new THREE.Points(geometry, material);
    cloud.userData.speed = 0.0001 + Math.random() * 0.0002;
    nebulaGroup.add(cloud);
  });
  
  nebula = nebulaGroup;
  scene.add(nebula);
}

/* PLANET with Better Materials */
function createPlanet() {
  const geometry = new THREE.SphereGeometry(1.5, 128, 128);
  
  // Create procedural texture-like effect with noise
  const material = new THREE.MeshStandardMaterial({
    color: 0xc75d3f,
    roughness: 0.7,
    metalness: 0.1,
    flatShading: false
  });
  
  planet = new THREE.Mesh(geometry, material);
  planet.position.set(2.5, 0, 0);
  scene.add(planet);

  // Atmosphere glow
  const glowGeometry = new THREE.SphereGeometry(1.8, 64, 64);
  const glowMaterial = new THREE.ShaderMaterial({
    uniforms: { glowColor: { value: new THREE.Color(0x00D4FF) } },
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 glowColor;
      varying vec3 vNormal;
      void main() {
        float intensity = pow(0.6 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
        gl_FragColor = vec4(glowColor, 1.0) * intensity;
      }
    `,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true
  });
  planetGlow = new THREE.Mesh(glowGeometry, glowMaterial);
  planetGlow.position.copy(planet.position);
  scene.add(planetGlow);
}

/* ORBITING SATELLITE */
function createSatellite() {
  const satGroup = new THREE.Group();
  
  // Satellite body
  const bodyGeo = new THREE.BoxGeometry(0.15, 0.1, 0.15);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.9, roughness: 0.2 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  satGroup.add(body);
  
  // Solar panels
  const panelGeo = new THREE.BoxGeometry(0.5, 0.02, 0.15);
  const panelMat = new THREE.MeshStandardMaterial({ color: 0x2233aa, metalness: 0.3, roughness: 0.5 });
  const panelLeft = new THREE.Mesh(panelGeo, panelMat);
  panelLeft.position.x = -0.35;
  satGroup.add(panelLeft);
  const panelRight = new THREE.Mesh(panelGeo, panelMat);
  panelRight.position.x = 0.35;
  satGroup.add(panelRight);
  
  // Antenna
  const antennaGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.2, 8);
  const antennaMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
  const antenna = new THREE.Mesh(antennaGeo, antennaMat);
  antenna.position.y = 0.15;
  satGroup.add(antenna);
  
  satellite = satGroup;
  satellite.userData.angle = 0;
  scene.add(satellite);
}

/* INTERACTIVE DRAG TO ROTATE */
function initDragControls() {
  const container = document.getElementById('three-container');
  
  container.addEventListener('mousedown', (e) => {
    isDragging = true;
    previousMousePosition = { x: e.clientX, y: e.clientY };
  });
  
  container.addEventListener('mousemove', (e) => {
    if (!isDragging || !planet) return;
    const deltaX = e.clientX - previousMousePosition.x;
    const deltaY = e.clientY - previousMousePosition.y;
    targetRotationY += deltaX * 0.005;
    targetRotationX += deltaY * 0.005;
    previousMousePosition = { x: e.clientX, y: e.clientY };
  });
  
  container.addEventListener('mouseup', () => isDragging = false);
  container.addEventListener('mouseleave', () => isDragging = false);
}

/* SCROLL-BASED ZOOM ANIMATION */
function initScrollAnimation() {
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const maxScroll = document.body.scrollHeight - window.innerHeight;
    const scrollProgress = scrollY / maxScroll;
    
    if (camera) {
      // Zoom in as user scrolls
      camera.position.z = 5 - scrollProgress * 2;
      camera.fov = 75 - scrollProgress * 20;
      camera.updateProjectionMatrix();
    }
    
    if (planet) {
      // Planet moves slightly based on scroll
      planet.position.x = 2.5 - scrollProgress * 1.5;
    }
  });
}

/* AMBIENT SOUND */
function initAmbientSound() {
  const btn = document.createElement('button');
  btn.innerHTML = '🔊';
  btn.className = 'sound-toggle';
  btn.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:1000;width:50px;height:50px;border-radius:50%;background:rgba(0,212,255,0.2);border:1px solid rgba(0,212,255,0.5);color:white;font-size:24px;cursor:pointer;transition:all 0.3s;';
  btn.onmouseenter = () => btn.style.background = 'rgba(0,212,255,0.4)';
  btn.onmouseleave = () => btn.style.background = 'rgba(0,212,255,0.2)';
  
  let audioPlaying = false;
  let audio;
  
  btn.onclick = () => {
    if (!audio) {
      audio = new Audio('https://assets.mixkit.co/active_storage/sfx/212/212-preview.mp3');
      audio.loop = true;
      audio.volume = 0.3;
    }
    if (audioPlaying) {
      audio.pause();
      btn.innerHTML = '🔇';
    } else {
      audio.play().catch(() => {});
      btn.innerHTML = '🔊';
    }
    audioPlaying = !audioPlaying;
  };
  
  document.body.appendChild(btn);
}

function onMouseMove(e) {
  mouseX = (e.clientX / window.innerWidth) * 2 - 1;
  mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function animateMain() {
  requestAnimationFrame(animateMain);
  const time = Date.now() * 0.001;

  // Planet rotation (auto + drag)
  if (planet) {
    planet.rotation.y += 0.002;
    planet.rotation.y += (targetRotationY - planet.rotation.y) * 0.05;
    planet.rotation.x += (targetRotationX - planet.rotation.x) * 0.05;
    planetGlow.position.copy(planet.position);
  }

  // Stars rotation
  if (stars) { stars.rotation.y += 0.0001; }

  // Nebula rotation
  if (nebula) {
    nebula.children.forEach((cloud, i) => {
      cloud.rotation.y += cloud.userData.speed;
      cloud.rotation.z = Math.sin(time * 0.1 + i) * 0.1;
    });
  }

  // Satellite orbit
  if (satellite && planet) {
    satellite.userData.angle += 0.01;
    const orbitRadius = 2.5;
    satellite.position.x = planet.position.x + Math.cos(satellite.userData.angle) * orbitRadius;
    satellite.position.z = Math.sin(satellite.userData.angle) * orbitRadius;
    satellite.position.y = Math.sin(satellite.userData.angle * 2) * 0.3;
    satellite.rotation.y = -satellite.userData.angle;
  }

  // Camera mouse follow (when not dragging)
  if (!isDragging) {
    camera.position.x += (mouseX * 0.3 - camera.position.x) * 0.02;
    camera.position.y += (mouseY * 0.2 - camera.position.y) * 0.02;
  }
  camera.lookAt(scene.position);

  renderer.render(scene, camera);
}

/* =========================================
   ROCKET 3D SCENE
   ========================================= */
function initRocketScene() {
  const container = document.getElementById('rocket-container');
  if (!container) return;

  rocketScene = new THREE.Scene();
  rocketCamera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000);
  rocketCamera.position.z = 8;

  rocketRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  rocketRenderer.setSize(container.clientWidth, container.clientHeight);
  rocketRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(rocketRenderer.domElement);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
  rocketScene.add(ambientLight);
  const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
  directionalLight.position.set(5, 5, 5);
  rocketScene.add(directionalLight);

  createRocket();
  animateRocket();
}

let exhaustParticles, smokeParticles, rocketLight;
let rocketMouseX = 0, rocketMouseY = 0;

function createRocket() {
  const rocketGroup = new THREE.Group();

  // === ROCKET BODY (Detailed) ===
  // Main body with gradient effect using multiple cylinders
  const bodyGeo = new THREE.CylinderGeometry(0.5, 0.55, 3, 64);
  const bodyMat = new THREE.MeshStandardMaterial({ 
    color: 0xf0f0f0, metalness: 0.9, roughness: 0.1,
    envMapIntensity: 1.0
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  rocketGroup.add(body);

  // Body stripe/band
  const bandGeo = new THREE.CylinderGeometry(0.52, 0.52, 0.3, 64);
  const bandMat = new THREE.MeshStandardMaterial({ color: 0x00D4FF, metalness: 0.8, roughness: 0.2 });
  const band1 = new THREE.Mesh(bandGeo, bandMat);
  band1.position.y = 0.5;
  rocketGroup.add(band1);
  const band2 = band1.clone();
  band2.position.y = -0.5;
  rocketGroup.add(band2);

  // === NOSE CONE ===
  const noseGeo = new THREE.ConeGeometry(0.5, 1.5, 64);
  const noseMat = new THREE.MeshStandardMaterial({ 
    color: 0x00D4FF, metalness: 0.95, roughness: 0.05,
    emissive: 0x00D4FF, emissiveIntensity: 0.1
  });
  const nose = new THREE.Mesh(noseGeo, noseMat);
  nose.position.y = 2.25;
  rocketGroup.add(nose);

  // Nose tip glow
  const tipGeo = new THREE.SphereGeometry(0.08, 16, 16);
  const tipMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const tip = new THREE.Mesh(tipGeo, tipMat);
  tip.position.y = 3;
  rocketGroup.add(tip);

  // === ENGINE SECTION ===
  const engineGeo = new THREE.CylinderGeometry(0.35, 0.55, 1, 64);
  const engineMat = new THREE.MeshStandardMaterial({ color: 0x1a1a2e, metalness: 0.95, roughness: 0.1 });
  const engine = new THREE.Mesh(engineGeo, engineMat);
  engine.position.y = -2;
  rocketGroup.add(engine);

  // Engine nozzle (inner glow)
  const nozzleGeo = new THREE.CylinderGeometry(0.25, 0.35, 0.3, 32);
  const nozzleMat = new THREE.MeshBasicMaterial({ color: 0xff4400 });
  const nozzle = new THREE.Mesh(nozzleGeo, nozzleMat);
  nozzle.position.y = -2.5;
  nozzle.name = 'nozzle';
  rocketGroup.add(nozzle);

  // === FINS (4 detailed) ===
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.lineTo(0.8, 0);
  finShape.lineTo(0.3, 1);
  finShape.lineTo(0, 1);
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.08, bevelEnabled: false });
  const finMat = new THREE.MeshStandardMaterial({ color: 0x00D4FF, metalness: 0.8, roughness: 0.2 });

  for (let i = 0; i < 4; i++) {
    const fin = new THREE.Mesh(finGeo, finMat);
    fin.position.y = -2;
    fin.rotation.z = -Math.PI / 2;
    fin.rotation.y = (i * Math.PI) / 2;
    fin.position.x = Math.cos((i * Math.PI) / 2) * 0.5;
    fin.position.z = Math.sin((i * Math.PI) / 2) * 0.5;
    rocketGroup.add(fin);
  }

  // === WINDOW ===
  const windowGeo = new THREE.CircleGeometry(0.15, 32);
  const windowMat = new THREE.MeshBasicMaterial({ color: 0x4ecdc4, side: THREE.DoubleSide });
  const rocketWindow = new THREE.Mesh(windowGeo, windowMat);
  rocketWindow.position.set(0.51, 1, 0);
  rocketWindow.rotation.y = Math.PI / 2;
  rocketGroup.add(rocketWindow);

  // === EXHAUST PARTICLE SYSTEM ===
  const exhaustGeo = new THREE.BufferGeometry();
  const exhaustCount = 200;
  const exhaustPositions = new Float32Array(exhaustCount * 3);
  const exhaustVelocities = [];
  
  for (let i = 0; i < exhaustCount; i++) {
    exhaustPositions[i * 3] = (Math.random() - 0.5) * 0.3;
    exhaustPositions[i * 3 + 1] = -2.5 - Math.random() * 2;
    exhaustPositions[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
    exhaustVelocities.push({
      x: (Math.random() - 0.5) * 0.02,
      y: -0.05 - Math.random() * 0.1,
      z: (Math.random() - 0.5) * 0.02,
      life: Math.random()
    });
  }
  exhaustGeo.setAttribute('position', new THREE.BufferAttribute(exhaustPositions, 3));
  
  const exhaustMat = new THREE.PointsMaterial({
    color: 0xff6600,
    size: 0.15,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending
  });
  
  exhaustParticles = new THREE.Points(exhaustGeo, exhaustMat);
  exhaustParticles.userData.velocities = exhaustVelocities;
  rocketGroup.add(exhaustParticles);

  // === SMOKE PARTICLE SYSTEM ===
  const smokeGeo = new THREE.BufferGeometry();
  const smokeCount = 100;
  const smokePositions = new Float32Array(smokeCount * 3);
  const smokeVelocities = [];
  
  for (let i = 0; i < smokeCount; i++) {
    smokePositions[i * 3] = (Math.random() - 0.5) * 0.5;
    smokePositions[i * 3 + 1] = -3.5 - Math.random() * 2;
    smokePositions[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
    smokeVelocities.push({
      x: (Math.random() - 0.5) * 0.03,
      y: -0.02 - Math.random() * 0.03,
      z: (Math.random() - 0.5) * 0.03,
      life: Math.random()
    });
  }
  smokeGeo.setAttribute('position', new THREE.BufferAttribute(smokePositions, 3));
  
  const smokeMat = new THREE.PointsMaterial({
    color: 0xaaaaaa,
    size: 0.25,
    transparent: true,
    opacity: 0.4
  });
  
  smokeParticles = new THREE.Points(smokeGeo, smokeMat);
  smokeParticles.userData.velocities = smokeVelocities;
  rocketGroup.add(smokeParticles);

  // === DYNAMIC LIGHTING ===
  rocketLight = new THREE.PointLight(0xff6600, 2, 5);
  rocketLight.position.y = -3;
  rocketGroup.add(rocketLight);

  // Rim light
  const rimLight = new THREE.PointLight(0x00D4FF, 0.5, 10);
  rimLight.position.set(3, 0, 3);
  rocketScene.add(rimLight);

  rocket = rocketGroup;
  rocketScene.add(rocket);

  // Mouse interaction for rocket container
  const container = document.getElementById('rocket-container');
  container.addEventListener('mousemove', (e) => {
    const rect = container.getBoundingClientRect();
    rocketMouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    rocketMouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  });
}

function animateRocket() {
  requestAnimationFrame(animateRocket);
  const time = Date.now() * 0.001;

  if (rocket) {
    // Smooth rotation following mouse
    rocket.rotation.y += (rocketMouseX * 0.5 - rocket.rotation.y) * 0.05;
    rocket.rotation.x += (rocketMouseY * 0.3 - rocket.rotation.x) * 0.05;
    
    // Floating motion
    rocket.position.y = Math.sin(time * 2) * 0.2;
    rocket.position.x = Math.sin(time * 1.5) * 0.1;

    // Nozzle glow pulse
    const nozzle = rocket.getObjectByName('nozzle');
    if (nozzle) {
      const intensity = 0.8 + Math.sin(time * 20) * 0.2;
      nozzle.material.color.setRGB(1, 0.3 * intensity, 0);
    }

    // Animate exhaust particles
    if (exhaustParticles) {
      const positions = exhaustParticles.geometry.attributes.position.array;
      const velocities = exhaustParticles.userData.velocities;
      
      for (let i = 0; i < velocities.length; i++) {
        positions[i * 3] += velocities[i].x;
        positions[i * 3 + 1] += velocities[i].y;
        positions[i * 3 + 2] += velocities[i].z;
        velocities[i].life -= 0.02;
        
        // Reset particle
        if (velocities[i].life <= 0 || positions[i * 3 + 1] < -5) {
          positions[i * 3] = (Math.random() - 0.5) * 0.3;
          positions[i * 3 + 1] = -2.5;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
          velocities[i].life = 1;
        }
      }
      exhaustParticles.geometry.attributes.position.needsUpdate = true;
    }

    // Animate smoke particles
    if (smokeParticles) {
      const positions = smokeParticles.geometry.attributes.position.array;
      const velocities = smokeParticles.userData.velocities;
      
      for (let i = 0; i < velocities.length; i++) {
        positions[i * 3] += velocities[i].x;
        positions[i * 3 + 1] += velocities[i].y;
        positions[i * 3 + 2] += velocities[i].z;
        velocities[i].x += (Math.random() - 0.5) * 0.002; // Drift
        velocities[i].life -= 0.01;
        
        if (velocities[i].life <= 0 || positions[i * 3 + 1] < -6) {
          positions[i * 3] = (Math.random() - 0.5) * 0.5;
          positions[i * 3 + 1] = -3.5;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
          velocities[i].x = (Math.random() - 0.5) * 0.03;
          velocities[i].life = 1;
        }
      }
      smokeParticles.geometry.attributes.position.needsUpdate = true;
    }

    // Flickering engine light
    if (rocketLight) {
      rocketLight.intensity = 1.5 + Math.random() * 1;
    }
  }

  rocketRenderer.render(rocketScene, rocketCamera);
}

/* =========================================
   UTILITY FUNCTIONS
   ========================================= */
function initTypingEffect() {
  const element = document.querySelector('.typing-text');
  if (!element) return;
  const text = element.getAttribute('data-text');
  element.textContent = '';
  let i = 0;
  function type() { if (i < text.length) { element.textContent += text.charAt(i); i++; setTimeout(type, 100); } }
  const observer = new IntersectionObserver(entries => { if (entries[0].isIntersecting) { setTimeout(type, 500); observer.disconnect(); } });
  observer.observe(element);
}

function initNavbar() {
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.querySelector('.nav-menu');
  toggle?.addEventListener('click', () => { menu.classList.toggle('active'); });
}

function initTabs() {
  document.querySelectorAll('[role="tablist"]').forEach(list => {
    list.querySelectorAll('[role="tab"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const parent = list.parentElement;
        list.querySelectorAll('[role="tab"]').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', false); });
        parent.querySelectorAll('[role="tabpanel"]').forEach(p => p.hidden = true);
        btn.classList.add('active');
        btn.setAttribute('aria-selected', true);
        parent.querySelector(`#${btn.getAttribute('aria-controls')}`).hidden = false;
        updatePlanetColor(btn.textContent.trim());
      });
    });
  });
}

function updatePlanetColor(name) {
  if (!planet || !planetGlow) return;
  const colors = { 'Mars': [0xc75d3f, 0xff6b4a], 'Europa': [0x8eb8d9, 0x4ecdc4], 'Titan': [0xe8a435, 0xD0AEFF] };
  const [planetColor, glowColor] = colors[name] || [0xc75d3f, 0x00D4FF];
  planet.material.color.setHex(planetColor);
  planetGlow.material.uniforms.glowColor.value.setHex(glowColor);
}

function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('active'); });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}
